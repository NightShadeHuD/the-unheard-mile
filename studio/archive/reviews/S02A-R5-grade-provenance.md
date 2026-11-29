# S02A-R5 — Audit provenance and hold

[Registered serial transfer](S02A-R5-grade-transfer.md). Observed binding exit 0; payload c87916d6026864ec8d2ca5eef39699034b434970bc84cb8561432e89450e7572, exact QA report 9daec415bba23f742d5b9650f8976ce640e4e4274b745ec14c44ffc4bf2c29f2, exact executed check evidence 01aeb066e8e12b808e4946d5857ff2e0db886e47e85442fab72241d67ca2c7e7. No tests rerun.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  studio/reviews/S02A-R2-registration.md studio/reviews/S02A-R3-registration.md \
  studio/reviews/S02A-R4-registration.md studio/reviews/S02A-R5-registration.md tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
shasum -a 256 studio/reviews/S02A-R5-qa-report.md studio/reviews/S02A-R5-qa-local-checks.md
```

```text
b026453e2f89b23e0434b33928ce623cfeb44a74c7c3c94c272ed27a0f2100e1  CHANGELOG.md
2750f248dcbdf5dd43ab0e209835dd00832a2c9a8241d74fb481f3cb6179e48e  README.md
b7a25b686c01774873c2177ec44e1162092f8d5e264d71f977e1a93b0b7eece6  package.json
d4655c73dea7fa1e9f9ddb0e8e7f49d1199a929dd228b0a0152672e3376fb6b6  src/desktop/dto.ts
aa9718aa40b8957892717890f61ab7212cca8e93dae3f1815a331641bc5f272d  src/desktop/save-codec.ts
1a9b7aba57f4bc288baa0aecffdb9cc6986504120e461e81775f1dcfc58f8694  src/desktop/save-files.ts
cee13080b09ee0719e4d27501323ad443d1dfadc382d4551e2c8cbfc2631f4a6  src/desktop/save-state.ts
086a7b77d18a67373002d0f970f6af51490f2856b923f85396786ded960d53e0  src/desktop/save-store.ts
db8e03a6d7240bcfbba69c204e8c622fff3ad5de243900b3d52d7f192af2afe1  studio/reviews/S02A-registration.md
6e9eed755bc8d08256d666e6944700fbb75382f9c3782e861fe744bd36f1e242  studio/reviews/S02A-R1-registration.md
b9dd9a88fbb66a759ed09fac9b83de371e48132dfaf8230bac97761cc0fd8a13  studio/reviews/S02A-R2-registration.md
6fb3e606a2817b87d68a45bc9df890ad1ab45048f831771ab660db42bc8b6aba  studio/reviews/S02A-R3-registration.md
315d28830760d65ad30a84ceca65c246722d441fae354d05ae0b819eedf82c58  studio/reviews/S02A-R4-registration.md
b4e857f3762b9397c9938648705639f97146cf546655bbc9b3532fd88d3c5340  studio/reviews/S02A-R5-registration.md
2bfa2c99bd0198ec3416eddba35cca931866e9d75535b2b09b1181ae0308aa92  tests/save.test.ts
c87916d6026864ec8d2ca5eef39699034b434970bc84cb8561432e89450e7572  -
9daec415bba23f742d5b9650f8976ce640e4e4274b745ec14c44ffc4bf2c29f2  studio/reviews/S02A-R5-qa-report.md
01aeb066e8e12b808e4946d5857ff2e0db886e47e85442fab72241d67ca2c7e7  studio/reviews/S02A-R5-qa-local-checks.md

```

```sh
omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --offline --model openai-codex/gpt-6.1-sol --thinking low
```

Process exit 0; completed message_end role assistant, stop stop, provider openai-codex, model gpt-6.1-sol. Actual pin distinct from author openai-codex/gpt-6.2-sol and QA openai-codex/gpt-6.2-astra; 0 tool calls. Event-line SHA-256 2e02135ae1caf74937b31f86f18006647a1defc83575e5b809aaeb2611552afd excluding separator; prompt SHA-256 1fdf03e25fd6b58c2db53ebe6a13e03341c847abfd428d47e497b48c5a4246de. [Exact audit](S02A-R5-grade-audit.md) SHA-256 8280c975304b304af3e09e42aaa6d7023944885a1ad516e9bb370c86a663e198, stored bytes verified without normalization.

**SUPPORT; NODE-SAVE-ONLY.** Existing QA 100/100 supported without rescoring. CTO holds for director inspection. No later host, clock, fencing, native, platform, milestone or commit approval. No frozen edits, test rerun, Git, project network or later work.
