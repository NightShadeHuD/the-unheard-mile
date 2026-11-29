# S02A-R5 QA provenance and hold

[Registered transfer](S02A-R5-qa-transfer.md), serial under G02. Payload c87916d6026864ec8d2ca5eef39699034b434970bc84cb8561432e89450e7572 matched before and after.

```sh
omp -p --mode json --no-session --no-tools --tools read,bash --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --no-pty --offline --auto-approve --model openai-codex/gpt-6.2-astra --thinking low
```

Process exit 0; final message_end role assistant, stop stop, provider openai-codex, model gpt-6.2-astra; event-line SHA-256 d8e87ee85d080db541d1ae0666fa49864e79186123746292a7e15c500f7324a8 (separator excluded). All 6 assistant segments matched the independent pin, distinct from author openai-codex/gpt-6.2-sol. Prompt SHA-256 06edec9ac79c263d4e95a67fc9802bfde717c5e31dad1d4bb39deb079bf5e619. One exact synchronous Bash command, correlated verify exit 0, 34/34 and 10/10, zero skips.

[Executed checks](S02A-R5-qa-local-checks.md) SHA-256 01aeb066e8e12b808e4946d5857ff2e0db886e47e85442fab72241d67ca2c7e7. [Exact report](S02A-R5-qa-report.md) SHA-256 9daec415bba23f742d5b9650f8976ce640e4e4274b745ec14c44ffc4bf2c29f2; stored bytes matched extracted text without normalization.

**PASS — 100/100.** Prior repro now rejects; legitimate preferred payment, settlement and ensuing live fallback passed. No false rejection identified in reviewed traces. QA holds for director inspection; no grade audit or later gate waiver. No payload edit, install, Git or project network action.
