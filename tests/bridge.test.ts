import assert from "node:assert/strict";
import { test } from "node:test";
import { encodeAbsence } from "../src/desktop/publication-wire.js";

test("absence wire preserves signed exact deltas and unsigned counters", () => {
  const wide = 10n ** 1023n + 1n;
  const wire = encodeAbsence({
    elapsedMs: 1000n,
    creditedMs: 1000n,
    discardedMs: 0n,
    echoChange: -wide,
    markChange: 0n,
    arrivals: { understep: wide, windowline: 0n },
    nextGate: "proveDispatcher",
  });
  assert.equal(wire.echoChange.length, 1025);
  assert.equal(BigInt(wire.echoChange), -wide);
  assert.equal(wire.markChange, "0");
  assert.equal(BigInt(wire.arrivals.understep), wide);
  assert.equal(
    JSON.stringify(JSON.parse(JSON.stringify(wire))),
    JSON.stringify(wire),
  );
});
