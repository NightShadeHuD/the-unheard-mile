import { createHash } from "node:crypto";
import {
  decodeCommandRequestDto,
  decodeStateDto,
  decodeUnsigned,
  DtoError,
  encodeWire,
  exactFields,
  objectFields,
} from "./dto.js";
import type { CommandRequest } from "./dto.js";
import type { State } from "../core/simulation.js";
import { validateLatestCommand, validateSaveState } from "./save-state.js";

export const PORTABLE_SAVE_BYTES = 1_048_576;
export const LOCAL_SAVE_BYTES = 4_194_304;
export const PORTABLE_TICK_LIMIT = 10n ** 24n;
const currentVersion = 1;
const saveFormat = "coast-save";

export interface AcceptedReceipt {
  readonly request: CommandRequest;
  readonly outcome: {
    readonly status: "accepted";
    readonly reason: null;
    readonly committedRevision: bigint;
  };
}

export interface SaveSnapshot {
  readonly revision: bigint;
  readonly savedAtUnixMs: bigint;
  readonly carryMs: number;
  readonly commandFenceRevision: bigint;
  readonly lastCommandBatch: AcceptedReceipt | null;
  readonly state: State;
}

export class SaveSizeError extends DtoError {}
export class PortableLimitError extends DtoError {}

export function canonicalJson(input: unknown): string {
  type Token =
    | { kind: "value"; value: unknown }
    | { kind: "text"; value: string };
  const tokens: Token[] = [{ kind: "value", value: input }];
  const output: string[] = [];
  while (tokens.length > 0) {
    const token = tokens.pop();
    if (token === undefined) break;
    const { kind, value } = token;
    if (kind === "text") {
      output.push(value);
      continue;
    }
    if (
      value === null ||
      typeof value === "string" ||
      typeof value === "boolean" ||
      (typeof value === "number" && Number.isFinite(value))
    ) {
      output.push(JSON.stringify(value));
    } else if (Array.isArray(value)) {
      output.push("[");
      tokens.push({ kind: "text", value: "]" });
      for (let index = value.length - 1; index >= 0; index--) {
        tokens.push({ kind: "value", value: value[index] });
        if (index > 0) tokens.push({ kind: "text", value: "," });
      }
    } else {
      const object = objectFields(value);
      const keys = Object.keys(object).sort();
      output.push("{");
      tokens.push({ kind: "text", value: "}" });
      for (let index = keys.length - 1; index >= 0; index--) {
        const key = keys[index]!;
        tokens.push({ kind: "value", value: object[key] });
        tokens.push({
          kind: "text",
          value: `${index > 0 ? "," : ""}${JSON.stringify(key)}:`,
        });
      }
    }
  }
  return output.join("");
}

function digest(body: unknown): string {
  return createHash("sha256").update(canonicalJson(body), "utf8").digest("hex");
}

export interface Migration {
  readonly fromVersion: number;
  // Validate historical shape/invariants and return the next unsigned envelope.
  readonly upgrade: (body: Readonly<Record<string, unknown>>) => unknown;
}

function schemaVersion(body: Record<string, unknown>): number {
  const value = body.schemaVersion;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new DtoError("Invalid save schema version");
  }
  return value;
}

function decodeReceipt(input: unknown): AcceptedReceipt | null {
  if (input === null) return null;
  const { request, outcome } = exactFields(input, ["request", "outcome"]);
  const { status, reason, committedRevision } = exactFields(outcome, [
    "status",
    "reason",
    "committedRevision",
  ]);
  if (status !== "accepted" || reason !== null)
    throw new DtoError("Only one accepted command receipt can be stored");
  const decoded = decodeCommandRequestDto(request);
  if (objectFields(request).requestId !== decoded.requestId) {
    throw new DtoError("Stored request ID is not canonical");
  }
  return {
    request: decoded,
    outcome: {
      status,
      reason,
      committedRevision: decodeUnsigned(committedRevision),
    },
  };
}

