# A01-R2 QA — 42.5/100 · FAIL/HOLD

**Acceptance blocker: post-Chart wide fit.** After Sound the Span, the page fit the native 920×808 viewport. At the registered normal-wide CSS viewport of 1280×720, the page measured 1280×741: **21 px of vertical excess**. The action rows remained accessible; the failure is page fit, not clipped normal action buttons or blocked progression. `chapter.css:205–211` allocates three tracks. Evidence: `chart-native` and `chart-wide` in `dist/a01-r2-qa-native.log`; `dist/a01-r2-qa-chart-wide.png`.

**Nonblocking accessibility defect:** Shrinking to 460×404 CSS emulation with a dialog already open clipped the focused **Back** control. Tab recovery was verified on the Span dialog. Actual native 430×448 reflow passed. System `Cmd+=` had no effect; native 200% zoom remains **unverified**, not a failed horizontal-fit test.

**Checks performed by the registered pass:** QA verified author completion `525c28f1` (`openai-codex/gpt-6-luna`); the frozen nine-file recomputation matched `154a15bc1f0ac81ccf5e22b4a30670e5b3c26c62fd73dcde4497bf7ce99e3a69`. QA inspected all six hash-matched author captures and their geometry: untraced opening, focused Listen result, Fit and first transit. Author proof did not include post-Chart. QA independently played through two Stencils and Sound the Span without state injection. Build passed; 43/43 tests passed (`dist/a01-r2-qa-checks.log`). **Dissent is limited to extending the author’s early fit results to post-Chart.**

| Dimension | Score | Basis |
|---|---:|---|
| Behavior / evidence fidelity | 0/30 | Required wide target failed. |
| Edge cases / verification | 25/25 | Actual tiny-window alternative and direct post-Chart boundary evidence. |
| Category craft | 0/20 | Registered wide layout did not fit. |
| Maintainability / accessibility | 7.5/15 | Focused-dialog clipping was recoverable. |
| Traceability / handoff | 10/10 | Conditional on matching final QA identity and receipt. |

**Issuance:** Read-only review of the two QA logs and `studio/reviews/README.md`; no writes, additional gates or tests. Author evidence remains immutable at `dist/a01-r2-checks.log` and `dist/a01-r2-native.log`; independent output uses the matching `-qa-` companions. Bind QA identity (`openai-codex/gpt-6.2-astra`) to the completed event’s provider/model fields and receipt the SHA-256 of its verbatim report text as exact UTF-8 bytes, without trimming or adding a newline.

**Next owner: Operations — return A01-R2 to the layout author.** No CTO/Vision escalation, milestone, commit or release.