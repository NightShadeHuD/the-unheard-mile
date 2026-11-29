import type { AbsenceRollup } from "./authority.js";
import { encodeWire } from "./dto.js";
import type { Wire } from "./dto.js";

export function encodeAbsence(absence: AbsenceRollup): Wire<AbsenceRollup> {
  const { echoChange, markChange, ...unsigned } = absence;
  return {
    ...encodeWire(unsigned),
    echoChange: echoChange.toString(),
    markChange: markChange.toString(),
  };
}
