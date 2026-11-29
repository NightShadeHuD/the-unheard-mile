**S02A fails causal validation despite a green independent verify.** The frozen codec accepts both an impossible last accepted command and a balance that core cannot produce. Neither finding depends on reconstructing a player’s history.

**Observed QA check.** I ran the authorized shell once. The ten-file manifest matched `776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379` before and after verification. Node `v24.22.1`, npm `12.2.3`; format, lint, typecheck and build passed; 23/23 core/oracle/save tests, including 15 save tests, and 10/10 pacing tests passed, none skipped. `S02A-QA-VERIFY-EXIT 0`. These are independent results, not the author’s timings.

### Material findings — static inference, not additional executed tests

| Severity | Source locator | Evidence and consequence |
|---|---|---|
| High | `src/desktop/save-codec.ts`, `decodeV1`, `fitReed` receipt branch | Take the tested Chart state `at(970n)`. Give it revision 22, fence 17, and an accepted `fitReed` receipt with base 16 and committed revision 17. The fence checks pass, and the only `fitReed` progress check is that the Reed is fitted. Yet `src/core/simulation.ts`’s `applyAccepted(soundSpan)` grants a fitted Reed, and `reedReason` rejects fitting it thereafter. If the fit preceded the Chart, the later accepted `soundSpan` superseded its receipt. No no-command checkpoint or import can produce this pairing. The decoder accepts a false durable retry identity. |
| High | `src/desktop/save-codec.ts`, `decodeV1`; `tests/save.test.ts`, `snapshot` and the portable-cap cases | A listening profile with fence `0` and no receipt validates. From blank, Listen requires an accepted command; bringing in a listening state by import also creates a positive fence. Autonomous checkpoints preserve that fence. The cap tests themselves install progressed fixtures with fence `0`: they prove exact state arithmetic and file handling, not causally valid envelope provenance. Their import source also already has a null receipt, so clearing a **non-null** receipt is implemented but not exercised there. |
| Medium | `src/desktop/save-state.ts`, `validateSaveState`, Echo granularity and Chart branch | Take the tested fast Chart at tick 745, change its zero Echo balance to `125000` subunits, and rehash. It passes the slow-rate divisibility and lifetime-budget checks. `soundSpan` resets Echoes to zero; the Chart permanently keeps the fitted rate of `250000` per tick, and both route costs are multiples of `250000`. A half-fitted-tick balance is impossible at **any** post-Chart checkpoint. Portable import can install it. |

**False-rejection check.** I found no concrete reachable state or legitimate retained receipt rejected by the inspected predicates. In particular, take the cap fixture’s manual Windowline send at `limit − 96` and retain its actual accepted receipt. With no intervening command, the matching carrier initially witnesses the send; at `limit` the carrier clears and the Windowline arrival count is positive. `decodeV1` accepts either condition without requiring the carrier to remain in flight or the fence to equal the later checkpoint revision. This is a static deduction: the executed cap tests used null receipts. The defects above are **false acceptances** of locally detectable contradictions, not demands for authentication or unique replay.

### Evidence that holds

- **Wire and envelope:** The Node tests round-tripped 1,024-digit request, state and reply/projection quantities; rejected noncanonical decimals and malformed DTOs; checked recursive lexical key order, array order, checksum damage and malformed UTF-8. The test-only v0 migration exercised adjacent-version, identity and final-state validation. SHA-256 establishes content consistency, not authorship.
- **Limits and import:** Real oversized files at 1 MiB + 1 and 4 MiB + 1 were rejected with zero content reads. An oversized local write retained the readable slot. Paid arrivals at `10^24 − 1` and `10^24` survived restart, export and import exactly; at `10^24 + 1`, local recovery remained exact and export refusal preserved destination bytes. The stale expected revision was rejected; changing the selected file after preview did not change the imported state. Fresh local revision, fence, timestamp, zero carry and prior-slot preservation were asserted.
- **Selection and durability:** Real alternating writes preserved active bytes. Equivalent ties opened; divergent supported ties and unreadable siblings held for recovery. A newer checksum-valid future envelope blocked writes and backed up byte-for-byte; older or checksum-invalid future data did not displace the supported slot. The future-versus-supported divergent tie follows from the common checksum comparison in `inspect`; it was not a separate executed fixture.
- **Ambiguous replacement:** Temp write/sync faults returned unreconciled `unchanged`. An attempted rename that threw before moving the file returned reconciled `unchanged` after reread and parent sync; a throw after the actual rename returned reconciled `committed`. One parent-sync failure recovered on confirmation; persistent sync failure or an indeterminate target reread suspended writes. Cold open with persistent sync failure did not publish the revision. These are injected faults on real files, not power-cut or native cross-platform proof.

Electron locking/publication, native dialogs, command fencing/retry service, monotonic/UTC replay and the seven-day absence cap, packaged wide DTOs and native durability evidence remain **unwaived and ungraded** here.

| Shared dimension | Score | Basis |
|---|---:|---|
| Behavior / evidence fidelity | 0/30 | Required causal validation fails. |
| Edge cases and verification strength | 0/25 | Strong file-fault evidence, but the target-bound fixtures omit valid receipt/fence history and miss the demonstrated contradictions. |
| Category craft | 0/20 | Durable installation is evidenced; acceptance of impossible envelope contents fails the persistence contract. |
| Maintainability / accessibility | 15/15 | DTO, validation, file operations and selection have distinct responsibilities; no UI surface in scope. |
| Traceability / handoff | 10/10 | Frozen digest, distinct reviewer route, exact command, exits, test scope and evidence limits are attributable. |

Decision: FAIL  
Total: 25/100

Holding for director inspection.