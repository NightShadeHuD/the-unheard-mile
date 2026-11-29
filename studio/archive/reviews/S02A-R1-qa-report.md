**All three original blockers are repaired. S02A-R1 still fails cross-field validation:** the frozen codec accepts impossible latest-command receipts and a paid carrier balance that the core cannot produce.

**Independent verification.** The exact authorized command ran once, synchronously. The eleven-file manifest matched `5ecabc820f7ae569960d49e97c4e4374f4777e80d210809e9811de5c68716920` before and after verification. Node `v24.22.1`, npm `12.2.3`. Format, lint, typecheck, build, test and pacing passed in order: 26/26 core/oracle/save tests, including 18 save tests; 10/10 pacing tests; no skips. `S02A-R1-QA-VERIFY-EXIT 0`. No additional reproduction was run.

### Material findings — static inference, not executed failures

| Severity | Source and fixture | Finding |
|---|---|---|
| High | `src/desktop/save-codec.ts`, `decodeV1`, `fitReed`; `tests/save.test.ts`, `fitted` and `at(161n)` | Keep the tested fit receipt at fence 17 and replace its state with `at(161n)`. That state is fitted and pre-Chart, so the receipt check passes. But its first Understep delivery has settled. Before the first Stencil there is no automation: the manual send necessarily followed the fit and superseded its receipt. The repaired Chart check does not catch this false durable command identity. |
| High | `src/desktop/save-codec.ts`, `decodeV1`, `send`; cap fixture’s `chart` and `paid.lastCommandBatch` | Pair the real accepted Windowline receipt at fence 2 with the fixture’s **pre-send** Chart state: Dispatch Off, no carrier, zero Marks. The historical Windowline arrival count satisfies the decoder. It cannot witness this request: a pre-Chart send would have been superseded by `soundSpan`; a post-Chart send must either still be in flight or have paid two Marks, which cannot be spent after the Chart. |
| Medium | `src/desktop/save-state.ts`, `validateSaveState`, carrier and lifetime Echo checks; tutorial `at(160n)` | Set only this state’s Echoes to zero and rehash. Its Understep call launched at 137 and is due at 161. At tick 160, 23 fitted intervals have credited **5,750,000 subunits** since payment. Nothing can spend Echoes while that carrier is occupied. Zero passes the granularity, transit and lifetime **upper** bounds. Portable import can therefore install a balance missing earned currency. |

These contradictions follow from the current phase, receipt, or pending call. None requires authentication, a command journal, or reconstruction of a unique history. I found no concrete **false rejection** of a reachable state or legitimate retained receipt in the inspected predicates.

### Executed repair and boundary evidence

| Check | Result |
|---|---|
| Latest `fitReed` after Chart | `a latest Fit a Reed receipt survives before the Chart but not after it` preserved the accepted tick-66 fit, including its legal **125,000** pre-Chart remainder, and rejected the rehashed tick-970 Chart pairing. |
| Listening at fence zero | The zero-fence listening snapshot rejected. A silent tick-10 checkpoint at fence zero, imported silent and listening states with positive fences and null receipts, and the separate accepted Listen receipt all round-tripped. |
| Post-Chart divisibility | One fitted tick after the Chart preserved **250,000** subunits; the rehashed **125,000** balance rejected. The stricter divisor is confined to the Chart branch. |
| Paid arrival at `10^24 − 1` and `10^24` | Each fixture imported a Chart, submitted the actual base-1 manual Windowline request to `advance`, and installed its accepted outcome at revision/fence 2. Full snapshot equality held on in-flight reopen and after settlement at revision 3, still fence 2. Settlement credited one arrival and two Marks; advancing again to the same tick credited none. Export preserved the complete non-null receipt. |
| Fresh import and beyond-cap retention | Each legal export imported into a separate revision-2 profile as revision/fence 3, receipt null, local timestamp `13`, carry zero, prior active bytes intact. The source timestamp and carry were not reused; `installImport` derives revision from the target. At `10^24 + 1`, local reopen retained the exact settled snapshot and receipt. Export refusal preserved existing destination bytes, and portable reading of the copied local snapshot rejected. |

**Durability evidence.** Real temporary files exercised inactive-slot replacement, active-byte preservation, corrupt-slot fallback, equivalent and divergent ties, unreadable siblings, future-version write blocking and verbatim backup. Oversized inputs were rejected before content reads; an oversized checkpoint retained the readable slot. Injected temp-write and temp-sync faults returned definite `unchanged`. Ambiguous rename outcomes were distinguished by rereading both slots and confirming parent sync: `unchanged` before the move, `committed` after it. Persistent sync failure or an indeterminate reread suspended writes; cold open did not publish while sync still failed. These are Node file and fault-injection results, not power-loss or cross-platform durability proof.

The green gate also covers the Node 1,024-digit DTO round trips, deterministic checksum, malformed input and test-only migration. Electron host/publication, OS locking, native dialogs, command retry/fencing transactions, clock/replay, packaged bridge and native-platform proof remain **ungraded and unwaived**.

| Weighted dimension | Score | Basis |
|---|---:|---|
| Behavior / evidence fidelity | 0/30 | The required cross-field validation still accepts contradictory receipts and balances. |
| Edge cases and verification strength | 0/25 | The registered repairs and cap boundaries are directly evidenced; the passing gate misses the material contradictions above. |
| Category craft | 0/20 | Durable replacement is evidenced, but the same incomplete validator governs local recovery and portable installation. |
| Maintainability / accessibility | 15/15 | DTO, state validation, codec, file replacement and slot selection have distinct responsibilities. No UI surface in scope. |
| Traceability / handoff | 10/10 | Frozen digest, exact check, exits, named fixtures and evidence limits bind the judgment to R1. |

Decision: FAIL
Total: 25/100

Held for director inspection.