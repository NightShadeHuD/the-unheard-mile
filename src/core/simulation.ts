export const TICKS_PER_SECOND = 4n;
export const ECHO_SUBUNITS = 1_000_000n;
export const MAX_SLICE_BOUNDARIES = 1_024;
export const SPAN_CHART = "Understep–Windowline Span Chart";

export type Destination = "understep" | "windowline";
export type DispatchMode =
  | "off"
  | "repeatUnderstep"
  | "repeatWindowline"
  | "favorUnderstep"
  | "favorWindowline";
export type LaunchSource = "manual" | "repeat" | "dispatcher";

export type Command =
  | { readonly type: "listen" }
  | { readonly type: "fitReed" }
  | { readonly type: "send"; readonly destination: Destination }
  | { readonly type: "setDispatch"; readonly mode: DispatchMode }
  | { readonly type: "pressStencil" }
  | { readonly type: "soundSpan" };

export interface ScheduledCommand {
  readonly tick: bigint;
  readonly command: Command;
}

export type RejectionReason =
  | "alreadyApplied"
  | "locked"
  | "carrierBusy"
  | "insufficientEchoes"
  | "insufficientMarks"
  | "insufficientStencils";

export type CommandOutcome = ScheduledCommand &
  (
    | { readonly status: "accepted"; readonly reason: null }
    | { readonly status: "rejected"; readonly reason: RejectionReason }
  );

type PerDestination<T> = Readonly<Record<Destination, T>>;

export interface Carrier {
  readonly destination: Destination;
  readonly arrivalTick: bigint;
  readonly source: LaunchSource;
}

export interface State {
  readonly tick: bigint;
  readonly echoes: bigint;
  readonly marks: bigint;
  readonly stencils: bigint;
  readonly listening: boolean;
  readonly reedFitted: boolean;
  readonly carrier: Carrier | null;
  readonly dispatch: DispatchMode;
  readonly fallbackUsed: boolean;
  readonly chart: typeof SPAN_CHART | null;
  readonly arrivals: PerDestination<bigint>;
  readonly proof: PerDestination<boolean>;
}

export type DomainEvent = { readonly tick: bigint } & (
  | { readonly type: "receiverStarted" }
  | { readonly type: "reedFirstFitted" }
  | { readonly type: "destinationHeard"; readonly destination: Destination }
  | { readonly type: "stencilStored"; readonly stencils: bigint }
  | { readonly type: "spanSounded"; readonly chart: typeof SPAN_CHART }
  | { readonly type: "dispatcherProof"; readonly destination: Destination }
  | { readonly type: "chapterAcknowledged" }
);

export type Rollup = PerDestination<{
  readonly arrivals: bigint;
  readonly marks: bigint;
}>;

export interface Transition {
  readonly state: State;
  readonly outcomes: readonly CommandOutcome[];
  readonly events: readonly DomainEvent[];
  readonly rollup: Rollup;
}

export type AdvanceContinuation = (maxBoundaries?: number) => AdvanceSlice;

export interface AdvanceSlice extends Transition {
  readonly boundaries: number;
  readonly continuation: AdvanceContinuation | null;
}

interface Route {
  readonly echoCost: bigint;
  readonly travelTicks: bigint;
  readonly marks: bigint;
}

const routes: PerDestination<Route> = Object.freeze({
  understep: Object.freeze({
    echoCost: 18n * ECHO_SUBUNITS,
    travelTicks: 24n,
    marks: 1n,
  }),
  windowline: Object.freeze({
    echoCost: 28n * ECHO_SUBUNITS,
    travelTicks: 96n,
    marks: 2n,
  }),
});

const reedCost = 12n * ECHO_SUBUNITS;
const marksForStencil = 4n;
const stencilsForSpan = 2n;
const dispatchModes = {
  off: null,
  repeatUnderstep: "understep",
  repeatWindowline: "windowline",
  favorUnderstep: "understep",
  favorWindowline: "windowline",
} as const satisfies Record<DispatchMode, Destination | null>;

function otherBank(destination: Destination): Destination {
  return destination === "understep" ? "windowline" : "understep";
}

