import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  truncate,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import type { TestContext } from "node:test";
import { advance, initialState, project } from "../src/core/simulation.js";
import type { Command, State } from "../src/core/simulation.js";
import {
  decodeCommandReplyDto,
  decodeCommandRequestDto,
  decodeProjectionDto,
  decodeStateDto,
  decodeUnsigned,
  DtoError,
  encodeWire,
  readableRequestId,
  UnsupportedApiError,
} from "../src/desktop/dto.js";
import type { CommandReply, CommandRequest } from "../src/desktop/dto.js";
import {
  canonicalJson,
  decodeSave,
  encodeSave,
  LOCAL_SAVE_BYTES,
  PORTABLE_SAVE_BYTES,
  PORTABLE_TICK_LIMIT,
  PortableLimitError,
  SaveSizeError,
} from "../src/desktop/save-codec.js";
import type {
  DecodedSave,
  Migration,
  SaveSnapshot,
} from "../src/desktop/save-codec.js";
import { nodeSaveFiles, syncSaveDirectory } from "../src/desktop/save-files.js";
import type { SaveFileSystem } from "../src/desktop/save-files.js";
import { readPortableSave, SaveStore } from "../src/desktop/save-store.js";
import { spanTick, tutorialSchedule } from "../src/tools/pacing.js";

const requestId = "36eccee0-82c5-4034-a858-cc664c465099";
const pathA = (directory: string) => join(directory, "profile-a.ctsave");
const pathB = (directory: string) => join(directory, "profile-b.ctsave");

function snapshot(revision: bigint, state = initialState()): SaveSnapshot {
  return {
    revision,
    savedAtUnixMs: 1_700_000_000_000n,
    carryMs: 137,
    // A progressed fixture starts from an imported state unless it carries a
    // specific accepted command receipt.
    commandFenceRevision: state.listening ? 1n : 0n,
    lastCommandBatch: null,
    state,
  };
}

function at(tick: bigint): State {
  return advance(
    initialState(),
    tick,
    tutorialSchedule.filter((entry) => entry.tick <= tick),
  ).state;
}

function signed(body: Record<string, unknown>): Buffer {
  const sha256 = createHash("sha256").update(canonicalJson(body)).digest("hex");
  return Buffer.from(JSON.stringify({ sha256, ...body }), "utf8");
}

function bodyOf(value: SaveSnapshot) {
  return { format: "coast-save", schemaVersion: 1, ...encodeWire(value) };
}

function withReceipt(state: State, command: Command): SaveSnapshot {
  return {
    ...snapshot(3n, state),
    commandFenceRevision: 2n,
    lastCommandBatch: {
      request: { apiVersion: 1, requestId, baseRevision: 1n, command },
      outcome: { status: "accepted", reason: null, committedRevision: 2n },
    },
  };
}

function assertSupported(decoded: DecodedSave): SaveSnapshot {
  assert.equal(decoded.kind, "supported");
  return decoded.snapshot;
}

async function fixture(t: TestContext): Promise<string> {
  const path = await mkdtemp(join("dist", "s02a-save-"));
  t.after(() => rm(path, { recursive: true, force: true }));
  return path;
}

function failure(code: string): Error {
  return Object.assign(new Error(`Injected ${code}`), { code });
}

function directoryHandle(sync: () => void, close: () => void = () => {}) {
  const unexpected = async (): Promise<never> => {
    throw new Error("Unexpected directory operation");
  };
  return {
    stat: unexpected,
    read: unexpected,
    writeFile: unexpected,
    async sync() {
      sync();
    },
    async close() {
      close();
    },
  };
}

test("v1 request, state, and reply/projection DTOs keep 1,024-digit values exact", () => {
  const wide = 10n ** 1023n + 7234567890123456789n;
  const request: CommandRequest = {
    apiVersion: 1,
    requestId,
    baseRevision: wide,
    command: { type: "send", destination: "windowline" },
  };
  const wire = encodeWire(request);
  assert.equal(wire.baseRevision.length, 1024);
  assert.deepEqual(
    decodeCommandRequestDto(JSON.parse(JSON.stringify(wire))),
    request,
  );
  const large: State = {
    ...at(970n),
    tick: wide,
    carrier: {
      destination: "windowline",
      source: "dispatcher",
      arrivalTick: wide + 96n,
    },
    echoes: wide,
    marks: wide,
    arrivals: { understep: wide, windowline: wide },
  };
  assert.deepEqual(
    decodeStateDto(JSON.parse(JSON.stringify(encodeWire(large)))),
    large,
  );
  const reply: CommandReply = {
    apiVersion: 1,
    requestId,
    status: "accepted",
    reason: null,
    committedRevision: wide + 1n,
    projection: project(large),
  };
  const replyDto = encodeWire(reply);
  assert.equal(replyDto.projection?.carrier?.remainingTicks, "96");
  assert.deepEqual(
    decodeCommandReplyDto(JSON.parse(JSON.stringify(replyDto))),
    reply,
  );
  assert.deepEqual(
    decodeProjectionDto(encodeWire(project(initialState()))),
    project(initialState()),
  );
  assert.throws(
    () => decodeCommandRequestDto({ ...wire, apiVersion: 2 }),
    UnsupportedApiError,
  );
  assert.deepEqual(
    decodeCommandRequestDto({ ...wire, requestId: requestId.toUpperCase() }),
    request,
  );
  assert.equal(readableRequestId({ requestId }), requestId);
  assert.equal(readableRequestId({ requestId: "unreadable" }), null);
  for (const invalid of ["0\n", "01", "-0", "1.0", "1e3", " 1", 1, null]) {
    assert.throws(() => decodeUnsigned(invalid), DtoError);
  }
  for (const invalid of [
    { ...wire, extra: false },
    { ...wire, command: { type: "send", destination: "elsewhere" } },
    { ...wire, command: { type: "listen", mode: "off" } },
    { ...wire, command: { type: "setDispatch", mode: "constructor" } },
    { ...wire, requestId: "not-a-uuid" },
  ])
    assert.throws(() => decodeCommandRequestDto(invalid), DtoError);
  assert.throws(
    () => decodeCommandReplyDto({ ...replyDto, projection: null }),
    DtoError,
  );
  assert.throws(
    () =>
      decodeCommandReplyDto({
        ...replyDto,
        status: "retry",
        committedRevision: null,
        reason: "locked",
      }),
    DtoError,
  );
  assert.throws(
    () =>
      decodeCommandReplyDto({
        ...replyDto,
        projection: { ...replyDto.projection, tick: 1 },
      }),
    DtoError,
  );
  assert.throws(() => encodeSave(snapshot(1n, large), "portable"), DtoError);
});

