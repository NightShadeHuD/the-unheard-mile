**Blocking finding — enabled Dispatch is not evidence of a later payment.** [INFERENCE from source; not a separately executed test.] Start with the post-Chart `onlyWindowline` settlement in `tests/save.test.ts`. Retain its latest manual Windowline receipt, two Marks, both proof bits false, no carrier and no reservation. Set Dispatch to `favorUnderstep`, set Echoes to 12, and recompute the checksum.

`validateLatestCommand` accepts the settled send because Dispatch is enabled and `carrier === null`. `validateSaveState` does not require a launch at 12 Echoes because Understep costs 18. Yet the manual Windowline transit earned at least 24 Echoes. A later human spend would replace the receipt. A later Dispatcher payment would either still occupy the carrier or, on settlement, set a proof bit. **Both possibilities are excluded by the snapshot.** This is a necessary contradiction, not a guess about prior policy. The tested lawful 12-Echo suffix differs: its automated Understep actually settled and set proof.

**Repairs verified.** With Off, the Windowline floor accepts 24 and rejects 23.75. A retained live fallback correctly accepts launch funding of 27.75 and rejects 28 throughout transit after subtracting elapsed credit. Both same-tick human FIFO orders round-trip; new automatic work must match the final launch-tick policy, while next-tick Off preserves paid work. No false rejection identified in those traces.

**Independent gate:** `openai-codex/gpt-6.2-astra`; prescribed shell ran once synchronously. Thirteen-file digest matched `bf63c06d822ef235dfcd8ff173cd9740519598cb9e3b331fa0cd6ab490f4873e` before and after. Node `v24.22.1`, npm `12.2.3`, `VERIFY EXIT 0`; 34/34 core/oracle/save and 10/10 pacing passed, no skips. R2 receipt regressions, injected replacement/sync faults, portable round-trips just below and at the cap, and exact local recovery with export refusal above it remained green.

| Dimension | Award | Basis |
|---|---:|---|
| Behavior / evidence fidelity | 0/30 | Shared validator admits an impossible settled balance. |
| Edge cases and verification strength | 0/25 | Tests distinguish Off from actual automated spending, but omit enabled automation with spending demonstrably absent. |
| Category craft | 0/20 | Recovery and import accept the contradiction despite sufficient saved evidence. |
| Maintainability / accessibility | 15/15 | Receipt and state predicates are localized; no UI change. |
| Traceability / handoff | 10/10 | Frozen digest, runtime, gate and named fixture bind the finding to R3. |

Hold for director inspection. No grade audit. Electron, clock/replay, command-fence transactions, native durability and packaged-renderer proof remain unwaived.

Decision: FAIL  
Total: 25/100