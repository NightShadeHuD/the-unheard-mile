import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import type { TestContext } from "node:test";
import { advance, initialState } from "../src/core/simulation.js";
import type { Command } from "../src/core/simulation.js";
import { absenceCapMs, DesktopAuthority } from "../src/desktop/authority.js";
import type { HostClock, HostUpdate } from "../src/desktop/authority.js";
import { decodeCommandReplyDto, encodeWire } from "../src/desktop/dto.js";
import { encodeSave } from "../src/desktop/save-codec.js";
import { nodeSaveFiles } from "../src/desktop/save-files.js";
import type { SaveFileSystem } from "../src/desktop/save-files.js";
import { SaveStore } from "../src/desktop/save-store.js";
import {
  spanTick,
  steadyUnderstepStart,
  tutorialSchedule,
} from "../src/tools/pacing.js";

class Clock implements HostClock {
  monotonicMs = 0n;
  unixMs = 1_000_000_000n;
  yields = 0;
  late = 0n;
  sample() {
    return { monotonicMs: this.monotonicMs, unixMs: this.unixMs };
  }
  step(ms: bigint) {
    this.monotonicMs += ms;
    this.unixMs += ms;
  }
  async waitUntil(due: bigint, signal: AbortSignal) {
    signal.throwIfAborted();
    this.step(due - this.monotonicMs + this.late);
  }
  async yield() {
    this.yields++;
  }
}

