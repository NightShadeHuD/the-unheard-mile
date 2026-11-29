The three R1 findings are repaired. **R2 still accepts an impossible latest-command receipt on an otherwise legal state, and an impossible balance on a paid fallback call.** Neither finding requires reconstructing a unique history.

**Independent verification.** The authorized command ran once, synchronously. The twelve-file manifest matched `975ff0d21a54e91a33910549a45b3a62132707710286136a79f45b5c067675bf` before and after verification. Node `v24.22.1`, npm `12.2.3`. Format, lint, typecheck, build, test and pacing passed in order: **30/30** core/oracle/save tests, including 22 save tests; **10/10** pacing tests; no skips. `S02A-R2-QA-VERIFY-EXIT 0`. QA runtime: `openai-codex/gpt-6.2-astra`, distinct from the registered R2 author. No second reproduction was run.

### Material findings — static source reasoning, not executed failures

1. **A legal state can authenticate the wrong bank as the latest settled send.** Start from the tested fast `soundSpan` at tick 745, with Dispatch Off. Send Windowline at 857 with exactly 28 Echoes. It arrives at 953 with 24 Echoes accrued; send Understep on that same boundary, leaving 6. At 977 Understep settles: **3 Marks, 12 Echoes, no carrier, Dispatch Off**. Keep that state and change only the receipt destination from Understep to Windowline before recomputing the checksum. In `src/desktop/save-state.ts`, `workingMarksPossible` can assign one of each arrival to the three Marks, and `validateLatestCommand` returns on `carrier === null`. But if Windowline were latest, its 96 paid intervals alone would leave **at least 24 Echoes**. With Off unchanged, nothing could spend them after launch. The contradiction is in the saved balance, rule and receipt—not in a missing journal. This floor must **not** be imposed unconditionally when later automation can spend.

2. **A fallback can claim funds that required the preferred bank to launch instead.** In the golden `at(857n)` state, Favor Windowline has just paid for a Dispatcher Understep, `fallbackUsed` is true, and zero transit ticks have elapsed. Change only the saved Echo balance from zero to **10,000,000 subunits** and rehash. `validateSaveState` accepts the live-carrier minimum, reservation, granularity and upper bounds. Yet paying 18 Echoes and retaining 10 means **28 Echoes were available at launch**. At that exact threshold, `chooseBank` in `src/core/simulation.ts` selects Windowline, not the fallback. For this live reservation, subtracting fitted accrual since launch must leave **strictly less than 10 Echoes**. A later rule change cannot explain the snapshot: an accepted change clears the reservation.

Both predicates govern local decoding and portable validation. The first finding does not require corrupting the economy state at all.

### R1 repairs and legal-transition review

| Latest command | Evidence and no-human suffix |
|---|---|
| `listen` | The executed sweep preserves the listening, unfitted first pass through idle accrual. An imported listening baseline may instead have a positive fence and null receipt; a zero-fence listening state rejects. |
| `fitReed` | The tick-66 fit retains its legal 125,000-subunit remainder. Refit retains historical bank totals but has no working Marks or carrier. Paid work, settled work, Repeat and Chart pairings reject. |
| `pressStencil` | Press clears working balances and disables dispatch without erasing bank history. The unfitted pass can accrue at the slow rate; refitting would replace the receipt. |
| `soundSpan` | The fast tick-745 exchange is encoded with Sound itself latest, fitted and Off. Idle fitted accrual is legal; an extra fitted tick of Echoes at the earliest exchange rejects. |
| `send` | The executed tests reject the stale post-Chart, zero-Mark receipt and distinguish a manual arrival from a proof on the same bank. A manual Understep at 857 survives settlement at 881, automatic Understep launch at 929 and proof at 953. **Static continuation:** preferred Windowline can launch at 1041, clearing the reservation while preserving that receipt and Understep proof. Pre-Chart, manual Understep at 537 under Repeat Windowline can likewise settle at 561 and retain its receipt through repeated Windowline arrivals at 745 and 857, ending at five Marks. Finding 1 concerns an impossible **acceptance**, not rejection of those suffixes. |
| `setDispatch` | The executed switch at 971 preserves the already-paid Windowline through arrival at 1065. Off mid-call also preserves source and payout. A new rule clears fallback; by contrast, a manual launch after a fallback settlement can coexist with the existing reservation and proof when **send** is latest. |

The third R1 repair is directly exercised: at 23 elapsed fitted intervals, both the first manual call and the Dispatcher call switched Off retain **5,750,000 subunits**; rehashed zero balances reject and the real calls settle once. **No concrete false rejection** of a legal accepted state or retained receipt was identified in these traces.

### Durability and portability — executed evidence

- Real temporary slots preserved active bytes, selected the highest usable revision, recovered from corruption, distinguished equivalent from divergent ties, and blocked writes for unreadable siblings or a newer checksum-valid version. Oversized reads stopped before content reads; an oversized checkpoint retained the readable slot.
- Injected temp-write and temp-sync faults returned `unchanged`. Ambiguous rename before versus after the move resolved to `unchanged` versus `committed` by inspecting both slots and confirming directory sync. Persistent sync failure or an indeterminate reread suspended writes. This is Node file evidence, not native power-loss proof.
- At `10^24 − 1` and `10^24`, the actual accepted Windowline request survived in-flight reopen and settled reopen: revision 3, fence 2, **non-null receipt**, one arrival and two Marks, no second credit at the same tick. Export retained the entire snapshot. Fresh import into a revision-2 target installed revision/fence 3, cleared the receipt, set local timestamp `13` and carry zero, and preserved the prior slot. At `10^24 + 1`, local reopen remained exact and export refusal left existing destination bytes intact.

| Weighted dimension | Score | Basis |
|---|---:|---|
| Behavior / evidence fidelity | 0/30 | Cross-field validation accepts a false latest receipt and impossible fallback balance. |
| Edge cases and verification strength | 0/25 | The green gate covers the R1 regressions and cap boundaries but misses both material contradictions. |
| Category craft | 0/20 | Slot recovery is evidenced; the validator shared by recovery and import still admits impossible state. |
| Maintainability / accessibility | 15/15 | DTO, codec, state validation, replacement and slot selection are separated. No UI surface is in scope. |
| Traceability / handoff | 10/10 | Matching pre/post digest, distinct runtime, actual gate output and source-level counterexamples bind the judgment to R2. |

Decision: FAIL  
Total: 25/100

Held for director inspection. No later stage approved. Electron, runtime host, native durability, packaged bridge, clock/replay and command-fencing transactions remain unproved and unwaived.