function isFavor(mode: DispatchMode): boolean {
  return mode === "favorUnderstep" || mode === "favorWindowline";
}

function echoRate(state: State): bigint {
  return state.reedFitted ? 250_000n : state.listening ? 125_000n : 0n;
}

function ticksForEchoes(shortfall: bigint, rate: bigint): bigint {
  return shortfall <= 0n ? 0n : (shortfall + rate - 1n) / rate;
}

export function initialState(): State {
  return {
    tick: 0n,
    echoes: 0n,
    marks: 0n,
    stencils: 0n,
    listening: false,
    reedFitted: false,
    carrier: null,
    dispatch: "off",
    fallbackUsed: false,
    chart: null,
    arrivals: { understep: 0n, windowline: 0n },
    proof: { understep: false, windowline: false },
  };
}

function atStencilGate(state: State, marks = state.marks): boolean {
  return state.chart === null && marks >= marksForStencil;
}

function listenReason(state: State): RejectionReason | null {
  return state.listening ? "alreadyApplied" : null;
}

function reedReason(state: State): RejectionReason | null {
  if (!state.listening) return "locked";
  if (state.reedFitted) return "alreadyApplied";
  return state.echoes < reedCost ? "insufficientEchoes" : null;
}

function sendReason(
  state: State,
  destination: Destination,
): RejectionReason | null {
  if (!state.reedFitted || atStencilGate(state)) return "locked";
  if (state.chart === null) {
    if (state.arrivals.understep === 0n && destination !== "understep") {
      return "locked";
    }
    if (
      state.arrivals.understep > 0n &&
      state.arrivals.windowline === 0n &&
      destination !== "windowline"
    ) {
      return "locked";
    }
  }
  if (state.carrier !== null) return "carrierBusy";
  return state.echoes < routes[destination].echoCost
    ? "insufficientEchoes"
    : null;
}

function dispatchReason(
  state: State,
  mode: DispatchMode,
): RejectionReason | null {
  if (state.dispatch === mode) return "alreadyApplied";
  if (mode === "off") return null;
  if (!state.reedFitted) return "locked";
  if (state.chart !== null) return isFavor(mode) ? null : "locked";
  return state.stencils > 0n && !isFavor(mode) ? null : "locked";
}

function stencilReason(state: State): RejectionReason | null {
  if (state.chart !== null) return "locked";
  if (state.carrier !== null) return "carrierBusy";
  return atStencilGate(state) ? null : "insufficientMarks";
}

function spanReason(state: State): RejectionReason | null {
  if (state.chart !== null) return "alreadyApplied";
  if (state.carrier !== null) return "carrierBusy";
  return state.stencils < stencilsForSpan ? "insufficientStencils" : null;
}