test("checksum is deterministic across key order, preserves array order, and detects damage", () => {
  assert.equal(
    canonicalJson({ z: [{ 2: false, 10: true }, 9], a: "Iona" }),
    '{"a":"Iona","z":[{"10":true,"2":false},9]}',
  );
  const saved = snapshot(3n, at(970n));
  const encoded = encodeSave(saved, "local");
  const reordered = signed(
    Object.fromEntries(Object.entries(bodyOf(saved)).reverse()),
  );
  const parsed = decodeSave(reordered, "local");
  assert.deepEqual(assertSupported(parsed), saved);
  assert.equal(parsed.checksum, encoded.save.checksum);
  const edited: Record<string, unknown> = JSON.parse(
    encoded.bytes.toString("utf8"),
  );
  edited.revision = "4";
  assert.throws(
    () => decodeSave(Buffer.from(JSON.stringify(edited)), "local"),
    /checksum/u,
  );
  for (const malformed of [
    Buffer.from("{"),
    Buffer.from([0xc0, 0xaf]),
    signed({ ...bodyOf(saved), extra: 1 }),
  ]) {
    assert.throws(() => decodeSave(malformed, "local"), DtoError);
  }
});

test("rejects rehashed impossible scene, carrier, automation, and envelope states", () => {
  const blank = initialState();
  const chart = at(900n);
  const inflight = at(970n);
  const valid = bodyOf(snapshot(1n));
  for (const state of [
    { ...blank, tick: 19n, echoes: 1_000_000n },
    { ...at(100n), echoes: 1n },
    { ...at(161n), arrivals: { understep: 0n, windowline: 1n } },
    { ...at(369n), stencils: 2n },
    { ...at(369n), arrivals: { understep: 0n, windowline: 2n } },
    {
      ...at(577n),
      carrier: {
        destination: "windowline",
        arrivalTick: 577n,
        source: "repeat",
      },
    },
    {
      ...at(577n),
      carrier: {
        destination: "windowline",
        arrivalTick: 674n,
        source: "repeat",
      },
    },
    { ...inflight, chart: null },
    {
      ...inflight,
      carrier: {
        ...inflight.carrier,
        destination: "windowline",
        arrivalTick: 1065n,
        source: "repeat",
      },
    },
    { ...chart, dispatch: "off" },
    { ...chart, marks: 25n },
    { ...chart, echoes: 28_000_000n },
    { ...chart, proof: { understep: true, windowline: true } },
  ] satisfies State[]) {
    assert.throws(
      () => decodeSave(signed({ ...valid, state: encodeWire(state) }), "local"),
      /Unreachable saved state/u,
    );
  }
  for (const patch of [
    { carryMs: 250 },
    { carryMs: "1" },
    { savedAtUnixMs: "-1" },
    { revision: "01" },
    { commandFenceRevision: "2" },
    { lastCommandBatch: [] },
  ]) {
    assert.throws(
      () => decodeSave(signed({ ...valid, ...patch }), "local"),
      DtoError,
    );
  }
  const accepted = {
    ...snapshot(3n, at(1n)),
    commandFenceRevision: 2n,
    lastCommandBatch: {
      request: {
        apiVersion: 1,
        requestId,
        baseRevision: 0n,
        command: { type: "listen" },
      },
      outcome: { status: "accepted", reason: null, committedRevision: 2n },
    },
  } as const;
  assert.deepEqual(
    assertSupported(decodeSave(encodeSave(accepted, "local").bytes, "local")),
    accepted,
  );
  const wire = bodyOf(accepted);
  assert.throws(
    () => decodeSave(signed({ ...wire, commandFenceRevision: "1" }), "local"),
    /receipt conflicts/u,
  );
  const receipt = encodeWire(accepted.lastCommandBatch);
  assert.throws(
    () =>
      decodeSave(
        signed({
          ...wire,
          lastCommandBatch: {
            ...receipt,
            request: { ...receipt.request, baseRevision: "2" },
          },
        }),
        "local",
      ),
    /receipt conflicts/u,
  );
  assert.throws(
    () => decodeSave(signed({ ...wire, state: encodeWire(at(65n)) }), "local"),
    /saved progress/u,
  );
});

test("a latest Fit a Reed receipt survives before the Chart but not after it", () => {
  const delayedFit = advance(at(64n), 66n, [
    { tick: 66n, command: { type: "fitReed" } },
  ]);
  assert.equal(delayedFit.outcomes[0]?.status, "accepted");
  assert.equal(delayedFit.state.echoes, 125_000n);
  const fitted = {
    ...snapshot(22n, delayedFit.state),
    commandFenceRevision: 17n,
    lastCommandBatch: {
      request: {
        apiVersion: 1,
        requestId,
        baseRevision: 16n,
        command: { type: "fitReed" },
      },
      outcome: { status: "accepted", reason: null, committedRevision: 17n },
    },
  } as const;
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(fitted)), "local")),
    fitted,
  );
  const refit = advance(at(369n), 466n, [
    { tick: 465n, command: { type: "fitReed" } },
  ]);
  assert.equal(refit.outcomes[0]?.status, "accepted");
  assert.equal(refit.state.marks, 0n);
  assert.deepEqual(refit.state.arrivals, { understep: 2n, windowline: 1n });
  const refitted = { ...fitted, state: refit.state };
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(refitted)), "local")),
    refitted,
  );
  // Each hostile state was reached by a real later command, while the
  // fabricated envelope continues to report the old fit as latest.
  for (const tick of [137n, 161n, 465n, 970n]) {
    const forged = { ...fitted, state: at(tick) };
    assert.throws(
      () => decodeSave(signed(bodyOf(forged)), "local"),
      /receipt conflicts with saved progress/u,
      `fit cannot remain latest at ${tick}`,
    );
  }
});

