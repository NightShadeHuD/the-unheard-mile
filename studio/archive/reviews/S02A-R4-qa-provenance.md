# S02A-R4 QA provenance

[Transfer](S02A-R4-qa-transfer.md), serial under G02. Payload 8776f4843ad12e8c1d4a5a1a67b9fbd6dad8c88708c692e5558eb4b75cbd6ccb matched before and after.

```sh
omp -p --mode json --no-session --no-tools --tools read,bash --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --no-pty --offline --auto-approve --model openai-codex/gpt-6.2-astra --thinking low
```

Process exit 0; completed message_end role assistant, stop stop, provider openai-codex, model gpt-6.2-astra; event line SHA-256 a48f1a6aebb3c16aa0abab2fc1d0da12a707f76bcfd02213383430310820abc6 excluding separator. All 5 assistant segments matched the exact pin, distinct from author openai-codex/gpt-6.2-sol. Prompt SHA-256 ad539e067f30196f03ebe6824ade11df48046a7ef41602e25edaa210430d2eb1. One exact synchronous Bash invocation; verification and trace exit 0; 34/34 plus 10/10, zero skips. [Check evidence](S02A-R4-qa-local-checks.md) SHA-256 fd8de309f6b667dedaea41ac6ffdfb777a895264bf049b9678c65fe55b4a068c. [Exact report](S02A-R4-qa-report.md) SHA-256 0e98b3562d31ab998cffd13fd683ce0aacec69d85e354f49c567bdf9469ce2c0, stored bytes match extracted final text without normalization.

**FAIL — 25/100.** R3 regression fixed; static finding (not separately executed): clearing fallbackUsed on a settled Favor Windowline fallback can pass despite no intervening preferred payment or accepted policy change. QA holds for director inspection. No payload edit, install, Git, project network, concurrency, successor or grade audit.