function rejection(state: State, command: Command): RejectionReason | null {
  switch (command.type) {
    case "listen":
      return listenReason(state);
    case "fitReed":
      return reedReason(state);
    case "send":
      return sendReason(state, command.destination);
    case "setDispatch":
      return dispatchReason(state, command.mode);
    case "pressStencil":
      return stencilReason(state);
    case "soundSpan":
      return spanReason(state);
  }
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type WorkingState = Mutable<State> & {
  arrivals: Mutable<State["arrivals"]>;
  proof: Mutable<State["proof"]>;
};

function launch(
  state: WorkingState,
  destination: Destination,
  source: LaunchSource,
): void {
  const route = routes[destination];
  state.echoes -= route.echoCost;
  state.carrier = {
    destination,
    arrivalTick: state.tick + route.travelTicks,
    source,
  };
}

function settleArrival(state: WorkingState, events: DomainEvent[]): void {
  const call = state.carrier;
  if (call === null || call.arrivalTick !== state.tick) return;
  const { destination, source } = call;
  state.carrier = null;
  state.marks += routes[destination].marks;
  state.arrivals[destination] += 1n;
  const tick = state.tick;
  if (state.arrivals[destination] === 1n) {
    events.push({ tick, type: "destinationHeard", destination });
  }
  if (source === "dispatcher" && !state.proof[destination]) {
    state.proof[destination] = true;
    events.push({ tick, type: "dispatcherProof", destination });
    if (state.proof[otherBank(destination)]) {
      events.push({ tick, type: "chapterAcknowledged" });
    }
  }
}

function clearWorkingPass(state: WorkingState): void {
  state.echoes = 0n;
  state.marks = 0n;
  state.reedFitted = false;
  state.dispatch = "off";
  state.fallbackUsed = false;
}

function applyAccepted(
  state: WorkingState,
  command: Command,
  events: DomainEvent[],
): void {
  const tick = state.tick;
  switch (command.type) {
    case "listen":
      state.listening = true;
      state.echoes += 4n * ECHO_SUBUNITS;
      events.push({ tick, type: "receiverStarted" });
      break;
    case "fitReed":
      state.echoes -= reedCost;
      state.reedFitted = true;
      if (state.stencils === 0n) events.push({ tick, type: "reedFirstFitted" });
      break;
    case "send":
      launch(state, command.destination, "manual");
      break;
    case "setDispatch":
      state.dispatch = command.mode;
      state.fallbackUsed = false;
      break;
    case "pressStencil":
      clearWorkingPass(state);
      state.stencils += 1n;
      events.push({ tick, type: "stencilStored", stencils: state.stencils });
      break;
    case "soundSpan":
      clearWorkingPass(state);
      state.stencils = 0n;
      state.chart = SPAN_CHART;
      state.reedFitted = true;
      events.push({ tick, type: "spanSounded", chart: SPAN_CHART });
      break;
  }
}

// Repeat is first available after both banks have been heard. Favor is only
// available after the Chart, so every active rule has both routes available.
function preferredBank(state: State, marks: bigint): Destination | null {
  return !state.reedFitted || atStencilGate(state, marks)
    ? null
    : dispatchModes[state.dispatch];
}

function canFallback(state: State): boolean {
  return isFavor(state.dispatch) && !state.fallbackUsed;
}

function chooseBank(
  state: State,
  preferred: Destination,
  echoes: bigint,
): Destination | null {
  if (echoes >= routes[preferred].echoCost) return preferred;
  const fallback = otherBank(preferred);
  return canFallback(state) && echoes >= routes[fallback].echoCost
    ? fallback
    : null;
}

function dispatchDelay(state: State, preferred: Destination): bigint {
  const preferredCost = routes[preferred].echoCost;
  const fallbackCost = routes[otherBank(preferred)].echoCost;
  const cost =
    fallbackCost < preferredCost && canFallback(state)
      ? fallbackCost
      : preferredCost;
  return ticksForEchoes(cost - state.echoes, echoRate(state));
}

function evaluateAutomation(state: WorkingState): void {
  if (state.carrier !== null) return;
  const preferred = preferredBank(state, state.marks);
  if (preferred === null) return;
  const destination = chooseBank(state, preferred, state.echoes);
  if (destination === null) return;
  const favor = isFavor(state.dispatch);
  if (favor) state.fallbackUsed = destination !== preferred;
  launch(state, destination, favor ? "dispatcher" : "repeat");
}

function validCommand(value: unknown): boolean {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    !("type" in value) ||
    !Object.hasOwn(value, "type")
  ) {
    return false;
  }
  const keys = Object.keys(value).length;
  switch (value.type) {
    case "listen":
    case "fitReed":
    case "pressStencil":
    case "soundSpan":
      return keys === 1;
    case "send":
      return (
        keys === 2 &&
        "destination" in value &&
        Object.hasOwn(value, "destination") &&
        (value.destination === "understep" ||
          value.destination === "windowline")
      );
    case "setDispatch":
      return (
        keys === 2 &&
        "mode" in value &&
        Object.hasOwn(value, "mode") &&
        typeof value.mode === "string" &&
        Object.hasOwn(dispatchModes, value.mode)
      );
    default:
      return false;
  }
}

