import assert from "node:assert/strict";
import { test } from "node:test";
import {
  advance,
  beginAdvance,
  initialState,
  project,
  SPAN_CHART,
} from "../src/core/simulation.js";
import type { Command, ScheduledCommand } from "../src/core/simulation.js";
import { spanTick, tutorialSchedule } from "../src/tools/pacing.js";

function at(tick: bigint, ...commands: Command[]): ScheduledCommand[] {
  return commands.map((command) => ({ tick, command }));
}

function tutorialAt(tick: bigint) {
  return advance(
    initialState(),
    tick,
    tutorialSchedule.filter((entry) => entry.tick <= tick),
  ).state;
}

test("validates target, exact command shape, and complete schedule before execution", () => {
  const blank = initialState();
  const listen = { type: "listen" } as const;
  assert.strictEqual(advance(blank, 0n, []).state, blank);
  assert.throws(() => advance(blank, -1n, []), RangeError);
  assert.throws(() => advance(blank, 1 as unknown as bigint, []), TypeError);
  for (const commands of [
    null,
    [null],
    [undefined],
    [{ tick: 1, command: listen }],
    [{ tick: 1n, command: listen, extra: true }],
    [{ tick: 1n, command: null }],
    [{ tick: 1n, command: { type: "listen", extra: true } }],
    [{ tick: 1n, command: { type: "send", destination: "other" } }],
    [{ tick: 1n, command: { type: "setDispatch", mode: "toString" } }],
    [{ tick: 1n, command: { type: "other" } }],
  ]) {
    assert.throws(
      () => advance(blank, 3n, commands as readonly ScheduledCommand[]),
      TypeError,
    );
  }
  for (const commands of [
    at(0n, listen),
    at(4n, listen),
    [...at(2n, listen), ...at(1n, listen)],
  ]) {
    assert.throws(() => beginAdvance(blank, 3n, commands), RangeError);
  }
  assert.throws(() => beginAdvance(blank, 0n, [])(1_025), RangeError);
  assert.throws(() => beginAdvance(blank, 0n, [])(0), RangeError);
  assert.throws(() => beginAdvance(blank, 0n, [])(1.5), RangeError);
  assert.deepEqual(blank, initialState());
});

test("credit precedes FIFO actions, with exact renewable shortfalls", () => {
  const blank = initialState();
  const initial = project(blank);
  assert.equal(initial.tutorial, "answerMara");
  assert.equal(initial.echoRate, 0n);
  assert.equal(initial.moves.fitReed.reason, "locked");
  assert.equal(initial.moves.send.understep.reason, "locked");
  assert.deepEqual(initial.moves.soundSpan.shortfall, {
    resource: "stencils",
    amount: 2n,
  });
  assert.equal(advance(blank, 10_000n, []).state.echoes, 0n);

  const heard = advance(
    blank,
    1n,
    at(1n, { type: "listen" }, { type: "listen" }),
  );
  assert.deepEqual(
    heard.outcomes.map(({ reason }) => reason),
    [null, "alreadyApplied"],
  );
  assert.equal(heard.state.echoes, 4_000_000n);
  assert.equal(project(heard.state).echoRate, 125_000n);
  assert.deepEqual(project(heard.state).moves.fitReed, {
    reason: "insufficientEchoes",
    shortfall: { resource: "echoes", amount: 8_000_000n },
    remainingTicks: 64n,
  });

  const before = advance(heard.state, 64n, at(64n, { type: "fitReed" }));
  assert.equal(before.outcomes[0]?.reason, "insufficientEchoes");
  assert.equal(before.state.echoes, 11_875_000n);
  const fitted = advance(
    before.state,
    65n,
    at(65n, { type: "fitReed" }, { type: "fitReed" }),
  );
  assert.deepEqual(
    fitted.outcomes.map(({ reason }) => reason),
    [null, "alreadyApplied"],
  );
  assert.equal(fitted.state.echoes, 0n);
  assert.equal(project(fitted.state).echoRate, 250_000n);
  assert.equal(project(fitted.state).moves.send.understep.remainingTicks, 72n);
  assert.equal(project(fitted.state).moves.send.windowline.reason, "locked");
  assert.equal(advance(fitted.state, 66n, []).state.echoes, 250_000n);
});

