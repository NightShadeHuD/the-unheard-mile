# S02A-R5 executed QA

Tool call call_c8e64bff13f144ada2061efc933b9503|fc_059fbbce50bb2ccf016b0a466637b487d2a6d3121754e91035; exact start/end line hashes c67fcfbe9f2afbffe1a53f7ef6da6b057284d4a1edd7c088ad4624cdf36d14a3, 35ce6ff4f67cec455c79a29b8ee71586e97de27974172c8c92891fc895159056 (separator excluded). Shell trace exit 0; correlated npm command 83, exit 0; tool error false.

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
[ "$(printf '%s\n' "$manifest" | shasum -a 256)" = 'c87916d6026864ec8d2ca5eef39699034b434970bc84cb8561432e89450e7572  -' ]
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
  studio/reviews/S02A-R4-registration.md studio/reviews/S02A-R5-registration.md tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
[ "$(printf '%s\n' "$manifest" | shasum -a 256)" = 'c87916d6026864ec8d2ca5eef39699034b434970bc84cb8561432e89450e7572  -' ]
exit "$status"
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
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (6.340417ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (7.700333ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (2.253625ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (0.736458ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (2.110208ms)
✔ a latest Fit a Reed receipt survives before the Chart but not after it (0.547334ms)
✔ a listening receiver requires a positive fence, not necessarily a receipt (0.845208ms)
✔ post-Chart Echoes are exact multiples of the fitted rate (0.311458ms)
✔ a latest manual send survives settlement and later dispatch work (0.658625ms)
✔ a settled send needs this pass's Mark yield, apart from proof or older work (0.519959ms)
✔ a settled manual receipt with Dispatch Off retains its own transit credit (0.473625ms)
✔ Repeat and Favor may spend the latest manual call's transit credit (1.040708ms)
✔ a live fallback must have cost less than available preferred routing (2.11375ms)
✔ new automatic work must match the final policy at its payment boundary (0.160958ms)
✔ dispatch receipts require an unlocked change, but a paid call can cross policies (0.274708ms)
✔ paid work keeps fitted-rate accrual even if dispatch is disabled mid-call (0.263833ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (24.635792ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.364334ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (38.294125ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (5.74025ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (19.166375ms)
✔ portable and local size budgets precede file reads and parsing (1.240708ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (311.828667ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (62.687041ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (65.734625ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (26.271292ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (11.233042ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (69.4375ms)
✔ validates target, exact command shape, and complete schedule before execution (0.822584ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.402125ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.201334ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.331792ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.348ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.183792ms)
ℹ tests 34
ℹ suites 0
ℹ pass 34
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 693.816792
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (25.356791ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.44275ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.199ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.085708ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.1405ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.079375ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.149167ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (24.713375ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (34.382583ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (41.689375ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 165.496208
VERIFY EXIT 0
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


Wall time: 3.33 seconds
pty requested but unavailable in this environment; ran without a terminal
Reset before the next call: set -e off.
```
