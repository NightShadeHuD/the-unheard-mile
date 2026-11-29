# B01-QA — Independent QA evidence and provenance

- Registration and ownership transfer: [B01-QA transfer](B01-qa-transfer.md). The [B01 freeze](B01-handoff.md) remained read-only during this pass. The QA pass alone was authorized.
- Expected and observed B01 payload SHA-256: `f32df08c898d50a74ea9d10b860fd6b387e9a909b0bcec11533d363f739a3c49` (ten files). SHA-256 of the exact supplied handoff envelope, excluded from that payload hash: `1e51672ec8c8f8549f592dfe78bca8009a0e54303cfacc7252106174f573a641`.
- Reviewed inputs: all eleven exact frozen file texts, approved §5 including the approval boundary, the exact shared rubric, and the observed manifest check below. SHA-256 of the supplied §5 and approval-boundary excerpt, exact UTF-8 bytes: `7497ecf35914fab3d1e2043ce4a83dc3248d1751acb551325d08d62187d6fc37`. SHA-256 of exact UTF-8 bytes passed on stdin: `4438aeb2f26fb791ba822b73fd8b7cf462192a1980754c87c72aad5526374a38`.

## B01-QA-freeze — observed manifest check

Command run once from the repository root:

```sh
manifest=$(LC_ALL=C shasum -a 256 \
  .omp/skills/art-experience/SKILL.md \
  .omp/skills/cto-release/SKILL.md \
  .omp/skills/qa-grading/SKILL.md \
  .omp/skills/studio-operations/SKILL.md \
  .omp/skills/systems-simulation/SKILL.md \
  .omp/skills/vision-guardian/SKILL.md \
  AGENTS.md \
  studio/QUEUE.md \
  studio/reviews/B00-local-git.md \
  studio/reviews/README.md) || exit
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
```

Actual output (exit 0, exact candidate matched):

```text
4515a2cbe49ced1268e0fb09c1681ee7c66fb56b761a03680ba5cbdb58423d36  .omp/skills/art-experience/SKILL.md
9b6c023a4664d6a66c115291fb84d96c76ad4b7137e5566ece7fbf2f3e03e44e  .omp/skills/cto-release/SKILL.md
30d0b0e36ebda2a7437689c0ceaf4a834f0f79c100c9a8e0e282ec31ccfc3d56  .omp/skills/qa-grading/SKILL.md
135ceff69a1a9806890575e0375dc8511ce4f30b058adbdadf7a2ed674ff0215  .omp/skills/studio-operations/SKILL.md
d97cac19ecd888aee5ef5ddf042a8baf5e517140bfca38adefd6c7463cd61180  .omp/skills/systems-simulation/SKILL.md
727c488782feef79cb837f28cf332a4755c1c12d0108a0f0dc4b4affbc7b4ccf  .omp/skills/vision-guardian/SKILL.md
5c72e1d24fe03d2c445ca82165f28a306f324a2e743445d54df8997bd626c896  AGENTS.md
2fbcfb849178039fc43d31a04c748da2bb3e9a9b423546e24ae80ac1ee069e94  studio/QUEUE.md
0afa1c755f6dcd814df4e672463a94c5430cdd4105158f49584483e027afb9fb  studio/reviews/B00-local-git.md
5726c949e09b600ed4aac101b717af3c4e2c6d9a66dec9c159900a3f735ee85d  studio/reviews/README.md
f32df08c898d50a74ea9d10b860fd6b387e9a909b0bcec11533d363f739a3c49  -
```

## B01-QA-route — observed completed event

One serial request; prompt bytes on stdin; no tools or saved review session:

```sh
omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --model openai-codex/gpt-6.2-astra --thinking medium
```

- Process exit: 0. Completed assistant events: 1. Tool execution events: 0; completed message had no tool-call block.
- Returned event: `message_end`, `message.role=assistant`, `message.stopReason=stop`, `message.provider=openai-codex`, `message.model=gpt-6.2-astra`. Observed identity `openai-codex/gpt-6.2-astra` matched the pin and differed from B01 author `openai-codex/gpt-6.2-sol`; identity was not inferred from CLI arguments or report text.
- SHA-256 of the exact completed-event JSON line (excluding its line separator): `0b973bf634ffda1aad3f05620c019747bc9a824e83848fd00f1cfd6c1c7b88e6`.
- Exact report: [B01-qa-report.md](B01-qa-report.md), 6470 UTF-8 bytes from 1 completed assistant text block(s), without wrappers, trimming, inserted separators or line-ending normalization. Extracted report SHA-256: `34d36428aec4170b226c0c16cbc8ec1be214d3f6dbe042e2f9ffbd23e261b647`.
- Storage check: `shasum -a 256 studio/reviews/B01-qa-report.md` exited 0; stored digest matches the extracted report.

```text
34d36428aec4170b226c0c16cbc8ec1be214d3f6dbe042e2f9ffbd23e261b647  studio/reviews/B01-qa-report.md
```

## Decision and disposition

**Independent QA reported FAIL, 70/100.** Blocking High finding: the CTO skill puts Gatekeeper execution assessment on the distributable package; approved §5 requires `spctl --assess --type execute --verbose=4 <app>`, with app signing checked on the app and the stapled ticket checked on the DMG. QA found no material GitHub authorization defect. The report's missing-identity, stale-digest, missing-proof and no-scripts cases are static policy walkthroughs, not product tests.

**Hold B01 for director inspection.** The author has not revised the frozen candidate or its ledger. No independent grade audit, CTO sign-off, core work, Git operation, disclosure to a project remote, build or product check was run in this pass. QA retains the transferred handoff pending director disposition; no successor pass is authorized.
