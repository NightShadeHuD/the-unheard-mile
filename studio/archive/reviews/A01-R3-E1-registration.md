# A01-R3-E1 — evidence-only successor registration

**Authority and action.** Director's explicit continuation authorizes this single evidence-only successor for the two already-frozen A01-R3 files. This does not reopen or modify the freeze. Prior A01-R3 QA FAIL (82.5) cited unavailable original build/test log and incomplete native proof; no new renderer regression was observed. No pre-R3 changed-line claims are made because HEAD was unborn. Cleared frozen inputs: `src/renderer/chapter.css` SHA-256 `0bff98470c5561d202192b7bc090d7e13fa69c208e4e78405d81c658fd550f13`; `src/renderer/index.html` SHA-256 `d2e53eea2236b235b3f2ab6c7e69e63b194ee4d1d707e5437845092fcdc37a86`; source freeze `studio/reviews/A01-R3-freeze.md`. Owner remains Studio Operations. No owner transfer is authorized or recorded until Director confirms the freeze. One active pass globally; serial only, no overlap.

**Scope / limits.** Registration and handoff only, plus recovery/capture of specifically registered evidence. No source edits, QA execution, build/test, external network, Git, grade, sign-off, commit, release or subsequent gate is authorized here. This registration must precede evidence capture and checks. After registration, compare both scoped file SHA-256 values once using `shasum -a 256`; any mismatch stops this action. On exact match, copy the original log byte-for-byte to the registered reviewer-readable path, hash source and destination with `shasum -a 256`, require equal digests, and publish the immutable handoff. Do not run or claim the registered future QA commands in this Operations stage.

**Prospective evidence manifest (all paths reserved serially; no overlapping writer).**

| Path | Role / recipe |
|---|---|
| `dist/a01-r3-e1-original-build-test.log` | Reviewer-readable byte-for-byte copy of original author log; compare source/destination SHA-256 (`shasum -a 256`). |
| `dist/a01-r3-e1-build.log` | Prospective QA build output; exact bytes SHA-256. |
| `dist/a01-r3-e1-test.log` | Prospective QA test output; exact bytes SHA-256. |
| `dist/a01-r3-e1-native-fixture.json` | Prospective isolated native fixture metadata; exact bytes SHA-256. |
| `dist/a01-r3-e1-native.log` | Prospective native interaction/measurement log; exact bytes SHA-256. |
| `dist/a01-r3-e1-screen.png` | Prospective screen evidence; exact bytes SHA-256. |
| `dist/a01-r3-e1-qa-report.md` | Prospective independent QA report; exact UTF-8 bytes SHA-256, without trimming/added newline. |
| `dist/a01-r3-e1-qa-events.jsonl` | Prospective pinned QA completed-event capture; exact bytes SHA-256. |
| `dist/a01-r3-e1-review-manifest.txt` | Prospective evidence inventory and digest manifest; each listed file via `shasum -a 256`. |
| `studio/reviews/A01-R3-E1-handoff.md` | Operations immutable author handoff; SHA-256 with `shasum -a 256`. |
| `studio/reviews/A01-R3-E1-qa-report.md` | Prospective immutable independent QA report copy; exact UTF-8 byte SHA-256. |
| `studio/reviews/A01-R3-E1-qa-provenance.md` | Prospective QA trusted completed-event metadata, using `message.provider` and `message.model` from JSON event; exact bytes SHA-256. |
| `studio/reviews/A01-R3-E1-grade-audit.md` | Prospective distinct grade/Vision review receipt, only after QA and further Director authorization; exact bytes SHA-256. |
| `studio/reviews/A01-R3-E1-grade-provenance.md` | Prospective trusted completed-event metadata for grade reviewer; exact bytes SHA-256. |
| `studio/reviews/A01-R3-E1-transfer.md` | Proposed reviewer-transfer proof, not issued until Director confirms freeze and authorizes transfer; exact bytes SHA-256. |

**Original source log.** `~/.omp/agent/sessions/-Documents-ai-made-incremental-game/2026-11-28T18-56-10-580Z_01a22383-cf54-7628-9ce2-d8685fee90db/local/48.log`. Parent verified it contains historical 43/43. No digest is asserted before copy/capture.

**Prospective reviewers and proof (not active owners).** After this serial Operations action, proposed independent QA route is pinned `openai-codex/gpt-6.2-astra`; distinct grade and Vision route is `openai-codex/gpt-6.1-sol`. These are plans only, not transfers or active work. QA must freshly run `npm run build && npm test`, expected 43/43, on arm64 macOS, Node 24/npm 12.2.3, pinned installed Electron. QA must record repeatable enabled Stencil at 369n excluding commands at/after 369n, and Span at 785n with the second `pressStencil` included and `soundSpan` / `setDispatch` omitted, plus full golden 1065n after Chart with both proof bits true. Native isolated loopback app, no `--no-sandbox`; native 920×808 plus clearly labeled CSS 1280×720 and compact 460×404 emulation. Use native inputs, no state injection; verify ordinary enabled-confirm pointer hit tests and one keyboard Confirm, Back initial and returned focus, independently scrollable content, post-Chart fit and action bounds.

**Fixture outline.** Construct through `advance`, `initialState`, and `tutorialSchedule`; use `SaveStore.install` with revision/fence `1n`, carry `0`, `Date.now`, and no last batch. Do not invent or inject state. Record exact command/steps, outputs, runtime identity, logs and limitations at the stage actually observed.

**Acceptance and escalation.** First exact-match both frozen hashes. Then byte-copy source log and establish matching source/destination SHA-256. Handoff must identify actual author/Operations runtime provider/model from trusted metadata; if unavailable, state `pending Director capture`, never infer. Bind exact paths/digests, scope, limits, acceptance and next decision. Stop and escalate to Director on digest drift, copy/hash mismatch, missing actual identity or resource conflict. Proposed handoff and transfer do not authorize QA, grade, Vision, freeze transfer or subsequent gates.