async function profile(t: TestContext) {
  const directory = await mkdtemp(join("dist", "s02b-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

function request(number: number, base: bigint, command: Command) {
  return {
    apiVersion: 1 as const,
    requestId: `ca4ee000-c5c0-4800-9000-${String(number).padStart(12, "0")}`,
    baseRevision: String(base),
    command,
  };
}

function published(update: HostUpdate) {
  assert.equal(update.kind, "published");
  return update.publication;
}

async function durable(path: string) {
  const { status } = await SaveStore.open(path);
  assert.equal(status.kind, "ready");
  return status.snapshot;
}

function chartAt(tick: bigint) {
  return advance(
    initialState(),
    tick,
    tutorialSchedule.filter((item) => item.tick <= tick),
  ).state;
}

const listen = { type: "listen" } as const;
const fit = { type: "fitReed" } as const;

test("command receipt, lost acknowledgement, stale fence and autonomous revision tolerance", async (t) => {
  const path = await profile(t);
  const clock = new Clock();
  let host = await DesktopAuthority.open(path, { clock });
  assert.equal(host.read(), null);
  assert.equal(published(await host.start()).view.revision, 1n);
  const req = request(1, 1n, listen);
  const pending = host.command(req);
  assert.equal((await host.command(request(2, 1n, fit))).reply.reason, "busy");
  const accepted = await pending;
  assert.equal(accepted.reply.committedRevision, 2n);
  assert.deepEqual(
    decodeCommandReplyDto(encodeWire(accepted.reply)),
    accepted.reply,
  );
  assert.equal(
    (await durable(path)).lastCommandBatch?.request.requestId,
    req.requestId,
  );

  // Discard the accepting service as if the durable commit outlived its ACK.
  host = await DesktopAuthority.open(path, { clock });
  assert.equal(published(await host.start()).view.revision, 3n);
  const duplicate = await host.command({
    ...req,
    requestId: req.requestId.toUpperCase(),
  });
  assert.equal(duplicate.reply.committedRevision, 2n);
  assert.equal(duplicate.publication, null);
  assert.equal(duplicate.reply.projection?.balances.echoes, 4_000_000n);
  assert.equal(
    (await host.command({ ...req, baseRevision: "2" })).reply.reason,
    "invalidRequest",
  );
  assert.equal(
    (await host.command({ ...req, command: fit })).reply.reason,
    "invalidRequest",
  );
  assert.equal(
    (await host.command(request(3, 1n, fit))).reply.reason,
    "staleRevision",
  );
  assert.equal(
    (await host.command(request(3, 99n, fit))).reply.reason,
    "staleRevision",
  );
  for (const [input, reason, id] of [
    [{ ...req, apiVersion: 2 }, "unsupportedApiVersion", req.requestId],
    [{ ...req, baseRevision: "01" }, "invalidRequest", req.requestId],
    [{ ...req, requestId: "bad" }, "invalidRequest", null],
  ] as const) {
    const { reply } = await host.command(input);
    assert.equal(reply.reason, reason);
    assert.equal(reply.requestId, id);
    assert.equal(reply.projection, null);
  }
  const rejected = await host.command(request(4, 2n, fit));
  assert.equal(rejected.reply.reason, "insufficientEchoes");
  assert.equal(
    (await durable(path)).lastCommandBatch?.request.requestId,
    req.requestId,
  );
  clock.step(14_749n);
  assert.equal(published(await host.poll()).view.revision, 3n);
  clock.step(1n);
  assert.equal(published(await host.poll()).view.revision, 4n);
  assert.equal((await durable(path)).commandFenceRevision, 2n);
  clock.step(1_000n);
  assert.equal(
    (await host.command(request(4, 2n, fit))).reply.status,
    "accepted",
  );
  assert.equal((await durable(path)).commandFenceRevision, 5n);
});

test("receipt is placed strictly after sampled boundary; stalls do not retroactively win auto", async (t) => {
  const path = await profile(t);
  const clock = new Clock();
  const host = await DesktopAuthority.open(path, { clock });
  await host.start();
  const chart = chartAt(spanTick);
  const input = join(path, "import.ctsave");
  await writeFile(
    input,
    encodeSave(
      {
        revision: 1n,
        commandFenceRevision: 1n,
        lastCommandBatch: null,
        savedAtUnixMs: 0n,
        carryMs: 0,
        state: chart,
      },
      "portable",
    ).bytes,
  );
  published(await host.importFile(input, async () => true));
  // Receipt on the exact affordable boundary goes to the next tick. The
  // overdue slot pays the Dispatcher before the manual command is evaluated.
  clock.step(18_000n);
  clock.late = 250n;
  const decision = await host.command(
    request(1, 2n, { type: "send", destination: "understep" }),
  );
  assert.equal(decision.reply.reason, "carrierBusy");
  assert.equal(decision.reply.projection?.tick, spanTick + 74n);
  assert.equal(decision.reply.projection?.carrier?.source, "dispatcher");
  assert.equal(decision.reply.projection?.carrier?.arrivalTick, spanTick + 96n);
});

test("cold replay caps once, yields in bounded batches, preserves carry and does not reset", async (t) => {
  const path = await profile(t);
  const clock = new Clock();
  const original = steadyUnderstepStart();
  const store = await SaveStore.open(path);
  await store.install({
    state: original,
    revision: 1n,
    commandFenceRevision: 1n,
    lastCommandBatch: null,
    savedAtUnixMs: clock.unixMs,
    carryMs: 199,
  });
  clock.unixMs += absenceCapMs + 10_000n;
  let host = await DesktopAuthority.open(path, { clock });
  const opening = host.start();
  assert.equal(host.read(), null);
  const replay = published(await opening);
  assert.deepEqual(replay.absence, {
    elapsedMs: absenceCapMs + 10_000n,
    creditedMs: absenceCapMs,
    discardedMs: 10_000n,
    echoChange: 0n,
    markChange: 33_599n,
    arrivals: { understep: 33_599n, windowline: 0n },
    nextGate: "proveDispatcher",
  });
  assert.equal(clock.yields, 65);
  assert.equal(replay.view.projection.carrier?.remainingTicks, 24n);
  assert.equal((await durable(path)).carryMs, 199);
  host = await DesktopAuthority.open(path, { clock });
  assert.equal(published(await host.start()).absence?.creditedMs, 0n);
  assert.equal(host.read()?.projection.balances.marks, 33_599n);
  clock.step(51n);
  assert.equal(
    published(await host.close()).view.projection.tick,
    original.tick + absenceCapMs / 250n + 1n,
  );
  assert.equal((await durable(path)).carryMs, 0);
});

test("suspend/rollback preserves UTC watermark, carry, duplicate-resume and silent behavior", async (t) => {
  const path = await profile(t);
  const clock = new Clock();
  const host = await DesktopAuthority.open(path, { clock });
  await host.start();
  clock.step(199n);
  published(await host.suspend());
  const before = await durable(path);
  assert.equal(before.carryMs, 199);
  clock.monotonicMs += 65_000n;
  clock.unixMs -= 500n;
  const resumed = published(await host.resume());
  assert.equal(resumed.absence?.creditedMs, 0n);
  assert.equal(resumed.view.projection.tick, 0n);
  assert.equal((await durable(path)).savedAtUnixMs, before.savedAtUnixMs);
  assert.equal((await host.resume()).kind, "idle");
  clock.step(51n);
  const online = published(await host.poll());
  assert.equal(online.view.projection.tick, 1n);
  assert.equal(online.view.projection.balances.echoes, 0n);
  await host.suspend();
  clock.unixMs = before.savedAtUnixMs + 501n;
  const gap = published(await host.resume());
  assert.equal(gap.absence?.creditedMs, 501n);
  assert.equal(gap.view.projection.tick, 3n);
  assert.equal((await durable(path)).carryMs, 1);
});

function fault() {
  return Object.assign(new Error("injected EIO"), { code: "EIO" });
}

function enteredBeforeCompletion<T>(
  entered: Promise<T>,
  operation: Promise<HostUpdate>,
): Promise<T> {
  return Promise.race([
    entered,
    operation.then(({ kind }) =>
      assert.fail(`Operation finished (${kind}) before reaching its test gate`),
    ),
  ]);
}

test("queued suspend and resume survive a paused startup checkpoint", async (t) => {
  const path = await profile(t);
  const clock = new Clock();
  const seed = await SaveStore.open(path);
  const state = chartAt(1060n);
  const seeded = await seed.install({
    state,
    revision: 1n,
    commandFenceRevision: 1n,
    lastCommandBatch: null,
    savedAtUnixMs: clock.unixMs,
    carryMs: 0,
  });
  assert.equal(seeded.kind, "committed");
  const entered = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  let writes = 0;
  const files: SaveFileSystem = {
    ...nodeSaveFiles,
    async rename(source, target) {
      if (++writes === 1) {
        entered.resolve();
        await release.promise;
      }
      await nodeSaveFiles.rename(source, target);
    },
  };
  const host = await DesktopAuthority.open(path, { clock, files });
  clock.step(250n);
  const startup = host.start();
  const pending = [startup];
  try {
    await enteredBeforeCompletion(entered.promise, startup);
    assert.equal(host.read(), null);
    clock.step(250n);
    const suspended = host.suspend();
    pending.push(suspended);
    // Monotonic delay while asleep is not online play; UTC advances only 750 ms.
    clock.monotonicMs += 10_000n;
    clock.unixMs += 750n;
    const resumed = host.resume();
    pending.push(resumed);
    assert.equal(
      (await host.command(request(1, 1n, listen))).reply.reason,
      "saveUnavailable",
    );
    release.resolve();
    const started = published(await startup);
    assert.equal(started.absence?.creditedMs, 250n);
    assert.equal(started.view.projection.tick, 1061n);
    assert.equal(published(await suspended).view.projection.tick, 1062n);
    const final = published(await resumed);
    assert.equal(final.absence?.creditedMs, 750n);
    assert.equal(final.view.projection.tick, 1065n);
    assert.equal(final.view.projection.journal.acknowledged, true);
    assert.equal(final.absence?.arrivals.windowline, 1n);
    assert.equal((await durable(path)).state.tick, 1065n);
    assert.equal((await host.resume()).kind, "idle");
  } finally {
    release.resolve();
    await Promise.allSettled(pending);
  }
});

test("a failed suspend flush replays from disk, not the already visible suffix", async (t) => {
  const path = await profile(t);
  const clock = new Clock();
  let fail = false;
  const files: SaveFileSystem = {
    ...nodeSaveFiles,
    async open(file, flags, mode) {
      if (fail && flags === "wx") throw fault();
      return nodeSaveFiles.open(file, flags, mode);
    },
  };
  const host = await DesktopAuthority.open(path, { clock, files });
  await host.start();
  await host.command(request(1, 1n, listen));
  clock.step(500n);
  assert.equal(published(await host.poll()).view.projection.tick, 3n);
  fail = true;
  assert.equal((await host.suspend()).kind, "saveUnavailable");
  assert.equal(host.phase, "suspended");
  assert.equal((await durable(path)).state.tick, 1n);
  clock.step(250n);
  assert.equal((await host.resume()).kind, "saveUnavailable");
  assert.equal(host.read()?.projection.tick, 3n);
  fail = false;
  const resumed = published(await host.resume());
  assert.equal(resumed.absence?.creditedMs, 750n);
  assert.equal(resumed.view.projection.tick, 4n);
  assert.equal(resumed.view.projection.balances.echoes, 4_375_000n);
  assert.equal((await host.resume()).kind, "idle");
});

test("final proof, totals and acknowledgement publish together; uncertain outcomes never leak", async (t) => {
  for (const variant of ["definite", "reconciled", "recovery"] as const) {
    const parent = await profile(t);
    const path = join(parent, "locked");
    await mkdir(path);
    const clock = new Clock();
    const seed = await SaveStore.open(path);
    const state = chartAt(1064n);
    await seed.install({
      state,
      revision: 1n,
      commandFenceRevision: 1n,
      lastCommandBatch: null,
      savedAtUnixMs: clock.unixMs,
      carryMs: 0,
    });
    let armed = false;
    let changed = false;
    const files: SaveFileSystem = {
      ...nodeSaveFiles,
      async open(file, flags, mode) {
        if (armed && variant === "definite" && flags === "wx") throw fault();
        if (changed && variant === "recovery" && typeof flags === "number")
          throw fault();
        return nodeSaveFiles.open(file, flags, mode);
      },
      async rename(source, target) {
        await nodeSaveFiles.rename(source, target);
        if (armed && variant !== "definite") {
          changed = true;
          throw fault();
        }
      },
    };
    const host = await DesktopAuthority.open(path, { clock, files });
    await host.start();
    armed = true;
    clock.step(250n);
    const update = await host.poll();
    if (variant === "reconciled") {
      const final = published(update);
      assert.deepEqual(
        final.milestones.map(({ type }) => type),
        ["dispatcherProof", "chapterAcknowledged"],
      );
      assert.equal(final.view.projection.journal.acknowledged, true);
      assert.equal(
        final.view.projection.arrivals.windowline,
        state.arrivals.windowline + 1n,
      );
      assert.equal((await durable(path)).state.proof.windowline, true);
      assert.deepEqual(published(await host.poll()).milestones, []);
    } else {
      assert.equal(
        update.kind,
        variant === "recovery" ? "recovery" : "saveUnavailable",
      );
      assert.equal(host.read()?.projection.journal.acknowledged, false);
      assert.equal(
        host.read()?.projection.arrivals.windowline,
        state.arrivals.windowline,
      );
      if (variant === "definite") {
        assert.equal((await durable(path)).state.proof.windowline, false);
        armed = false;
        assert.equal(
          published(await host.poll()).view.projection.journal.acknowledged,
          true,
        );
      } else {
        assert.equal(host.phase, "recovery");
        assert.equal(
          (await host.command(request(1, 2n, listen))).reply.reason,
          "saveUnavailable",
        );
        assert.equal((await durable(path)).state.proof.windowline, true);
      }
    }
  }
});

test("import holds the foreground, confirms inspected bytes, and resets local clock/fence", async (t) => {
  const path = await profile(t);
  const clock = new Clock();
  const host = await DesktopAuthority.open(path, { clock });
  await host.start();
  const accepted = await host.command(request(1, 1n, listen));
  assert.equal(accepted.reply.status, "accepted");
  const input = join(path, "external.ctsave");
  const state = chartAt(spanTick);
  const bytes = encodeSave(
    {
      state,
      revision: 8n,
      commandFenceRevision: 8n,
      lastCommandBatch: null,
      savedAtUnixMs: 1n,
      carryMs: 177,
    },
    "portable",
  ).bytes;
  await writeFile(input, bytes);
  assert.equal(
    (await host.importFile(input, async () => false)).kind,
    "cancelled",
  );
  assert.equal((await durable(path)).revision, 2n);
  const entered = Promise.withResolvers<void>();
  const confirm = Promise.withResolvers<boolean>();
  const importing = host.importFile(input, async () => {
    entered.resolve();
    return confirm.promise;
  });
  try {
    await enteredBeforeCompletion(entered.promise, importing);
    clock.step(16_249n);
    assert.equal((await host.poll()).kind, "busy");
    assert.equal(
      (await host.command(request(2, 2n, fit))).reply.reason,
      "busy",
    );
    await writeFile(input, "replaced after inspection");
    confirm.resolve(true);
    assert.equal(published(await importing).view.projection.tick, state.tick);
  } finally {
    confirm.resolve(false);
    await Promise.allSettled([importing]);
  }
  const newSave = await durable(path);
  assert.equal(newSave.revision, 3n);
  assert.equal(newSave.commandFenceRevision, 3n);
  assert.equal(newSave.lastCommandBatch, null);
  assert.equal(newSave.savedAtUnixMs, clock.unixMs);
  assert.equal(newSave.carryMs, 0);
  assert.deepEqual(newSave.state, state);
  assert.equal(
    (await host.command(request(1, 1n, listen))).reply.reason,
    "staleRevision",
  );
  const exported = join(path, "exported.ctsave");
  assert.equal((await host.exportFile(exported)).kind, "idle");
  assert.deepEqual(
    await readFile(exported),
    encodeSave(newSave, "portable").bytes,
  );

  // Suspend cancels a pending decision even if the dialog never settles.
  await writeFile(input, bytes);
  const waiting = Promise.withResolvers<AbortSignal>();
  const late = Promise.withResolvers<boolean>();
  const interrupted = host.importFile(input, async (_value, signal) => {
    waiting.resolve(signal);
    return late.promise;
  });
  try {
    const signal = await enteredBeforeCompletion(waiting.promise, interrupted);
    published(await host.suspend());
    assert.equal(signal.aborted, true);
    assert.equal((await interrupted).kind, "cancelled");
    late.resolve(true);
    assert.equal((await durable(path)).commandFenceRevision, 3n);
  } finally {
    late.resolve(false);
    await Promise.allSettled([interrupted]);
  }
});