function validateSchedule(
  fromTick: bigint,
  toTick: bigint,
  commands: readonly ScheduledCommand[],
): void {
  if (typeof toTick !== "bigint" || !Array.isArray(commands)) {
    throw new TypeError("Expected a bigint target and a command array");
  }
  if (toTick < fromTick) throw new RangeError("Target precedes the state tick");
  let previous = fromTick;
  for (const entry of commands as readonly unknown[]) {
    if (
      typeof entry !== "object" ||
      entry === null ||
      Array.isArray(entry) ||
      Object.keys(entry).length !== 2 ||
      !("tick" in entry) ||
      !Object.hasOwn(entry, "tick") ||
      typeof entry.tick !== "bigint" ||
      !("command" in entry) ||
      !Object.hasOwn(entry, "command") ||
      !validCommand(entry.command)
    ) {
      throw new TypeError("Malformed scheduled command");
    }
    if (
      entry.tick <= fromTick ||
      entry.tick < previous ||
      entry.tick > toTick
    ) {
      throw new RangeError(
        "Command ticks must be sorted in (state.tick, toTick]",
      );
    }
    previous = entry.tick;
  }
}

function run(
  input: State,
  toTick: bigint,
  commands: readonly ScheduledCommand[],
  nextCommand: number,
  maxBoundaries: number,
) {
  const state: WorkingState = {
    ...input,
    arrivals: { ...input.arrivals },
    proof: { ...input.proof },
  };
  const events: DomainEvent[] = [];
  const outcomes: CommandOutcome[] = [];
  let boundaries = 0;
  while (state.tick < toTick && boundaries < maxBoundaries) {
    let next = toTick;
    const commandTick = commands[nextCommand]?.tick;
    if (commandTick !== undefined && commandTick < next) next = commandTick;
    if (state.carrier !== null) {
      if (state.carrier.arrivalTick < next) next = state.carrier.arrivalTick;
    } else {
      const preferred = preferredBank(state, state.marks);
      if (preferred !== null) {
        const wait = dispatchDelay(state, preferred);
        const affordable = state.tick + (wait > 0n ? wait : 1n);
        if (affordable < next) next = affordable;
      }
    }

    state.echoes += echoRate(state) * (next - state.tick);
    state.tick = next;
    settleArrival(state, events);
    for (let entry = commands[nextCommand]; entry?.tick === next; ) {
      const { command } = entry;
      const reason = rejection(state, command);
      if (reason === null) {
        applyAccepted(state, command, events);
        outcomes.push({ ...entry, status: "accepted", reason });
      } else {
        outcomes.push({ ...entry, status: "rejected", reason });
      }
      entry = commands[++nextCommand];
    }
    evaluateAutomation(state);
    boundaries += 1;
  }
  const understep = state.arrivals.understep - input.arrivals.understep;
  const windowline = state.arrivals.windowline - input.arrivals.windowline;
  const transition: Transition = {
    state: boundaries === 0 ? input : state,
    outcomes,
    events,
    rollup: {
      understep: {
        arrivals: understep,
        marks: understep * routes.understep.marks,
      },
      windowline: {
        arrivals: windowline,
        marks: windowline * routes.windowline.marks,
      },
    },
  };
  return { transition, boundaries, nextCommand };
}

export function advance(
  state: State,
  toTick: bigint,
  commands: readonly ScheduledCommand[],
): Transition {
  validateSchedule(state.tick, toTick, commands);
  return run(state, toTick, commands, 0, Infinity).transition;
}

function continueFrom(
  state: State,
  toTick: bigint,
  commands: readonly ScheduledCommand[],
  offset: number,
): AdvanceContinuation {
  return (maxBoundaries = MAX_SLICE_BOUNDARIES) => {
    if (
      !Number.isInteger(maxBoundaries) ||
      maxBoundaries < 1 ||
      maxBoundaries > MAX_SLICE_BOUNDARIES
    ) {
      throw new RangeError("Slice limit must be an integer from 1 to 1024");
    }
    const { transition, boundaries, nextCommand } = run(
      state,
      toTick,
      commands,
      offset,
      maxBoundaries,
    );
    return {
      ...transition,
      boundaries,
      continuation:
        transition.state.tick === toTick
          ? null
          : continueFrom(transition.state, toTick, commands, nextCommand),
    };
  };
}

