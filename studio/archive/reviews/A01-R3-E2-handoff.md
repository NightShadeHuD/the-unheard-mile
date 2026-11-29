# A01-R3-E2 — frozen driver handoff

Registration: `studio/reviews/A01-R3-E2-registration.md`. Authorized driver-only retry; predecessor E1 remains immutable. Owner: Studio Operations author `openai-codex/gpt-6-luna`. Not a QA or reviewer transfer. Director must inspect this handoff before separately authorizing transfer to independent pinned QA `openai-codex/gpt-6.2-astra`.

## Frozen artifact and source guard

The sole throwaway driver is `dist/a01-r3-e2-driver.mjs`, SHA-256 `cd0a2aa7458469f8e7fe84e939d4b950658969db794d0b6b9b38729e90c83463` (`shasum -a 256 dist/a01-r3-e2-driver.mjs`). Frozen sources remain unchanged: `src/renderer/chapter.css` `0bff98470c5561d202192b7bc090d7e13fa69c208e4e78405d81c658fd550f13`; `src/renderer/index.html` `d2e53eea2236b235b3f2ab6c7e69e63b194ee4d1d707e5437845092fcdc37a86` (recipe `shasum -a 256 <path>`). Static syntax check `node --check dist/a01-r3-e2-driver.mjs` passed. Source hashes were recomputed in the same final check and match. No build/test or live fixture run was done on this author turn; retain E1's prior 43/43 evidence only as prior evidence.

## Exact future run and fixtures

Pinned QA command after separate Director transfer: `node dist/a01-r3-e2-driver.mjs` (Node 24, npm 12.2.3, installed Electron 45.5.0 on mac arm64). It runs three serial disposable-profile launches using `npm start -- --user-data-dir=<profile> --remote-debugging-address=127.0.0.1 --remote-debugging-port=<port>`, default sandbox, loopback-only CDP, bounded waits and cleanup. It compiles each saved fixture through `initialState`, `tutorialSchedule`, `advance`, `project`, and `SaveStore.install`; no renderer state injection. It requires a matching local app-page target and checks work UI/projection plus the eligible fixture opener before native input. Timeout captures target URL, HTTP status, target list or DOM probe/status. Screenshots are captured while each dialog is open, before any close; cleanup is bounded.

- `Stencil-369`: 369n; schedule commands strictly earlier than 369; expects `#stencil` present and enabled `#preview-stencil`, focus opener, Enter, dialog open, Back initially focused, Tab traversal to Confirm and exactly one Enter activation. Native actual target 920×808.
- `Span-785`: 785n; includes second `pressStencil` at 785 and omits `soundSpan`/dispatch. Expects eligible `#preview-span`, dialog Back focus, keyboard traversal, one Confirm activation. Explicitly emulated CSS viewport 460×404, not claimed native.
- `Chart-1065`: full schedule through 1065n; expected both saved proof bits true and Chart visible; dialog keyboard proof and screenshot at explicitly emulated CSS 1280×720, not claimed native.

CDP keyboard events include Enter key/code with VK 13/native 36 and Tab with VK 9/native 48. Driver log includes readiness DOM/status and projection probe, dialog focus, traversal IDs, Confirm state and post-activation observable. QA must inspect exact evidence and report actual runtime identity; a planned run is not evidence.

## Reserved evidence and recipes

All newly generated outputs are unique `dist/a01-r3-e2-*`: `native.log`, `fixture.json`, and `stencil-369.png`, `span-785.png`, `chart-1065.png`; each exact-byte digest recipe is `shasum -a 256 <path>`. Driver, registration and this handoff digests use the same command. No E1 output is overwritten. Driver is frozen; any requested correction requires a new authorized registration and new artifact digest. Stop on source drift. No QA, grade, commit, release or subsequent gate is authorized by this handoff.