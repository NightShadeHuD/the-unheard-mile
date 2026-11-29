# S02B — Grade provenance and hold

[Serial transfer](S02B-grade-transfer.md). Recomputed SHA-256 over the ordered exact file manifest and both exact evidence files: payload 25a2893739db669b4a6e51ca05754ca9375ceef955fdf64991fc30c46a97940d, QA 31a87e36aaf90bf72263711686750ee9bd4f7e5b4c8a099acc85b0be26b4b8a1, checks b8dd6037ddc3dc6c27955e83373704ad5237f2541735fcea48b6449c1b96a47f; all matched registration. No tests rerun.

```text
893fd3a9b42193981402bfd0232ae1c8ac4a6d4de77446db1ac25247a0cab10d  CHANGELOG.md
959fb232838cc15e821d310283eae09f2f1eec42c19713e994ec7aafa00067cc  README.md
0482c3f59ac6667fbad9edf7aa944aece312ecab10bbe34cdba3172a8f49abf4  package.json
940a514425d588747a18b771d095f51f50e4d8fd4cd4f9258b72a2ba533132a3  src/desktop/authority.ts
5a622b6b07f74b43f18ccf0c0390a405f00b326e6cfab227963a384b920ed5b3  studio/reviews/S02B-registration.md
3e395f0b264e8a8ff367be2c5d93e44e8c2bd8082081aa73ba438a898a4edb0e  tests/authority.test.ts
```

Route: `omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --offline --model openai-codex/gpt-6.1-sol --thinking low`. Process exit 0, 0 tool calls. Completed message_end role assistant, stop stop, provider openai-codex, model gpt-6.1-sol; exact pin distinct from author openai-codex/gpt-6.2-sol and QA openai-codex/gpt-6.2-astra. Event-line SHA-256 83e720af9e4417825f70650cd7775231390b5b967c34bdbb48689c81f9c3b8f4 excluding separator; exact prompt SHA-256 d9ea9298dc9c21dd71943c789c22be3506593a31330d1fc7674bd71eb98d8a27. [Exact audit](S02B-grade-audit.md) SHA-256 ad4a679a1374f7ddae502de2f67307b487e6569209451293ac39152a8359e829; stored bytes matched final text without normalization.

**SUPPORT; NODE-AUTHORITY-ONLY.** Existing QA 100/100 supported without rescoring. CTO holds for director inspection. Native/IPC/platform, release performance, product milestone and commit remain unapproved. Signed negative net absence delta remains a future wire requirement. No test rerun, code edit, Git, project network or further pass.
