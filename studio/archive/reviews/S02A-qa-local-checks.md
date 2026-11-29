# S02A-QA-local-checks — Independent subprocess evidence

The [registered transfer](S02A-qa-transfer.md) authorized the independent reviewer to run one synchronous shell command. The correlated JSON `tool_execution_start` and `tool_execution_end` were for `bash`, tool call ID `call_1ba3657ccd1e4134a89ebb7e9628fbdb|fc_034e5e17e25455fb016b09eb42903887d28484c55553ce4842`. Tool result `isError`: false; shell trace exit: 0; wall time: 2959.438 ms. Operations did not rerun the product commands.

## Exact observed command

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md \
  README.md \
  package.json \
  src/desktop/dto.ts \
  src/desktop/save-codec.ts \
  src/desktop/save-files.ts \
  src/desktop/save-state.ts \
  src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md \
  tests/save.test.ts)
printf '%s\n' "$manifest"
observed=$(printf '%s\n' "$manifest" | shasum -a 256)
printf '%s\n' "$observed"
if [ "$observed" != '776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379  -' ]; then printf '%s\n' 'S02A-QA-MANIFEST MISMATCH'; exit 1; fi
printf '%s\n' 'S02A-QA-MANIFEST MATCH'
node_version=$(node -v)
npm_version=$(npm -v)
printf 'S02A-QA node=%s npm=%s\n' "$node_version" "$npm_version"
case "$node_version" in v24.*) ;; *) printf '%s\n' 'S02A-QA BLOCKED: Node 24 required'; exit 1;; esac
if [ "$npm_version" != '12.2.3' ]; then printf '%s\n' 'S02A-QA BLOCKED: pinned npm 12.2.3 required'; exit 1; fi
status=0
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false npm run verify || status=$?
printf 'S02A-QA-VERIFY-EXIT %s\n' "$status"
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md \
  README.md \
  package.json \
  src/desktop/dto.ts \
  src/desktop/save-codec.ts \
  src/desktop/save-files.ts \
  src/desktop/save-state.ts \
  src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md \
  tests/save.test.ts)
post=$(printf '%s\n' "$manifest" | shasum -a 256)
printf 'S02A-QA-POST %s\n' "$post"
if [ "$post" != "$observed" ]; then printf '%s\n' 'S02A-QA-POST MISMATCH'; exit 1; fi
exit "$status"
```

## Exact textual tool result

```text
b026453e2f89b23e0434b33928ce623cfeb44a74c7c3c94c272ed27a0f2100e1  CHANGELOG.md
2750f248dcbdf5dd43ab0e209835dd00832a2c9a8241d74fb481f3cb6179e48e  README.md
b7a25b686c01774873c2177ec44e1162092f8d5e264d71f977e1a93b0b7eece6  package.json
d4655c73dea7fa1e9f9ddb0e8e7f49d1199a929dd228b0a0152672e3376fb6b6  src/desktop/dto.ts
a50eac1c873bfd1f13452807c581ca0f29166dbf6b7011f050b44836afb2198e  src/desktop/save-codec.ts
1a9b7aba57f4bc288baa0aecffdb9cc6986504120e461e81775f1dcfc58f8694  src/desktop/save-files.ts
dcc62a5d0a71224fbc98d5a8d45750219b6519c3d04f4f879b16302188b439b7  src/desktop/save-state.ts
086a7b77d18a67373002d0f970f6af51490f2856b923f85396786ded960d53e0  src/desktop/save-store.ts
db8e03a6d7240bcfbba69c204e8c622fff3ad5de243900b3d52d7f192af2afe1  studio/reviews/S02A-registration.md
b5f6bece78b2f40c368012aeb20ae85a39153aa9589d5710a1a48a10518c05aa  tests/save.test.ts
776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379  -
S02A-QA-MANIFEST MATCH
S02A-QA node=v24.22.1 npm=12.2.3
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
npm notice run node --test dist/tests/simulation.test.js dist/tests/oracle.test.js dist/tests/save.test.js
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (5.687959ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (6.950917ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (2.120708ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (0.632875ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (1.502709ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (19.816292ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.324583ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (36.592125ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (5.821333ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (18.459542ms)
✔ portable and local size budgets precede file reads and parsing (1.188083ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (303.031375ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (47.242417ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (45.47675ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (22.786875ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (11.085ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (66.536959ms)
✔ validates target, exact command shape, and complete schedule before execution (0.8475ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.400417ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.200375ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.277667ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.124ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.097584ms)
ℹ tests 23
ℹ suites 0
ℹ pass 23
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 623.645709
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (23.919708ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.427583ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.194375ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.081583ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.130708ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.074125ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.138875ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (23.171709ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (31.837ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (39.29225ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 154.1985
S02A-QA-VERIFY-EXIT 0
S02A-QA-POST 776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379  -


Wall time: 2.96 seconds
Reset before the next call: set -e off.
```

## Exit and byte binding

- Actual `npm run verify` argv: `["npm","run","verify"]` from trace `CmdExpanded`; correlated `CmdEnd` sequence 85, exit 0. Printed verify status: 0.
- Frozen manifest before: `776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379`; after: `776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379`; expected: `776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379`. The reported ten file digests reproduce the expected manifest.
- Start-event line SHA-256 (excluding its separator): `765693d21c51a34a2e70900442ee6b7075fd9587a06360bd98cab9fc58f501b3`. End-event line SHA-256 (same scope): `05fa856601adc7470b7bc3b5bc6cd22a9842ef55f4ae1a2f2f34accd8e1ab626`. Exact textual result SHA-256: `792ddf9830cc1ac9a5529aff49ba92090c0ba2e1c1c8d40b0c88d63807610f8e`.
