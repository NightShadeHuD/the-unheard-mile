# B01-R1 — Grade audit provenance and disposition

[Registered transfer](B01-R1-grade-transfer.md): QA held the handoff and transferred it to the nonauthor CTO / grade reviewer for one audit. [R1 author freeze](B01-R1-handoff.md), [exact QA report](B01-R1-qa-report.md) and [QA provenance](B01-R1-qa-provenance.md) remain unchanged.

- Bound payload SHA-256: `4bd72d78a4c4f87c761785a926c5d758d1c658175362e524d7dc1f607fcfdae2` (ten listed files); exact QA report SHA-256: `a313bf789d2c7e1393c5eef3e9d3fdd36068f64a65af8f72d6afbc25168378a8`. Both matched registration and the exact submitted bytes. QA's existing grade: **100/100 PASS**.
- Supplied exact payload, author handoff, QA report/provenance, scope and transfer records, historical finding, approved §5 including approval boundary, and actual command transcript. R1 handoff SHA-256: `0933e0b45f17a1d0aeb1cf0c888df9b4cb040f4156630ab521232cfae30f575b`; QA provenance SHA-256: `6c5fb2b308bc9f794ed11e458750ae49d69d644d5316d49a344479e945c24df5`; exact approved excerpt SHA-256: `7497ecf35914fab3d1e2043ce4a83dc3248d1751acb551325d08d62187d6fc37`; exact stdin prompt SHA-256: `7e131b3bd72e7b5958948bc64642f820b5f184b8c5b9e4a5c64ba51ebd147684`.

## B01-R1-grade-bind

```sh
set -e
skill=.omp/skills/cto-release/SKILL.md
pattern="on both macOS x64 and arm64, verify the app signature with \`codesign --verify --deep --strict <app>\`, the distributable's stapled ticket with \`xcrun stapler validate <dmg>\`, and Gatekeeper execution of the app with \`spctl --assess --type execute --verbose=4 <app>\`"
grep -F -o -- "$pattern" "$skill"
manifest=$(LC_ALL=C shasum -a 256 \
  .omp/skills/art-experience/SKILL.md \
  .omp/skills/cto-release/SKILL.md \
  .omp/skills/qa-grading/SKILL.md \
  .omp/skills/studio-operations/SKILL.md \
  .omp/skills/systems-simulation/SKILL.md \
  .omp/skills/vision-guardian/SKILL.md \
  AGENTS.md studio/QUEUE.md studio/reviews/B00-local-git.md studio/reviews/README.md)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
shasum -a 256 studio/reviews/B01-R1-qa-report.md
```

Observed output (exit 0; both expected digests matched):

```text
on both macOS x64 and arm64, verify the app signature with `codesign --verify --deep --strict <app>`, the distributable's stapled ticket with `xcrun stapler validate <dmg>`, and Gatekeeper execution of the app with `spctl --assess --type execute --verbose=4 <app>`
4515a2cbe49ced1268e0fb09c1681ee7c66fb56b761a03680ba5cbdb58423d36  .omp/skills/art-experience/SKILL.md
293ec7d8fb131f863569b974c3b261f7480ee57177a140963744c1dce8ac2085  .omp/skills/cto-release/SKILL.md
30d0b0e36ebda2a7437689c0ceaf4a834f0f79c100c9a8e0e282ec31ccfc3d56  .omp/skills/qa-grading/SKILL.md
135ceff69a1a9806890575e0375dc8511ce4f30b058adbdadf7a2ed674ff0215  .omp/skills/studio-operations/SKILL.md
d97cac19ecd888aee5ef5ddf042a8baf5e517140bfca38adefd6c7463cd61180  .omp/skills/systems-simulation/SKILL.md
727c488782feef79cb837f28cf332a4755c1c12d0108a0f0dc4b4affbc7b4ccf  .omp/skills/vision-guardian/SKILL.md
5c72e1d24fe03d2c445ca82165f28a306f324a2e743445d54df8997bd626c896  AGENTS.md
2fbcfb849178039fc43d31a04c748da2bb3e9a9b423546e24ae80ac1ee069e94  studio/QUEUE.md
0afa1c755f6dcd814df4e672463a94c5430cdd4105158f49584483e027afb9fb  studio/reviews/B00-local-git.md
5726c949e09b600ed4aac101b717af3c4e2c6d9a66dec9c159900a3f735ee85d  studio/reviews/README.md
4bd72d78a4c4f87c761785a926c5d758d1c658175362e524d7dc1f607fcfdae2  -
a313bf789d2c7e1393c5eef3e9d3fdd36068f64a65af8f72d6afbc25168378a8  studio/reviews/B01-R1-qa-report.md
```

## B01-R1-grade-route

```sh
omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --model openai-codex/gpt-6.1-sol --thinking medium
```

- Process exit 0. Completed assistant events: 1. Tool execution events: 0. No tool-call block. Actual event: `message_end`, `message.role=assistant`, `message.stopReason=stop`, `message.provider=openai-codex`, `message.model=gpt-6.1-sol`. Actual `openai-codex/gpt-6.1-sol` matched the pin and was distinct from author `openai-codex/gpt-6.2-sol` and QA `openai-codex/gpt-6.2-astra`. Identity was validated from runtime metadata, not inferred from arguments or prose. Exact event-line SHA-256 (excluding separator): `3bea2d480ddbda74ed73337aac4d21719b4f16046f42721a192948b07a4e87cc`.
- [Exact audit text](B01-R1-grade-audit.md): 2794 UTF-8 bytes from 1 completed assistant text block(s), with no wrapper, trimming, inserted separator or normalization. Extracted SHA-256: `cde5c33d0ce75489103249ff8118e5e0ae854fa857ef5862bf8093b303204c22`. Observed storage check `shasum -a 256 studio/reviews/B01-R1-grade-audit.md` matched:

```text
cde5c33d0ce75489103249ff8118e5e0ae854fa857ef5862bf8093b303204c22  studio/reviews/B01-R1-grade-audit.md
```

## Owner and decision

**SUPPORT; GOVERNANCE-ONLY.** Auditor supported QA's existing grade without rescoring and signed only the static B01-R1 governance artifact bound above. No commit, product, platform, release or Systems approval or proof is implied. The CTO / grade reviewer is the sole holder under the registered transfer; no further pass or successor is authorized. Hold for director inspection before Systems. No frozen files were edited, and no Git, project remote action or other reviewer call occurred.