test("a listening receiver requires a positive fence, not necessarily a receipt", () => {
  const silent = snapshot(4n, advance(initialState(), 10n, []).state);
  const importedSilent = { ...silent, commandFenceRevision: 3n };
  const importedListening = snapshot(4n, at(1n));
  for (const valid of [silent, importedSilent, importedListening]) {
    assert.equal(valid.lastCommandBatch, null);
    assert.deepEqual(
      assertSupported(decodeSave(signed(bodyOf(valid)), "portable")),
      valid,
    );
  }
  const zeroFence = { ...importedListening, commandFenceRevision: 0n };
  assert.throws(
    () => decodeSave(signed(bodyOf(zeroFence)), "portable"),
    /listening receiver requires a positive command fence/u,
  );
});

test("post-Chart Echoes are exact multiples of the fitted rate", () => {
  const sounded = at(spanTick);
  assert.notEqual(sounded.chart, null);
  assert.equal(sounded.echoes, 0n);
  const accrued = snapshot(4n, advance(sounded, spanTick + 1n, []).state);
  assert.equal(accrued.state.echoes, 250_000n);
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(accrued)), "portable")),
    accrued,
  );
  const halfTick = {
    ...accrued,
    state: { ...accrued.state, echoes: 125_000n },
  };
  assert.throws(
    () => decodeSave(signed(bodyOf(halfTick)), "portable"),
    /post-Chart Echo subunits/u,
  );
});

test("a latest manual send survives settlement and later dispatch work", () => {
  const send = { type: "send", destination: "understep" } as const;
  const paid = advance(at(spanTick), 857n, [{ tick: 857n, command: send }]);
  assert.equal(paid.outcomes[0]?.status, "accepted");
  assert.equal(paid.state.carrier?.source, "manual");
  const settled = advance(paid.state, 881n, []);
  assert.deepEqual(settled.rollup.understep, { arrivals: 1n, marks: 1n });
  assert.equal(settled.state.carrier, null);
  const next = advance(settled.state, 929n, []).state;
  assert.deepEqual(next.carrier, {
    destination: "understep",
    source: "dispatcher",
    arrivalTick: 953n,
  });
  const later = advance(next, 953n, []);
  assert.deepEqual(later.rollup.understep, { arrivals: 1n, marks: 1n });
  assert.equal(later.state.proof.understep, true);
  for (const state of [paid.state, settled.state, next, later.state]) {
    const value = withReceipt(state, send);
    assert.deepEqual(
      assertSupported(decodeSave(signed(bodyOf(value)), "portable")),
      value,
    );
  }

  const disabled = advance(next, 930n, [
    { tick: 930n, command: { type: "setDispatch", mode: "off" } },
  ]);
  // Matching destination alone doesn't establish a manual launch. Once it
  // settles, any subsequent auto launch must be under the unchanged mode.
  for (const state of [at(857n), disabled.state]) {
    assert.throws(
      () => decodeSave(signed(bodyOf(withReceipt(state, send))), "local"),
      /receipt conflicts with saved progress/u,
    );
  }
});

test("a settled send needs this pass's Mark yield, apart from proof or older work", () => {
  const beforeSend = advance(at(spanTick), spanTick + 1n, [
    { tick: spanTick + 1n, command: { type: "setDispatch", mode: "off" } },
  ]).state;
  assert.ok(beforeSend.arrivals.windowline > 0n);
  assert.equal(beforeSend.marks, 0n);
  const windowOnly = advance(at(369n), 673n, [
    { tick: 465n, command: { type: "fitReed" } },
    { tick: 577n, command: { type: "send", destination: "windowline" } },
  ]).state;
  assert.equal(windowOnly.marks, 2n);
  const proofOnly = at(881n);
  assert.equal(proofOnly.marks, 1n);
  assert.equal(proofOnly.proof.understep, true);
  const otherManual = at(345n);
  assert.equal(otherManual.carrier?.destination, "understep");
  assert.equal(otherManual.carrier?.source, "manual");
  const firstWindowline = advance(at(344n), 345n, []).state;
  const finalUnderstep = advance(at(368n), 369n, []).state;
  assert.equal(firstWindowline.marks, 3n);
  assert.equal(finalUnderstep.marks, 4n);
  const windowline = { type: "send", destination: "windowline" } as const;
  const fiveMarks = advance(at(344n), 457n, [
    { tick: 361n, command: windowline },
  ]);
  assert.equal(fiveMarks.outcomes[0]?.status, "accepted");
  assert.equal(fiveMarks.state.marks, 5n);
  const valid = withReceipt(fiveMarks.state, windowline);
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(valid)), "portable")),
    valid,
  );
  const validFirst = withReceipt(firstWindowline, windowline);
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(validFirst)), "portable")),
    validFirst,
  );
  for (const [state, destination] of [
    [beforeSend, "windowline"],
    [windowOnly, "understep"],
    [proofOnly, "understep"],
    [otherManual, "windowline"],
    [firstWindowline, "understep"],
    [finalUnderstep, "windowline"],
    [fiveMarks.state, "understep"],
  ] as const) {
    const forged = withReceipt(state, { type: "send", destination });
    assert.throws(
      () => decodeSave(signed(bodyOf(forged)), "portable"),
      /receipt conflicts with saved progress/u,
    );
  }
  const beyondGate = snapshot(3n, {
    ...finalUnderstep,
    tick: 900n,
    marks: 5n,
    arrivals: { understep: 3n, windowline: 1n },
  });
  assert.throws(
    () => decodeSave(signed(bodyOf(beyondGate)), "portable"),
    /too many arrivals in the first tutorial pass/u,
  );
});

