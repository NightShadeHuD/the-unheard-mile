# S02B QA execution

Tool call call_0d8bb457194845f99fe92563031f6fcc|fc_09c747d434d2cacf016b0a488b309887d2b0fa8b6afd3fa0ce; start/end event-line hashes 7936bc5989c1b6c963cdd5f3736c3bd88f3c42c3a7ab6d298eec34092dcb6a10, ee8c867c5214f89e13881a574f0fb348eb45a33b7a63c76bbfce2df9dd6b2eb9 (separator excluded). Shell exit 0; correlated npm command 83 exit 0; tool error false.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 CHANGELOG.md README.md package.json src/desktop/authority.ts studio/reviews/S02B-registration.md tests/authority.test.ts)
printf '%s\n' "$manifest"
digest=$(printf '%s\n' "$manifest" | shasum -a 256)
printf '%s\n' "$digest"
[ "$digest" = '25a2893739db669b4a6e51ca05754ca9375ceef955fdf64991fc30c46a97940d  -' ]
node -v
npm -v
case "$(node -v)" in v24.*) ;; *) exit 1;; esac
[ "$(npm -v)" = 12.2.3 ]
status=0
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false npm run verify || status=$?
printf 'VERIFY EXIT %s\n' "$status"
manifest=$(LC_ALL=C shasum -a 256 CHANGELOG.md README.md package.json src/desktop/authority.ts studio/reviews/S02B-registration.md tests/authority.test.ts)
printf '%s\n' "$manifest"
digest=$(printf '%s\n' "$manifest" | shasum -a 256)
printf '%s\n' "$digest"
[ "$digest" = '25a2893739db669b4a6e51ca05754ca9375ceef955fdf64991fc30c46a97940d  -' ]
exit "$status"
```

```text
893fd3a9b42193981402bfd0232ae1c8ac4a6d4de77446db1ac25247a0cab10d  CHANGELOG.md
959fb232838cc15e821d310283eae09f2f1eec42c19713e994ec7aafa00067cc  README.md
0482c3f59ac6667fbad9edf7aa944aece312ecab10bbe34cdba3172a8f49abf4  package.json
940a514425d588747a18b771d095f51f50e4d8fd4cd4f9258b72a2ba533132a3  src/desktop/authority.ts
5a622b6b07f74b43f18ccf0c0390a405f00b326e6cfab227963a384b920ed5b3  studio/reviews/S02B-registration.md
3e395f0b264e8a8ff367be2c5d93e44e8c2bd8082081aa73ba438a898a4edb0e  tests/authority.test.ts
25a2893739db669b4a6e51ca05754ca9375ceef955fdf64991fc30c46a97940d  -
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
npm notice run node --test dist/tests/simulation.test.js dist/tests/oracle.test.js dist/tests/save.test.js dist/tests/authority.test.js
✔ command receipt, lost acknowledgement, stale fence and autonomous revision tolerance (77.17575ms)
✔ receipt is placed strictly after sampled boundary; stalls do not retroactively win auto (32.481459ms)
✔ cold replay caps once, yields in bounded batches, preserves carry and does not reset (56.465083ms)
✔ suspend/rollback preserves UTC watermark, carry, duplicate-resume and silent behavior (42.208917ms)
✔ a failed suspend flush replays from disk, not the already visible suffix (28.364541ms)
✔ final proof, totals and acknowledgement publish together; uncertain outcomes never leak (78.028458ms)
✔ import holds the foreground, confirms inspected bytes, and resets local clock/fence (50.245333ms)
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (8.437416ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (9.292209ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (2.431542ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (0.692458ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (1.5595ms)
✔ a latest Fit a Reed receipt survives before the Chart but not after it (1.120916ms)
✔ a listening receiver requires a positive fence, not necessarily a receipt (0.667917ms)
✔ post-Chart Echoes are exact multiples of the fitted rate (0.307459ms)
✔ a latest manual send survives settlement and later dispatch work (0.811ms)
✔ a settled send needs this pass's Mark yield, apart from proof or older work (0.646666ms)
✔ a settled manual receipt with Dispatch Off retains its own transit credit (0.374ms)
✔ Repeat and Favor may spend the latest manual call's transit credit (0.986291ms)
✔ a live fallback must have cost less than available preferred routing (2.350208ms)
✔ new automatic work must match the final policy at its payment boundary (0.156ms)
✔ dispatch receipts require an unlocked change, but a paid call can cross policies (0.282167ms)
✔ paid work keeps fitted-rate accrual even if dispatch is disabled mid-call (0.2565ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (24.583791ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.329583ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (59.037709ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (11.788334ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (26.460334ms)
✔ portable and local size budgets precede file reads and parsing (2.20325ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (317.304666ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (64.926625ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (61.810166ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (30.705792ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (12.110333ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (70.782584ms)
✔ validates target, exact command shape, and complete schedule before execution (0.867667ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.492458ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.229833ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.292583ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.123333ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.106417ms)
ℹ tests 41
ℹ suites 0
ℹ pass 41
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 742.437292
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (26.235416ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.430208ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.190625ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.085083ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.139875ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.065708ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.135ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (25.269542ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (33.072666ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (42.101375ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 164.03675
VERIFY EXIT 0
893fd3a9b42193981402bfd0232ae1c8ac4a6d4de77446db1ac25247a0cab10d  CHANGELOG.md
959fb232838cc15e821d310283eae09f2f1eec42c19713e994ec7aafa00067cc  README.md
0482c3f59ac6667fbad9edf7aa944aece312ecab10bbe34cdba3172a8f49abf4  package.json
940a514425d588747a18b771d095f51f50e4d8fd4cd4f9258b72a2ba533132a3  src/desktop/authority.ts
5a622b6b07f74b43f18ccf0c0390a405f00b326e6cfab227963a384b920ed5b3  studio/reviews/S02B-registration.md
3e395f0b264e8a8ff367be2c5d93e44e8c2bd8082081aa73ba438a898a4edb0e  tests/authority.test.ts
25a2893739db669b4a6e51ca05754ca9375ceef955fdf64991fc30c46a97940d  -


Wall time: 3.45 seconds
Reset before the next call: set -e off.
```
