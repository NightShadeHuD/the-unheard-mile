# S02A-R2 — Latest receipt and live-carrier repair author freeze

**Author verification passed; hold for director inspection.** [R2 registration and transfer](S02A-R2-registration.md) returned sole S02A ownership to Systems & Simulation Director `openai-codex/gpt-6.2-sol` (trusted session runtime Model field). The pass ran alone under [G02](G02-activation.md), with no route-locality claim. The [original QA FAIL](S02A-qa-report.md) and [R1 QA FAIL](S02A-R1-qa-report.md), both 25/100, and all prior freeze and provenance receipts remain unchanged. Neither judgment grades R2. No reviewer or next pass was started. Future pins, only if separately authorized, are independent QA `openai-codex/gpt-6.2-astra` and later grade/CTO `openai-codex/gpt-6.1-sol`; verify the actual identities.

## Frozen scope and check

**Payload SHA-256 `975ff0d21a54e91a33910549a45b3a62132707710286136a79f45b5c067675bf`** (`S02A-R2-scope-bind`, exit 0). The eleven R1 paths plus R2 registration make twelve inputs; this handoff is the excluded digest envelope. The R2 product changes are only `src/desktop/save-codec.ts`, `src/desktop/save-state.ts` and `tests/save.test.ts`. All other prior payload inputs retained their hashes. `dist/`, temporary test data, tool logs and installed dependencies are not payload.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  studio/reviews/S02A-R2-registration.md tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
```

Hash exact file bytes, then the manifest text in that order, with the two spaces output by `shasum` and one LF per line.

`S02A-R2-verify-final`: `set -o pipefail; node -v && npm -v && npm_config_offline=true npm run verify |& cat` exited **0** once after the last edit. Node `v24.22.1`, npm `12.2.3`, macOS workstation, 2.97 s wall time. Format, lint, typecheck, build, test and pacing ran in order. **30/30** core/oracle/save tests (**22** save tests), **10/10** pacing, zero skips. An earlier run (`S02A-R2-verify-intermediate`, exit 0; 3.00 s) preceded added first-pass ordering and post-Chart upper-bound checks; it is not verification of the frozen bytes. No standalone reproduction, network or dependency installation occurred.

## Causal review and evidence

`decodeV1` first verifies the state, then checks a non-null latest receipt with an exhaustive command switch. A later accepted human action would replace the receipt and import would clear it. The proof scope is therefore immediate effects and invariants of a suffix with no accepted human action, not reconstructing an unrecorded history.

| Command or phase | Constraint and evidence (`npm run test`) |
|---|---|
| **Listen / Press a Stencil / Sound the Span** | Listen remains in the untouched, unfitted first phase. Press leaves a stored Stencil, unfitted Reed and no working delivery; Sound leaves the Chart, fitted Reed and no working delivery. All three retain Off until a later command. The golden tick sweep encodes the actual latest command at each tick; the faster path separately checkpoints Sound at tick 745. A rehashed attempt to give the earliest Chart one tick of Echoes before any post-exchange accrual fails. |
| **Fit a Reed** | Only a fitted, pre-Chart, blank working pass can retain the receipt. The fit at tick 66 retains a legal 125,000-subunit remainder; the refit after the first Stencil retains historical bank totals while working Marks and carrier remain empty. Rehashed pairings with a paid call, settled Marks, Repeat, or the Chart reject (`a latest Fit a Reed receipt survives before the Chart but not after it`). |
| **Send** | A live manual call must match the receipt. Otherwise the current-pass totals must be able to include a settled manual arrival on the recorded bank, reserving any distinct Dispatcher proof. Older deliveries, proof-only yield, a same-bank automated launch, another manual carrier, and impossible initial tutorial order cannot witness it. Later automatic work under the unchanged policy is legal: manual Understep → settled at 881 → Dispatcher launch at 929 → separate Dispatcher proof at 953 all round-trip with the manual receipt. A legal five-Mark pass still round-trips with Windowline latest. Tests `a latest manual send survives settlement and later dispatch work` and `a settled send needs this pass's Mark yield, apart from proof or older work`. |
| **Set dispatch** | The mode must be unlocked and match the receipt, including Off, which is accepted only as a change from a previously available rule. Prior policy is not guessed; a paid call can cross a change, so a real switch to Favor Understep retains a paid Windowline and its arrival. A used fallback needs a live Dispatcher Understep or an already settled proof; a manual call cannot follow that newly set rule's used fallback while the rule change remains latest. Rehashed contradictions reject (`dispatch receipts require an unlocked change, but a paid call can cross policies`). |
| **In-flight accrual** | Carrier occupancy prevents any Echo spend or loss of fitted rate after payment. At elapsed 23 ticks the initial Understep and a Dispatcher call whose rule has since been turned Off both retain 5,750,000 subunits. Rehashing a zero balance rejects; each real call settles once with its original source and exact yield (`paid work keeps fitted-rate accrual even if dispatch is disabled mid-call`). |

All six command tags were encoded with legal latest receipts in the golden tick sweep and fast Chart path. The old R1 receipt/fence/granularity and cap-adjacent durable retention/import-clearing checks also passed. No saved schema, core, file-store, or host boundary changed. Clock/replay and seven-day wall-clock cap, command service and retry/fence transactions, Electron, packaged bridge, native durability and distribution remain outside this pass and unwaived. No review, next phase, or Git action was taken.