test("a settled manual receipt with Dispatch Off retains its own transit credit", () => {
  const off = { type: "setDispatch", mode: "off" } as const;
  const start = advance(at(spanTick), spanTick + 1n, [
    { tick: spanTick + 1n, command: off },
  ]).state;
  const windowline = { type: "send", destination: "windowline" } as const;
  const understep = { type: "send", destination: "understep" } as const;
  const launch = spanTick + 112n;
  const windowArrival = launch + 96n;
  const underArrival = windowArrival + 24n;
  const two = advance(start, underArrival, [
    { tick: launch, command: windowline },
    { tick: windowArrival, command: understep },
  ]);
  assert.deepEqual(
    two.outcomes.map(({ status }) => status),
    ["accepted", "accepted"],
  );
  assert.deepEqual(two.rollup, {
    understep: { arrivals: 1n, marks: 1n },
    windowline: { arrivals: 1n, marks: 2n },
  });
  assert.equal(two.state.dispatch, "off");
  assert.equal(two.state.carrier, null);
  assert.equal(two.state.marks, 3n);
  assert.equal(two.state.echoes, 12_000_000n);
  const lastUnderstep = withReceipt(two.state, understep);
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(lastUnderstep)), "local")),
    lastUnderstep,
  );
  const wrongBank = withReceipt(two.state, windowline);
  assert.throws(
    () => decodeSave(signed(bodyOf(wrongBank)), "portable"),
    /receipt conflicts with saved progress/u,
  );
  const onlyWindowline = advance(start, windowArrival, [
    { tick: launch, command: windowline },
  ]).state;
  assert.equal(onlyWindowline.echoes, 24_000_000n);
  const atFloor = withReceipt(onlyWindowline, windowline);
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(atFloor)), "portable")),
    atFloor,
  );
  const belowFloor = {
    ...atFloor,
    state: { ...onlyWindowline, echoes: 23_750_000n },
  };
  assert.throws(
    () => decodeSave(signed(bodyOf(belowFloor)), "portable"),
    /receipt conflicts with saved progress/u,
  );
  assert.deepEqual(onlyWindowline.proof, {
    understep: false,
    windowline: false,
  });
  assert.equal(onlyWindowline.marks, 2n);
  assert.equal(onlyWindowline.carrier, null);
  const unfunded: SaveSnapshot = {
    ...atFloor,
    state: {
      ...onlyWindowline,
      dispatch: "favorUnderstep",
      echoes: 12_000_000n,
    },
  };
  assert.throws(
    () => decodeSave(signed(bodyOf(unfunded)), "portable"),
    /receipt conflicts with saved progress/u,
  );
});

test("Repeat and Favor may spend the latest manual call's transit credit", () => {
  const chartOff = advance(at(spanTick), spanTick + 1n, [
    { tick: spanTick + 1n, command: { type: "setDispatch", mode: "off" } },
  ]).state;
  const preChart = advance(at(369n), 465n, [
    { tick: 465n, command: { type: "fitReed" } },
  ]).state;
  const send = { type: "send", destination: "windowline" } as const;
  for (const [start, mode, launch, automaticSource] of [
    [preChart, "repeatUnderstep", 577n, "repeat"],
    [chartOff, "favorWindowline", spanTick + 112n, "dispatcher"],
  ] as const) {
    const change = { type: "setDispatch", mode } as const;
    for (const [commands, latest] of [
      [[change, send], send],
      [[send, change], change],
    ] as const) {
      const paid = advance(
        start,
        launch,
        commands.map((command) => ({ tick: launch, command })),
      );
      assert.ok(paid.outcomes.every(({ status }) => status === "accepted"));
      assert.equal(paid.state.carrier?.source, "manual");
      assert.equal(paid.state.carrier?.destination, "windowline");
      assert.equal(paid.state.fallbackUsed, false);
      const arrived = advance(paid.state, launch + 96n, []);
      assert.deepEqual(arrived.rollup.windowline, { arrivals: 1n, marks: 2n });
      assert.equal(arrived.state.carrier?.source, automaticSource);
      assert.equal(arrived.state.carrier?.destination, "understep");
      const spent = advance(arrived.state, launch + 120n, []);
      assert.deepEqual(spent.rollup.understep, { arrivals: 1n, marks: 1n });
      assert.equal(spent.state.carrier, null);
      assert.equal(spent.state.echoes, 12_000_000n);
      if (latest === send) {
        const underpaid = withReceipt(
          { ...spent.state, echoes: 11_750_000n },
          latest,
        );
        assert.throws(
          () => decodeSave(signed(bodyOf(underpaid)), "portable"),
          /receipt conflicts with saved progress/u,
        );
        if (mode === "favorWindowline") {
          assert.equal(spent.state.fallbackUsed, true);
          assert.deepEqual(spent.state.proof, {
            understep: true,
            windowline: false,
          });
          const cleared = withReceipt(
            { ...spent.state, fallbackUsed: false },
            latest,
          );
          assert.throws(
            () => decodeSave(signed(bodyOf(cleared)), "portable"),
            /receipt conflicts with saved progress/u,
          );
          const preferred = advance(spent.state, launch + 184n, []).state;
          assert.equal(preferred.carrier?.destination, "windowline");
          assert.equal(preferred.echoes, 0n);
          assert.equal(preferred.fallbackUsed, false);
          const next = advance(preferred, launch + 280n, []).state;
          assert.equal(next.proof.windowline, true);
          assert.equal(next.carrier?.destination, "understep");
          assert.equal(next.fallbackUsed, true);
          for (const state of [preferred, next]) {
            const value = withReceipt(state, latest);
            assert.deepEqual(
              assertSupported(decodeSave(signed(bodyOf(value)), "portable")),
              value,
            );
          }
        }
      }
      for (const state of [paid.state, arrived.state, spent.state]) {
        const value = withReceipt(state, latest);
        assert.deepEqual(
          assertSupported(decodeSave(signed(bodyOf(value)), "portable")),
          value,
        );
      }
    }
  }
});