test("rejections preserve state and an arrival opens only the next tutorial route", () => {
  const inFlight = tutorialAt(137n);
  Object.freeze(inFlight);
  Object.freeze(inFlight.arrivals);
  Object.freeze(inFlight.proof);
  Object.freeze(inFlight.carrier);
  const projected = project(inFlight);
  assert.equal(projected.carrier?.remainingTicks, 24n);
  assert.equal(projected.carrier?.source, "manual");
  assert.equal(projected.moves.pressStencil.reason, "carrierBusy");
  assert.equal(projected.moves.pressStencil.remainingTicks, 24n);
  assert.equal(projected.moves.send.windowline.reason, "locked");
  const actions = at(
    138n,
    { type: "send", destination: "understep" },
    { type: "send", destination: "windowline" },
    { type: "pressStencil" },
    { type: "soundSpan" },
    { type: "setDispatch", mode: "repeatUnderstep" },
    { type: "fitReed" },
    { type: "listen" },
  );
  for (const item of actions) {
    Object.freeze(item);
    Object.freeze(item.command);
  }
  const rejected = advance(inFlight, 138n, Object.freeze(actions));
  assert.deepEqual(
    rejected.outcomes.map(({ reason }) => reason),
    [
      "carrierBusy",
      "locked",
      "carrierBusy",
      "carrierBusy",
      "locked",
      "alreadyApplied",
      "alreadyApplied",
    ],
  );
  assert.deepEqual(rejected.state, advance(inFlight, 138n, []).state);
  assert.deepEqual(rejected.events, []);
  const arrived = advance(
    rejected.state,
    161n,
    at(
      161n,
      { type: "send", destination: "understep" },
      { type: "send", destination: "windowline" },
    ),
  );
  assert.deepEqual(
    arrived.outcomes.map(({ reason }) => reason),
    ["locked", "insufficientEchoes"],
  );
  assert.deepEqual(arrived.rollup.understep, { arrivals: 1n, marks: 1n });
  assert.deepEqual(arrived.events, [
    { type: "destinationHeard", tick: 161n, destination: "understep" },
  ]);
  const view = project(arrived.state);
  assert.equal(view.tutorial, "sendWindowline");
  assert.equal(view.journal.heardUnderstep, true);
  assert.deepEqual(view.moves.send.windowline, {
    reason: "insufficientEchoes",
    shortfall: { resource: "echoes", amount: 22_000_000n },
    remainingTicks: 88n,
  });
});

test("preview is live and read-only; exchanges recheck after arrival in the same tick", () => {
  const before = tutorialAt(368n);
  const snapshot = structuredClone(before);
  const busy = project(before);
  assert.equal(busy.moves.pressStencil.reason, "carrierBusy");
  assert.equal(busy.moves.pressStencil.remainingTicks, 1n);
  assert.equal(busy.previews.pressStencil?.exchange.marks, 3n);
  assert.deepEqual(before, snapshot);

  const eligible = advance(before, 369n, []).state;
  const preview = project(eligible);
  assert.equal(preview.moves.pressStencil.reason, null);
  assert.equal(preview.moves.send.understep.reason, "locked");
  assert.equal(preview.tutorial, "pressStencil");
  assert.equal(preview.previews.pressStencil?.exchange.marks, 4n);
  assert.equal(preview.previews.pressStencil?.exchange.echoes, 12_000_000n);
  assert.equal(preview.previews.pressStencil?.gain.stencils, 1n);
  const pressed = advance(
    before,
    369n,
    at(369n, { type: "pressStencil" }, { type: "pressStencil" }),
  );
  assert.deepEqual(
    pressed.outcomes.map(({ reason }) => reason),
    [null, "insufficientMarks"],
  );
  assert.deepEqual(project(pressed.state).balances, {
    echoes: 0n,
    marks: 0n,
    stencils: 1n,
    reedFitted: false,
    dispatch: "off",
  });
  assert.deepEqual(pressed.state.arrivals, { understep: 2n, windowline: 1n });
  assert.equal(pressed.state.listening, true);
  assert.equal(project(pressed.state).journal.heardWindowline, true);
  assert.equal(
    project(pressed.state).moves.setDispatch.repeatUnderstep.reason,
    "locked",
  );
  assert.equal(advance(pressed.state, 370n, []).state.echoes, 125_000n);

  const beforeChart = tutorialAt(spanTick - 1n);
  assert.equal(project(beforeChart).dispatch.next, null);
  const press = advance(
    beforeChart,
    spanTick,
    at(spanTick, { type: "pressStencil" }),
  );
  const spanView = project(press.state);
  assert.equal(spanView.tutorial, "soundSpan");
  assert.equal(spanView.previews.soundSpan?.exchange.stencils, 2n);
  assert.deepEqual(spanView.previews.soundSpan?.gain, {
    chart: SPAN_CHART,
    reedFitted: true,
  });
  assert.deepEqual(spanView.previews.soundSpan?.routes, {
    understep: { echoCost: 18_000_000n, travelTicks: 24n, marks: 1n },
    windowline: { echoCost: 28_000_000n, travelTicks: 96n, marks: 2n },
  });
  const chart = advance(
    beforeChart,
    spanTick,
    at(
      spanTick,
      { type: "pressStencil" },
      { type: "soundSpan" },
      { type: "soundSpan" },
    ),
  );
  assert.deepEqual(
    chart.outcomes.map(({ reason }) => reason),
    [null, null, "alreadyApplied"],
  );
  assert.deepEqual(chart.state.arrivals, { understep: 2n, windowline: 3n });
  const after = project(chart.state);
  assert.deepEqual(after.balances, {
    echoes: 0n,
    marks: 0n,
    stencils: 0n,
    reedFitted: true,
    dispatch: "off",
  });
  assert.deepEqual(after.previews, { pressStencil: null, soundSpan: null });
  assert.deepEqual(after.proof.missing, [
    { destination: "understep", favor: "favorUnderstep" },
    { destination: "windowline", favor: "favorWindowline" },
  ]);
});

