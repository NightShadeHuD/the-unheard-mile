import { SPAN_CHART } from "../core/simulation.js";
import type { Command, Projection, State } from "../core/simulation.js";

export type Wire<T> = T extends bigint
  ? string
  : T extends object
    ? { readonly [K in keyof T]: Wire<T[K]> }
    : T;

export class DtoError extends Error {}

type Reader<T> = (input: unknown) => T;

export function objectFields(input: unknown): Record<string, unknown> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new DtoError("Expected a plain object");
  }
  const prototype = Object.getPrototypeOf(input);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new DtoError("Expected a plain object");
  }
  return input as Record<string, unknown>;
}

export function exactFields(input: unknown, keys: readonly string[]) {
  const record = objectFields(input);
  if (
    Reflect.ownKeys(record).length !== keys.length ||
    keys.some((key) => !Object.hasOwn(record, key))
  ) {
    throw new DtoError(`Expected exactly these fields: ${keys.join(", ")}`);
  }
  return record;
}

export function decodeUnsigned(input: unknown): bigint {
  if (typeof input !== "string" || !/^(0|[1-9][0-9]*)$/u.test(input)) {
    throw new DtoError("Expected an unsigned canonical decimal string");
  }
  return BigInt(input);
}

export function encodeUnsigned(value: bigint): string {
  if (typeof value !== "bigint" || value < 0n) {
    throw new DtoError("Expected an unsigned bigint");
  }
  return value.toString();
}

export function encodeWire<T>(value: T): Wire<T> {
  return wireValue(value) as Wire<T>;
}

function wireValue(value: unknown): unknown {
  if (typeof value === "bigint") return encodeUnsigned(value);
  if (
    value === null ||
    typeof value === "boolean" ||
    typeof value === "string"
  ) {
    return value;
  }
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (Array.isArray(value)) return value.map(wireValue);
  return Object.fromEntries(
    Object.entries(objectFields(value)).map(([key, item]) => [
      key,
      wireValue(item),
    ]),
  );
}

function shape<T extends Record<string, Reader<unknown>>>(fields: T) {
  type Decoded = { readonly [K in keyof T]: ReturnType<T[K]> };
  const keys = Object.keys(fields);
  const readers = Object.entries(fields);
  return (input: unknown): Decoded => {
    const record = exactFields(input, keys);
    return Object.fromEntries(
      readers.map(([key, read]) => {
        try {
          return [key, read(record[key])];
        } catch (error) {
          if (!(error instanceof DtoError)) throw error;
          throw new DtoError(`${key}: ${error.message}`);
        }
      }),
    ) as Decoded;
  };
}

function oneOf<const T extends string | number | boolean>(
  ...values: T[]
): Reader<T> {
  return (input) => {
    for (const value of values) if (input === value) return value;
    throw new DtoError(`Expected one of: ${values.join(", ")}`);
  };
}

function bool(input: unknown): boolean {
  if (typeof input !== "boolean") throw new DtoError("Expected a boolean");
  return input;
}

function nullable<T>(read: Reader<T>): Reader<T | null> {
  return (input) => (input === null ? null : read(input));
}

function banks<T>(read: Reader<T>) {
  return shape({ understep: read, windowline: read });
}

const destination = oneOf("understep", "windowline");
const mode = oneOf(
  "off",
  "repeatUnderstep",
  "repeatWindowline",
  "favorUnderstep",
  "favorWindowline",
);
const launchSource = oneOf("manual", "repeat", "dispatcher");
const namedChart = oneOf(SPAN_CHART);
const chart = nullable(namedChart);
const arrivalTotals = banks(decodeUnsigned);
const proofBits = banks(bool);
const carrierFields = {
  destination,
  arrivalTick: decodeUnsigned,
  source: launchSource,
};
const working = {
  echoes: decodeUnsigned,
  marks: decodeUnsigned,
  reedFitted: bool,
  dispatch: mode,
};
const balanceFields = { ...working, stencils: decodeUnsigned };

export const decodeStateDto: Reader<State> = shape({
  ...balanceFields,
  tick: decodeUnsigned,
  listening: bool,
  carrier: nullable(shape(carrierFields)),
  fallbackUsed: bool,
  chart,
  arrivals: arrivalTotals,
  proof: proofBits,
});

export const coreReasons = [
  "alreadyApplied",
  "locked",
  "carrierBusy",
  "insufficientEchoes",
  "insufficientMarks",
  "insufficientStencils",
] as const;
const eligibility = shape({
  reason: nullable(oneOf(...coreReasons)),
  shortfall: nullable(
    shape({
      resource: oneOf("echoes", "marks", "stencils"),
      amount: decodeUnsigned,
    }),
  ),
  remainingTicks: nullable(decodeUnsigned),
});
const routes = banks(
  shape({
    echoCost: decodeUnsigned,
    travelTicks: decodeUnsigned,
    marks: decodeUnsigned,
  }),
);
const journal = shape({
  answeredMara: bool,
  heardUnderstep: bool,
  heardWindowline: bool,
  stencilStored: bool,
  chart,
  acknowledged: bool,
});
const keep = { journal, listening: bool };
const readMissingBank = shape({
  destination,
  favor: oneOf("favorUnderstep", "favorWindowline"),
});
function missingProof(input: unknown) {
  if (!Array.isArray(input) || input.length > 2)
    throw new DtoError("Expected at most two proof banks");
  const entries = Array.from(input, readMissingBank);
  const seen = new Set<string>();
  for (const entry of entries) {
    if (
      seen.has(entry.destination) ||
      entry.favor !==
        (entry.destination === "understep"
          ? "favorUnderstep"
          : "favorWindowline")
    ) {
      throw new DtoError("Invalid missing proof bank");
    }
    seen.add(entry.destination);
  }
  return entries;
}

