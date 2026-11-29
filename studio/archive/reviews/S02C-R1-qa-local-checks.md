# S02C-R1 QA executed checks

Bash call_c211eb96418c4ded8bdae40abcda43a9|fc_0d0d7d0b988fc9ed016b0a4c5314d087d287d0945e23a9bd34; exact start/end line hashes 00e6771b472d76c8a535c03a7d82b37ebd6917ca992bea4edc0fcaa5d1ef16d7, b1c14a817550c60eede271990cb674a6d839826374ca2fbb346a512125d15728; shell exit 0, npm trace sequence 83 exit 0.

```sh
set -e
m=$(LC_ALL=C shasum -a 256 CHANGELOG.md README.md eslint.config.mjs package-lock.json package.json src/desktop/bridge.ts src/desktop/main.ts src/desktop/preload.cts src/desktop/publication-wire.ts src/renderer/chapter.css src/renderer/chapter.ts src/renderer/index.html studio/reviews/S02C-registration.md studio/reviews/S02C-R1-registration.md tests/authority.test.ts tests/bridge.test.ts tsconfig.json vite.config.mjs)
printf '%s\n' "$m"
d=$(printf '%s\n' "$m" | shasum -a 256)
printf '%s\n' "$d"
[ "$d" = 'f7be5f5a06fb835d2d1964c342506baf451652ebff08b4c1d30445f4167f95eb  -' ]
node -v
npm -v
case "$(node -v)" in v24.*) ;; *) exit 1;; esac
[ "$(npm -v)" = 12.2.3 ]
s=0
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false npm run verify || s=$?
printf 'VERIFY EXIT %s\n' "$s"
m=$(LC_ALL=C shasum -a 256 CHANGELOG.md README.md eslint.config.mjs package-lock.json package.json src/desktop/bridge.ts src/desktop/main.ts src/desktop/preload.cts src/desktop/publication-wire.ts src/renderer/chapter.css src/renderer/chapter.ts src/renderer/index.html studio/reviews/S02C-registration.md studio/reviews/S02C-R1-registration.md tests/authority.test.ts tests/bridge.test.ts tsconfig.json vite.config.mjs)
printf '%s\n' "$m"
d=$(printf '%s\n' "$m" | shasum -a 256)
printf '%s\n' "$d"
[ "$d" = 'f7be5f5a06fb835d2d1964c342506baf451652ebff08b4c1d30445f4167f95eb  -' ]
exit "$s"
```

