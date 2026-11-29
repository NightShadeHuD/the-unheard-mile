# A01-R3-E1 independent QA — FAIL/hold

Hard failure: required native evidence is incomplete. Fresh build and tests passed; neither exchange reached Confirm. This is an evidence failure, not a demonstrated renderer regression.

Runtime: pinned standalone JSON preflight receipt `openai-codex/gpt-6.2-astra`; macOS 27.2.1 (26B131), Darwin arm64, Node v24.22.1, npm 12.2.3, installed Electron v45.5.0. `shasum -a 256` matched both entries in `studio/reviews/A01-R3-freeze.md`. No changed-lines claim.

One fresh `npm run build && npm test`: build exit 0; test exit 0, 43/43 passed. The separate original log's 43/43 is historical. Native driver exit 1. Each launch used `npm start -- --user-data-dir=<disposable> --remote-debugging-address=127.0.0.1 --remote-debugging-port=<port>` with default sandbox; ports 19541–19543 respectively. All three npm launchers exited 1 after deliberate SIGTERM cleanup, not a reported application crash.

Compiled `advance(initialState(), tick, commands)` fixtures used `tutorialSchedule`; all three `SaveStore.install` results were committed, revision/fence 1, last batch null, carry 0, timestamp `BigInt(Date.now())`. Exact inputs and snapshots are in the fixture JSON.

- Stencil 369, commands strictly before 369: readiness probe read `.hidden` on absent `#work`; no interaction evidence.
- Span 785, second press included, same-tick sound and dispatch excluded: live tick 786, sound reason null before pointer open. Back received focus. Both enabled buttons were inside the viewport and passed center-point hit tests at native 920×808 and CSS 460×404 (deviceScaleFactor 2, mobile false; not zoom). Compact preview scrolled 85.5 CSS px with page offset 0. Back returned focus to `preview-span`. After Enter to reopen, the immediate focus assertion observed `preview-span`, not `back`. Traversal and activation were not established; no exchange footprint verified.
- Chart 1065, full schedule: both saved proof bits true. Same readiness-probe failure as Stencil; neither native nor CSS 1280×720 action/status bounds or page fit established. No bounded screenshot captured. No second attempt.

SHA-256 / evidence IDs (exact file bytes):
```
0bff98470c5561d202192b7bc090d7e13fa69c208e4e78405d81c658fd550f13  src/renderer/chapter.css
d2e53eea2236b235b3f2ab6c7e69e63b194ee4d1d707e5437845092fcdc37a86  src/renderer/index.html
fe236cd2f44b5caa6ee3fe214f3607f00435ee5a9eb564f1e2c5526581b9857e  dist/a01-r3-e1-original-build-test.log
a5290233d94bb755e2b12cb9fadc3ce91ccbdfae44fdd1cdcdaed3c1b6926f1b  dist/a01-r3-e1-build.log
8090d6a8a989f6ea87f3e2feb43bad3c11d61c54d1ebe5aab3f15d8b8063a2b8  dist/a01-r3-e1-test.log
e640faefdef22e21b091f3ccf988f12a4639642d5cac27a30714d4988e5ee3b5  dist/a01-r3-e1-native-fixture.json
c9c93366fcc20cb49092f15d1bcd8970d5515600bb62574a1e565a55459cc67e  dist/a01-r3-e1-native.log
```

Ledger rubric: behavior/evidence 0/30 (exchange outcomes missing); edge verification 0/25 (registered viewport checks missing); category craft 0/20 (post-Chart fit unproved); maintainability/accessibility 0/15 (keyboard completion unproved); traceability/handoff 10/10 (frozen inputs, fixture commands, runtime, exits and failure evidence identified). **Total 10/100 — FAIL/hold.** Severity: blocking QA evidence gap. Dissent: none recorded. Next owner: Director for disposition; no grade or later gate.