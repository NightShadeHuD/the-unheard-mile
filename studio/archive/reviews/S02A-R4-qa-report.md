**Blocking finding — R4 accepts a settled Favor fallback whose reservation has disappeared.** [INFERENCE from source; not separately executed.] Take `spent.state` from the `favorWindowline`, latest-`send` case in `tests/save.test.ts:595–650`. Keep its 12 Echoes, three Marks, manual Windowline receipt, Understep proof, no Windowline proof and empty carrier. Change only `fallbackUsed` from `true` to `false` and rehash.

`settledSendEchoFloor` still credits one settled Understep payment, and 12 Echoes is below either launch threshold, so the shared validator accepts. But the manual Windowline earned at least 24 Echoes. Reaching 12 requires the later Understep fallback. That fallback sets the reservation; a later preferred payment clearing it would still be live or would have left Windowline proof. A human policy change would replace the receipt. The retained fields exclude all three explanations.

**R3’s exact finding is fixed.** The rehashed 12-Echo, no-proof, no-carrier regression rejects. Legal Repeat and Favor traces round-trip at manual launch, automatic payment and settlement; 12 Echoes passes and 11.75 rejects for the latest manual send. The missing negative case is the cleared reservation, not the spending arithmetic.

Prescribed shell ran once. Frozen digest matched before and after; Node `v24.22.1`, npm `12.2.3`, `VERIFY EXIT 0`. All 34 core/oracle/save and 10 pacing tests passed without skips.

| Dimension | Score |
|---|---:|
| Behavior / evidence fidelity | 0/30 |
| Edge cases and verification strength | 0/25 |
| Category craft | 0/20 |
| Maintainability / accessibility | 15/15 |
| Traceability / handoff | 10/10 |

Decision: FAIL  
Total: 25/100