test("a live fallback must have cost less than available preferred routing", () => {
  const off = { type: "setDispatch", mode: "off" } as const;
  const favor = { type: "setDispatch", mode: "favorWindowline" } as const;
  const start = advance(at(spanTick), spanTick + 1n, [
    { tick: spanTick + 1n, command: off },
  ]).state;
  const launch = spanTick + 111n;
  const fallback = advance(start, launch, [{ tick: launch, command: favor }]);
  assert.equal(fallback.outcomes[0]?.status, "accepted");
  assert.equal(fallback.state.echoes, 9_750_000n);
  assert.equal(fallback.state.fallbackUsed, true);
  assert.deepEqual(fallback.state.carrier, {
    destination: "understep",
    source: "dispatcher",
    arrivalTick: launch + 24n,
  });
  for (let elapsed = 0n; elapsed < 24n; elapsed++) {
    const state = advance(fallback.state, launch + elapsed, []).state;
    assert.equal(state.echoes, 9_750_000n + 250_000n * elapsed);
    const valid = withReceipt(state, favor);
    assert.deepEqual(
      assertSupported(decodeSave(signed(bodyOf(valid)), "portable")),
      valid,
    );
    const invalid = {
      ...valid,
      state: { ...state, echoes: state.echoes + 250_000n },
    };
    assert.throws(
      () => decodeSave(signed(bodyOf(invalid)), "portable"),
      /preferred Windowline was affordable/u,
    );
  }
  const settled = advance(fallback.state, launch + 24n, []);
  assert.deepEqual(settled.rollup.understep, { arrivals: 1n, marks: 1n });
  assert.equal(settled.state.fallbackUsed, true);
  const spentFallback = withReceipt(settled.state, favor);
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(spentFallback)), "portable")),
    spentFallback,
  );

  const equal = launch + 1n;
  const preferred = advance(start, equal, [{ tick: equal, command: favor }]);
  assert.equal(preferred.outcomes[0]?.status, "accepted");
  assert.equal(preferred.state.echoes, 0n);
  assert.equal(preferred.state.fallbackUsed, false);
  assert.deepEqual(preferred.state.carrier, {
    destination: "windowline",
    source: "dispatcher",
    arrivalTick: equal + 96n,
  });
  const valid = withReceipt(preferred.state, favor);
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(valid)), "portable")),
    valid,
  );
});

test("new automatic work must match the final policy at its payment boundary", () => {
  const paid = at(857n);
  const off = { type: "setDispatch", mode: "off" } as const;
  const forged = withReceipt(
    { ...paid, dispatch: "off", fallbackUsed: false },
    off,
  );
  assert.throws(
    () => decodeSave(signed(bodyOf(forged)), "local"),
    /new automatic call does not match the current policy/u,
  );
  const changed = advance(paid, 858n, [{ tick: 858n, command: off }]);
  assert.equal(changed.outcomes[0]?.status, "accepted");
  assert.deepEqual(changed.state.carrier, paid.carrier);
  assert.equal(changed.state.fallbackUsed, false);
  const valid = withReceipt(changed.state, off);
  assert.deepEqual(
    assertSupported(decodeSave(signed(bodyOf(valid)), "local")),
    valid,
  );
});

test("dispatch receipts require an unlocked change, but a paid call can cross policies", () => {
  const changed = { type: "setDispatch", mode: "favorUnderstep" } as const;
  const switched = advance(at(970n), 971n, [{ tick: 971n, command: changed }]);
  assert.equal(switched.outcomes[0]?.status, "accepted");
  assert.equal(switched.state.carrier?.destination, "windowline");
  assert.equal(switched.state.carrier?.source, "dispatcher");
  const arrived = advance(switched.state, 1065n, []).state;
  assert.equal(arrived.proof.windowline, true);
  for (const state of [switched.state, arrived]) {
    const value = withReceipt(state, changed);
    assert.deepEqual(
      assertSupported(decodeSave(signed(bodyOf(value)), "local")),
      value,
    );
  }
  const manual = advance(at(881n), 929n, [
    { tick: 929n, command: { type: "send", destination: "understep" } },
  ]).state;
  assert.equal(manual.carrier?.source, "manual");
  assert.equal(manual.fallbackUsed, true);
  const impossible = [
    withReceipt(at(65n), { type: "setDispatch", mode: "off" }),
    withReceipt(manual, { type: "setDispatch", mode: "favorWindowline" }),
  ];
  for (const value of impossible) {
    assert.throws(
      () => decodeSave(signed(bodyOf(value)), "local"),
      /receipt conflicts with saved progress/u,
    );
  }
  const unspent = at(spanTick);
  const noFallback = snapshot(3n, { ...unspent, fallbackUsed: true });
  assert.throws(
    () => decodeSave(signed(bodyOf(noFallback)), "local"),
    /fallback reservation has no paid or settled Understep call/u,
  );
});

test("paid work keeps fitted-rate accrual even if dispatch is disabled mid-call", () => {
  const beforeFirstArrival = at(160n);
  const command = { type: "setDispatch", mode: "off" } as const;
  const disabled = advance(at(857n), 880n, [{ tick: 858n, command }]);
  assert.equal(disabled.outcomes[0]?.status, "accepted");
  assert.equal(disabled.state.carrier?.source, "dispatcher");
  assert.equal(disabled.state.carrier?.arrivalTick, 881n);
  for (const value of [
    snapshot(3n, beforeFirstArrival),
    withReceipt(disabled.state, command),
  ]) {
    assert.equal(value.state.echoes, 5_750_000n);
    assert.deepEqual(
      assertSupported(decodeSave(signed(bodyOf(value)), "portable")),
      value,
    );
    const depleted = { ...value, state: { ...value.state, echoes: 0n } };
    assert.throws(
      () => decodeSave(signed(bodyOf(depleted)), "portable"),
      /paid call accrual is missing/u,
    );
    const arrival = advance(value.state, value.state.tick + 1n, []);
    assert.deepEqual(arrival.rollup.understep, { arrivals: 1n, marks: 1n });
    assert.equal(arrival.state.carrier, null);
    const after = { ...value, state: arrival.state };
    assert.deepEqual(
      assertSupported(decodeSave(signed(bodyOf(after)), "portable")),
      after,
    );
  }
});

