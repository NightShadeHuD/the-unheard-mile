# A01-R2 — Mac chapter-shell fit

Author-only freeze for [A01-R2 registration](A01-R2-registration.md). Prior A01/R1 registrations and evidence remain at their original paths. No QA transfer, reviewer, milestone, CTO/Vision gate, commit, or release. Expected author route `openai-codex/gpt-6-luna`; director validates actual completion.

## Frozen payload

Ordered candidate inventory and per-file SHA-256 values: [dist/a01-r2-payload.manifest](../../dist/a01-r2-payload.manifest), SHA-256 `154a15bc1f0ac81ccf5e22b4a30670e5b3c26c62fd73dcde4497bf7ce99e3a69`. Recipe: SHA-256 of the exact manifest bytes, including final LF. Inventory includes the original A01 and R1 registrations plus this R2 registration and renderer/changelog payload. This handoff and runtime evidence are not part of the candidate digest.

## Checks and observed app

After the final source/changelog edit, ran `npm_config_offline=true npm run build && npm_config_offline=true npm test`. Build: `✓ built in 32ms`; tests: `ℹ tests 43`, `ℹ pass 43`, `ℹ fail 0`, `ℹ skipped 0`. Retained output: [dist/a01-r2-checks.log](../../dist/a01-r2-checks.log), SHA-256 `37c0e43207c2ae57012068f13a2e13b4f4b275c0090c189ea096ac4264391177`.

Self-launched Electron `v45.5.0`, isolated temporary profile, loopback-only DevTools, DPR 2; actual native CSS viewport `920×808`. `1280×720` was a CDP CSS-viewport emulation inside that app because this Electron's Browser window-bounds API is unavailable (no native window resize). Actual inputs: Tab to transcript, Tab to Listen, Enter accepted Listen; visible pointer accepted Fit a Reed and Send to Understep. No app-state injection. Screenshots were viewport-bounded (`captureBeyondViewport=false`) and visually inspected.

Geometry log: [dist/a01-r2-native.log](../../dist/a01-r2-native.log), SHA-256 `ddc8f1c2ddce03232a9aa738bcbb0a0272f3c546567c2dfdef0c3e3f5f52ce0e`. It records Mara/Listen bounds and no page scroll at both opening viewports; post-Listen objective/resources/action-reason bounds and no page scroll at `920×808`; Fit and first Understep-transit action/reason geometry at `920×808` and `1280×720`, with no overall page scroll. Opening screenshot is the untraced slate; Listen screenshot shows the accepted trace.

| Capture | Path | SHA-256 |
|---|---|---|
| Opening, native 920×808 | `dist/a01-r2-opening-920x808.png` | `4489c9a67f9cbe970fee4f5b4221706a8e24c7e0fcf4a1e6921f608098e46ad6` |
| Opening, 1280×720 CSS | `dist/a01-r2-opening-1280x720.png` | `80e021ac87ef5e3a69b473593d8fa1dd01558de942970e5c52769c110f291f2d` |
| Keyboard Listen accepted | `dist/a01-r2-listen-920x808.png` | `b71b42cba0e14c273c3f867156b330eb4c776f0665e6b6523311376c89c89cd5` |
| Fit a Reed accepted | `dist/a01-r2-fit-reed-920x808.png` | `8c454b0a12ec8ba12649aefb169d5ca86380d51ce94cdafdcf1967794fb63ce7` |
| First Understep transit, native 920×808 | `dist/a01-r2-busy-920x808.png` | `fe922ce411a48643b1338c0607a426c1b11ea2fe531255fdd5cb74f3b5e99cc2` |
| Same busy state, 1280×720 CSS | `dist/a01-r2-busy-1280x720.png` | `d253905cbe3012aacd97a7c9ef21f07c961d01d26acf4712b64f85a5f659e2cc` |

## Limits

Per the bounded smoke scope, the later state is the legal first Understep transit, before Chart: dispatch/proof/totals are empty there. A post-Chart state and its summaries, dialog Back/Confirm, actual native 200% zoom/tiny reflow, and screen-reader behavior were not verified. The 1280×720 result is viewport emulation, not a resized native window. Do not infer full-chapter, post-Chart, or 200% acceptance from this author freeze; report these limits to the director. Temporary app profile/process were cleaned.