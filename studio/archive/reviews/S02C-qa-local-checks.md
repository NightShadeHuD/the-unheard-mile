# S02C QA execution

Bash call call_b55e56609ff34e8d8bb9926aab5aceef|fc_09eb203516799ea6016b0a4b43590c87d28485097155350490; exact start/end event-line hashes 920825c40bdd6ce96f0c21a8104a7fa95118842467629aacc506ea558fec8c70, f4f89640b31d758cf75a0325a715774b4cbfcf02144c889fea83d9c1aea2bcae excluding separator. Shell exit 0; npm command sequence 83, exit 0; tool error false.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 CHANGELOG.md README.md eslint.config.mjs package-lock.json package.json src/desktop/bridge.ts src/desktop/main.ts src/desktop/preload.cts src/desktop/publication-wire.ts src/renderer/chapter.css src/renderer/chapter.ts src/renderer/index.html studio/reviews/S02C-registration.md tests/bridge.test.ts tsconfig.json vite.config.mjs)
printf '%s\n' "$manifest"
digest=$(printf '%s\n' "$manifest" | shasum -a 256)
printf '%s\n' "$digest"
[ "$digest" = '0d1e1ce7ef0a76815ac9a6bb8ce56971fc3849257df8ad6bcd89b9ab1b93a186  -' ]
node -v
npm -v
case "$(node -v)" in v24.*) ;; *) exit 1;; esac
[ "$(npm -v)" = 12.2.3 ]
status=0
npm_config_offline=true npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false npm run verify || status=$?
printf 'VERIFY EXIT %s\n' "$status"
if [ "$status" = 0 ]; then
  smoke_status=0
  node --input-type=module <<'S02C_QA_SMOKE' || smoke_status=$?
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
const profile=await mkdtemp(join(tmpdir(),'s02c-qa-'));
const app=spawn('./node_modules/.bin/electron',['.','--user-data-dir='+profile,'--remote-debugging-address=127.0.0.1','--remote-debugging-port=0'],{stdio:['ignore','ignore','pipe']});
let stderr='',exited=false;app.stderr.on('data',x=>stderr=(stderr+x).slice(-3500));const closed=new Promise(resolve=>app.once('exit',(...x)=>{exited=true;resolve(x)}));
let ws;
try{
 const deadline=Date.now()+6500;let target;
 while(Date.now()<deadline&&!exited){try{const [port]=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n');const list=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(400)}).then(r=>r.json());target=list.find(t=>t.type==='page'&&t.url==='app://game/');if(target)break;}catch{} await delay(80);}
 if(!target)throw Error('No fresh app://game renderer: '+stderr);
 const protocol=new URL(target.webSocketDebuggerUrl);if(protocol.hostname!=='127.0.0.1'&&protocol.hostname!=='localhost')throw Error('Non-loopback debugger endpoint');
 ws=new WebSocket(protocol);await new Promise((ok,fail)=>{const t=setTimeout(()=>fail(Error('Debugger open timeout')),800);ws.onopen=()=>{clearTimeout(t);ok()};ws.onerror=()=>{clearTimeout(t);fail(Error('Debugger error'))};});
 const expression="({url: location.href, title: document.title, listen: [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Listen' && !b.disabled), bridge: Object.keys(window.chapter ?? {}).sort(), require: typeof window.require, process: typeof window.process})";
 for(let id=1;id<=16;id++){
 const frame=await new Promise((ok,fail)=>{const t=setTimeout(()=>fail(Error('Read-only DOM evaluation timeout')),500);ws.onmessage=({data})=>{const v=JSON.parse(data);if(v.id===id){clearTimeout(t);ok(v);}};ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true}}));});
 const v=frame.result?.result?.value;
 if(v?.listen&&v?.url==='app://game/'&&v.bridge.includes('read')&&v.bridge.includes('command')&&v.require==='undefined'&&v.process==='undefined'){console.log('S02C NATIVE STARTUP PASS '+JSON.stringify(v));break;}
 if(id===16)throw Error('Fresh renderer/bridge assertions failed: '+JSON.stringify(v));
 await delay(60);
 }
}finally{ws?.close();if(!exited){app.kill('SIGTERM');await Promise.race([closed,delay(600)]);if(!exited){app.kill('SIGKILL');await closed;}}await rm(profile,{recursive:true,force:true});}
S02C_QA_SMOKE
  printf 'NATIVE SMOKE EXIT %s\n' "$smoke_status"