function decodeV1(input: unknown): SaveSnapshot {
  const body = exactFields(input, [
    "format",
    "schemaVersion",
    "revision",
    "savedAtUnixMs",
    "carryMs",
    "commandFenceRevision",
    "lastCommandBatch",
    "state",
  ]);
  if (body.format !== saveFormat || body.schemaVersion !== currentVersion)
    throw new DtoError("Invalid v1 envelope");
  const revision = decodeUnsigned(body.revision);
  const savedAtUnixMs = decodeUnsigned(body.savedAtUnixMs);
  const commandFenceRevision = decodeUnsigned(body.commandFenceRevision);
  const { carryMs } = body;
  if (
    typeof carryMs !== "number" ||
    !Number.isInteger(carryMs) ||
    carryMs < 0 ||
    carryMs > 249 ||
    Object.is(carryMs, -0)
  ) {
    throw new DtoError("Invalid sub-tick carry");
  }
  if (commandFenceRevision > revision)
    throw new DtoError("Command fence exceeds snapshot revision");
  const lastCommandBatch = decodeReceipt(body.lastCommandBatch);
  if (lastCommandBatch !== null) {
    const { request, outcome } = lastCommandBatch;
    if (
      outcome.committedRevision !== commandFenceRevision ||
      request.baseRevision >= commandFenceRevision
    ) {
      throw new DtoError(
        "Command receipt conflicts with the accepted revision fence",
      );
    }
    Object.freeze(request.command);
    Object.freeze(request);
    Object.freeze(outcome);
    Object.freeze(lastCommandBatch);
  }
  const state = decodeStateDto(body.state);
  validateSaveState(state);
  if (state.listening && commandFenceRevision === 0n) {
    throw new DtoError(
      "A listening receiver requires a positive command fence",
    );
  }
  if (lastCommandBatch !== null) {
    validateLatestCommand(state, lastCommandBatch.request.command);
  }
  Object.freeze(state.arrivals);
  Object.freeze(state.proof);
  if (state.carrier !== null) Object.freeze(state.carrier);
  Object.freeze(state);
  return Object.freeze({
    revision,
    savedAtUnixMs,
    carryMs,
    commandFenceRevision,
    lastCommandBatch,
    state,
  });
}

function validatePortable({ state }: SaveSnapshot): void {
  const { tick, echoes, marks, stencils, arrivals } = state;
  if (
    tick > PORTABLE_TICK_LIMIT ||
    echoes > 4_000_000n + 250_000n * tick ||
    marks > 2n * tick ||
    arrivals.understep > 2n * tick ||
    arrivals.windowline > 2n * tick ||
    stencils > tick
  ) {
    throw new PortableLimitError(
      "This history exceeds the portable save limit; local recovery retains it exactly",
    );
  }
}

export interface SupportedSave {
  readonly kind: "supported";
  readonly checksum: string;
  readonly snapshot: SaveSnapshot;
}

export interface FutureSave {
  readonly kind: "future";
  readonly checksum: string;
  readonly schemaVersion: number;
  readonly revision: bigint;
}

export type DecodedSave = SupportedSave | FutureSave;
export type SaveScope = "local" | "portable";

export function saveByteLimit(scope: SaveScope): number {
  return scope === "local" ? LOCAL_SAVE_BYTES : PORTABLE_SAVE_BYTES;
}

export function decodeSave(
  bytes: Uint8Array,
  scope: SaveScope,
  migrations: readonly Migration[] = [],
): DecodedSave {
  if (bytes.byteLength > saveByteLimit(scope))
    throw new SaveSizeError(`Save exceeds the ${scope} byte limit`);
  let parsed: unknown;
  try {
    parsed = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
  } catch (cause) {
    throw new DtoError("Save is not valid UTF-8 JSON", { cause });
  }
  const { sha256, ...unsigned } = objectFields(parsed);
  if (
    unsigned.format !== saveFormat ||
    typeof sha256 !== "string" ||
    !/^[a-f0-9]{64}$/u.test(sha256) ||
    digest(unsigned) !== sha256
  ) {
    throw new DtoError("Save format or checksum is invalid");
  }
  let body = unsigned;
  let version = schemaVersion(body);
  if (version > currentVersion) {
    return {
      kind: "future",
      revision: decodeUnsigned(body.revision),
      schemaVersion: version,
      checksum: sha256,
    };
  }
  while (version < currentVersion) {
    const steps = migrations.filter(
      ({ fromVersion }) => fromVersion === version,
    );
    const step = steps[0];
    if (steps.length !== 1 || step === undefined)
      throw new DtoError(`No unique migration from schema ${version}`);
    body = objectFields(step.upgrade(body));
    const next = schemaVersion(body);
    if (
      next !== version + 1 ||
      body.format !== saveFormat ||
      body.revision !== unsigned.revision
    ) {
      throw new DtoError(
        `Migration from schema ${version} must advance one schema and retain save identity`,
      );
    }
    version = next;
  }
  const snapshot = decodeV1(body);
  if (scope === "portable") validatePortable(snapshot);
  return { kind: "supported", checksum: sha256, snapshot };
}

export function encodeSave(snapshot: SaveSnapshot, scope: SaveScope) {
  const data = encodeWire(snapshot);
  const body = { format: saveFormat, schemaVersion: currentVersion, ...data };
  const canonicalBody = canonicalJson(body);
  const checksumFieldBytes = ',"sha256":"'.length + 64 + '"'.length;
  if (
    Buffer.byteLength(canonicalBody, "utf8") + checksumFieldBytes >
    saveByteLimit(scope)
  ) {
    throw new SaveSizeError(`Save exceeds the ${scope} byte limit`);
  }
  const validated = decodeV1(body);
  if (scope === "portable") validatePortable(validated);
  const checksum = createHash("sha256")
    .update(canonicalBody, "utf8")
    .digest("hex");
  const bytes = Buffer.from(
    canonicalJson({ ...body, sha256: checksum }),
    "utf8",
  );
  const save: SupportedSave = {
    kind: "supported",
    checksum,
    snapshot: validated,
  };
  return { bytes, save };
}