// Keep the readonly state and schedule stable for the lifetime of the cursor.
// A boundary is atomic, including all human commands tied at that tick.
export function beginAdvance(
  state: State,
  toTick: bigint,
  commands: readonly ScheduledCommand[],
): AdvanceContinuation {
  validateSchedule(state.tick, toTick, commands);
  return continueFrom(state, toTick, commands, 0);
}

export interface Eligibility {
  readonly reason: RejectionReason | null;
  readonly shortfall: {
    readonly resource: "echoes" | "marks" | "stencils";
    readonly amount: bigint;
  } | null;
  readonly remainingTicks: bigint | null;
}

function eligibility(
  state: State,
  reason: RejectionReason | null,
  echoCost = 0n,
): Eligibility {
  switch (reason) {
    case "insufficientEchoes": {
      const amount = echoCost - state.echoes;
      return {
        reason,
        shortfall: { resource: "echoes", amount },
        remainingTicks: ticksForEchoes(amount, echoRate(state)),
      };
    }
    case "insufficientMarks":
      return {
        reason,
        shortfall: { resource: "marks", amount: marksForStencil - state.marks },
        remainingTicks: null,
      };
    case "insufficientStencils":
      return {
        reason,
        shortfall: {
          resource: "stencils",
          amount: stencilsForSpan - state.stencils,
        },
        remainingTicks: null,
      };
    default:
      return {
        reason,
        shortfall: null,
        remainingTicks:
          reason === null
            ? 0n
            : reason === "carrierBusy" && state.carrier !== null
              ? state.carrier.arrivalTick - state.tick
              : null,
      };
  }
}

interface DispatchForecast {
  readonly destination: Destination;
  readonly remainingTicks: bigint;
}

function forecastDispatch(state: State): DispatchForecast | null {
  const pending = state.carrier;
  const marks =
    state.marks + (pending ? routes[pending.destination].marks : 0n);
  const preferred = preferredBank(state, marks);
  if (preferred === null) return null;
  const freeIn = pending === null ? 1n : pending.arrivalTick - state.tick;
  const affordableIn = dispatchDelay(state, preferred);
  const remainingTicks = freeIn > affordableIn ? freeIn : affordableIn;
  const destination = chooseBank(
    state,
    preferred,
    state.echoes + echoRate(state) * remainingTicks,
  );
  return destination === null ? null : { destination, remainingTicks };
}

export type TutorialStage =
  | "answerMara"
  | "fitReed"
  | "sendUnderstep"
  | "sendWindowline"
  | "earnStencil"
  | "pressStencil"
  | "repeatDispatch"
  | "soundSpan"
  | "proveDispatcher"
  | "complete";

function tutorialStage(state: State, acknowledged: boolean): TutorialStage {
  if (state.chart !== null)
    return acknowledged ? "complete" : "proveDispatcher";
  if (!state.listening) return "answerMara";
  if (state.stencils >= stencilsForSpan) return "soundSpan";
  if (!state.reedFitted) return "fitReed";
  if (state.arrivals.understep === 0n) return "sendUnderstep";
  if (state.arrivals.windowline === 0n) return "sendWindowline";
  if (atStencilGate(state)) return "pressStencil";
  return state.stencils === 0n ? "earnStencil" : "repeatDispatch";
}

interface Journal {
  readonly answeredMara: boolean;
  readonly heardUnderstep: boolean;
  readonly heardWindowline: boolean;
  readonly stencilStored: boolean;
  readonly chart: State["chart"];
  readonly acknowledged: boolean;
}

interface WorkingBalances {
  readonly echoes: bigint;
  readonly marks: bigint;
  readonly reedFitted: boolean;
  readonly dispatch: DispatchMode;
}