fi
manifest=$(LC_ALL=C shasum -a 256 CHANGELOG.md README.md eslint.config.mjs package-lock.json package.json src/desktop/bridge.ts src/desktop/main.ts src/desktop/preload.cts src/desktop/publication-wire.ts src/renderer/chapter.css src/renderer/chapter.ts src/renderer/index.html studio/reviews/S02C-registration.md tests/bridge.test.ts tsconfig.json vite.config.mjs)
printf '%s\n' "$manifest"
digest=$(printf '%s\n' "$manifest" | shasum -a 256)
printf '%s\n' "$digest"
[ "$digest" = '0d1e1ce7ef0a76815ac9a6bb8ce56971fc3849257df8ad6bcd89b9ab1b93a186  -' ]
exit "$status"
```

```text
527e6e10b35e0b9e62f75dd81aee62568abc8bfae388258777705da0469504df  CHANGELOG.md
f082c94cad9510083019d4657d39bbb454a6dece4635b1d88b98dcebf4abe90b  README.md
9b5303be31206758d326f9114708fe2c08b44a86da532c1be3a209abecbcdceb  eslint.config.mjs
a9da1a67d5afcbc85a0ff6579792fc06ceb022a60d05f615a0098ee11e41abb5  package-lock.json
d8a018eab3569972d1b09eb965f61eb6c0fdab6f6665f81b0b21261e195b5cb7  package.json
798be9c710a9f8cb01ded79963ae6451ab16478eb923e1ce1bb3bd97d6b686d0  src/desktop/bridge.ts
650ae2cb1796f59647501f32ea4762d632e02834be0c653e1f6ee64aa7f424b4  src/desktop/main.ts
3771434987f07c4bfe61a09b86b505ec83a18a4bc8783d94d08f51948d54e383  src/desktop/preload.cts
56a32269ed26ca34ef26ca83c7fd1af37c049bb1d1e8b342c3273e7e1b039cbc  src/desktop/publication-wire.ts
98d12a2080c844fe88cd188030b3cabae49debabb12d0e4f209e2822778ab19d  src/renderer/chapter.css
4c041de2b9b911c531a789090399facf206942db17923071649fcc0a219aceab  src/renderer/chapter.ts
9635fed044b98c74a6c85d6a1387f188780d3b5cb50b750a4d33a96b324ff961  src/renderer/index.html
7998e3a1a50587ca785cda91bf8a7a3ef3197a3eb2ed0e7728b8a6b4cf8c30b0  studio/reviews/S02C-registration.md
afc0bc62af389ea2e2a37e01e3deaa4781785f7abc4d981831b79d964ebace75  tests/bridge.test.ts
41f9f0e82f38c7d82708591e86eb12ca6fe72dcfc28b3a1acae8223d1df40728  tsconfig.json
02f41556b460307c76322ecd74b7d6cfd48cfe93116998bf158d3576e82e50e8  vite.config.mjs
0d1e1ce7ef0a76815ac9a6bb8ce56971fc3849257df8ad6bcd89b9ab1b93a186  -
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