```text
527e6e10b35e0b9e62f75dd81aee62568abc8bfae388258777705da0469504df  CHANGELOG.md
f082c94cad9510083019d4657d39bbb454a6dece4635b1d88b98dcebf4abe90b  README.md
9b5303be31206758d326f9114708fe2c08b44a86da532c1be3a209abecbcdceb  eslint.config.mjs
a9da1a67d5afcbc85a0ff6579792fc06ceb022a60d05f615a0098ee11e41abb5  package-lock.json
d8a018eab3569972d1b09eb965f61eb6c0fdab6f6665f81b0b21261e195b5cb7  package.json
798be9c710a9f8cb01ded79963ae6451ab16478eb923e1ce1bb3bd97d6b686d0  src/desktop/bridge.ts
5fb29a5accd90cbfe3d8d617b7d5c58110d1cf6aa503d3864cb2227c52031dc2  src/desktop/main.ts
3771434987f07c4bfe61a09b86b505ec83a18a4bc8783d94d08f51948d54e383  src/desktop/preload.cts
56a32269ed26ca34ef26ca83c7fd1af37c049bb1d1e8b342c3273e7e1b039cbc  src/desktop/publication-wire.ts
98d12a2080c844fe88cd188030b3cabae49debabb12d0e4f209e2822778ab19d  src/renderer/chapter.css
4c041de2b9b911c531a789090399facf206942db17923071649fcc0a219aceab  src/renderer/chapter.ts
9635fed044b98c74a6c85d6a1387f188780d3b5cb50b750a4d33a96b324ff961  src/renderer/index.html
7998e3a1a50587ca785cda91bf8a7a3ef3197a3eb2ed0e7728b8a6b4cf8c30b0  studio/reviews/S02C-registration.md
ceeb38b092cb94f2192dbc0b34dbbb8779ae6acce24dd4636d5c844085c6bcf8  studio/reviews/S02C-R1-registration.md
c8d4320e204d9d6bca8097d4143c130dabf3f85ffa0418a7d8115fd6e788f9ea  tests/authority.test.ts
afc0bc62af389ea2e2a37e01e3deaa4781785f7abc4d981831b79d964ebace75  tests/bridge.test.ts
41f9f0e82f38c7d82708591e86eb12ca6fe72dcfc28b3a1acae8223d1df40728  tsconfig.json
02f41556b460307c76322ecd74b7d6cfd48cfe93116998bf158d3576e82e50e8  vite.config.mjs
f7be5f5a06fb835d2d1964c342506baf451652ebff08b4c1d30445f4167f95eb  -
v24.22.1
12.2.3
npm notice run coast-beneath-our-tongues@0.1.0 verify
npm notice run npm run format:check && npm run lint && npm run typecheck && npm run build && npm run test && npm run test:pacing
npm notice run coast-beneath-our-tongues@0.1.0 format:check
npm notice run prettier --check package.json package-lock.json tsconfig.json eslint.config.mjs vite.config.mjs README.md CHANGELOG.md src tests
Checking formatting...
All matched files use Prettier code style!
npm notice run coast-beneath-our-tongues@0.1.0 lint
npm notice run eslint src tests
npm notice run coast-beneath-our-tongues@0.1.0 typecheck
npm notice run tsc --noEmit
npm notice run coast-beneath-our-tongues@0.1.0 build
npm notice run tsc && vite build
vite v8.4.0 building client environment for production...
transforming...
✓ 4 modules transformed.
rendering chunks...
computing gzip size...
dist/renderer/index.html   2.68 kB │ gzip: 0.99 kB
dist/renderer/chapter.css  0.57 kB │ gzip: 0.35 kB
dist/renderer/chapter.js   7.81 kB │ gzip: 3.38 kB

✓ built in 20ms
npm notice run coast-beneath-our-tongues@0.1.0 test
npm notice run node --test dist/tests/simulation.test.js dist/tests/oracle.test.js dist/tests/save.test.js dist/tests/authority.test.js dist/tests/bridge.test.js
✔ command receipt, lost acknowledgement, stale fence and autonomous revision tolerance (73.747625ms)
✔ receipt is placed strictly after sampled boundary; stalls do not retroactively win auto (36.174333ms)
✔ cold replay caps once, yields in bounded batches, preserves carry and does not reset (57.344542ms)
✔ suspend/rollback preserves UTC watermark, carry, duplicate-resume and silent behavior (45.710875ms)
✔ queued suspend and resume survive a paused startup checkpoint (40.305459ms)
✔ a failed suspend flush replays from disk, not the already visible suffix (25.060209ms)
✔ final proof, totals and acknowledgement publish together; uncertain outcomes never leak (78.654584ms)
✔ import holds the foreground, confirms inspected bytes, and resets local clock/fence (45.259041ms)
✔ absence wire preserves signed exact deltas and unsigned counters (0.412166ms)
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (6.144125ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (7.5955ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (3.133375ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (0.802875ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (2.025083ms)
✔ a latest Fit a Reed receipt survives before the Chart but not after it (0.465291ms)
✔ a listening receiver requires a positive fence, not necessarily a receipt (0.375625ms)
✔ post-Chart Echoes are exact multiples of the fitted rate (0.498792ms)
✔ a latest manual send survives settlement and later dispatch work (0.970416ms)
✔ a settled send needs this pass's Mark yield, apart from proof or older work (0.565208ms)
✔ a settled manual receipt with Dispatch Off retains its own transit credit (0.331833ms)
✔ Repeat and Favor may spend the latest manual call's transit credit (0.973416ms)
✔ a live fallback must have cost less than available preferred routing (2.987375ms)
✔ new automatic work must match the final policy at its payment boundary (0.166458ms)
✔ dispatch receipts require an unlocked change, but a paid call can cross policies (0.356375ms)
✔ paid work keeps fitted-rate accrual even if dispatch is disabled mid-call (0.296417ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (25.283042ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.393625ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (56.689125ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (11.734334ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (26.555042ms)
✔ portable and local size budgets precede file reads and parsing (2.387292ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (316.354334ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (65.927625ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (69.178709ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (30.893625ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (11.906958ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (75.370541ms)
✔ validates target, exact command shape, and complete schedule before execution (0.856208ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.829334ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.280959ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.330625ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.123834ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.0995ms)
ℹ tests 43
ℹ suites 0
ℹ pass 43
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 758.433375
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (26.395292ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.468167ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.19175ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.090542ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.464209ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.072209ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.146208ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (25.372041ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (34.583ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (42.343459ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 168.426834
VERIFY EXIT 0
527e6e10b35e0b9e62f75dd81aee62568abc8bfae388258777705da0469504df  CHANGELOG.md
f082c94cad9510083019d4657d39bbb454a6dece4635b1d88b98dcebf4abe90b  README.md
9b5303be31206758d326f9114708fe2c08b44a86da532c1be3a209abecbcdceb  eslint.config.mjs
a9da1a67d5afcbc85a0ff6579792fc06ceb022a60d05f615a0098ee11e41abb5  package-lock.json
d8a018eab3569972d1b09eb965f61eb6c0fdab6f6665f81b0b21261e195b5cb7  package.json
798be9c710a9f8cb01ded79963ae6451ab16478eb923e1ce1bb3bd97d6b686d0  src/desktop/bridge.ts
5fb29a5accd90cbfe3d8d617b7d5c58110d1cf6aa503d3864cb2227c52031dc2  src/desktop/main.ts
3771434987f07c4bfe61a09b86b505ec83a18a4bc8783d94d08f51948d54e383  src/desktop/preload.cts
56a32269ed26ca34ef26ca83c7fd1af37c049bb1d1e8b342c3273e7e1b039cbc  src/desktop/publication-wire.ts
98d12a2080c844fe88cd188030b3cabae49debabb12d0e4f209e2822778ab19d  src/renderer/chapter.css
4c041de2b9b911c531a789090399facf206942db17923071649fcc0a219aceab  src/renderer/chapter.ts
9635fed044b98c74a6c85d6a1387f188780d3b5cb50b750a4d33a96b324ff961  src/renderer/index.html
7998e3a1a50587ca785cda91bf8a7a3ef3197a3eb2ed0e7728b8a6b4cf8c30b0  studio/reviews/S02C-registration.md
ceeb38b092cb94f2192dbc0b34dbbb8779ae6acce24dd4636d5c844085c6bcf8  studio/reviews/S02C-R1-registration.md
c8d4320e204d9d6bca8097d4143c130dabf3f85ffa0418a7d8115fd6e788f9ea  tests/authority.test.ts
afc0bc62af389ea2e2a37e01e3deaa4781785f7abc4d981831b79d964ebace75  tests/bridge.test.ts
41f9f0e82f38c7d82708591e86eb12ca6fe72dcfc28b3a1acae8223d1df40728  tsconfig.json
02f41556b460307c76322ecd74b7d6cfd48cfe93116998bf158d3576e82e50e8  vite.config.mjs
f7be5f5a06fb835d2d1964c342506baf451652ebff08b4c1d30445f4167f95eb  -


Wall time: 4.23 seconds
Reset before the next call: set -e off.
```
