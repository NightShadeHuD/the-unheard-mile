# S01-QA-local-checks — Reviewer subprocess evidence

Source: the correlated JSON `tool_execution_start` and `tool_execution_end` events from the one QA subprocess. Tool `bash`, synchronous (true), repository root. Tool call ID: `call_61dca66632df411bae79f27e7b5fa2c5|fc_026e3d11a6f5443b016b0942b2c38087d2acfb92e1be9dbd1a`. Tool result `isError`: false; shell trace status: 0; wall time: 2335.8882080000003 ms. The independent subprocess ran the only shell command below; Operations did not run it for QA.

## Exact command from start event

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
observed=$(printf '%s\n' "$manifest" | shasum -a 256)
printf '%s\n' "$observed"
if [ "$observed" != '0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431  -' ]; then printf '%s\n' 'S01-QA-MANIFEST MISMATCH'; exit 1; fi
printf '%s\n' 'S01-QA-MANIFEST MATCH'
node_version=$(node -v)
npm_version=$(npm -v)
printf 'S01-QA node=%s npm=%s\n' "$node_version" "$npm_version"
case "$node_version" in v24.*) ;; *) printf '%s\n' 'S01-QA BLOCKED: Node 24 required'; exit 1;; esac
if [ "$npm_version" != '12.2.3' ]; then printf '%s\n' 'S01-QA BLOCKED: pinned npm 12.2.3 required'; exit 1; fi
status=0
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false npm run verify || status=$?
printf 'S01-QA-VERIFY-EXIT %s\n' "$status"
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
post=$(printf '%s\n' "$manifest" | shasum -a 256)
printf 'S01-QA-POST %s\n' "$post"
if [ "$post" != "$observed" ]; then printf '%s\n' 'S01-QA-POST MISMATCH'; exit 1; fi
exit "$status"
```

## Verbatim textual result from end event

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
S01-QA-MANIFEST MATCH
S01-QA node=v24.22.1 npm=12.2.3
npm notice run coast-beneath-our-tongues@0.1.0 verify
npm notice run npm run format:check && npm run lint && npm run typecheck && npm run build && npm run test && npm run test:pacing
npm notice run coast-beneath-our-tongues@0.1.0 format:check
npm notice run prettier --check package.json package-lock.json tsconfig.json eslint.config.mjs README.md CHANGELOG.md src tests
Checking formatting...
All matched files use Prettier code style!
npm notice run coast-beneath-our-tongues@0.1.0 lint
npm notice run eslint src tests
npm notice run coast-beneath-our-tongues@0.1.0 typecheck
npm notice run tsc --noEmit
npm notice run coast-beneath-our-tongues@0.1.0 build
npm notice run tsc
npm notice run coast-beneath-our-tongues@0.1.0 test
npm notice run node --test dist/tests/simulation.test.js dist/tests/oracle.test.js
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (6.780541ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (6.417959ms)
✔ validates target, exact command shape, and complete schedule before execution (0.887958ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.434959ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.561625ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.364375ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.140375ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.102917ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.296125
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (25.597375ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.435084ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.194417ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.085833ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.536083ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.099208ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.235209ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (26.51425ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (33.956541ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (43.042375ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 172.638834
S01-QA-VERIFY-EXIT 0
S01-QA-POST 0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431  -


Wall time: 2.34 seconds
Reset before the next call: set -e off.
```

## Exit and event binding

- Shell trace `history`: correlated `CmdExpanded` (argv `["npm","run","verify"]`) and `CmdEnd` for command sequence 85, exit 0. Printed verify status: 0. Node `v24.22.1`; npm `12.2.3`, as printed above.
- Fifteen-file payload SHA-256 before verification: `0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431`; after: `0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431`. Expected: `0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431`.
- SHA-256 of exact tool-start JSON line (no separator): `0ec74284460fe2d293dbd01452a8246e0f041dd392079fd5c46f75b2902c763c`. Tool-end line SHA-256 (same scope): `28a503b6f875227815953cc27eaf29f1b3eb65e2fd6b4954a1c59ff8cb9fa9c5`. Exact tool result text SHA-256, without report markup: `48f4cb41bf2cd01ec246e2371329ada226e8312ecd58f3258e364321e501ae4a`.
