import assert from "node:assert/strict";
import { test } from "node:test";
import { advance, beginAdvance, initialState } from "../src/core/simulation.js";
import type {
  AdvanceContinuation,
  Command,
  CommandOutcome,
  Destination,
  DomainEvent,
  LaunchSource,
  RejectionReason,
  ScheduledCommand,
  State,
  Transition,
} from "../src/core/simulation.js";
import { tutorialSchedule } from "../src/tools/pacing.js";

// Reference interpreter: no event jumps and no imported economy or predicates.
function slow(
  input: State,
  target: bigint,
  schedule: readonly ScheduledCommand[],
): Transition {
  const s = {
    ...input,
    arrivals: { ...input.arrivals },
    proof: { ...input.proof },
  };
  const events: DomainEvent[] = [];
  const outcomes: CommandOutcome[] = [];
  const totals = {
    understep: { arrivals: 0n, marks: 0n },
    windowline: { arrivals: 0n, marks: 0n },
  };
  const fees = { understep: 18_000_000n, windowline: 28_000_000n };
  const transit = { understep: 24n, windowline: 96n };
  function pay(destination: Destination, source: LaunchSource): void {
    s.echoes -= fees[destination];
    s.carrier = {
      destination,
      source,
      arrivalTick: s.tick + transit[destination],
    };
  }

  let offset = 0;
  for (let now = s.tick + 1n; now <= target; now++) {
    if (s.listening) s.echoes += s.reedFitted ? 250_000n : 125_000n;
    s.tick = now;
    if (s.carrier?.arrivalTick === now) {
      const { destination: bank, source } = s.carrier;
      const yieldMarks = bank === "understep" ? 1n : 2n;
      s.marks += yieldMarks;
      if (s.arrivals[bank] === 0n) {
        events.push({ tick: now, type: "destinationHeard", destination: bank });
      }
      s.arrivals[bank]++;
      totals[bank].arrivals++;
      totals[bank].marks += yieldMarks;
      s.carrier = null;
      if (source === "dispatcher" && s.proof[bank] === false) {
        s.proof[bank] = true;
        events.push({ tick: now, type: "dispatcherProof", destination: bank });
        if (s.proof.windowline && s.proof.understep) {
          events.push({ tick: now, type: "chapterAcknowledged" });
        }
      }
    }

    let queued = schedule[offset];
    while (queued?.tick === now) {
      const cmd = queued.command;
      let reason: RejectionReason | null = null;
      switch (cmd.type) {
        case "listen":
          if (s.listening) reason = "alreadyApplied";
          else {
            s.listening = true;
            s.echoes += 4_000_000n;
            events.push({ tick: now, type: "receiverStarted" });
          }
          break;
        case "fitReed":
          if (!s.listening) reason = "locked";
          else if (s.reedFitted) reason = "alreadyApplied";
          else if (s.echoes < 12_000_000n) reason = "insufficientEchoes";
          else {
            s.echoes -= 12_000_000n;
            s.reedFitted = true;
            if (!s.stencils)
              events.push({ tick: now, type: "reedFirstFitted" });
          }
          break;
        case "send": {
          const bank = cmd.destination;
          const open =
            s.chart !== null ||
            (s.marks < 4n &&
              (s.arrivals.understep === 0n
                ? bank === "understep"
                : s.arrivals.windowline === 0n
                  ? bank === "windowline"
                  : true));
          if (!open || !s.reedFitted) reason = "locked";
          else if (s.carrier) reason = "carrierBusy";
          else if (s.echoes < fees[bank]) reason = "insufficientEchoes";
          else pay(bank, "manual");
          break;
        }
        case "setDispatch": {
          const { mode } = cmd;
          if (mode === s.dispatch) reason = "alreadyApplied";
          else {
            const favor = mode.startsWith("favor");
            const repeat = mode.startsWith("repeat");
            if (
              mode === "off" ||
              (s.reedFitted && (s.chart ? favor : repeat && s.stencils > 0n))
            ) {
              s.dispatch = mode;
              s.fallbackUsed = false;
            } else reason = "locked";
          }
          break;
        }
        case "pressStencil":
        case "soundSpan": {
          const stencil = cmd.type === "pressStencil";
          if (s.chart !== null) reason = stencil ? "locked" : "alreadyApplied";
          else if (s.carrier !== null) reason = "carrierBusy";
          else if (stencil && s.marks < 4n) reason = "insufficientMarks";
          else if (!stencil && s.stencils < 2n) reason = "insufficientStencils";
          else {
            s.echoes = 0n;
            s.marks = 0n;
            s.dispatch = "off";
            s.fallbackUsed = false;
            s.reedFitted = !stencil;
            if (stencil) {
              s.stencils++;
              events.push({
                tick: now,
                type: "stencilStored",
                stencils: s.stencils,
              });
            } else {
              s.stencils = 0n;
              s.chart = "Understep–Windowline Span Chart";
              events.push({ tick: now, type: "spanSounded", chart: s.chart });
            }
          }
          break;
        }
      }
      outcomes.push(
        reason === null
          ? { ...queued, status: "accepted", reason }
          : { ...queued, status: "rejected", reason },
      );
      queued = schedule[++offset];
    }

    if (
      !s.carrier &&
      s.reedFitted &&
      (s.chart !== null || s.marks < 4n) &&
      s.dispatch !== "off"
    ) {
      const preferUnderstep = s.dispatch.endsWith("Understep");
      const preferred = preferUnderstep ? "understep" : "windowline";
      const fallback = preferUnderstep ? "windowline" : "understep";
      if (s.dispatch.startsWith("repeat")) {
        if (s.echoes >= fees[preferred]) pay(preferred, "repeat");
      } else if (s.echoes >= fees[preferred]) {
        pay(preferred, "dispatcher");
        s.fallbackUsed = false;
      } else if (!s.fallbackUsed && s.echoes >= fees[fallback]) {
        pay(fallback, "dispatcher");
        s.fallbackUsed = true;
      }
    }
  }
  return { state: s, outcomes, events, rollup: totals };
}

