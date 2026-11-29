import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  advance,
  beginAdvance,
  initialState,
  MAX_SLICE_BOUNDARIES,
  project,
  SPAN_CHART,
} from "../src/core/simulation.js";
import type {
  AdvanceContinuation,
  Command,
  ScheduledCommand,
} from "../src/core/simulation.js";
import {
  spanTick,
  steadyUnderstepStart,
  tutorialSchedule,
} from "../src/tools/pacing.js";

const cli = fileURLToPath(new URL("../src/tools/pacing.js", import.meta.url));

function cliTrace(scenario: string, seconds: number): string {
  return execFileSync(
    process.execPath,
    [cli, "--scenario", scenario, "--seconds", String(seconds)],
    { encoding: "utf8" },
  );
}

function at(tick: bigint, command: Command): ScheduledCommand {
  return { tick, command };
}

function guidedThrough(tick: bigint) {
  return advance(
    initialState(),
    tick,
    tutorialSchedule.filter((entry) => entry.tick <= tick),
  );
}

test("CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s)", () => {
  const result = JSON.parse(cliTrace("tutorial", 266)) as {
    scenario: string;
    elapsedTicks: string;
    trace: {
      tick: string;
      arrivals: string[];
      events: { type: string; tick: string; destination?: string }[];
      commands: { command: { type: string }; status: string }[];
      launch: null | {
        destination: string;
        source: string;
        arrivalTick: string;
      };
    }[];
    end: {
      tutorial: string;
      journal: { chart: string };
      proof: { missing: [] };
    };
  };
  assert.equal(result.scenario, "tutorial");
  assert.equal(result.elapsedTicks, "1064");
  assert.deepEqual(
    result.trace.flatMap(({ tick, launch }) =>
      launch
        ? [[tick, launch.destination, launch.source, launch.arrivalTick]]
        : [],
    ),
    [
      ["136", "understep", "manual", "160"],
      ["248", "windowline", "manual", "344"],
      ["344", "understep", "manual", "368"],
      ["576", "windowline", "repeat", "672"],
      ["688", "windowline", "repeat", "784"],
      ["856", "understep", "dispatcher", "880"],
      ["968", "windowline", "dispatcher", "1064"],
      ["1064", "understep", "dispatcher", "1088"],
    ],
  );
  assert.deepEqual(
    result.trace.flatMap(({ tick, arrivals }) =>
      arrivals.map((bank) => [tick, bank]),
    ),
    [
      ["160", "understep"],
      ["344", "windowline"],
      ["368", "understep"],
      ["672", "windowline"],
      ["784", "windowline"],
      ["880", "understep"],
      ["1064", "windowline"],
    ],
  );
  const events = result.trace.flatMap((boundary) => boundary.events);
  assert.deepEqual(
    events.map(({ type, tick, destination }) => [
      type,
      tick,
      destination ?? null,
    ]),
    [
      ["receiverStarted", "0", null],
      ["reedFirstFitted", "64", null],
      ["destinationHeard", "160", "understep"],
      ["destinationHeard", "344", "windowline"],
      ["stencilStored", "368", null],
      ["stencilStored", "784", null],
      ["spanSounded", "784", null],
      ["dispatcherProof", "880", "understep"],
      ["dispatcherProof", "1064", "windowline"],
      ["chapterAcknowledged", "1064", null],
    ],
  );
  assert.deepEqual(
    result.trace
      .find(({ tick }) => tick === "784")
      ?.commands.map(({ command, status }) => [command.type, status]),
    [
      ["pressStencil", "accepted"],
      ["soundSpan", "accepted"],
      ["setDispatch", "accepted"],
    ],
  );
  assert.equal(result.end.journal.chart, SPAN_CHART);
  assert.equal(result.end.tutorial, "complete");
  assert.deepEqual(result.end.proof.missing, []);
});

