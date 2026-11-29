# S02C QA provenance and hold

[Registered transfer](S02C-qa-transfer.md), serial under G02. Payload 0d1e1ce7ef0a76815ac9a6bb8ce56971fc3849257df8ad6bcd89b9ab1b93a186 matched before and after.

```sh
omp -p --mode json --no-session --no-tools --tools read,bash --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --no-pty --offline --auto-approve --model openai-codex/gpt-6.2-astra --thinking low
```

Process exit 0; final message_end role assistant, stop stop, provider openai-codex, model gpt-6.2-astra; exact event-line SHA-256 5944728cd004be08fd5b80a5fe862fb4987cba6d30a1f82464c47d56eccbd901 excluding separator. All 6 assistant segments matched exact pin, distinct from author openai-codex/gpt-6.2-sol. Prompt SHA-256 d93bec26faa8831eff4541a47b0df27eb1ed42266fba780de76d827357cd55be. Observed one exact synchronous Bash call.

[Executed QA checks](S02C-qa-local-checks.md) SHA-256 b29e210dcbe7dadf842482a4582dd4be132fbd6ee3f9b48e5ea29efb70799dff; npm verify exited 0, 42/42 and 10/10, no skips. Native smoke exited 0: fresh isolated-profile app://game/ renderer, baseline Listen present, narrow command/observe/read bridge, no renderer require/process. This read-only check does not establish control visibility, usable input or OS suspend. Separately, exact author native transcript at dist/s02c-native.log matched SHA-256 06fabde77565bdbfc0dabd1163024acc492c7a57a8d0d4a3e20033864b42dd40; its interaction evidence was supplied to QA but not independently rerun. [Exact report](S02C-qa-report.md) SHA-256 fec80d6ee4491184b520df5f0262789f90ae139dd028988e83a7e2da6beca2ae; stored bytes matched extracted final text without normalization.

**FAIL — 35/100.** Static finding, not an observed OS event: suspend during loadURL precedes authority.start(); authority can become ready while host remains sleeping, and subsequent resume can return idle without replay. Hold for director inspection. No frozen edit, Git, install, project network, overlap, grade audit or final Art/native matrix proof.
