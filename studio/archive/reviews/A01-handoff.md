# A01 — Apple-silicon opening atlas author freeze

[Registration](A01-registration.md); dependency is activated MAC-FIRST and accepted S02C-R1 baseline `f7be5f5a06fb835d2d1964c342506baf451652ebff08b4c1d30445f4167f95eb`. Author-only freeze; no review, milestone, commit, release or platform claim.

## Candidate digest

Ordered inventory: `CHANGELOG.md`, `README.md`, `src/renderer/atlas.ts`, `src/renderer/chapter.css`, `src/renderer/chapter.ts`, `src/renderer/index.html`, `studio/reviews/A01-registration.md`. Recipe: `LC_ALL=C shasum -a 256` over those paths in that order; SHA-256 the exact resulting manifest bytes including final LF. Payload SHA-256: `c2032ee93212b183e26fc76f800ab21bb88a5612ad4f99d8f70e8fecda06abe1`.

```text
fc24444cddb020976263c705e1895f61b6ca5a0d2612abd15f9f405a1a869229  CHANGELOG.md
b1a875add12537797074ff95be91ea472c28684990b9cdb59b7a37d7835c395b  README.md
b2dd7989a47a3c5a79a53b94f710d3e0e9fa3f71c16398a5d9e95faa27d8fa11  src/renderer/atlas.ts
d33f96bbd9e51354e85037cc3af4a7fa213fa80cf34d74e5abe95fee18aee5e6  src/renderer/chapter.css
3fd6fa4464d57ad674b7d4d97c2ea86813e31a17155a6ae1bd4525ff0397ec86  src/renderer/chapter.ts
9c60e0b8fe9d62dcb831a619de36e766150945b9325dac7ca37f431a11a75907  src/renderer/index.html
064337104ba5d798067f3e5d42463883b8033be5d72d8adf1afada892013f0a4  studio/reviews/A01-registration.md
c2032ee93212b183e26fc76f800ab21bb88a5612ad4f99d8f70e8fecda06abe1  -
```

## Checks and observed native evidence

Command run once after final source edit: `npm_config_offline=true npm run build && npm_config_offline=true npm test`. Actual short output: build `✓ 5 modules transformed`, `✓ built in 23ms`; tests `ℹ tests 43`, `ℹ pass 43`, `ℹ fail 0`, `ℹ skipped 0`, duration `741.070583ms`. Exact retained output: [dist/a01-checks.log](../../dist/a01-checks.log), SHA-256 `e607ac7701fb0bfdcc256ef9e54f6b71316d9a4621255e111de71e0635542a68`.

Native evidence used the locally launched Electron app (`./node_modules/.bin/electron --version` → `v45.5.0`), exact `app://game/` renderer, loopback-only DevTools, and two separate fresh isolated profiles. Actual input was a pointer click flow and a keyboard-only Tab/Enter flow. Both accepted Listen, showed the knock in the transcript and the room trace, retained Echo count/rate and Fit a Reed eligibility/time, waited until Reed cost was available, accepted Fit a Reed, and exposed the next Understep action. At the accepted Listen capture: Echoes `4`, rate `0.5`/second, Reed cost `12`, `Need 8 more Echoes. Ready in 16 s.` The visible focus moved to Fit a Reed after Listen and to Send to Understep after fitting. Profiles and app processes were cleaned up.

Exact native trace: [dist/a01-native.log](../../dist/a01-native.log), SHA-256 `7d93563c2340711ac238fa61b21f285025c2a45905f97a94f8f43577249a6d54`.

| Capture | Path | SHA-256 |
|---|---|---|
| Pointer, opening | `dist/a01-pointer-before.png` | `0542b75314fae00395e6a6555ebfcefd5b131b5989865c572cdec432c2ae54d6` |
| Pointer, Listen accepted | `dist/a01-pointer-listen.png` | `4906ad9a6bfb47f090672d562c868fedc43a1a3e18f9e1a724957f3cf3aee729` |
| Pointer, Reed fitted | `dist/a01-pointer-reed.png` | `071cfcdd9f06db447d9f2bbb9892f1f07cf72910f60b6c3ecad15ed7da19b230` |
| Keyboard, opening | `dist/a01-keyboard-before.png` | `0542b75314fae00395e6a6555ebfcefd5b131b5989865c572cdec432c2ae54d6` |
| Keyboard, Listen accepted | `dist/a01-keyboard-listen.png` | `04172860ddf7596a71ac9d3248c4c2ef208f6c502778f6cc27e4149debbf1119` |
| Keyboard, Reed fitted | `dist/a01-keyboard-reed.png` | `5ef314f35ea0e315615adcefc67e12f7cbbc6a0ca8e215cd52a3391ee4347512` |

Opening, answered and fitted captures were visually inspected. The opening capture shows Mara's unchanged line and Listen as the only visible control; the transcript is semantic DOM and the canvas is decorative. The authored atlas has no runtime asset dependency and updates only when its state/geometry key changes, with DPR capped at 2. Renderer consumes projection only; no economy/eligibility logic was added. No audio was implemented.

## Limits and next owner

This is an opening visual pass, not final atlas, full chapter, audio, packaged release, native screen-reader or milestone evidence. No separate screen-reader, high-contrast or 200% browser-zoom run was performed; captures were at a 920 CSS-pixel viewport. The native smoke proves this opening interaction only, not later beats or progression. Actual author route remains the registered expectation `openai-codex/gpt-6-luna`; local receipt records no trusted completed-provider metadata, so the director must validate actual completion. Hold this exact freeze for director inspection, then only the assigned serial QA and CTO/Vision gates may proceed.