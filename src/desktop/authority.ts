import { setImmediate, setTimeout } from "node:timers/promises";
import { beginAdvance, initialState, project } from "../core/simulation.js";
import type {
  DomainEvent,
  ScheduledCommand,
  State,
  Transition,
} from "../core/simulation.js";
import {
  decodeCommandRequestDto,
  DtoError,
  encodeWire,
  readableRequestId,
  UnsupportedApiError,
} from "./dto.js";
import type { CommandReply, CommandRequest, ReplyReason } from "./dto.js";
import { canonicalJson } from "./save-codec.js";
import type {
  AcceptedReceipt,
  SaveSnapshot,
  SupportedSave,
} from "./save-codec.js";
import type { SaveFileSystem } from "./save-files.js";
import { readPortableSave, SaveStore } from "./save-store.js";
import type { SaveInstallResult, SaveStoreStatus } from "./save-store.js";

const tickMs = 250n;
const checkpointMs = 15_000n;
export const absenceCapMs = 604_800_000n;

export interface ClockSample {
  readonly monotonicMs: bigint;
  readonly unixMs: bigint;
}

export interface HostClock {
  sample(): ClockSample;
  waitUntil(monotonicMs: bigint, signal: AbortSignal): Promise<void>;
  yield(): Promise<void>;
}

const monotonicMs = () => process.hrtime.bigint() / 1_000_000n;
const nodeClock: HostClock = {
  sample: () => ({ monotonicMs: monotonicMs(), unixMs: BigInt(Date.now()) }),
  async waitUntil(target, signal) {
    while (monotonicMs() < target) {
      const delay = target - monotonicMs();
      await setTimeout(Number(delay > 0n ? delay : 0n), undefined, { signal });
    }
  },
  yield: () => setImmediate(),
};

interface Live {
  state: State;
  carryMs: number;
  watermark: bigint;
  anchor: bigint;
}

export interface AuthorityView {
  readonly revision: bigint;
  readonly projection: ReturnType<typeof project>;
}

export interface AbsenceRollup {
  readonly elapsedMs: bigint;
  readonly creditedMs: bigint;
  readonly discardedMs: bigint;
  readonly echoChange: bigint;
  readonly markChange: bigint;
  readonly arrivals: State["arrivals"];
  readonly nextGate: AuthorityView["projection"]["tutorial"];
}

export interface Publication {
  readonly view: AuthorityView;
  readonly milestones: readonly DomainEvent[];
  readonly absence: AbsenceRollup | null;
}

type Phase = "starting" | "ready" | "suspended" | "closed" | "recovery";
export type HostUpdate =
  | { readonly kind: "published"; readonly publication: Publication }
  | { readonly kind: "idle" | "busy" | "cancelled" | "saveUnavailable" }
  | { readonly kind: "recovery"; readonly store: SaveStoreStatus };

export interface CommandTransaction {
  readonly reply: CommandReply;
  readonly publication: Publication | null;
}

const max = (a: bigint, b: bigint) => (a > b ? a : b);

function clockTarget(live: Live, sample: ClockSample) {
  const elapsed = sample.monotonicMs - live.anchor;
  if (elapsed < 0n) throw new RangeError("Monotonic clock went backwards");
  const total = elapsed + BigInt(live.carryMs);
  return {
    tick: live.state.tick + total / tickMs,
    carryMs: Number(total % tickMs),
  };
}

