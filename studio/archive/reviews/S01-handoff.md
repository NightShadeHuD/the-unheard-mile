# S01 — M1 headless chapter author freeze

**Disposition:** author checks passed; hold for director inspection. [S01 registration and transfer](S01-registration.md), with its [digest transcription correction](S01-registration-correction.md), extends the ownership chain from the accepted [B01-R1 governance sign-off](B01-R1-grade-provenance.md). The sole Systems & Simulation author is `openai-codex/gpt-6.2-sol`, from the trusted session runtime provider/model field. No reviewer has been called and no grade is claimed. The owner is unchanged while awaiting inspection. If the director authorizes a new transfer, the expected next owner is independent QA `openai-codex/gpt-6.2-astra`, followed by a separate independent grade/CTO pass `openai-codex/gpt-6.1-sol`; verify both actual identities at those gates.

## Frozen payload

SHA-256: `0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431`.

`S01-scope-bind` (exit 0): the exact 15 source, test, toolchain, documentation and registration paths are in the manifest command below. Hash exact file bytes. Hash the output lines in the given order, including the one LF after each line and `shasum`'s two spaces between each digest and path. This handoff is the digest envelope, not a payload input. Existing governance, approved design and earlier receipts are dependencies, not S01 changes. `node_modules/` and `dist/` are generated local outputs, not payload. No Git commands, draft, commit, GitHub-origin contact, packaging or release took place in this pass.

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
printf '%s\n' "$manifest" | shasum -a 256
```

## Executed checks

| Evidence ID | Command and observed result |
|---|---|
| `S01-toolchain` | `node -v && npm -v && npm ci --ignore-scripts --no-audit --no-fund` exited 0 with Node `v24.22.1`, npm `12.2.3`, and 94 packages installed from the pinned lock after the last code/test edit. |
| `S01-verify-1` | `npm run verify` exited 1 at the format check on six files; later stages did not run. Applied formatting-only fixes. |
| `S01-verify-2` | `npm run verify` exited 1 at pacing, after the first five stages passed; core 8/8, pacing 9/10. The exact CLI expectation omitted the lawful next Understep launch on the final proof boundary. Added that required observation without changing the simulation. Raw failure: `local://17.log`. |
| `S01-verify-final` | `set -o pipefail; npm run verify \|& cat` exited 0, wall 2.33 s. The combined output showed `format:check`, `lint`, `typecheck`, `build`, `test`, `test:pacing` in that fail-fast order. Core 8/8 (62.88 ms); pacing 10/10 (172.98 ms); no skips. The seven-day headless test, including CLI child and exact online and sliced comparison, took 42.12 ms of the pacing suite on this workstation. |
| `S01-cli-traces` | `npm run --silent pace -- --scenario tutorial --seconds 266` and `npm run --silent pace -- --scenario steady-understep --seconds` with each of `3600`, `86400`, `604800` all exited 0. Read-only projection of the actual JSON below; raw extracted trace: `local://18.log`. |

### Behavior and observed results

