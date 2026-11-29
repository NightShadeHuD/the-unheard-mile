# S02A-R4 QA executed evidence

Bash call call_14873be43f71416b8ed413b736611687|fc_0cf46de21e4ea6cd016b0a45bcd80087d2b31cf41fe89bcec0; start/end event line hashes 44b5eaf0c181df9a419a72ee5ecf924eb1ce21b9a1736d67d6b9094753e7bbe5, 3c7e1905177b47aa624563d0434c6f2f217e79077b170dd0fdf2524320941de3. Shell exit 0; npm run verify correlated command 83 exit 0; tool error false.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  studio/reviews/S02A-R2-registration.md studio/reviews/S02A-R3-registration.md \
  studio/reviews/S02A-R4-registration.md tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
[ "$(printf '%s\n' "$manifest" | shasum -a 256)" = '8776f4843ad12e8c1d4a5a1a67b9fbd6dad8c88708c692e5558eb4b75cbd6ccb  -' ]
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
  studio/reviews/S02A-R4-registration.md tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
[ "$(printf '%s\n' "$manifest" | shasum -a 256)" = '8776f4843ad12e8c1d4a5a1a67b9fbd6dad8c88708c692e5558eb4b75cbd6ccb  -' ]
exit "$status"
```

```text
b026453e2f89b23e0434b33928ce623cfeb44a74c7c3c94c272ed27a0f2100e1  CHANGELOG.md
2750f248dcbdf5dd43ab0e209835dd00832a2c9a8241d74fb481f3cb6179e48e  README.md
b7a25b686c01774873c2177ec44e1162092f8d5e264d71f977e1a93b0b7eece6  package.json
d4655c73dea7fa1e9f9ddb0e8e7f49d1199a929dd228b0a0152672e3376fb6b6  src/desktop/dto.ts
aa9718aa40b8957892717890f61ab7212cca8e93dae3f1815a331641bc5f272d  src/desktop/save-codec.ts
1a9b7aba57f4bc288baa0aecffdb9cc6986504120e461e81775f1dcfc58f8694  src/desktop/save-files.ts
ced97a7eabbe0898b186d1e7ac86da2cf04c616470fda15bced470596ac7e0db  src/desktop/save-state.ts
086a7b77d18a67373002d0f970f6af51490f2856b923f85396786ded960d53e0  src/desktop/save-store.ts
db8e03a6d7240bcfbba69c204e8c622fff3ad5de243900b3d52d7f192af2afe1  studio/reviews/S02A-registration.md
6e9eed755bc8d08256d666e6944700fbb75382f9c3782e861fe744bd36f1e242  studio/reviews/S02A-R1-registration.md
b9dd9a88fbb66a759ed09fac9b83de371e48132dfaf8230bac97761cc0fd8a13  studio/reviews/S02A-R2-registration.md
6fb3e606a2817b87d68a45bc9df890ad1ab45048f831771ab660db42bc8b6aba  studio/reviews/S02A-R3-registration.md
315d28830760d65ad30a84ceca65c246722d441fae354d05ae0b819eedf82c58  studio/reviews/S02A-R4-registration.md
ba4d68055269637d113682281ee9f34211b4516a70bcf94b8fa5e9b932b4bbef  tests/save.test.ts
8776f4843ad12e8c1d4a5a1a67b9fbd6dad8c88708c692e5558eb4b75cbd6ccb  -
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
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (6.373042ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (8.894667ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (2.235583ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (1.867917ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (1.753792ms)
✔ a latest Fit a Reed receipt survives before the Chart but not after it (0.496416ms)
✔ a listening receiver requires a positive fence, not necessarily a receipt (0.253958ms)
✔ post-Chart Echoes are exact multiples of the fitted rate (0.16725ms)
✔ a latest manual send survives settlement and later dispatch work (0.777375ms)
✔ a settled send needs this pass's Mark yield, apart from proof or older work (0.489375ms)
✔ a settled manual receipt with Dispatch Off retains its own transit credit (0.315042ms)
✔ Repeat and Favor may spend the latest manual call's transit credit (0.838292ms)
✔ a live fallback must have cost less than available preferred routing (2.452666ms)
✔ new automatic work must match the final policy at its payment boundary (0.355958ms)
✔ dispatch receipts require an unlocked change, but a paid call can cross policies (0.57875ms)
✔ paid work keeps fitted-rate accrual even if dispatch is disabled mid-call (0.553625ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (23.817042ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.330917ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (35.663709ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (5.986458ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (20.018083ms)
✔ portable and local size budgets precede file reads and parsing (1.352875ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (310.821375ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (62.990458ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (63.15025ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (27.721208ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (11.193458ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (70.169125ms)
✔ validates target, exact command shape, and complete schedule before execution (0.845209ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.937625ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.411ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.339625ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.134375ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.105416ms)
ℹ tests 34
ℹ suites 0
ℹ pass 34
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 688.802083
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (27.462542ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.456334ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.183958ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.388375ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.126833ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.06575ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.145333ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (25.311292ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (34.869834ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (42.343ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 167.388542
VERIFY EXIT 0
b026453e2f89b23e0434b33928ce623cfeb44a74c7c3c94c272ed27a0f2100e1  CHANGELOG.md
2750f248dcbdf5dd43ab0e209835dd00832a2c9a8241d74fb481f3cb6179e48e  README.md
b7a25b686c01774873c2177ec44e1162092f8d5e264d71f977e1a93b0b7eece6  package.json
d4655c73dea7fa1e9f9ddb0e8e7f49d1199a929dd228b0a0152672e3376fb6b6  src/desktop/dto.ts
aa9718aa40b8957892717890f61ab7212cca8e93dae3f1815a331641bc5f272d  src/desktop/save-codec.ts
1a9b7aba57f4bc288baa0aecffdb9cc6986504120e461e81775f1dcfc58f8694  src/desktop/save-files.ts
ced97a7eabbe0898b186d1e7ac86da2cf04c616470fda15bced470596ac7e0db  src/desktop/save-state.ts
086a7b77d18a67373002d0f970f6af51490f2856b923f85396786ded960d53e0  src/desktop/save-store.ts
db8e03a6d7240bcfbba69c204e8c622fff3ad5de243900b3d52d7f192af2afe1  studio/reviews/S02A-registration.md
6e9eed755bc8d08256d666e6944700fbb75382f9c3782e861fe744bd36f1e242  studio/reviews/S02A-R1-registration.md
b9dd9a88fbb66a759ed09fac9b83de371e48132dfaf8230bac97761cc0fd8a13  studio/reviews/S02A-R2-registration.md
6fb3e606a2817b87d68a45bc9df890ad1ab45048f831771ab660db42bc8b6aba  studio/reviews/S02A-R3-registration.md
315d28830760d65ad30a84ceca65c246722d441fae354d05ae0b819eedf82c58  studio/reviews/S02A-R4-registration.md
ba4d68055269637d113682281ee9f34211b4516a70bcf94b8fa5e9b932b4bbef  tests/save.test.ts
8776f4843ad12e8c1d4a5a1a67b9fbd6dad8c88708c692e5558eb4b75cbd6ccb  -


Wall time: 3.34 seconds
Reset before the next call: set -e off.
```
