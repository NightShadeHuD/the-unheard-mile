**R4’s exact repro is fixed.** In `tests/save.test.ts`, the settled `favorWindowline` checkpoint with 12 Echoes, three Marks, a latest manual Windowline send, Understep-only proof and an empty carrier round-trips with `fallbackUsed: true`. Changing only that flag to `false` and recomputing the checksum rejects with a receipt conflict. That is a typed cross-field rejection, not a checksum failure.

**No false rejection found in the reviewed traces.** The preferred Windowline payment clears the reservation and round-trips at zero Echoes, before Windowline proof exists. Its settlement and the next live Understep fallback also round-trip. `settledSendEchoFloor` does not count that live fallback a second time as settled spending. The bound applies to a retained latest send; treating older proof as evidence of delivery under the latest policy would require chronology the save does not record.

Prescribed shell ran once. Frozen SHA-256 `c87916d6026864ec8d2ca5eef39699034b434970bc84cb8561432e89450e7572` matched before and after. Node `v24.22.1`, npm `12.2.3`, `VERIFY EXIT 0`; 34/34 core/oracle/save and 10/10 pacing tests passed, no skips.

| Dimension | Score |
|---|---:|
| Behavior / evidence fidelity | 30/30 |
| Edge cases and verification strength | 25/25 |
| Category craft | 20/20 |
| Maintainability / accessibility | 15/15 |
| Traceability / handoff | 10/10 |

Hold at independent QA. No grade audit or sign-off performed; host, clock, fencing and platform gates remain open.

Decision: PASS  
Total: 100/100