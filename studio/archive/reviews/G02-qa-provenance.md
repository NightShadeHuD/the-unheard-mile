# G02-QA — Independent QA provenance and disposition

Under the prior global serial rule, the [authorized transfer](G02-qa-transfer.md) replaced Studio Operations with the sole QA holder. [G02 author freeze](G02-handoff.md): payload SHA-256 `b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0`. No concurrent activity was authorized. QA holds the handoff for director inspection; there is no successor or activation receipt.

## Route and inputs

```sh
omp -p --mode json --no-session --no-tools --tools bash --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --no-pty --offline --auto-approve --model openai-codex/gpt-6.2-astra --thinking high
```

- Attempted: true; process exit: 0; preparation error: none. The final completed assistant event `message_end` reports `message.role=assistant`, `message.stopReason=stop`, `message.provider=openai-codex`, `message.model=gpt-6.2-astra`. Observed identity `openai-codex/gpt-6.2-astra` matched the exact pin and differed from the author `openai-codex/gpt-6.2-sol`; all 2 assistant segments in this subprocess reported the same identity. Final event line SHA-256 (excluding separator): `892d711f098f59e96a9caa548e10d5baaac4976967944c51bc710673723d86a9`.
- Exact prompt UTF-8 SHA-256: `8e6f640e915cdec85e62f0c8e3a6e19ec7373c3870641f05517297e47376cae8`. It contained the user's scheduling change, all five exact policy files, author registration and handoff, QA transfer, S01 preceding grade transfer/provenance, and exact governing rubric. Exact historical §5 and approval-boundary excerpt SHA-256: `7497ecf35914fab3d1e2043ce4a83dc3248d1751acb551325d08d62187d6fc37`. Author handoff SHA-256: `b0e5b4c0c3b671dd4b83554fb29178b10ac3f0fb0316f0e823eefac2e5f7bdb3`.

## Check and report

- [Executed static check](G02-qa-static-checks.md), evidence-file SHA-256 `9c666df3a9430d08546ef05c66873d6e0145e2823272a4c2ae9da9f9c6fce6df`: one registered synchronous Bash call, exit 0; five-file manifest matched the expected digest and all eight case rows were present. No other tool call. The report separately applies the actual clauses to those cases.
- [Exact QA report](G02-qa-report.md): 7037 UTF-8 bytes from completed assistant text blocks, with no wrappers, inserted separators, trimming or normalization. Extracted SHA-256: `3199608bb620b4e4496344c4a4d443bda7df26a412f219412044dfd34200cfb7`; disk SHA-256: `3199608bb620b4e4496344c4a4d443bda7df26a412f219412044dfd34200cfb7` (match).

## Decision and owner

**PASS — 100/100.** QA applied all eight cases against the operative clauses and reported no policy defect. The result covers only the frozen noncommit policy; no live concurrency, scheduler enforcement or product proof was exercised. No grade audit, activation, concurrency, subsequent workstream, policy/product edit, Git or project network work occurred. The old global serial policy remains effective. Hold for director inspection.