function random(seed: number): () => number {
  return () => {
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
    return seed >>> 8;
  };
}

function collect(start: State, steps: Iterable<Transition>): Transition {
  let state = start;
  const outcomes: CommandOutcome[] = [];
  const events: DomainEvent[] = [];
  const rollup = {
    understep: { arrivals: 0n, marks: 0n },
    windowline: { arrivals: 0n, marks: 0n },
  };
  for (const step of steps) {
    state = step.state;
    outcomes.push(...step.outcomes);
    events.push(...step.events);
    for (const bank of ["understep", "windowline"] as const) {
      rollup[bank].arrivals += step.rollup[bank].arrivals;
      rollup[bank].marks += step.rollup[bank].marks;
    }
  }
  return { state, outcomes, events, rollup };
}

function* partitioned(
  start: State,
  target: bigint,
  schedule: readonly ScheduledCommand[],
  draw: () => number,
) {
  let state = start;
  while (state.tick < target) {
    const end = state.tick + BigInt(1 + (draw() % 109));
    const boundary = end < target ? end : target;
    const step = advance(
      state,
      boundary,
      schedule.filter(({ tick }) => tick > state.tick && tick <= boundary),
    );
    yield step;
    state = step.state;
  }
}

function* sliced(
  start: State,
  target: bigint,
  schedule: readonly ScheduledCommand[],
  draw: () => number,
) {
  let resume: AdvanceContinuation | null = beginAdvance(
    start,
    target,
    schedule,
  );
  while (resume !== null) {
    const budget = 1 + (draw() % 7);
    const step = resume(budget);
    assert.ok(step.boundaries <= budget);
    if (step.continuation !== null) assert.equal(step.boundaries, budget);
    const { state, events, outcomes, rollup } = step;
    yield { state, events, outcomes, rollup };
    resume = step.continuation;
  }
}

function expectEquivalence(
  start: State,
  target: bigint,
  schedule: readonly ScheduledCommand[],
  seed: number,
): Transition {
  const expected = slow(start, target, schedule);
  assert.deepEqual(
    advance(start, target, schedule),
    expected,
    `single jump, seed ${seed}`,
  );
  assert.deepEqual(
    collect(start, partitioned(start, target, schedule, random(seed))),
    expected,
    `time partition, seed ${seed}`,
  );
  assert.deepEqual(
    collect(start, sliced(start, target, schedule, random(seed))),
    expected,
    `bounded continuation, seed ${seed}`,
  );
  return expected;
}