test("five Marks via Windowline appear uncapped in preview and all are exchanged once", () => {
  const firstTwo = guidedThrough(344n).state;
  const alternate = advance(firstTwo, 457n, [
    at(361n, { type: "send", destination: "windowline" }),
  ]);
  assert.deepEqual(alternate.rollup.windowline, { arrivals: 2n, marks: 4n });
  assert.equal(alternate.state.marks, 5n);
  const view = project(alternate.state);
  assert.equal(view.moves.pressStencil.reason, null);
  assert.equal(view.moves.send.windowline.reason, "locked");
  assert.deepEqual(view.previews.pressStencil?.exchange, {
    marks: 5n,
    echoes: 24_000_000n,
    reedFitted: true,
    dispatch: "off",
  });
  const pressed = advance(alternate.state, 458n, [
    at(458n, { type: "pressStencil" }),
    at(458n, { type: "pressStencil" }),
  ]);
  assert.deepEqual(
    pressed.outcomes.map(({ reason }) => reason),
    [null, "insufficientMarks"],
  );
  assert.equal(pressed.state.marks, 0n);
  assert.equal(pressed.state.echoes, 0n);
  assert.equal(pressed.state.stencils, 1n);
  assert.equal(pressed.state.reedFitted, false);
});

test("fully manual second pass works; manual launches win a due dispatch and cannot prove a bank", () => {
  const first = guidedThrough(369n).state;
  const manual = advance(first, 777n, [
    at(465n, { type: "fitReed" }),
    ...[537n, 609n, 681n, 753n].map((tick) =>
      at(tick, { type: "send", destination: "understep" }),
    ),
    at(777n, { type: "pressStencil" }),
    at(777n, { type: "soundSpan" }),
    at(777n, { type: "setDispatch", mode: "favorWindowline" }),
  ]);
  assert.ok(manual.outcomes.every(({ status }) => status === "accepted"));
  assert.deepEqual(manual.rollup.understep, { arrivals: 4n, marks: 4n });
  assert.equal(manual.state.chart, SPAN_CHART);

  const launch = advance(manual.state, 849n, [
    at(849n, { type: "send", destination: "understep" }),
  ]);
  assert.equal(launch.state.carrier?.source, "manual");
  assert.equal(launch.state.fallbackUsed, false);
  assert.equal(launch.state.echoes, 0n);
  const arrived = advance(launch.state, 873n, [
    at(873n, { type: "setDispatch", mode: "off" }),
  ]);
  assert.deepEqual(arrived.rollup.understep, { arrivals: 1n, marks: 1n });
  assert.deepEqual(arrived.state.proof, {
    understep: false,
    windowline: false,
  });
  assert.deepEqual(arrived.events, []);
});

test("Off in transit preserves the paid repeat and prevents its successor", () => {
  const pending = guidedThrough(577n).state;
  assert.deepEqual(pending.carrier, {
    destination: "windowline",
    arrivalTick: 673n,
    source: "repeat",
  });
  const off = advance(pending, 578n, [
    at(578n, { type: "setDispatch", mode: "off" }),
  ]);
  assert.deepEqual(off.state.carrier, pending.carrier);
  assert.equal(project(off.state).dispatch.next, null);
  const end = advance(off.state, 800n, []);
  assert.deepEqual(end.rollup.windowline, { arrivals: 1n, marks: 2n });
  assert.equal(end.state.marks, 2n);
  assert.equal(end.state.carrier, null);
  assert.deepEqual(end.state.proof, { understep: false, windowline: false });
});

test("Windowline-first delayed policy and later Understep acknowledge once", () => {
  const start = steadyUnderstepStart();
  const chart = advance(start, spanTick + 1n, [
    at(spanTick + 1n, { type: "setDispatch", mode: "off" }),
  ]).state;
  const windowline = advance(chart, spanTick + 112n, [
    at(spanTick + 112n, { type: "setDispatch", mode: "favorWindowline" }),
  ]);
  assert.equal(windowline.state.carrier?.destination, "windowline");
  assert.equal(windowline.state.fallbackUsed, false);
  const first = advance(windowline.state, spanTick + 208n, [
    at(spanTick + 208n, { type: "setDispatch", mode: "favorUnderstep" }),
  ]);
  assert.deepEqual(first.state.proof, { understep: false, windowline: true });
  assert.deepEqual(
    first.events.map(({ type }) => type),
    ["dispatcherProof"],
  );
  assert.equal(first.state.carrier?.destination, "understep");
  const end = advance(first.state, spanTick + 800n, []);
  assert.deepEqual(end.events, [
    {
      tick: spanTick + 232n,
      type: "dispatcherProof",
      destination: "understep",
    },
    { tick: spanTick + 232n, type: "chapterAcknowledged" },
  ]);
  assert.equal(project(end.state).tutorial, "complete");
  assert.ok(end.state.marks > 4n);
  assert.equal(
    project(end.state).moves.send.understep.reason !== "locked",
    true,
  );
});

