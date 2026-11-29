# S02A-R1-QA-local-checks — Independent execution evidence

[Registered QA transfer](S02A-R1-qa-transfer.md). One synchronous reviewer Bash call. Correlated JSON tool call ID: `call_895ab27e5d974a2b9efc962a6e770572|fc_06727892daf102a7016b09ecfeab3887d28ee5629232f7d480`; `isError=false`; shell trace exit 0; wall time 3000.1117080000004 ms. Start-event and end-event SHA-256 (exact JSON lines, separator excluded): `79aa998b0bec61ca5f91b8c603d5964939f54d4434ac474a02b85d0b1911e977` and `e30bc013093d03d84cb7e86f59ba5a42d279112843a253ea6627498809c0ef27`.

## Observed command

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  tests/save.test.ts)
printf '%s\n' "$manifest"
observed=$(printf '%s\n' "$manifest" | shasum -a 256)
printf '%s\n' "$observed"
[ "$observed" = '5ecabc820f7ae569960d49e97c4e4374f4777e80d210809e9811de5c68716920  -' ] || { printf '%s\n' 'S02A-R1-QA-MANIFEST MISMATCH'; exit 1; }
printf '%s\n' 'S02A-R1-QA-MANIFEST MATCH'
node_version=$(node -v)
npm_version=$(npm -v)
printf 'S02A-R1-QA node=%s npm=%s\n' "$node_version" "$npm_version"
case "$node_version" in v24.*) ;; *) printf '%s\n' 'S02A-R1-QA BLOCKED: Node 24 required'; exit 1;; esac
[ "$npm_version" = '12.2.3' ] || { printf '%s\n' 'S02A-R1-QA BLOCKED: pinned npm 12.2.3 required'; exit 1; }
status=0
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false npm run verify || status=$?
printf 'S02A-R1-QA-VERIFY-EXIT %s\n' "$status"
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  tests/save.test.ts)
post=$(printf '%s\n' "$manifest" | shasum -a 256)
printf 'S02A-R1-QA-POST %s\n' "$post"
[ "$post" = "$observed" ] || { printf '%s\n' 'S02A-R1-QA-POST MISMATCH'; exit 1; }
exit "$status"
```

## Observed tool result

```text
b026453e2f89b23e0434b33928ce623cfeb44a74c7c3c94c272ed27a0f2100e1  CHANGELOG.md
2750f248dcbdf5dd43ab0e209835dd00832a2c9a8241d74fb481f3cb6179e48e  README.md
b7a25b686c01774873c2177ec44e1162092f8d5e264d71f977e1a93b0b7eece6  package.json
d4655c73dea7fa1e9f9ddb0e8e7f49d1199a929dd228b0a0152672e3376fb6b6  src/desktop/dto.ts
1307c3b720ecc8f21a6ba7f0f33ce23f2abfdf9e88d0c7f66b412bd950fa4e20  src/desktop/save-codec.ts
1a9b7aba57f4bc288baa0aecffdb9cc6986504120e461e81775f1dcfc58f8694  src/desktop/save-files.ts
17e7a0b0ce22a3240e8dfdd02c3b5999d07f8e0ce021a9ad5c77e3093412d6ea  src/desktop/save-state.ts
086a7b77d18a67373002d0f970f6af51490f2856b923f85396786ded960d53e0  src/desktop/save-store.ts
db8e03a6d7240bcfbba69c204e8c622fff3ad5de243900b3d52d7f192af2afe1  studio/reviews/S02A-registration.md
6e9eed755bc8d08256d666e6944700fbb75382f9c3782e861fe744bd36f1e242  studio/reviews/S02A-R1-registration.md
1664eb5d6f8378ff5bfefb5b232d8d031d1aee1c8cbbd5f24604ea81ef1323c5  tests/save.test.ts
5ecabc820f7ae569960d49e97c4e4374f4777e80d210809e9811de5c68716920  -
S02A-R1-QA-MANIFEST MATCH
S02A-R1-QA node=v24.22.1 npm=12.2.3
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
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (5.86175ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (6.674083ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (2.272875ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (0.671458ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (1.414666ms)
✔ a latest Fit a Reed receipt survives before the Chart but not after it (0.183583ms)
✔ a listening receiver requires a positive fence, not necessarily a receipt (0.226917ms)
✔ post-Chart Echoes are exact multiples of the fitted rate (0.1565ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (20.953625ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.344041ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (36.89625ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (6.036667ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (17.478209ms)
✔ portable and local size budgets precede file reads and parsing (1.18775ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (302.028792ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (64.936625ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (62.676375ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (30.807583ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (11.263542ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (70.423375ms)
✔ validates target, exact command shape, and complete schedule before execution (0.834125ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.391583ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.192209ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.265292ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.118875ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.094875ms)
ℹ tests 26
ℹ suites 0
ℹ pass 26
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 673.237
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (24.180042ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.429209ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.175875ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.095708ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.128125ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.064084ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.137ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (22.955625ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (31.506875ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (39.16375ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 152.620625
S02A-R1-QA-VERIFY-EXIT 0
S02A-R1-QA-POST 5ecabc820f7ae569960d49e97c4e4374f4777e80d210809e9811de5c68716920  -


Wall time: 3.00 seconds
Reset before the next call: set -e off.
```

Exact tool text SHA-256: `d106a7d1039cfce025e7a3e7752ead0cf875d3bd15c1836071dcadaab6a8cc35`. Trace `CmdExpanded` argv `["npm","run","verify"]` and matching `CmdEnd` for sequence 85 show npm exit 0; printed verify exit 0. Payload before `5ecabc820f7ae569960d49e97c4e4374f4777e80d210809e9811de5c68716920`, after `5ecabc820f7ae569960d49e97c4e4374f4777e80d210809e9811de5c68716920`, expected `5ecabc820f7ae569960d49e97c4e4374f4777e80d210809e9811de5c68716920`.