function guidedSchedule(seed: number) {
  const draw = random(seed);
  let tick = 1n;
  const schedule: ScheduledCommand[] = [];
  function after(delay: bigint, command: Command, jitter = 25): void {
    tick += delay + BigInt(draw() % jitter);
    schedule.push({ tick, command });
  }
  const manual = seed % 2 === 0;
  const fiveMarks = seed % 3 === 0;
  after(0n, { type: "listen" });
  after(64n, { type: "fitReed" });
  after(72n, { type: "send", destination: "understep" });
  after(112n, { type: "send", destination: "windowline" });
  after(fiveMarks ? 112n : 96n, {
    type: "send",
    destination: fiveMarks ? "windowline" : "understep",
  });
  after(fiveMarks ? 96n : 24n, { type: "pressStencil" });
  after(96n, { type: "fitReed" });
  if (manual) {
    for (let count = 0; count < 4; count++) {
      after(72n, { type: "send", destination: "understep" });
    }
    after(24n, { type: "pressStencil" });
  } else {
    after(0n, { type: "setDispatch", mode: "repeatWindowline" });
    after(320n, { type: "pressStencil" });
  }
  after(0n, { type: "soundSpan" }, 1);
  if (seed % 4 < 2) {
    after(112n, { type: "setDispatch", mode: "favorWindowline" });
    after(96n, { type: "setDispatch", mode: "favorUnderstep" }, 1);
  } else {
    after(0n, { type: "setDispatch", mode: "favorWindowline" });
  }
  return { schedule, target: tick + 500n };
}

const choices = [
  { type: "listen" },
  { type: "fitReed" },
  { type: "pressStencil" },
  { type: "soundSpan" },
  { type: "send", destination: "understep" },
  { type: "send", destination: "windowline" },
  { type: "setDispatch", mode: "off" },
  { type: "setDispatch", mode: "repeatUnderstep" },
  { type: "setDispatch", mode: "repeatWindowline" },
  { type: "setDispatch", mode: "favorUnderstep" },
  { type: "setDispatch", mode: "favorWindowline" },
] as const satisfies readonly Command[];

test("independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions", () => {
  const blank = initialState();
  const golden = expectEquivalence(blank, 1_065n, tutorialSchedule, 1);
  assert.equal(
    golden.events.find(({ type }) => type === "chapterAcknowledged")?.tick,
    1_065n,
  );
  for (let seed = 2; seed < 26; seed++) {
    const { target, schedule } = guidedSchedule(seed);
    const result = expectEquivalence(blank, target, schedule, seed);
    assert.ok(
      result.outcomes.every(({ status }) => status === "accepted"),
      `seed ${seed} blocked`,
    );
    assert.equal(
      result.events.filter(({ type }) => type === "chapterAcknowledged").length,
      1,
    );
  }
});

test("independent tick oracle agrees on seeded conflicting commands and policy changes across four phases", () => {
  const blank = initialState();
  const observed = new Set<RejectionReason | null>();
  for (const begin of [0n, 369n, 785n, 860n]) {
    const start = slow(
      blank,
      begin,
      tutorialSchedule.filter(({ tick }) => tick <= begin),
    ).state;
    for (let seed = 27; seed < 35; seed++) {
      const draw = random(seed);
      const schedule: ScheduledCommand[] = [];
      let tick = begin + 1n;
      for (let count = 0; count < 100; count++) {
        tick += BigInt(draw() % 23) * BigInt(draw() % 2);
        const command = choices[draw() % choices.length];
        assert.ok(command);
        schedule.push({ tick, command });
      }
      const result = expectEquivalence(start, tick + 200n, schedule, seed);
      for (const { reason } of result.outcomes) observed.add(reason);
    }
  }
  assert.deepEqual(
    observed,
    new Set([
      null,
      "alreadyApplied",
      "locked",
      "carrierBusy",
      "insufficientEchoes",
      "insufficientMarks",
      "insufficientStencils",
    ]),
  );
});