// Wait for a foreground UI decision without making suspend/exit depend on the
// dialog implementation honoring cancellation. The dialog never owns a write.
async function confirmation(
  action: () => Promise<boolean>,
  signal: AbortSignal,
): Promise<boolean> {
  if (signal.aborted) return false;
  const cancelled = Promise.withResolvers<boolean>();
  const onAbort = () => cancelled.resolve(false);
  signal.addEventListener("abort", onAbort, { once: true });
  try {
    return await Promise.race([action(), cancelled.promise]);
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
}

export class DesktopAuthority {
  #phase: Phase = "starting";
  #live: Live | null = null;
  #durable: SaveSnapshot | null;
  #lastSaveAnchor = 0n;
  #tail: Promise<unknown> = Promise.resolve();
  #work = false;
  #lifecycle = 0;
  #foreground: AbortController | null = null;

  private constructor(
    private readonly store: SaveStore,
    private readonly clock: HostClock,
  ) {
    const { status } = store;
    this.#durable = status.kind === "ready" ? status.snapshot : null;
    if (status.kind === "future" || status.kind === "recovery")
      this.#phase = "recovery";
  }

  // The process host must hold its OS-managed profile lock for this lifetime.
  static async open(
    directory: string,
    options: { clock?: HostClock; files?: SaveFileSystem } = {},
  ) {
    const store = await SaveStore.open(directory, options.files);
    return new DesktopAuthority(store, options.clock ?? nodeClock);
  }

  get phase(): Phase {
    return this.#phase;
  }

  read(): AuthorityView | null {
    const state = this.#live?.state;
    if (state === undefined) return null;
    return {
      revision: this.#durable?.revision ?? 0n,
      // Core projection borrows these two records. Do not expose host state.
      projection: project({
        ...state,
        arrivals: { ...state.arrivals },
        proof: { ...state.proof },
      }),
    };
  }

  #publication(
    events: readonly DomainEvent[],
    absence: AbsenceRollup | null = null,
  ): Publication {
    const view = this.read();
    if (view === null) throw new Error("No authoritative state to publish");
    return { view, milestones: events, absence };
  }

  #queue<T>(work: () => Promise<T>): Promise<T> {
    const next = this.#tail.then(work);
    this.#tail = next.catch(() => undefined);
    return next;
  }

  #exclusive<T>(
    work: (signal: AbortSignal) => Promise<T>,
    foreground: boolean,
  ): Promise<T> {
    const controller = new AbortController();
    this.#work = true;
    if (foreground) this.#foreground = controller;
    return this.#queue(async () => {
      try {
        return await work(controller.signal);
      } finally {
        this.#foreground = null;
        this.#work = false;
      }
    });
  }

  #onLifecycle(
    work: () => Promise<HostUpdate>,
    cancelForeground = false,
  ): Promise<HostUpdate> {
    this.#lifecycle++;
    if (cancelForeground) this.#foreground?.abort();
    return this.#queue(async () => {
      try {
        return await work();
      } finally {
        this.#lifecycle--;
      }
    });
  }

  #unavailable(): HostUpdate {
    return this.#phase === "recovery"
      ? { kind: "recovery", store: this.store.status }
      : { kind: "saveUnavailable" };
  }

  async #reduce(
    state: State,
    tick: bigint,
    commands: readonly ScheduledCommand[],
  ) {
    let resume = beginAdvance(state, tick, commands);
    const milestones: DomainEvent[] = [];
    const outcomes: Transition["outcomes"][number][] = [];
    for (;;) {
      const slice = resume();
      milestones.push(...slice.events);
      outcomes.push(...slice.outcomes);
      if (slice.continuation === null)
        return { state: slice.state, milestones, outcomes };
      resume = slice.continuation;
      await this.clock.yield();
    }
  }

  #installResult(result: SaveInstallResult, candidate: Live): boolean {
    if (result.kind === "recovery") this.#phase = "recovery";
    if (result.kind !== "committed") return false;
    this.#durable = result.snapshot;
    this.#live = { ...candidate, state: result.snapshot.state };
    this.#lastSaveAnchor = candidate.anchor;
    return true;
  }

  async #save(candidate: Live, request?: CommandRequest): Promise<boolean> {
    const prior = this.#durable;
    const revision = (prior?.revision ?? 0n) + 1n;
    const receipt: AcceptedReceipt | null =
      request === undefined
        ? (prior?.lastCommandBatch ?? null)
        : {
            request,
            outcome: {
              status: "accepted",
              reason: null,
              committedRevision: revision,
            },
          };
    const snapshot: SaveSnapshot = {
      revision,
      state: candidate.state,
      savedAtUnixMs: candidate.watermark,
      carryMs: candidate.carryMs,
      commandFenceRevision:
        request === undefined ? (prior?.commandFenceRevision ?? 0n) : revision,
      lastCommandBatch: receipt,
    };
    return this.#installResult(await this.store.install(snapshot), candidate);
  }

  async #replay(): Promise<HostUpdate> {
    const sample = this.clock.sample();
    const prior = this.#durable;
    const initial = prior?.state ?? initialState();
    const elapsedMs =
      prior === null ? 0n : max(0n, sample.unixMs - prior.savedAtUnixMs);
    const creditedMs = elapsedMs < absenceCapMs ? elapsedMs : absenceCapMs;
    const time = creditedMs + BigInt(prior?.carryMs ?? 0);
    const result = await this.#reduce(
      initial,
      initial.tick + time / tickMs,
      [],
    );
    const candidate = {
      state: result.state,
      carryMs: Number(time % tickMs),
      watermark: max(prior?.savedAtUnixMs ?? 0n, sample.unixMs),
      anchor: sample.monotonicMs,
    };
    if (!(await this.#save(candidate))) return this.#unavailable();
    this.#phase = "ready";
    const state = result.state;
    const absence: AbsenceRollup = {
      elapsedMs,
      creditedMs,
      discardedMs: elapsedMs - creditedMs,
      echoChange: state.echoes - initial.echoes,
      markChange: state.marks - initial.marks,
      arrivals: {
        understep: state.arrivals.understep - initial.arrivals.understep,
        windowline: state.arrivals.windowline - initial.arrivals.windowline,
      },
      nextGate: project(state).tutorial,
    };
    return {
      kind: "published",
      publication: this.#publication(result.milestones, absence),
    };
  }

  start(): Promise<HostUpdate> {
    return this.#onLifecycle(async () =>
      this.#phase === "starting"
        ? this.#replay()
        : this.#phase === "ready"
          ? { kind: "idle" }
          : this.#unavailable(),
    );
  }

  async #online(
    sample: ClockSample,
    command?: ScheduledCommand,
    request?: CommandRequest,
    flush = false,
  ) {
    const from = this.#live;
    if (from === null) throw new Error("No live clock baseline");
    const target = clockTarget(from, sample);
    const result = await this.#reduce(
      from.state,
      target.tick,
      command === undefined ? [] : [command],
    );
    const outcome = result.outcomes[0];
    const accepted = outcome?.status === "accepted" ? request : undefined;
    const candidate = {
      state: result.state,
      carryMs: target.carryMs,
      watermark: max(from.watermark, sample.unixMs),
      anchor: sample.monotonicMs,
    };
    const save =
      flush ||
      accepted !== undefined ||
      result.milestones.length > 0 ||
      candidate.anchor - this.#lastSaveAnchor >= checkpointMs;
    if (save && !(await this.#save(candidate, accepted)))
      return { outcome, publication: null };
    if (!save) this.#live = candidate;
    return { outcome, publication: this.#publication(result.milestones) };
  }

  async #flush(sample: ClockSample): Promise<HostUpdate> {
    const { publication } = await this.#online(
      sample,
      undefined,
      undefined,
      true,
    );
    return publication === null
      ? this.#unavailable()
      : { kind: "published", publication };
  }

  // A host timer calls poll while active; no queued poll can overtake a command.
  poll(): Promise<HostUpdate> {
    if (this.#lifecycle > 0 || this.#work)
      return Promise.resolve({ kind: "busy" });
    if (this.#phase !== "ready") return Promise.resolve(this.#unavailable());
    return this.#exclusive(async () => {
      const { publication } = await this.#online(this.clock.sample());
      return publication === null
        ? this.#unavailable()
        : { kind: "published", publication };
    }, false);
  }

  suspend(): Promise<HostUpdate> {
    const sample = this.clock.sample();
    return this.#onLifecycle(async () => {
      if (this.#phase === "suspended") return { kind: "idle" };
      if (this.#phase !== "ready") return this.#unavailable();
      this.#phase = "suspended";
      const activeAnchor = this.#live?.anchor ?? sample.monotonicMs;
      return this.#flush(
        activeAnchor > sample.monotonicMs ? this.clock.sample() : sample,
      );
    }, true);
  }

  resume(): Promise<HostUpdate> {
    return this.#onLifecycle(async () => {
      if (this.#phase === "ready") return { kind: "idle" };
      return this.#phase === "suspended" ? this.#replay() : this.#unavailable();
    });
  }

  close(): Promise<HostUpdate> {
    const sample = this.clock.sample();
    return this.#onLifecycle(async () => {
      if (this.#phase === "closed") return { kind: "idle" };
      if (this.#phase === "recovery") return this.#unavailable();
      const prior = this.#phase;
      this.#phase = "closed";
      if (prior !== "ready") return { kind: "idle" };
      const activeAnchor = this.#live?.anchor ?? sample.monotonicMs;
      return this.#flush(
        activeAnchor > sample.monotonicMs ? this.clock.sample() : sample,
      );
    }, true);
  }

  #reply(
    requestId: string | null,
    status: CommandReply["status"],
    reason: ReplyReason | null,
    committedRevision: bigint | null = null,
    expose = true,
    publication: Publication | null = null,
  ): CommandTransaction {
    return {
      reply: {
        apiVersion: 1,
        requestId,
        status,
        reason,
        committedRevision,
        projection: expose ? (this.read()?.projection ?? null) : null,
      },
      publication,
    };
  }

  async command(input: unknown): Promise<CommandTransaction> {
    const received = this.clock.sample();
    let request: CommandRequest;
    try {
      request = decodeCommandRequestDto(input);
    } catch (error) {
      if (!(error instanceof DtoError)) throw error;
      return this.#reply(
        readableRequestId(input),
        "rejected",
        error instanceof UnsupportedApiError
          ? "unsupportedApiVersion"
          : "invalidRequest",
        null,
        false,
      );
    }
    const { requestId } = request;
    if (this.#phase !== "ready" || this.#lifecycle > 0)
      return this.#reply(requestId, "retry", "saveUnavailable");
    if (this.#work) return this.#reply(requestId, "retry", "busy");
    return this.#exclusive(async (signal) => {
      const durable = this.#durable;
      const live = this.#live;
      if (durable === null || live === null)
        throw new Error("Authority was not started");
      const last = durable.lastCommandBatch;
      if (last?.request.requestId === requestId) {
        return canonicalJson(encodeWire(last.request)) ===
          canonicalJson(encodeWire(request))
          ? this.#reply(
              requestId,
              "accepted",
              null,
              last.outcome.committedRevision,
            )
          : this.#reply(requestId, "rejected", "invalidRequest");
      }
      if (
        request.baseRevision < durable.commandFenceRevision ||
        request.baseRevision > durable.revision
      ) {
        return this.#reply(requestId, "rejected", "staleRevision");
      }
      const tick = clockTarget(live, received).tick + 1n;
      const due =
        live.anchor + (tick - live.state.tick) * tickMs - BigInt(live.carryMs);
      try {
        await this.clock.waitUntil(due, signal);
      } catch (error) {
        if (!signal.aborted) throw error;
      }
      if (signal.aborted)
        return this.#reply(requestId, "retry", "saveUnavailable");
      const sample = this.clock.sample();
      if (sample.monotonicMs < due)
        throw new Error("Clock wait returned before the command boundary");
      const { outcome, publication } = await this.#online(
        sample,
        { tick, command: request.command },
        request,
      );
      if (publication === null)
        return this.#reply(requestId, "retry", "saveUnavailable");
      if (outcome?.status === "accepted")
        return this.#reply(
          requestId,
          "accepted",
          null,
          publication.view.revision,
          true,
          publication,
        );
      if (outcome?.status !== "rejected")
        throw new Error("Scheduled command did not execute");
      return this.#reply(
        requestId,
        "rejected",
        outcome.reason,
        null,
        true,
        publication,
      );
    }, true);
  }

  importFile(
    path: string,
    confirm: (
      candidate: SupportedSave,
      signal: AbortSignal,
    ) => Promise<boolean>,
  ): Promise<HostUpdate> {
    if (this.#phase !== "ready" || this.#lifecycle > 0)
      return Promise.resolve(this.#unavailable());
    if (this.#work) return Promise.resolve({ kind: "busy" });
    return this.#exclusive(async (signal) => {
      const revision = this.#durable?.revision ?? 0n;
      if (signal.aborted) return { kind: "cancelled" };
      const candidate = await readPortableSave(path);
      if (candidate.kind === "future")
        throw new DtoError(
          "Update the game before importing this future save version",
        );
      if (
        !(await confirmation(
          () => confirm(Object.freeze(candidate), signal),
          signal,
        )) ||
        signal.aborted
      )
        return { kind: "cancelled" };
      const sample = this.clock.sample();
      const result = await this.store.installImport(
        candidate,
        revision,
        sample.unixMs,
      );
      if (
        !this.#installResult(result, {
          state: candidate.snapshot.state,
          carryMs: 0,
          watermark: sample.unixMs,
          anchor: sample.monotonicMs,
        })
      )
        return this.#unavailable();
      return { kind: "published", publication: this.#publication([]) };
    }, true);
  }

  exportFile(path: string): Promise<HostUpdate> {
    if (this.#work || this.#lifecycle > 0)
      return Promise.resolve({ kind: "busy" });
    if (this.#phase !== "ready" && this.store.status.kind !== "future")
      return Promise.resolve(this.#unavailable());
    return this.#exclusive(async (signal) => {
      if (signal.aborted) return { kind: "cancelled" };
      if (this.store.status.kind === "future")
        await this.store.exportFutureBackup(path);
      else await this.store.exportFile(path);
      return { kind: "idle" };
    }, true);
  }
}