| Starting fixture and input | Required outcome, observed on the frozen payload | Repeatable check |
|---|---|---|
| Blank; guided input at relative 0/16/34/62/86/92/116/196 seconds; no later human input. | Stencil at 92 s, second Stencil and Chart at 196 s (press, sound, configure in FIFO order); Understep proof at 220 s, Windowline proof and exactly one chapter acknowledgement at 266 s. At the latter boundary the next affordable Understep fallback is paid and due at 272 s; the acknowledgement does not stop normal delivery. | `S01-cli-traces`; the CLI tutorial test asserts exact ordered relative ticks, launches, arrivals, sources, milestones and the 196 s FIFO outcomes. |
| First Understep and first Windowline heard; send a second Windowline call at absolute tick 361. | Five Marks after its arrival, both launches gated at 4+, all 5 and all working Echoes consumed on press, one Stencil gained, repeated press rejected. | `npm run test:pacing`, five-Mark case. |
| First Stencil, tick 369; refit and manually launch four Understep calls at ticks 537/609/681/753. Also manually call Understep at the post-Chart tick where auto would launch. | Four repeat-independent deliveries earn the second Stencil and Chart; a human call wins the eligible automation tie and does not earn Dispatcher proof. | `npm run test:pacing`, manual case. |
| Paid Windowline Repeat due at tick 673, Off at 578. | Due time/source retained, exactly one Windowline arrival and two Marks, no successor and no proof. | `npm run test:pacing`, Off-in-transit case. |
| Chart at tick 785; delay Favor Windowline until +112 ticks, then switch on its arrival at +208. Also test four Understep Marks before switching to Favor Windowline. | Windowline-first / then Understep acknowledges once at +232; Understep-first with 4+ working Marks still reaches proof on the other bank. | `npm run test:pacing`, delayed/reversed and post-Chart cases. |
| Understep fallback in flight at tick 860; resume a structurally equivalent in-memory state. Restore again at tick 970 while the paid Windowline is in flight and Understep proof is already earned. | Fallback reservation and paid `dispatcher` launch source survive the first restoration; both restorations match direct advancement; final proof and acknowledgement are emitted once and not replayed from the completed state. No file/restart claim. | `npm run test:pacing`, restoration case; `npm run test` also challenges same-rule reselection, Off, policy switch, preferred-launch reset and manual noninterference. |
| Fresh sounded Chart at relative tick zero, Favor Understep, no inputs. | At 3,600 / 86,400 / 604,800 s: **199 / 4,799 / 33,599** new Understep arrivals and Marks, no new Windowline arrivals, zero Echoes, a paid Understep carrier arriving in 24 ticks (six seconds). One initial proof event at relative tick 96, not a per-call event stream. All three final projections match time-partitioned execution; the bounded runner matches its exact state and count. | `S01-cli-traces`; `npm run test:pacing`, the three steady fixtures. |
| Blank, paid call, and stored chapter phases; malformed and conflicting schedules, plus synthetic 1,024-digit tick/resources. | Malformed schedules throw before execution. Illegal player actions preserve the result of ordinary advancement and agree with projected blockers; credit precedes arrival/proof, FIFO humans, then one automation evaluation. Live previews are read-only and commits recheck eligibility. Wide exact cost, accrual, arrival tick, Mark yield and arrival counters do not round or saturate. | `npm run test`, core contract tests. |
| Golden fixture, 24 seeded human-delay completions, and 32 seeded conflicting schedules from four chapter phases. | Independently written one-tick interpreter equals the production event jumps, varied absolute-time partitions and varied bounded continuations for full state, ordered command outcomes and milestones, and per-destination rollups. All guided seeds reach one acknowledgement; the conflicting seeds observe each rejection reason. No seven-day slow-oracle run. | `npm run test`, `dist/tests/oracle.test.js` as invoked by the script. |

## Interface and remaining gates

The pure core implements `initialState`, `advance`, `project` and a `beginAdvance` continuation. Slices use the same engine, at most 1,024 boundaries with all same-tick commands kept atomic; each returns only the slice rollup and bounded milestone stream. An input State is assumed to obey core invariants, as produced by the simulation; schedule shape/order are validated, but no wire or persisted state is accepted in this pass. Resource quantities are bigint and Echo balances/rates/shortfalls are in millionths. Projection—not a renderer—owns availability, exact blockers, remaining ticks, dispatch/fallback and exchange Keep/Exchange/Gain. The CLI is a fixture adapter, not a second simulation.

Next planned Systems stage is desktop persistence/replay, only after this handoff clears inspection and independent review. Save codec and 1,024-digit serialization, portable bounds, schema migration and rejection, atomic checkpoints/uncertain writes, replay clocks, seven-day cap/discard/no-double-grant and suspend/retry/fencing are not satisfied by this evidence. Replay including save and responsiveness requires native host evidence. Build currently checks only the headless TypeScript code; Electron, Vite/renderer, packaging, art/audio/accessibility and playtest gates remain required. No proposed commit subject/body or draft; any later commit requires its own frozen candidate and all independent authorizations.