✓ built in 30ms
npm notice run coast-beneath-our-tongues@0.1.0 test
npm notice run node --test dist/tests/simulation.test.js dist/tests/oracle.test.js dist/tests/save.test.js dist/tests/authority.test.js dist/tests/bridge.test.js
✔ command receipt, lost acknowledgement, stale fence and autonomous revision tolerance (63.267709ms)
✔ receipt is placed strictly after sampled boundary; stalls do not retroactively win auto (40.178959ms)
✔ cold replay caps once, yields in bounded batches, preserves carry and does not reset (59.981958ms)
✔ suspend/rollback preserves UTC watermark, carry, duplicate-resume and silent behavior (49.451875ms)
✔ a failed suspend flush replays from disk, not the already visible suffix (25.053667ms)
✔ final proof, totals and acknowledgement publish together; uncertain outcomes never leak (78.892ms)
✔ import holds the foreground, confirms inspected bytes, and resets local clock/fence (52.984959ms)
✔ absence wire preserves signed exact deltas and unsigned counters (0.417458ms)
✔ independent tick oracle agrees on the golden and 24 seeded human-delay chapter completions (6.16275ms)
✔ independent tick oracle agrees on seeded conflicting commands and policy changes across four phases (8.518292ms)
✔ v1 request, state, and reply/projection DTOs keep 1,024-digit values exact (2.239208ms)
✔ checksum is deterministic across key order, preserves array order, and detects damage (0.736083ms)
✔ rejects rehashed impossible scene, carrier, automation, and envelope states (2.446417ms)
✔ a latest Fit a Reed receipt survives before the Chart but not after it (0.493458ms)
✔ a listening receiver requires a positive fence, not necessarily a receipt (0.223167ms)
✔ post-Chart Echoes are exact multiples of the fitted rate (0.157ms)
✔ a latest manual send survives settlement and later dispatch work (0.638917ms)
✔ a settled send needs this pass's Mark yield, apart from proof or older work (0.481791ms)
✔ a settled manual receipt with Dispatch Off retains its own transit credit (0.300208ms)
✔ Repeat and Favor may spend the latest manual call's transit credit (0.966959ms)
✔ a live fallback must have cost less than available preferred routing (2.15775ms)
✔ new automatic work must match the final policy at its payment boundary (0.142917ms)
✔ dispatch receipts require an unlocked change, but a paid call can cross policies (0.279ms)
✔ paid work keeps fitted-rate accrual even if dispatch is disabled mid-call (0.253959ms)
✔ every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed (24.244708ms)
✔ test-only historical decoder migrates in memory, one version at a time, with revalidation (0.415708ms)
✔ real alternating writes preserve the active bytes and restart at the highest usable revision (54.590125ms)
✔ equivalent ties are usable, divergent ties and unreadable siblings require recovery (11.902666ms)
✔ newer checksum-valid future save blocks writes and can be backed up verbatim (28.110542ms)
✔ portable and local size budgets precede file reads and parsing (11.774666ms)
✔ an oversized checkpoint suspends writes without replacing the readable slot (318.485208ms)
✔ paid Windowline arrival at portable cap -1: checkpoint and restart exactly (61.642791ms)
✔ paid Windowline arrival at portable cap 0: checkpoint and restart exactly (63.069ms)
✔ paid Windowline arrival at portable cap 1: checkpoint and restart exactly (30.840291ms)
✔ temp write/sync faults leave active state and slots unchanged, with no stale temp (10.981959ms)
✔ ambiguous rename is adjudicated by both slots; an unconfirmable directory sync suspends writes (68.33075ms)
✔ validates target, exact command shape, and complete schedule before execution (0.867208ms)
✔ credit precedes FIFO actions, with exact renewable shortfalls (0.421125ms)
✔ rejections preserve state and an arrival opens only the next tutorial route (0.212875ms)
✔ preview is live and read-only; exchanges recheck after arrival in the same tick (0.280375ms)
✔ unchanged policy and manual work leave the fallback reservation intact (0.132333ms)
✔ 1,024-digit exact ticks, costs, yield, stored totals, and idle accrual (0.10175ms)
ℹ tests 42
ℹ suites 0
ℹ pass 42
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 750.685416
npm notice run coast-beneath-our-tongues@0.1.0 test:pacing
npm notice run node --test dist/tests/pacing.test.js
✔ CLI tutorial: exact relative launches, arrivals, Stencils (92s, 196s), Chart (196s), and proof (266s) (26.319583ms)
✔ five Marks via Windowline appear uncapped in preview and all are exchanged once (0.420125ms)
✔ fully manual second pass works; manual launches win a due dispatch and cannot prove a bank (0.173375ms)
✔ Off in transit preserves the paid repeat and prevents its successor (0.082625ms)
✔ Windowline-first delayed policy and later Understep acknowledge once (0.429541ms)
✔ 4+ post-Chart Understep Marks leave Windowline proof reachable (0.066459ms)
✔ equivalent restored in-memory checkpoints retain reservation, both proof bits, and paid launch source (0.149584ms)
✔ steady-understep CLI and exact online equivalence at 3600s (199 arrivals) (24.71725ms)
✔ steady-understep CLI and exact online equivalence at 86400s (4799 arrivals) (34.018916ms)
✔ steady-understep CLI and exact online equivalence at 604800s (33599 arrivals) (41.902708ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 166.236458
VERIFY EXIT 0
S02C NATIVE STARTUP PASS {"url":"app://game/","title":"The Coast Beneath Our Tongues","listen":true,"bridge":["command","observe","read"],"require":"undefined","process":"undefined"}
NATIVE SMOKE EXIT 0
527e6e10b35e0b9e62f75dd81aee62568abc8bfae388258777705da0469504df  CHANGELOG.md
f082c94cad9510083019d4657d39bbb454a6dece4635b1d88b98dcebf4abe90b  README.md
9b5303be31206758d326f9114708fe2c08b44a86da532c1be3a209abecbcdceb  eslint.config.mjs
a9da1a67d5afcbc85a0ff6579792fc06ceb022a60d05f615a0098ee11e41abb5  package-lock.json
d8a018eab3569972d1b09eb965f61eb6c0fdab6f6665f81b0b21261e195b5cb7  package.json
798be9c710a9f8cb01ded79963ae6451ab16478eb923e1ce1bb3bd97d6b686d0  src/desktop/bridge.ts
650ae2cb1796f59647501f32ea4762d632e02834be0c653e1f6ee64aa7f424b4  src/desktop/main.ts
3771434987f07c4bfe61a09b86b505ec83a18a4bc8783d94d08f51948d54e383  src/desktop/preload.cts
56a32269ed26ca34ef26ca83c7fd1af37c049bb1d1e8b342c3273e7e1b039cbc  src/desktop/publication-wire.ts
98d12a2080c844fe88cd188030b3cabae49debabb12d0e4f209e2822778ab19d  src/renderer/chapter.css
4c041de2b9b911c531a789090399facf206942db17923071649fcc0a219aceab  src/renderer/chapter.ts
9635fed044b98c74a6c85d6a1387f188780d3b5cb50b750a4d33a96b324ff961  src/renderer/index.html
7998e3a1a50587ca785cda91bf8a7a3ef3197a3eb2ed0e7728b8a6b4cf8c30b0  studio/reviews/S02C-registration.md
afc0bc62af389ea2e2a37e01e3deaa4781785f7abc4d981831b79d964ebace75  tests/bridge.test.ts
41f9f0e82f38c7d82708591e86eb12ca6fe72dcfc28b3a1acae8223d1df40728  tsconfig.json
02f41556b460307c76322ecd74b7d6cfd48cfe93116998bf158d3576e82e50e8  vite.config.mjs
0d1e1ce7ef0a76815ac9a6bb8ce56971fc3849257df8ad6bcd89b9ab1b93a186  -


Wall time: 5.38 seconds
Reset before the next call: set -e off.
```