test("every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed", () => {
  let state = initialState();
  let latest: Command | undefined;
  const witnessed = new Set<Command["type"]>();
  for (let tick = 1n; tick <= 1066n; tick++) {
    const next = advance(
      state,
      tick,
      tutorialSchedule.filter((entry) => entry.tick === tick),
    );
    for (const outcome of next.outcomes) {
      assert.equal(outcome.status, "accepted");
      latest = outcome.command;
    }
    state = next.state;
    assert.ok(latest);
    witnessed.add(latest.type);
    const value = withReceipt(state, latest);
    assert.deepEqual(encodeSave(value, "local").save.snapshot, value);
  }
  const first = at(369n);
  const fast = advance(first, 745n, [
    { tick: 465n, command: { type: "fitReed" } },
    { tick: 577n, command: { type: "send", destination: "windowline" } },
    { tick: 673n, command: { type: "send", destination: "understep" } },
    { tick: 721n, command: { type: "send", destination: "understep" } },
    { tick: 745n, command: { type: "pressStencil" } },
    { tick: 745n, command: { type: "soundSpan" } },
  ]);
  assert.ok(fast.outcomes.every((outcome) => outcome.status === "accepted"));
  assert.notEqual(fast.state.chart, null);
  const sound = fast.outcomes.at(-1);
  assert.equal(sound?.command.type, "soundSpan");
  witnessed.add(sound.command.type);
  const value = withReceipt(fast.state, sound.command);
  assert.deepEqual(encodeSave(value, "portable").save.snapshot, value);
  const unearned = { ...value, state: { ...value.state, echoes: 250_000n } };
  assert.throws(
    () => decodeSave(signed(bodyOf(unearned)), "portable"),
    /post-Chart Echoes exceed accrual since the exchange/u,
  );
  const send = { type: "send", destination: "understep" } as const;
  const paid = advance(fast.state, 817n, [{ tick: 817n, command: send }]);
  assert.equal(paid.outcomes[0]?.status, "accepted");
  assert.equal(paid.state.echoes, 0n);
  const atPayment = withReceipt(paid.state, send);
  assert.deepEqual(encodeSave(atPayment, "portable").save.snapshot, atPayment);
  const unpaidCredit = {
    ...atPayment,
    state: { ...paid.state, echoes: 250_000n },
  };
  assert.throws(
    () => decodeSave(signed(bodyOf(unpaidCredit)), "portable"),
    /post-Chart Echoes exceed accrual since the exchange/u,
  );
  assert.equal(witnessed.size, 6);
});

test("test-only historical decoder migrates in memory, one version at a time, with revalidation", () => {
  const value = snapshot(7n, at(970n));
  const { carryMs, ...body } = bodyOf(value);
  const historical = signed({ ...body, schemaVersion: 0, remainder: carryMs });
  const migrate: Migration = {
    fromVersion: 0,
    upgrade: ({ remainder, ...historicalBody }) => {
      if (typeof remainder !== "number" || remainder < 0 || remainder > 249)
        throw new DtoError("invalid v0 remainder");
      return { ...historicalBody, schemaVersion: 1, carryMs: remainder };
    },
  };
  assert.throws(() => decodeSave(historical, "local"), /No unique migration/u);
  assert.deepEqual(
    assertSupported(decodeSave(historical, "portable", [migrate])),
    value,
  );
  assert.throws(
    () => decodeSave(historical, "local", [migrate, migrate]),
    /No unique migration/u,
  );
  assert.throws(
    () =>
      decodeSave(
        signed({ ...body, schemaVersion: 0, remainder: 250 }),
        "local",
        [migrate],
      ),
    /invalid v0/u,
  );
  for (const invalid of [
    (prior: Readonly<Record<string, unknown>>) => ({
      ...prior,
      schemaVersion: 2,
    }),
    () => ({ ...bodyOf(value), revision: "8" }),
    () => ({
      ...bodyOf(value),
      state: encodeWire({
        ...value.state,
        proof: { understep: true, windowline: true },
      }),
    }),
  ])
    assert.throws(
      () =>
        decodeSave(historical, "local", [{ fromVersion: 0, upgrade: invalid }]),
      DtoError,
    );
  const future = signed({
    format: "coast-save",
    schemaVersion: 2,
    revision: "8",
    changes: [{ later: true }],
  });
  assert.equal(decodeSave(future, "local", [migrate]).kind, "future");
});

test("real alternating writes preserve the active bytes and restart at the highest usable revision", async (t) => {
  const path = await fixture(t);
  const store = await SaveStore.open(path);
  assert.deepEqual(store.status, { kind: "new" });
  assert.equal((await store.install(snapshot(1n, at(860n)))).kind, "committed");
  const first = await readFile(pathA(path));
  assert.equal((await store.install(snapshot(2n, at(970n)))).kind, "committed");
  assert.deepEqual(await readFile(pathA(path)), first);
  const second = await readFile(pathB(path));
  assert.equal(
    (await store.install(snapshot(3n, at(1065n)))).kind,
    "committed",
  );
  assert.deepEqual(await readFile(pathB(path)), second);
  const restarted = await SaveStore.open(path);
  assert.equal(restarted.status.kind, "ready");
  assert.deepEqual(restarted.status.snapshot.state, at(1065n));
  await writeFile(pathA(path), "damaged");
  const recovered = await SaveStore.open(path);
  assert.equal(recovered.status.kind, "ready");
  assert.deepEqual(recovered.status.snapshot.state, at(970n));
  assert.equal(recovered.status.snapshot.state.carrier?.source, "dispatcher");
  await writeFile(pathB(path), "damaged too");
  const blocked = await SaveStore.open(path);
  assert.equal(blocked.status.kind, "recovery");
  assert.equal(blocked.status.reason, "noUsableSlot");
  await assert.rejects(blocked.install(snapshot(1n)), /suspended/u);
});

test("equivalent ties are usable, divergent ties and unreadable siblings require recovery", async (t) => {
  const path = await fixture(t);
  const first = snapshot(4n, at(860n));
  await writeFile(pathA(path), encodeSave(first, "local").bytes);
  await writeFile(pathB(path), signed(bodyOf(first)));
  assert.equal((await SaveStore.open(path)).status.kind, "ready");
  await writeFile(pathB(path), signed(bodyOf(snapshot(4n, at(970n)))));
  const tie = (await SaveStore.open(path)).status;
  assert.equal(tie.kind, "recovery");
  assert.equal(tie.reason, "divergentTie");
  const inaccessible: SaveFileSystem = {
    ...nodeSaveFiles,
    async open(file, flags, mode) {
      if (file.endsWith("profile-b.ctsave")) throw failure("EACCES");
      return nodeSaveFiles.open(file, flags, mode);
    },
  };
  const unreadable = (await SaveStore.open(path, inaccessible)).status;
  assert.equal(unreadable.kind, "recovery");
  assert.equal(unreadable.reason, "unreadableSlot");
});

