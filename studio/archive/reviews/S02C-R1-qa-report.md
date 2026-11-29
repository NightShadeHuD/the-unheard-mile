The original startup race is closed for the reviewed path. `src/desktop/main.ts` calls `authority.start()` before registering power listeners or awaiting `loadURL`. Startup, suspend and resume therefore enter the authority queue in order; main reports their results in the same order. Suspend or quit changes the generation, so a stale startup or resume completion cannot reopen input. Page load sets `pageReady` and republishes the current frame, including its block, view and absence; it does not replay the startup result.

**Independent check:** The prescribed Bash ran once synchronously. Payload SHA-256 matched `f7be5f5a06fb835d2d1964c342506baf451652ebff08b4c1d30445f4167f95eb` before and after. Offline `npm run verify` exited 0 on Node v24.22.1/npm 12.2.3: 43/43 tests and 10/10 pacing cases passed, none skipped.

The regression test pauses a real startup checkpoint at rename and queues suspend and resume before releasing it. A command is denied while startup is pending. From tick 1060, startup credits 250 ms to reach 1061; suspend captures one active tick to 1062; resume credits 750 ms UTC, not the 10,000 ms monotonic jump, to reach 1065. The resumed publication shows one Windowline arrival and acknowledgement. Reopening the store directly asserts **tick 1065**; the test does not separately assert the arrival and acknowledgement on reread. Duplicate resume is idle. This exercises the real authority with controlled clocks, not Electron power-event delivery; main-process gating was checked in source.

**Author-only UI evidence:** The separately hash-verified transcript `930b064a55506c9e79e9a9e995136372b01a32b422c5723e6448238bc5f6828e` records a native click on visible, enabled Listen at `app://game/`, the visible next beat and an on-disk Listen receipt. QA did not rerun the smoke. No physical suspend, packaging or Art claim.

| Dimension | Award |
|---|---:|
| Behavior / evidence fidelity | 30/30 |
| Edge cases and verification strength | 25/25 |
| Category craft | 20/20 |
| Maintainability / accessibility | 15/15 |
| Traceability / handoff | 10/10 |

Decision: PASS  
Total: 100/100

Hold for director inspection.