test("4+ post-Chart Understep Marks leave Windowline proof reachable", () => {
  const start = steadyUnderstepStart();
  const four = advance(start, spanTick + 312n, []);
  assert.equal(four.state.marks, 4n);
  assert.equal(four.state.carrier, null);
  assert.equal(four.state.proof.windowline, false);
  const end = advance(four.state, spanTick + 800n, [
    at(spanTick + 313n, { type: "setDispatch", mode: "favorWindowline" }),
  ]);
  assert.deepEqual(end.state.proof, { understep: true, windowline: true });
  assert.deepEqual(
    end.events.map(({ type }) => type),
    ["dispatcherProof", "chapterAcknowledged"],
  );
  assert.ok(end.state.marks > 4n);
});

test("equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source", () => {
  const target = 1_065n;
  const direct = guidedThrough(target);
  const fallback = guidedThrough(860n).state;
  assert.equal(fallback.fallbackUsed, true);
  assert.equal(fallback.carrier?.source, "dispatcher");
  const firstRestore = advance(structuredClone(fallback), 970n, []);
  assert.deepEqual(firstRestore.state.proof, {
    understep: true,
    windowline: false,
  });
  assert.equal(firstRestore.state.carrier?.destination, "windowline");
  assert.equal(firstRestore.state.carrier?.source, "dispatcher");
  assert.equal(firstRestore.state.fallbackUsed, false);
  assert.deepEqual(firstRestore.state, guidedThrough(970n).state);
  const secondRestore = advance(
    structuredClone(firstRestore.state),
    target,
    [],
  );
  assert.deepEqual(secondRestore.state, direct.state);
  assert.deepEqual(
    secondRestore.events.map(({ type }) => type),
    ["dispatcherProof", "chapterAcknowledged"],
  );
  const completed = advance(structuredClone(secondRestore.state), 1_600n, []);
  assert.deepEqual(completed.events, []);
  assert.deepEqual(completed.state.proof, {
    understep: true,
    windowline: true,
  });
});

for (const [seconds, arrivals] of [
  [3_600, 199n],
  [86_400, 4_799n],
  [604_800, 33_599n],
] as const) {
  test(`steady-understep CLI and exact online equivalence at ${seconds}s (${arrivals} arrivals)`, () => {
    const trace = JSON.parse(cliTrace("steady-understep", seconds)) as {
      rollup: Record<string, { arrivals: string; marks: string }>;
      events: { type: string; tick: string; destination: string }[];
      end: unknown;
    };
    assert.deepEqual(trace.rollup, {
      understep: { arrivals: String(arrivals), marks: String(arrivals) },
      windowline: { arrivals: "0", marks: "0" },
    });
    assert.deepEqual(trace.events, [
      { type: "dispatcherProof", tick: "96", destination: "understep" },
    ]);
    const start = steadyUnderstepStart();
    const target = start.tick + BigInt(seconds) * 4n;
    let online = start;
    while (online.tick < target) {
      const next = online.tick + 5_617n;
      online = advance(online, next < target ? next : target, []).state;
    }
    assert.equal(online.marks, arrivals);
    assert.equal(online.echoes, 0n);
    assert.deepEqual(online.carrier, {
      destination: "understep",
      source: "dispatcher",
      arrivalTick: target + 24n,
    });
    assert.deepEqual(
      trace.end,
      JSON.parse(
        JSON.stringify(project(online), (_key, value: unknown) =>
          typeof value === "bigint" ? String(value) : value,
        ),
      ),
    );
    let resume: AdvanceContinuation | null = beginAdvance(start, target, []);
    let sliced = start;
    let count = 0n;
    let batches = 0;
    while (resume !== null) {
      const slice = resume();
      assert.ok(slice.boundaries <= MAX_SLICE_BOUNDARIES);
      if (slice.continuation !== null) assert.equal(slice.boundaries, 1_024);
      count += slice.rollup.understep.arrivals;
      sliced = slice.state;
      resume = slice.continuation;
      batches += 1;
    }
    assert.deepEqual(sliced, online);
    assert.equal(count, arrivals);
    if (seconds === 604_800) assert.ok(batches > 1);
  });
}