export const decodeProjectionDto: Reader<Projection> = shape({
  tick: decodeUnsigned,
  balances: shape(balanceFields),
  echoRate: decodeUnsigned,
  reedCost: decodeUnsigned,
  routes,
  arrivals: arrivalTotals,
  journal,
  tutorial: oneOf(
    "answerMara",
    "fitReed",
    "sendUnderstep",
    "sendWindowline",
    "earnStencil",
    "pressStencil",
    "repeatDispatch",
    "soundSpan",
    "proveDispatcher",
    "complete",
  ),
  carrier: nullable(
    shape({ ...carrierFields, remainingTicks: decodeUnsigned }),
  ),
  dispatch: shape({
    fallbackUsed: bool,
    next: nullable(shape({ destination, remainingTicks: decodeUnsigned })),
  }),
  proof: shape({ delivered: proofBits, missing: missingProof }),
  moves: shape({
    listen: eligibility,
    fitReed: eligibility,
    send: banks(eligibility),
    setDispatch: shape({
      off: eligibility,
      repeatUnderstep: eligibility,
      repeatWindowline: eligibility,
      favorUnderstep: eligibility,
      favorWindowline: eligibility,
    }),
    pressStencil: eligibility,
    soundSpan: eligibility,
  }),
  previews: shape({
    pressStencil: nullable(
      shape({
        keep: shape({ ...keep, stencils: decodeUnsigned }),
        exchange: shape(working),
        gain: shape({ stencils: decodeUnsigned }),
      }),
    ),
    soundSpan: nullable(
      shape({
        keep: shape(keep),
        exchange: shape(balanceFields),
        gain: shape({ chart: namedChart, reedFitted: oneOf(true) }),
        routes,
      }),
    ),
  }),
});

export interface CommandRequest {
  readonly apiVersion: 1;
  readonly requestId: string;
  readonly baseRevision: bigint;
  readonly command: Command;
}

function command(input: unknown): Command {
  const record = objectFields(input);
  switch (record.type) {
    case "listen":
    case "fitReed":
    case "pressStencil":
    case "soundSpan":
      exactFields(input, ["type"]);
      return { type: record.type };
    case "send":
      exactFields(input, ["type", "destination"]);
      return { type: "send", destination: destination(record.destination) };
    case "setDispatch":
      exactFields(input, ["type", "mode"]);
      return { type: "setDispatch", mode: mode(record.mode) };
    default:
      throw new DtoError("Invalid command type");
  }
}

function uuid(input: unknown): string {
  if (
    typeof input !== "string" ||
    !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.test(input)
  ) {
    throw new DtoError("Expected a UUID");
  }
  return input.toLowerCase();
}

export class UnsupportedApiError extends DtoError {}

const requestFields = shape({
  apiVersion: oneOf(1),
  requestId: uuid,
  baseRevision: decodeUnsigned,
  command,
});

export function decodeCommandRequestDto(input: unknown): CommandRequest {
  const { apiVersion } = objectFields(input);
  if (
    typeof apiVersion === "number" &&
    Number.isSafeInteger(apiVersion) &&
    apiVersion !== 1
  ) {
    throw new UnsupportedApiError("Unsupported command API version");
  }
  return requestFields(input);
}

export function readableRequestId(input: unknown): string | null {
  try {
    return uuid(objectFields(input).requestId);
  } catch (error) {
    if (!(error instanceof DtoError)) throw error;
    return null;
  }
}

const replyReason = oneOf(
  ...coreReasons,
  "staleRevision",
  "invalidRequest",
  "unsupportedApiVersion",
  "busy",
  "saveUnavailable",
);
export type ReplyReason =
  | (typeof coreReasons)[number]
  | "staleRevision"
  | "invalidRequest"
  | "unsupportedApiVersion"
  | "busy"
  | "saveUnavailable";
export interface CommandReply {
  readonly apiVersion: 1;
  readonly requestId: string | null;
  readonly status: "accepted" | "rejected" | "retry";
  readonly reason: ReplyReason | null;
  readonly committedRevision: bigint | null;
  readonly projection: Projection | null;
}

const replyFields = shape({
  apiVersion: oneOf(1),
  requestId: nullable(uuid),
  status: oneOf("accepted", "rejected", "retry"),
  reason: nullable(replyReason),
  committedRevision: nullable(decodeUnsigned),
  projection: nullable(decodeProjectionDto),
});

export function decodeCommandReplyDto(input: unknown): CommandReply {
  const reply = replyFields(input);
  const { status, reason, requestId, committedRevision, projection } = reply;
  if (status === "accepted") {
    if (
      reason !== null ||
      requestId === null ||
      committedRevision === null ||
      projection === null
    ) {
      throw new DtoError(
        "An accepted reply must identify its commit and projection",
      );
    }
  } else if (
    reason === null ||
    committedRevision !== null ||
    (status === "retry") !==
      (reason === "busy" || reason === "saveUnavailable") ||
    (projection === null &&
      reason !== "invalidRequest" &&
      reason !== "unsupportedApiVersion") ||
    (reason === "unsupportedApiVersion" && projection !== null) ||
    (requestId === null &&
      reason !== "invalidRequest" &&
      reason !== "unsupportedApiVersion")
  ) {
    throw new DtoError("Inconsistent uncommitted command reply");
  }
  return reply;
}