test("newer checksum-valid future save blocks writes and can be backed up verbatim", async (t) => {
  const path = await fixture(t);
  const prior = encodeSave(snapshot(3n, at(970n)), "local").bytes;
  const future = signed({
    format: "coast-save",
    schemaVersion: 2,
    revision: "4",
    authoring: [4, { x: false }],
  });
  await writeFile(pathA(path), prior);
  await writeFile(pathB(path), future);
  const blocked = await SaveStore.open(path);
  assert.equal(blocked.status.kind, "future");
  assert.equal(blocked.status.revision, 4n);
  await assert.rejects(blocked.install(snapshot(4n)), /suspended/u);
  await assert.rejects(
    blocked.exportFutureBackup(pathA(path)),
    /cannot replace/u,
  );
  const backup = join(path, "future.ctsave");
  await blocked.exportFutureBackup(backup);
  assert.deepEqual(await readFile(backup), future);
  assert.deepEqual(await readFile(pathA(path)), prior);
  const candidate = await readPortableSave(backup);
  assert.equal(candidate.kind, "future");
  await writeFile(
    pathB(path),
    signed({ format: "coast-save", schemaVersion: 2, revision: "2" }),
  );
  const available = await SaveStore.open(path);
  assert.equal(available.status.kind, "ready");
  await assert.rejects(available.installImport(candidate, 3n, 123n), /Update/u);
  await assert.rejects(available.exportFile(pathA(path)), /cannot replace/u);
  await writeFile(
    pathB(path),
    Buffer.from(future.toString().replace('"revision":"4"', '"revision":"6"')),
  );
  assert.equal((await SaveStore.open(path)).status.kind, "ready");
});

test("portable and local size budgets precede file reads and parsing", async (t) => {
  const path = await fixture(t);
  const external = join(path, "large.ctsave");
  await writeFile(external, "not JSON");
  await truncate(external, PORTABLE_SAVE_BYTES + 1);
  let reads = 0;
  const guarded: SaveFileSystem = {
    ...nodeSaveFiles,
    async open(file, flags, mode) {
      const handle = await nodeSaveFiles.open(file, flags, mode);
      return {
        stat: () => handle.stat(),
        close: () => handle.close(),
        sync: () => handle.sync(),
        writeFile: (bytes) => handle.writeFile(bytes),
        async read(...args) {
          reads++;
          return handle.read(...args);
        },
      };
    },
  };
  await assert.rejects(readPortableSave(external, guarded), SaveSizeError);
  await writeFile(pathA(path), "not JSON");
  await truncate(pathA(path), LOCAL_SAVE_BYTES + 1);
  const opened = await SaveStore.open(path, guarded);
  assert.equal(opened.status.kind, "recovery");
  assert.equal(opened.status.reason, "noUsableSlot");
  assert.ok(
    opened.status.details.some(
      (entry) =>
        typeof entry === "object" &&
        entry !== null &&
        "error" in entry &&
        entry.error instanceof SaveSizeError,
    ),
  );
  assert.equal(reads, 0);
});

test("an oversized checkpoint suspends writes without replacing the readable slot", async (t) => {
  const path = await fixture(t);
  const prior = encodeSave(snapshot(1n, at(860n)), "local").bytes;
  await writeFile(pathA(path), prior);
  const store = await SaveStore.open(path);
  const oversized = {
    ...snapshot(2n, at(970n)),
    savedAtUnixMs: 10n ** BigInt(LOCAL_SAVE_BYTES),
  };
  const result = await store.install(oversized);
  assert.equal(result.kind, "recovery");
  assert.equal(result.reason, "localBudget");
  assert.equal(store.status.kind, "recovery");
  assert.deepEqual(await readdir(path), ["profile-a.ctsave"]);
  assert.deepEqual(await readFile(pathA(path)), prior);
  const restarted = await SaveStore.open(path);
  assert.equal(restarted.status.kind, "ready");
  assert.equal(restarted.status.snapshot.revision, 1n);
});

for (const delta of [-1n, 0n, 1n]) {
  test(`paid Windowline arrival at portable cap ${delta}: checkpoint and restart exactly`, async (t) => {
    const path = await fixture(t);
    const chart = advance(at(spanTick), spanTick + 1n, [
      { tick: spanTick + 1n, command: { type: "setDispatch", mode: "off" } },
    ]).state;
    const limit = PORTABLE_TICK_LIMIT + delta;
    const store = await SaveStore.open(path);
    const imported = await store.installImport(
      encodeSave(snapshot(1n, chart), "portable").save,
      0n,
      1_700_000_000_000n,
    );
    assert.equal(imported.kind, "committed");
    const request: CommandRequest = {
      apiVersion: 1,
      requestId,
      baseRevision: imported.snapshot.revision,
      command: { type: "send", destination: "windowline" },
    };
    const launched = advance(imported.snapshot.state, limit - 96n, [
      { tick: limit - 96n, command: request.command },
    ]);
    const [outcome] = launched.outcomes;
    assert.equal(outcome?.status, "accepted");
    assert.deepEqual(launched.state.carrier, {
      destination: "windowline",
      source: "manual",
      arrivalTick: limit,
    });
    const paid: SaveSnapshot = {
      ...snapshot(2n, launched.state),
      commandFenceRevision: 2n,
      lastCommandBatch: {
        request,
        outcome: {
          status: outcome.status,
          reason: outcome.reason,
          committedRevision: 2n,
        },
      },
    };
    assert.equal((await store.install(paid)).kind, "committed");
    const restartInFlight = await SaveStore.open(path);
    assert.equal(restartInFlight.status.kind, "ready");
    assert.deepEqual(restartInFlight.status.snapshot, paid);
    const arrived = advance(restartInFlight.status.snapshot.state, limit, []);
    assert.deepEqual(arrived.rollup.windowline, { arrivals: 1n, marks: 2n });
    assert.equal(arrived.state.carrier, null);
    const checkpoint = { ...paid, revision: 3n, state: arrived.state };
    assert.equal((await restartInFlight.install(checkpoint)).kind, "committed");
    const restarted = await SaveStore.open(path);
    assert.equal(restarted.status.kind, "ready");
    assert.deepEqual(restarted.status.snapshot, checkpoint);
    assert.equal(
      advance(restarted.status.snapshot.state, limit, []).rollup.windowline
        .arrivals,
      0n,
    );
    const out = join(path, "portable.ctsave");
    await writeFile(out, "keep until export succeeds");
    if (delta > 0n) {
      await assert.rejects(restarted.exportFile(out), PortableLimitError);
      assert.equal(await readFile(out, "utf8"), "keep until export succeeds");
      const counterfeit = join(path, "outside.ctsave");
      await writeFile(counterfeit, await readFile(pathA(path)));
      await assert.rejects(readPortableSave(counterfeit), PortableLimitError);
    } else {
      await restarted.exportFile(out);
      const portable = await readPortableSave(out);
      assert.deepEqual(assertSupported(portable), checkpoint);
      const target = join(path, "imported");
      await mkdir(target);
      const importing = await SaveStore.open(target);
      assert.equal((await importing.install(snapshot(1n))).kind, "committed");
      assert.equal((await importing.install(snapshot(2n))).kind, "committed");
      const retained = await readFile(pathB(target));
      await assert.rejects(
        importing.installImport(portable, 1n, 13n),
        /revision changed/u,
      );
      // The installed candidate is precisely the already inspected input, not a
      // second read of a file which could have changed during confirmation.
      await writeFile(out, "changed after preview");
      assert.equal(
        (await importing.installImport(portable, 2n, 13n)).kind,
        "committed",
      );
      assert.deepEqual(await readFile(pathB(target)), retained);
      const restored = await SaveStore.open(target);
      assert.equal(restored.status.kind, "ready");
      assert.deepEqual(restored.status.snapshot, {
        ...snapshot(3n, arrived.state),
        savedAtUnixMs: 13n,
        carryMs: 0,
        commandFenceRevision: 3n,
        lastCommandBatch: null,
      });
    }
  });
}

