# S01 — Grade audit provenance and disposition

[Registered transfer](S01-grade-transfer.md): the sole owner moved from QA to the nonauthor CTO / grade reviewer. The director authorized one bounded S01 audit; the current serial rule applied. The grade reviewer holds ownership pending director inspection. No successor is authorized by this record.

## S01-grade-bind — independent audit inputs

The [headless author freeze](S01-handoff.md), [exact QA report](S01-qa-report.md) and [executed QA check evidence](S01-qa-local-checks.md) were rechecked using the command below, from repository root. This recheck hashed files; it did not rerun the independently executed product checks.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  .gitignore \
  .nvmrc \
  CHANGELOG.md \
  README.md \
  eslint.config.mjs \
  package-lock.json \
  package.json \
  src/core/simulation.ts \
  src/tools/pacing.ts \
  studio/reviews/S01-registration-correction.md \
  studio/reviews/S01-registration.md \
  tests/oracle.test.ts \
  tests/pacing.test.ts \
  tests/simulation.test.ts \
  tsconfig.json)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
shasum -a 256 studio/reviews/S01-qa-report.md studio/reviews/S01-qa-local-checks.md
```

Actual output (exit 0; all three bound digests matched):

```text
e592a3be4d1497b648a6c1406fd1e6961f1fcac39b3f9458fb20a2a92c5010eb  .gitignore
d9f318747a126ce2247661af67852b185def7789492eabfad7bba322be087c33  .nvmrc
dbd51fc9e23af46f8bd4c67d1513710485e2fdf05455f7d6f336e2b838fb5cbb  CHANGELOG.md
67362b8ec2bd2a569879e06c8f59c1d7a9bcb509d4a156024ab6e68672723265  README.md
f81dd53bf662a2fea7dda7a60a1b151cac81436948e8a00b166a05486ac8c042  eslint.config.mjs
2c2dacf0a44a9ecaaadb14e49aaaf45a6cf19958adc49e6802e023447c8060a1  package-lock.json
bedc4a523fef8ee59fadf25df75fcdb9c268df2e7118263cfafaf52e1f394a36  package.json
7301f682f40b6bcc16916820e746b98f45f64fbc5e4e44c569c6303acc88fa39  src/core/simulation.ts
7ee6b46b8878077bd3f219e987b26fc3fff21bbdc315f0ba9fe3be4d843303ce  src/tools/pacing.ts
c0b3718c6e88548d81c2387d49aa6bef0ca19cddaa5da845e55cb9b2b800e00e  studio/reviews/S01-registration-correction.md
0d9eecb7635ebc696b64c47f8dbe1a58db981e17c24d2eea833db6486e83088f  studio/reviews/S01-registration.md
111e4f97aa111c681b3f8493524c059e7afe28ade02e4b88d26da7f554c27d66  tests/oracle.test.ts
48f5c4708d4a837a9ac9b1a2ae5a1ec59031d2cb45a683b7bb26e84d7dcd5064  tests/pacing.test.ts
c65b06cdadb965cf322f8907a2eb78cf332ff708db68ab8f85e51e2c84964044  tests/simulation.test.ts
9d91402ab64e0b0d82a3920c6b71be93f3eece15082ebbdb72cb2d8abc6dd3db  tsconfig.json
0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431  -
e85e463d18bb7b291b4b5ac260b9b778c200f5058cf5dcd78aa4cca558a426e8  studio/reviews/S01-qa-report.md
77d09e8f0a00f8cc77d06cb311cca80903ee072bfcae459937e361ec4b4cacae  studio/reviews/S01-qa-local-checks.md
```

- Payload SHA-256: `0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431`; exact QA report SHA-256: `e85e463d18bb7b291b4b5ac260b9b778c200f5058cf5dcd78aa4cca558a426e8`; executed QA evidence file SHA-256: `77d09e8f0a00f8cc77d06cb311cca80903ee072bfcae459937e361ec4b4cacae`. The correlated QA receipt records Node v24.22.1/npm 12.2.3, the six verify stages in order, core/oracle 8/8 and pacing 10/10, exit 0.
- Submitted exact author handoff (SHA-256 `d33a7ced2b60ee12c9cd03487206c887c8b5ba72531972118ab6462a484405ef`), registration and correction, prior governance and owner receipts, exact QA report/evidence and [QA provenance](S01-qa-provenance.md) (SHA-256 `88dd3edac7c8ca5e5d2b8e36f9901d8b6bceaf90eb5601fb799cfae0cc49a67d`), plus checked source, tests and toolchain files, rubric and approved §§2–5 including pacing. The lockfile was verified through the manifest; its full text was not submitted. Exact supplied design excerpt SHA-256: `5b014434c7802311f59c4a503a9c58e83425e959f077e9a847ca59eddb7e4cfd`; exact prompt stdin SHA-256: `18006cb17cdaacdeadbc3c7ecc34043ef52f6d4ef4fa796197a7edd980ed4e16`.

## S01-grade-route — observed runtime metadata

```sh
omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --offline --model openai-codex/gpt-6.1-sol --thinking high
```

- Attempted: true; route exit: 0; preparation error: none. Completed assistant events: 1; tool execution events: 0. Final event `message_end`, `message.role=assistant`, `message.stopReason=stop`, `message.provider=openai-codex`, `message.model=gpt-6.1-sol`.
- Observed reviewer `openai-codex/gpt-6.1-sol` matched the pin and was distinct from author `openai-codex/gpt-6.2-sol` and QA `openai-codex/gpt-6.2-astra`; the identity does not rely on prose or on the request flag. Exact completed-event line SHA-256 (excluding separator): `0204c82c6779c1ce7d06c3d437f00624f1b85c6de245147fd8861223a100f960`.
- [Exact audit text](S01-grade-audit.md): 5070 UTF-8 bytes from 1 completed assistant text block(s), without wrappers, trimming, inserted separators or normalization. Extracted SHA-256: `831bcff868f969212702e252c4ae7ed681d503b65ce183e3acdfa1fd614ae1f7`. Storage check `shasum -a 256 studio/reviews/S01-grade-audit.md` exited 0 and matched the extracted bytes.

```text
831bcff868f969212702e252c4ae7ed681d503b65ce183e3acdfa1fd614ae1f7  studio/reviews/S01-grade-audit.md
```

## Decision and hold

**SUPPORT; HEADLESS-ONLY.** The independent reviewer supported QA's existing **92.5/100 PASS** without rescoring. The low, nonblocking borrowed-state/projection ownership documentation finding remains recorded; no runtime breach was demonstrated and no fix was made in this pass. The sign-off is confined to the bound S01 headless artifact. It confers no persistence, product milestone, native/platform, release or commit proof or approval. No product check rerun, frozen edit, Git, project network action, other model route, governance amendment or further workstream occurred. Hold for director inspection.
