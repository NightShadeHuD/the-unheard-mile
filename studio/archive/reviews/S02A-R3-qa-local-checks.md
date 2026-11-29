# S02A-R3-QA-local-checks

One synchronous reviewer Bash invocation, call_87ebe427b49b4eeb9ac940d4bd3a6309|fc_05e250386d07deb7016b0a44b9f76487d29f375ede55e05643. Start/end event SHA-256 (excluding separators): 5221a53c6589016356d762b7fa60edc6fa8b699895ae2d118648764886299160, 4b35622d0d0b37e6efb6764a210c35a1364d4a2fe17fa7e888ceea2ce5daeb01. Tool error false; shell trace exit 0; npm trace argv ["npm","run","verify"], command sequence 83, exit 0.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  studio/reviews/S02A-R2-registration.md studio/reviews/S02A-R3-registration.md \
  tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
[ "$(printf '%s\n' "$manifest" | shasum -a 256)" = 'bf63c06d822ef235dfcd8ff173cd9740519598cb9e3b331fa0cd6ab490f4873e  -' ]
node -v
npm -v
case "$(node -v)" in v24.*) ;; *) exit 1;; esac
[ "$(npm -v)" = 12.2.3 ]
status=0
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false npm run verify || status=$?
printf 'VERIFY EXIT %s\n' "$status"
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  studio/reviews/S02A-R2-registration.md studio/reviews/S02A-R3-registration.md \
  tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
[ "$(printf '%s\n' "$manifest" | shasum -a 256)" = 'bf63c06d822ef235dfcd8ff173cd9740519598cb9e3b331fa0cd6ab490f4873e  -' ]
exit "$status"
```

```text
b026453e2f89b23e0434b33928ce623cfeb44a74c7c3c94c272ed27a0f2100e1  CHANGELOG.md
2750f248dcbdf5dd43ab0e209835dd00832a2c9a8241d74fb481f3cb6179e48e  README.md
b7a25b686c01774873c2177ec44e1162092f8d5e264d71f977e1a93b0b7eece6  package.json
d4655c73dea7fa1e9f9ddb0e8e7f49d1199a929dd228b0a0152672e3376fb6b6  src/desktop/dto.ts
aa9718aa40b8957892717890f61ab7212cca8e93dae3f1815a331641bc5f272d  src/desktop/save-codec.ts
1a9b7aba57f4bc288baa0aecffdb9cc6986504120e461e81775f1dcfc58f8694  src/desktop/save-files.ts
2b8b9b293e13dce1d9cdc1d334cd7858a19743358eedea71d37c0b9c3b890d90  src/desktop/save-state.ts
086a7b77d18a67373002d0f970f6af51490f2856b923f85396786ded960d53e0  src/desktop/save-store.ts
db8e03a6d7240bcfbba69c204e8c622fff3ad5de243900b3d52d7f192af2afe1  studio/reviews/S02A-registration.md
6e9eed755bc8d08256d666e6944700fbb75382f9c3782e861fe744bd36f1e242  studio/reviews/S02A-R1-registration.md
b9dd9a88fbb66a759ed09fac9b83de371e48132dfaf8230bac97761cc0fd8a13  studio/reviews/S02A-R2-registration.md
6fb3e606a2817b87d68a45bc9df890ad1ab45048f831771ab660db42bc8b6aba  studio/reviews/S02A-R3-registration.md
b4213de6607569b0aa1e5b29281ff5b265b460aec41d771dc1ebfd1a63765275  tests/save.test.ts
bf63c06d822ef235dfcd8ff173cd9740519598cb9e3b331fa0cd6ab490f4873e  -
v24.22.1
12.2.3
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
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (7.014458ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (7.222709ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (2.23975ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (1.786625ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (2.385292ms)
✔ a latest Fit a Reed receipt survives before the Chart but not after it (0.539916ms)
✔ a listening receiver requires a positive fence, not necessarily a receipt (0.243542ms)
✔ post-Chart Echoes are exact multiples of the fitted rate (0.1685ms)
✔ a latest manual send survives settlement and later dispatch work (0.662ms)
✔ a settled send needs this pass's Mark yield, apart from proof or older work (0.509125ms)
✔ a settled manual receipt with Dispatch Off retains its own transit credit (0.274667ms)
✔ Repeat and Favor may spend the latest manual call's transit credit (0.686709ms)
✔ a live fallback must have cost less than available preferred routing (2.3595ms)
✔ new automatic work must match the final policy at its payment boundary (0.289625ms)
✔ dispatch receipts require an unlocked change, but a paid call can cross policies (0.332084ms)
✔ paid work keeps fitted-rate accrual even if dispatch is disabled mid-call (0.2645ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (25.067333ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.336792ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (35.888334ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (5.491208ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (19.434375ms)
✔ portable and local size budgets precede file reads and parsing (1.267916ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (311.409291ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (66.081334ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (62.790708ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (31.180041ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (11.614625ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (71.534959ms)
✔ validates target, exact command shape, and complete schedule before execution (0.885333ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.404583ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.203833ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.27225ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.121709ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.098ms)
ℹ tests 34
ℹ suites 0
ℹ pass 34
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 698.571042
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (26.696666ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.429542ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.53725ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.103167ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.147ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.071416ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.154208ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (25.485ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (33.792209ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (43.617708ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 167.138416
VERIFY EXIT 0
b026453e2f89b23e0434b33928ce623cfeb44a74c7c3c94c272ed27a0f2100e1  CHANGELOG.md
2750f248dcbdf5dd43ab0e209835dd00832a2c9a8241d74fb481f3cb6179e48e  README.md
b7a25b686c01774873c2177ec44e1162092f8d5e264d71f977e1a93b0b7eece6  package.json
d4655c73dea7fa1e9f9ddb0e8e7f49d1199a929dd228b0a0152672e3376fb6b6  src/desktop/dto.ts
aa9718aa40b8957892717890f61ab7212cca8e93dae3f1815a331641bc5f272d  src/desktop/save-codec.ts
1a9b7aba57f4bc288baa0aecffdb9cc6986504120e461e81775f1dcfc58f8694  src/desktop/save-files.ts
2b8b9b293e13dce1d9cdc1d334cd7858a19743358eedea71d37c0b9c3b890d90  src/desktop/save-state.ts
086a7b77d18a67373002d0f970f6af51490f2856b923f85396786ded960d53e0  src/desktop/save-store.ts
db8e03a6d7240bcfbba69c204e8c622fff3ad5de243900b3d52d7f192af2afe1  studio/reviews/S02A-registration.md
6e9eed755bc8d08256d666e6944700fbb75382f9c3782e861fe744bd36f1e242  studio/reviews/S02A-R1-registration.md
b9dd9a88fbb66a759ed09fac9b83de371e48132dfaf8230bac97761cc0fd8a13  studio/reviews/S02A-R2-registration.md
6fb3e606a2817b87d68a45bc9df890ad1ab45048f831771ab660db42bc8b6aba  studio/reviews/S02A-R3-registration.md
b4213de6607569b0aa1e5b29281ff5b265b460aec41d771dc1ebfd1a63765275  tests/save.test.ts
bf63c06d822ef235dfcd8ff173cd9740519598cb9e3b331fa0cd6ab490f4873e  -


Wall time: 3.62 seconds
Reset before the next call: set -e off.
```
