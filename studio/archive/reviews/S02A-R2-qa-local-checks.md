# S02A-R2-QA-local-checks — Independent execution evidence

[Registered QA transfer](S02A-R2-qa-transfer.md). One synchronous reviewer Bash call, ID `call_69f68096f9f049e09312a011fc6b3ea1|fc_0fdb4fb81a69c2ef016b09ef997a1887d2bb5ff01ace34c825`; tool `isError=false`; shell trace exit 0; wall time 3018.2703749999982 ms. Start/end event line SHA-256 (excluding separators): `7d8e629785358ae06ddb2a812422ae7b4faa5e92475bee34575d55aa93a09b46`, `7652901edde1ae5267264649fe13aa1dc8b9dd2e1bf93205d91f85e416b47472`.

## Exact observed command

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  studio/reviews/S02A-R2-registration.md tests/save.test.ts)
printf '%s\n' "$manifest"
observed=$(printf '%s\n' "$manifest" | shasum -a 256)
printf '%s\n' "$observed"
[ "$observed" = '975ff0d21a54e91a33910549a45b3a62132707710286136a79f45b5c067675bf  -' ] || { printf '%s\n' 'S02A-R2-QA-MANIFEST MISMATCH'; exit 1; }
printf '%s\n' 'S02A-R2-QA-MANIFEST MATCH'
node_version=$(node -v)
npm_version=$(npm -v)
printf 'S02A-R2-QA node=%s npm=%s\n' "$node_version" "$npm_version"
case "$node_version" in v24.*) ;; *) printf '%s\n' 'S02A-R2-QA BLOCKED: Node 24 required'; exit 1;; esac
[ "$npm_version" = '12.2.3' ] || { printf '%s\n' 'S02A-R2-QA BLOCKED: pinned npm 12.2.3 required'; exit 1; }
status=0
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false npm run verify || status=$?
printf 'S02A-R2-QA-VERIFY-EXIT %s\n' "$status"
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  studio/reviews/S02A-R2-registration.md tests/save.test.ts)
post=$(printf '%s\n' "$manifest" | shasum -a 256)
printf 'S02A-R2-QA-POST %s\n' "$post"
[ "$post" = "$observed" ] || { printf '%s\n' 'S02A-R2-QA-POST MISMATCH'; exit 1; }
exit "$status"
```

## Exact textual result

```text
b026453e2f89b23e0434b33928ce623cfeb44a74c7c3c94c272ed27a0f2100e1  CHANGELOG.md
2750f248dcbdf5dd43ab0e209835dd00832a2c9a8241d74fb481f3cb6179e48e  README.md
b7a25b686c01774873c2177ec44e1162092f8d5e264d71f977e1a93b0b7eece6  package.json
d4655c73dea7fa1e9f9ddb0e8e7f49d1199a929dd228b0a0152672e3376fb6b6  src/desktop/dto.ts
aa9718aa40b8957892717890f61ab7212cca8e93dae3f1815a331641bc5f272d  src/desktop/save-codec.ts
1a9b7aba57f4bc288baa0aecffdb9cc6986504120e461e81775f1dcfc58f8694  src/desktop/save-files.ts
94d2fc14ccfd3b1ee899df66064e16c503921ffd6afeabb281bac20379a85741  src/desktop/save-state.ts
086a7b77d18a67373002d0f970f6af51490f2856b923f85396786ded960d53e0  src/desktop/save-store.ts
db8e03a6d7240bcfbba69c204e8c622fff3ad5de243900b3d52d7f192af2afe1  studio/reviews/S02A-registration.md
6e9eed755bc8d08256d666e6944700fbb75382f9c3782e861fe744bd36f1e242  studio/reviews/S02A-R1-registration.md
b9dd9a88fbb66a759ed09fac9b83de371e48132dfaf8230bac97761cc0fd8a13  studio/reviews/S02A-R2-registration.md
d0e5fe6edf2f4431c01215e631864c5288ffb9c99f54a8e73087042d62a5783a  tests/save.test.ts
975ff0d21a54e91a33910549a45b3a62132707710286136a79f45b5c067675bf  -
S02A-R2-QA-MANIFEST MATCH
S02A-R2-QA node=v24.22.1 npm=12.2.3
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
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (6.083709ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (6.847375ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (2.155458ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (0.670292ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (1.481458ms)
✔ a latest Fit a Reed receipt survives before the Chart but not after it (0.425125ms)
✔ a listening receiver requires a positive fence, not necessarily a receipt (0.226709ms)
✔ post-Chart Echoes are exact multiples of the fitted rate (0.15925ms)
✔ a latest manual send survives settlement and later dispatch work (0.86525ms)
✔ a settled send needs this pass's Mark yield, apart from proof or older work (0.625875ms)
✔ dispatch receipts require an unlocked change, but a paid call can cross policies (0.323542ms)
✔ paid work keeps fitted-rate accrual even if dispatch is disabled mid-call (0.698167ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (23.002083ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.314542ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (34.85925ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (4.910791ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (16.437375ms)
✔ portable and local size budgets precede file reads and parsing (1.15875ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (301.07775ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (67.458375ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (62.649375ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (31.089833ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (10.791416ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (67.36475ms)
✔ validates target, exact command shape, and complete schedule before execution (0.830417ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.4045ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.212667ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.279417ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.126667ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.095542ms)
ℹ tests 30
ℹ suites 0
ℹ pass 30
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 670.266792
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (25.91875ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.417166ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.175875ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.081209ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.439375ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.071791ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.1495ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (22.634917ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (32.123875ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (40.035041ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 155.148792
S02A-R2-QA-VERIFY-EXIT 0
S02A-R2-QA-POST 975ff0d21a54e91a33910549a45b3a62132707710286136a79f45b5c067675bf  -


Wall time: 3.02 seconds
Reset before the next call: set -e off.
```

Exact text SHA-256: `0e8fb6fd65c40dc74830d33c44b189870daa6d01fc100b894fc85f7cdc623cc1`. Trace `CmdExpanded` argv `["npm","run","verify"]` and matching `CmdEnd` for command sequence 85 give exit 0; printed verify exit 0. Payload before `975ff0d21a54e91a33910549a45b3a62132707710286136a79f45b5c067675bf`, after `975ff0d21a54e91a33910549a45b3a62132707710286136a79f45b5c067675bf`, expected `975ff0d21a54e91a33910549a45b3a62132707710286136a79f45b5c067675bf`.
