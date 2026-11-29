import { parseArgs } from "node:util";
import {
  advance,
  beginAdvance,
  initialState,
  project,
  TICKS_PER_SECOND,
} from "../core/simulation.js";
import type {
  AdvanceContinuation,
  Carrier,
  CommandOutcome,
  Destination,
  DomainEvent,
  ScheduledCommand,
  State,
} from "../core/simulation.js";

const listenTick = 1n;
export const spanTick = listenTick + 196n * TICKS_PER_SECOND;

export const tutorialSchedule: readonly ScheduledCommand[] = [
  { tick: listenTick, command: { type: "listen" } },
  { tick: 65n, command: { type: "fitReed" } },
  { tick: 137n, command: { type: "send", destination: "understep" } },
  { tick: 249n, command: { type: "send", destination: "windowline" } },
  { tick: 345n, command: { type: "send", destination: "understep" } },
  { tick: 369n, command: { type: "pressStencil" } },
  { tick: 465n, command: { type: "fitReed" } },
  { tick: 465n, command: { type: "setDispatch", mode: "repeatWindowline" } },
  { tick: spanTick, command: { type: "pressStencil" } },
  { tick: spanTick, command: { type: "soundSpan" } },
  { tick: spanTick, command: { type: "setDispatch", mode: "favorWindowline" } },
];

interface TraceBoundary {
  readonly tick: bigint;
  readonly arrivals: readonly Destination[];
  readonly events: readonly DomainEvent[];
  readonly commands: readonly CommandOutcome[];
  readonly launch: Carrier | null;
}

export function runTutorial(seconds: bigint) {
  const elapsedTicks = seconds * TICKS_PER_SECOND;
  const target = listenTick + elapsedTicks;
  let state = initialState();
  let resume: AdvanceContinuation | null = beginAdvance(
    state,
    target,
    tutorialSchedule.filter(({ tick }) => tick <= target),
  );
  const trace: TraceBoundary[] = [];
  let followCalls = true;
  while (resume !== null) {
    const step = resume(followCalls ? 1 : undefined);
    const after = step.state;
    if (followCalls) {
      const arrivals: Destination[] = [];
      if (step.rollup.understep.arrivals !== 0n) arrivals.push("understep");
      if (step.rollup.windowline.arrivals !== 0n) arrivals.push("windowline");
      const newCall = after.carrier;
      const launch =
        newCall !== null && newCall.arrivalTick !== state.carrier?.arrivalTick
          ? { ...newCall, arrivalTick: newCall.arrivalTick - listenTick }
          : null;
      if (
        arrivals.length ||
        step.events.length ||
        step.outcomes.length ||
        launch
      ) {
        trace.push({
          tick: after.tick - listenTick,
          arrivals,
          events: step.events.map((event) => ({
            ...event,
            tick: event.tick - listenTick,
          })),
          commands: step.outcomes.map((outcome) => ({
            ...outcome,
            tick: outcome.tick - listenTick,
          })),
          launch,
        });
      }
      followCalls = !(after.proof.understep && after.proof.windowline);
    }
    state = after;
    resume = step.continuation;
  }
  return { scenario: "tutorial", elapsedTicks, trace, end: project(state) };
}

export function steadyUnderstepStart(): State {
  const chartCommands = tutorialSchedule.filter(
    ({ tick, command }) => tick !== spanTick || command.type !== "setDispatch",
  );
  return advance(initialState(), spanTick, [
    ...chartCommands,
    {
      tick: spanTick,
      command: { type: "setDispatch", mode: "favorUnderstep" },
    },
  ]).state;
}

export function runSteadyUnderstep(seconds: bigint) {
  const start = steadyUnderstepStart();
  const elapsedTicks = seconds * TICKS_PER_SECOND;
  const step = advance(start, start.tick + elapsedTicks, []);
  return {
    scenario: "steady-understep",
    elapsedTicks,
    events: step.events.map(({ tick, ...event }) => ({
      tick: tick - start.tick,
      ...event,
    })),
    rollup: step.rollup,
    end: project(step.state),
  };
}

function main(): void {
  const { values } = parseArgs({
    options: { scenario: { type: "string" }, seconds: { type: "string" } },
  });
  const { scenario, seconds } = values;
  if (
    (scenario !== "tutorial" && scenario !== "steady-understep") ||
    seconds === undefined ||
    !/^(0|[1-9]\d*)$/u.test(seconds)
  ) {
    throw new Error(
      "Usage: pace --scenario tutorial|steady-understep --seconds <whole seconds>",
    );
  }
  const duration = BigInt(seconds);
  const result =
    scenario === "tutorial"
      ? runTutorial(duration)
      : runSteadyUnderstep(duration);
  process.stdout.write(
    `${JSON.stringify(
      result,
      (_key, value: unknown) =>
        typeof value === "bigint" ? String(value) : value,
      2,
    )}\n`,
  );
}

if (import.meta.main) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : error}\n`);
    process.exitCode = 1;
  }
}
