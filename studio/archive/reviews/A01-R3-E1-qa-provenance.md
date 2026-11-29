# A01-R3-E1 independent QA provenance

Standalone CLI route: `omp -p --mode json --no-session --no-tools --tools read,bash --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --no-pty --offline --auto-approve --model openai-codex/gpt-6.2-astra --thinking low`.

The read-only route preflight ran first, in session `01a2258c-51ed-7785-83f8-2cf2243a4a43`. Its completed assistant event reported provider `openai-codex`, model `gpt-6.2-astra`, and said the original log was accessible with its historical 43/43 result. No build/tests were run during preflight. This preflight's terminal JSON stream remains in the execution transcript/spill; it was not included in the substantive run's event file.

The single substantive pass ran afterward in session `01a2258c-ecd8-728b-b8ba-adc1b22a1f85`. Final completed assistant `message_end`: provider `openai-codex`, model `gpt-6.2-astra`, stopReason `stop`, responseId `resp_040eebc48a2bca18016b0ba998248c87d2b9b5ad2ebd44a5f3`, timestamp `1795926423934`, completedAt `1795926445318`. Exact JSON-mode stream: `dist/a01-r3-e1-qa-events.jsonl`, SHA-256 `6b7598df98359beb22394a4158ea0ee699f450cae015a7f023528f82d0a83437`.

Exact final assistant text was preserved byte-for-byte (no trimming or appended newline) in `dist/a01-r3-e1-qa-report.md` and `studio/reviews/A01-R3-E1-qa-report.md`; SHA-256 of each: `200cbae44fee6c71899946d0de9daaf732781c193a3e540182389a8686b389a6`.