# G02 — Independent grade audit provenance and disposition

The director inspected G02 QA and authorized one independent grade audit under the old global serial policy. [G02 grade transfer](G02-grade-transfer.md) replaced the [QA holder](G02-qa-transfer.md) with the nonauthor CTO / grade reviewer as sole holder. This extends the [G02 author registration](G02-registration.md) from the [accepted S01 disposition](S01-grade-provenance.md). The interrupted turn had already completed `G02-grade-bind` (exit 0); no completed audit or provenance file was present before the expressly authorized resume. The transfer, QA and executed checks were not repeated. On resume the supplied bytes were compared to the prior per-file manifest and all three registered digests.

## Bound evidence

- G02 five-file payload SHA-256: `b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0`.
- [Exact QA report](G02-qa-report.md), SHA-256: `3199608bb620b4e4496344c4a4d443bda7df26a412f219412044dfd34200cfb7`.
- [Actual executed check evidence](G02-qa-static-checks.md), SHA-256: `9c666df3a9430d08546ef05c66873d6e0145e2823272a4c2ae9da9f9c6fce6df`.
- Exact resumed inputs matched the earlier hash evidence; [QA provenance](G02-qa-provenance.md) was included unchanged (SHA-256 `45c2e60f8b857b6b5a6c122274ec45f980a297947787f4994cc0810fd367c7a2`). Submitted all five frozen files, governing Vision/CTO skills, exact QA report/checks and prior authority/ownership receipts, approved historical §5 and approval boundary (excerpt SHA-256 `7497ecf35914fab3d1e2043ce4a83dc3248d1751acb551325d08d62187d6fc37`), and exact shared rubric. Exact prompt UTF-8 SHA-256: `a32dd70ce02d811c3250e78dcb8a9b582c8d89179de854f42d6063d911a6d1b4`.

Prior observed binding output (exit 0):

```text
486fa200617ef4543096d328e7ff188a64aa83567c46f839df93eaf8f73334be  .omp/skills/studio-operations/SKILL.md
57ed1422f4c3ee753285784d4a1cda6aebae15c9457a0f93f46e2c84fa1f3ac2  AGENTS.md
08054412d737899c8968d19f38601e1113f52caf0f72d9792b608f1e5fb5aa49  studio/OPERATING-AMENDMENT-G02.md
2af30e3bfa2a228993dc817f48984dc42d5a2d1ec297447e250201bf9e5ad12e  studio/QUEUE.md
888179e05f0e9e0e13786b442fd917cc4ad4b51c5bf3b86b3ad8498fa81d6834  studio/reviews/README.md
b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0  -
3199608bb620b4e4496344c4a4d443bda7df26a412f219412044dfd34200cfb7  studio/reviews/G02-qa-report.md
9c666df3a9430d08546ef05c66873d6e0145e2823272a4c2ae9da9f9c6fce6df  studio/reviews/G02-qa-static-checks.md
```

## Completed reviewer route

```sh
omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --offline --model openai-codex/gpt-6.1-sol --thinking high
```

- Attempted: true; route exit: 0; completed assistant events: 1; tool execution events: 0. Event `message_end` carried `message.role=assistant`, `message.stopReason=stop`, `message.provider=openai-codex`, and `message.model=gpt-6.1-sol`.
- Actual `openai-codex/gpt-6.1-sol` matched the exact pin and differed from author `openai-codex/gpt-6.2-sol` and QA `openai-codex/gpt-6.2-astra`. Identity is from the completed event, not requested flags or text. Exact completed-event JSON line SHA-256 excluding separator: `b4d32c11f1eb6f882d24f0b87a63fbde8638a6113a8684ab06462543bee495b4`. Observed route error: none.
- [Exact audit response](G02-grade-audit.md): 2342 UTF-8 bytes from 1 completed assistant text block(s), without added separators, trimming, wrappers or normalization. Extracted SHA-256 `747bd74e611404bfb143194741f0d698a81e7221312207f3fdb0e71c518276b6`; stored SHA-256 `747bd74e611404bfb143194741f0d698a81e7221312207f3fdb0e71c518276b6` (exact match).

## Decision and hold

**SUPPORT; GOVERNANCE-ONLY.** The auditor supported the existing 100/100 QA PASS without rescoring and signed only the bound static scheduling amendment. Vision Guardian countersign is not applicable: this does not change product scope or experience and is not a milestone.

The CTO / grade reviewer remains sole holder pending director inspection. No activation, policy/product edit, product or platform proof, milestone or commit approval, Git, project network, further reviewer, or concurrent work occurred. The old global serial rule remains in force.