test("temp write/sync faults leave active state and slots unchanged, with no stale temp", async (t) => {
  for (const stage of ["writeFile", "sync"] as const) {
    const path = await fixture(t);
    const first = encodeSave(snapshot(1n, at(860n)), "local").bytes;
    await writeFile(pathA(path), first);
    const files: SaveFileSystem = {
      ...nodeSaveFiles,
      async open(file, flags, mode) {
        const handle = await nodeSaveFiles.open(file, flags, mode);
        if (flags !== "wx") return handle;
        return {
          stat: () => handle.stat(),
          close: () => handle.close(),
          read: (...args) => handle.read(...args),
          async writeFile(bytes) {
            if (stage === "writeFile") throw failure("EIO");
            return handle.writeFile(bytes);
          },
          async sync() {
            if (stage === "sync") throw failure("EIO");
            return handle.sync();
          },
        };
      },
    };
    const store = await SaveStore.open(path, files);
    const result = await store.install(snapshot(2n, at(970n)));
    assert.equal(result.kind, "unchanged");
    assert.equal(result.reconciled, false);
    assert.deepEqual(await readFile(pathA(path)), first);
    assert.deepEqual(await readdir(path), ["profile-a.ctsave"]);
    assert.equal(store.status.kind, "ready");
    assert.equal(store.status.snapshot.revision, 1n);
  }
});

test("only Windows directory flushes tolerate EPERM and EISDIR", async () => {
  for (const code of ["EPERM", "EISDIR", "EACCES", "EINVAL", "EIO"]) {
    const error = failure(code);
    let closed = false;
    const files: SaveFileSystem = {
      ...nodeSaveFiles,
      async open() {
        return directoryHandle(
          () => {
            throw error;
          },
          () => {
            closed = true;
          },
        );
      },
    };
    const flush = syncSaveDirectory(files, "profile");
    if (process.platform === "win32" && (code === "EPERM" || code === "EISDIR"))
      await flush;
    else await assert.rejects(flush, (cause) => cause === error);
    assert.equal(closed, true, code);
  }

  const error = failure("EPERM");
  const files: SaveFileSystem = {
    ...nodeSaveFiles,
    async open() {
      throw error;
    },
  };
  await assert.rejects(
    syncSaveDirectory(files, "profile"),
    (cause) => cause === error,
  );
});

test("ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes", async (t) => {
  for (const stage of [
    "beforeRename",
    "afterRename",
    "syncOnce",
    "syncAlways",
    "readAfterRename",
  ] as const) {
    const path = await fixture(t);
    const directory = await nodeSaveFiles.realpath(path);
    const first = encodeSave(snapshot(1n, at(860n)), "local").bytes;
    await writeFile(pathA(path), first);
    let visible = false;
    let syncAttempts = 0;
    let replacing = false;
    const files: SaveFileSystem = {
      ...nodeSaveFiles,
      async rename(source, dest) {
        replacing = true;
        if (stage === "beforeRename") throw failure("EIO");
        await nodeSaveFiles.rename(source, dest);
        visible = true;
        if (stage === "afterRename" || stage === "readAfterRename")
          throw failure("EIO");
      },
      async open(file, flags, mode) {
        if (
          visible &&
          stage === "readAfterRename" &&
          file.endsWith("profile-b.ctsave")
        )
          throw failure("EIO");
        if (file !== directory || flags !== "r")
          return nodeSaveFiles.open(file, flags, mode);
        return directoryHandle(() => {
          if (!replacing) return;
          syncAttempts++;
          if (
            stage === "syncAlways" ||
            (stage === "syncOnce" && syncAttempts === 1)
          )
            throw failure("EIO");
        });
      },
    };
    const store = await SaveStore.open(path, files);
    const result = await store.install(snapshot(2n, at(970n)));
    assert.deepEqual(await readFile(pathA(path)), first);
    if (stage === "beforeRename") {
      assert.equal(result.kind, "unchanged");
      assert.equal(result.reconciled, true);
      assert.equal(syncAttempts, 1);
      assert.equal(store.status.kind, "ready");
      assert.equal(store.status.snapshot.revision, 1n);
    } else if (stage === "syncAlways" || stage === "readAfterRename") {
      assert.equal(result.kind, "recovery");
      assert.equal(result.reason, "uncertainWrite");
      assert.equal(store.status.kind, "recovery");
      await assert.rejects(store.install(snapshot(3n)), /suspended/u);
      if (stage === "syncAlways") {
        const blocked = await SaveStore.open(path, files);
        assert.equal(blocked.status.kind, "recovery");
        const fresh = await SaveStore.open(path);
        assert.equal(fresh.status.kind, "ready");
        assert.equal(fresh.status.snapshot.revision, 2n);
      }
    } else {
      assert.equal(result.kind, "committed");
      assert.equal(result.reconciled, true);
      assert.equal(syncAttempts, stage === "syncOnce" ? 2 : 1);
      assert.equal(store.status.kind, "ready");
      assert.equal(store.status.snapshot.revision, 2n);
    }
  }
});