export interface Projection {
  readonly tick: bigint;
  readonly balances: WorkingBalances & { readonly stencils: bigint };
  readonly echoRate: bigint;
  readonly reedCost: bigint;
  readonly routes: PerDestination<Route>;
  readonly arrivals: State["arrivals"];
  readonly journal: Journal;
  readonly tutorial: TutorialStage;
  readonly carrier: (Carrier & { readonly remainingTicks: bigint }) | null;
  readonly dispatch: {
    readonly fallbackUsed: boolean;
    readonly next: DispatchForecast | null;
  };
  readonly proof: {
    readonly delivered: State["proof"];
    readonly missing: readonly {
      readonly destination: Destination;
      readonly favor: "favorUnderstep" | "favorWindowline";
    }[];
  };
  readonly moves: {
    readonly listen: Eligibility;
    readonly fitReed: Eligibility;
    readonly send: PerDestination<Eligibility>;
    readonly setDispatch: Readonly<Record<DispatchMode, Eligibility>>;
    readonly pressStencil: Eligibility;
    readonly soundSpan: Eligibility;
  };
  readonly previews: {
    readonly pressStencil: {
      readonly keep: {
        readonly journal: Journal;
        readonly listening: boolean;
        readonly stencils: bigint;
      };
      readonly exchange: WorkingBalances;
      readonly gain: { readonly stencils: bigint };
    } | null;
    readonly soundSpan: {
      readonly keep: { readonly journal: Journal; readonly listening: boolean };
      readonly exchange: WorkingBalances & { readonly stencils: bigint };
      readonly gain: {
        readonly chart: typeof SPAN_CHART;
        readonly reedFitted: true;
      };
      readonly routes: PerDestination<Route>;
    } | null;
  };
}

export function project(state: State): Projection {
  const { tick, listening, carrier, stencils, chart } = state;
  const acknowledged = state.proof.understep && state.proof.windowline;
  const journal: Journal = {
    answeredMara: listening,
    heardUnderstep: state.arrivals.understep > 0n,
    heardWindowline: state.arrivals.windowline > 0n,
    stencilStored: stencils > 0n || chart !== null,
    chart,
    acknowledged,
  };
  const working: WorkingBalances = {
    echoes: state.echoes,
    marks: state.marks,
    reedFitted: state.reedFitted,
    dispatch: state.dispatch,
  };
  const balances = { ...working, stencils };
  const missing: Projection["proof"]["missing"][number][] = [];
  if (chart !== null) {
    if (!state.proof.understep) {
      missing.push({ destination: "understep", favor: "favorUnderstep" });
    }
    if (!state.proof.windowline) {
      missing.push({ destination: "windowline", favor: "favorWindowline" });
    }
  }
  return {
    tick,
    balances,
    echoRate: echoRate(state),
    reedCost,
    routes,
    arrivals: state.arrivals,
    journal,
    tutorial: tutorialStage(state, acknowledged),
    carrier:
      carrier === null
        ? null
        : { ...carrier, remainingTicks: carrier.arrivalTick - tick },
    dispatch: {
      fallbackUsed: state.fallbackUsed,
      next: forecastDispatch(state),
    },
    proof: { delivered: state.proof, missing },
    moves: {
      listen: eligibility(state, listenReason(state)),
      fitReed: eligibility(state, reedReason(state), reedCost),
      send: {
        understep: eligibility(
          state,
          sendReason(state, "understep"),
          routes.understep.echoCost,
        ),
        windowline: eligibility(
          state,
          sendReason(state, "windowline"),
          routes.windowline.echoCost,
        ),
      },
      setDispatch: {
        off: eligibility(state, dispatchReason(state, "off")),
        repeatUnderstep: eligibility(
          state,
          dispatchReason(state, "repeatUnderstep"),
        ),
        repeatWindowline: eligibility(
          state,
          dispatchReason(state, "repeatWindowline"),
        ),
        favorUnderstep: eligibility(
          state,
          dispatchReason(state, "favorUnderstep"),
        ),
        favorWindowline: eligibility(
          state,
          dispatchReason(state, "favorWindowline"),
        ),
      },
      pressStencil: eligibility(state, stencilReason(state)),
      soundSpan: eligibility(state, spanReason(state)),
    },
    previews: {
      pressStencil:
        chart === null
          ? {
              keep: { journal, listening, stencils },
              exchange: working,
              gain: { stencils: 1n },
            }
          : null,
      soundSpan:
        chart === null
          ? {
              keep: { journal, listening },
              exchange: balances,
              gain: { chart: SPAN_CHART, reedFitted: true },
              routes,
            }
          : null,
    },
  };
}