test("unchanged policy and manual work leave the fallback reservation intact", () => {
  const pending = tutorialAt(857n);
  assert.deepEqual(pending.carrier, {
    destination: "understep",
    arrivalTick: 881n,
    source: "dispatcher",
  });
  assert.equal(pending.fallbackUsed, true);
  for (const mode of ["off", "favorUnderstep"] as const) {
    const changed = advance(
      pending,
      858n,
      at(858n, { type: "setDispatch", mode }),
    );
    assert.equal(changed.outcomes[0]?.status, "accepted");
    assert.equal(changed.state.fallbackUsed, false);
    assert.deepEqual(changed.state.carrier, pending.carrier);
  }
  const same = advance(
    pending,
    881n,
    at(881n, { type: "setDispatch", mode: "favorWindowline" }),
  );
  assert.equal(same.outcomes[0]?.reason, "alreadyApplied");
  assert.equal(same.state.proof.understep, true);
  assert.equal(same.state.fallbackUsed, true);
  assert.deepEqual(project(same.state).dispatch.next, {
    destination: "windowline",
    remainingTicks: 88n,
  });
  const manual = advance(
    same.state,
    929n,
    at(929n, { type: "send", destination: "understep" }),
  );
  assert.equal(manual.state.carrier?.source, "manual");
  assert.equal(manual.state.fallbackUsed, true);
  assert.deepEqual(project(manual.state).dispatch.next, {
    destination: "windowline",
    remainingTicks: 112n,
  });
  assert.equal(advance(manual.state, 1040n, []).state.carrier, null);
  const preferred = advance(manual.state, 1041n, []);
  assert.deepEqual(preferred.state.carrier, {
    destination: "windowline",
    arrivalTick: 1137n,
    source: "dispatcher",
  });
  assert.equal(preferred.state.fallbackUsed, false);
  const off = advance(
    preferred.state,
    1137n,
    at(1042n, { type: "setDispatch", mode: "off" }),
  );
  assert.deepEqual(off.state.proof, { understep: true, windowline: true });
  assert.deepEqual(off.events, [
    { tick: 1137n, type: "dispatcherProof", destination: "windowline" },
    { tick: 1137n, type: "chapterAcknowledged" },
  ]);
  assert.equal(off.state.marks, 4n);
  assert.equal(project(off.state).moves.send.understep.reason, null);
});

test("1,024-digit exact ticks, costs, yield, stored totals, and idle accrual", () => {
  const wide = 10n ** 1023n + 987_654_321_098_765_432_109n;
  const input = {
    ...tutorialAt(spanTick),
    tick: wide,
    echoes: wide,
    marks: wide,
    arrivals: { understep: wide, windowline: wide },
    dispatch: "off" as const,
  };
  const paid = advance(
    input,
    wide + 1n,
    at(wide + 1n, { type: "send", destination: "windowline" }),
  );
  assert.equal(paid.state.echoes, wide - 27_750_000n);
  assert.equal(paid.state.carrier?.arrivalTick, wide + 97n);
  assert.equal(project(paid.state).carrier?.remainingTicks, 96n);
  const end = advance(paid.state, wide * 2n, []);
  assert.equal(end.state.tick.toString().length, 1024);
  assert.equal(end.state.echoes, wide - 28_000_000n + wide * 250_000n);
  assert.equal(end.state.marks, wide + 2n);
  assert.equal(end.state.arrivals.windowline, wide + 1n);
  assert.deepEqual(end.rollup.windowline, { arrivals: 1n, marks: 2n });
  assert.deepEqual(end.events, []);
  assert.equal(input.echoes, wide);
});
