# A01-R3-E1 — serial transfer to independent QA

**Authorization and predecessor.** Issued solely under Director's explicit authorization following confirmation of the frozen two-file match and archived-log handoff. Predecessor registration: `studio/reviews/A01-R3-E1-registration.md`; preceding handoff: `studio/reviews/A01-R3-E1-handoff.md`. This immutable record authorizes only a serial transfer for the registered evidence-only pass. Current owner: pinned independent QA `openai-codex/gpt-6.2-astra`. Route classification: **unknown**; no overlap is authorized. Reviewer must establish trusted completed-event `message.provider` / `message.model` and workspace evidence access before checks. This transfer does not authorize a grade or any later gate.

**Trusted author metadata.** Transfer author is `openai-codex/gpt-6-luna`, effort `low`, from trusted parent `<vibe-turn>` for completed turn 1 in session `mac-r3-evidence-registration` (provider `openai-codex`, model `gpt-6-luna`; status completed). This closes the Operations identity pending notice without modifying the prior handoff. Historical layout-author identity was not established from available `history://a01-compact-defects` metadata and is left unstated.

**Frozen scope and exact existing evidence.** Only these frozen source files are in scope, with recipe `shasum -a 256` on each path:

```text
0bff98470c5561d202192b7bc090d7e13fa69c208e4e78405d81c658fd550f13  src/renderer/chapter.css
 d2e53eea2236b235b3f2ab6c7e69e63b194ee4d1d707e5437845092fcdc37a86  src/renderer/index.html
```

(The leading space before the second digest is presentation only.) Archived original author log path: `~/.omp/agent/sessions/-Documents-ai-made-incremental-game/2026-11-28T18-56-10-580Z_01a22383-cf54-7628-9ce2-d8685fee90db/local/48.log`. Its reviewer-readable byte-for-byte copy is `dist/a01-r3-e1-original-build-test.log`; both have SHA-256 `fe236cd2f44b5caa6ee3fe214f3607f00435ee5a9eb564f1e2c5526581b9857e` by `shasum -a 256`. Parent verified the historical log contains 43/43; this is historical evidence, not fresh QA.

**Evidence boundary and next owner.** QA evidence writing under the registered `dist/a01-r3-e1-*` prefix is permitted. Product code and all prior artifacts remain untouched. Continue only the registration's independent QA proof and write its evidence to registered paths; no network or concurrent work. QA must first prove actual completed message provider/model and workspace evidence access. The next owner after this transfer is independent QA `openai-codex/gpt-6.2-astra`; any subsequent owner or gate requires its own authorization. No runner was launched, no tests were run, and no grade, Vision decision, commit, release, or later phase is authorized by this record.
