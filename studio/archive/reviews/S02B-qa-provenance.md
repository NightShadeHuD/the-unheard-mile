# S02B QA provenance and hold

[Registered transfer](S02B-qa-transfer.md), serial under G02. Payload 25a2893739db669b4a6e51ca05754ca9375ceef955fdf64991fc30c46a97940d matched before and after.

```sh
omp -p --mode json --no-session --no-tools --tools read,bash --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --no-pty --offline --auto-approve --model openai-codex/gpt-6.2-astra --thinking low
```

Process exit 0; final message_end role assistant, stop stop, provider openai-codex, model gpt-6.2-astra; event-line SHA-256 d8d6f1cb760e806ab8e0bd90a79ef05aba964e4dd2a08a442b8ad88e4ba13598 excluding separator. All 3 assistant segments matched exact pin, distinct from author openai-codex/gpt-6.2-sol. Prompt SHA-256 c74a7b7658034afeb0076e467a44975c5fee329e1ea3f9fc2ebd0e7bfdeeba0f. One exact synchronous Bash call; npm verify and shell exit 0; 41/41 and 10/10, zero skips.

[Executed check](S02B-qa-local-checks.md) SHA-256 b8dd6037ddc3dc6c27955e83373704ad5237f2541735fcea48b6449c1b96a47f. [Exact report](S02B-qa-report.md) SHA-256 31a87e36aaf90bf72263711686750ee9bd4f7e5b4c8a099acc85b0be26b4b8a1; stored bytes matched extracted final text without normalization.

**PASS — 100/100.** No blocking Node finding. Future wire adapter must encode the net absence Echo delta as signed canonical decimal when negative, not encode the whole Publication through unsigned encodeWire. This is not an internal bigint defect. QA holds for director inspection; no native, packaged IPC, release-performance or later gate proof. No overlap, install, payload edit, Git, project network or grade audit.
