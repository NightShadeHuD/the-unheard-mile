# S02A-R3 — Paid transit and fallback price author freeze

**Author verification passed; hold for director inspection.** [R3 registration and transfer](S02A-R3-registration.md) returned sole ownership to Systems & Simulation Director `openai-codex/gpt-6.2-sol` (trusted session runtime Model field). This pass ran alone under [G02](G02-activation.md). The [original](S02A-qa-report.md), [R1](S02A-R1-qa-report.md), and [R2](S02A-R2-qa-report.md) QA FAILs (25/100 each) and all earlier receipts remain unchanged. They do not grade R3. Expected future pins only if separately authorized: independent QA `openai-codex/gpt-6.2-astra`, then separate grade/CTO `openai-codex/gpt-6.1-sol`. Neither route was called.

## Frozen payload and check

**SHA-256 `bf63c06d822ef235dfcd8ff173cd9740519598cb9e3b331fa0cd6ab490f4873e`**, `S02A-R3-scope-bind` exit 0. Thirteen paths: the full R2 inventory and the appended R3 registration. Only `src/desktop/save-state.ts` and `tests/save.test.ts` changed in the product scope; all other prior inputs retained their hashes. This handoff is the excluded digest envelope. Generated `dist/`, temporary test files and installed dependencies are not payload.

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
```

Hash exact file bytes, then manifest lines in that order with two `shasum` spaces and one LF per line.

`S02A-R3-verify-final`: `set -o pipefail; node -v && npm -v && npm_config_offline=true npm run verify |& cat` ran once after the last edit. Exit **0**, Node `v24.22.1`, npm `12.2.3`, macOS workstation, 3.02 s wall time. Format, lint, typecheck, build, test and pacing ran in order. **34/34** core/oracle/save tests (**26** save tests), **10/10** pacing, zero skips. No standalone reproducer, Git, network, installation or next-phase action.

## Local recurrence review and evidence

| Fixture and rule | Exhausted boundary and observed evidence (`npm run test`) |
|---|---|
| Latest settled manual send with Off | No accepted command can have changed Off or spent the credit without superseding the receipt; idle credit cannot decrease Echoes. With Off, settle Windowline and launch Understep on the same tick; after the second arrival the valid latest Understep receipt round-trips at 3 Marks and 12 Echoes, but a rehashed latest Windowline receipt on that exact state rejects. A lone Windowline at exactly 24 Echoes is accepted, and 23.75 rejects (`a settled manual receipt with Dispatch Off retains its own transit credit`). |
| Later automation and same-tick human FIFO | Under enabled Repeat or Favor, a real manual Windowline is paid before automation; its settlement then funds automated Understep. Below the manual Windowline floor, the resulting 12 Echoes still round-trip. Test both orders of enabling the rule and manual send on the launch tick (different latest receipt, same live manual call), and preserve each receipt through the automatic launch and settlement (`Repeat and Favor may spend the latest manual call's transit credit`). |
| Live fallback's original budget | Balance while in flight equals post-payment remainder plus fitted transit accrual. Only a still-held reservation on the live Dispatcher Understep shows it was the fallback; an accepted policy change clears the flag. Start on an Off Chart, wait for 27.75 Echoes, enable Favor Windowline and round-trip the 9.75 remainder at launch and every in-transit tick, including when accumulated current Echoes exceed 10. Add 0.25 to each checkpoint and rehash: the inferred launch funding is now 28 and all reject. At exactly 28 the real Dispatcher instead pays Windowline and leaves no fallback flag. The valid fallback settles once (`a live fallback must have cost less than available preferred routing`). |
| Which policy may have paid the live carrier | At zero elapsed the final policy must match a new automatic carrier, because credit and arrivals precede all human commands and automation runs only after them. The rehashed same-boundary Off/automatic pair rejects; a genuine Off on the next tick preserves the paid carrier. Past that boundary a differing policy is allowed, as is an already paid manual call from an earlier human command on the same tick (`new automatic work must match the final policy at its payment boundary`). |
| Working Echoes and still-occupied fee | The Chart resets Echoes and a paid call cannot cross it. The post-Chart credit bound includes the still-occupied carrier fee, not only the balance. At the earliest Chart (745), the real earliest 18-Echo payment at tick 817 round-trips with zero balance; a rehashed extra fitted tick of credit rejects (`every core tutorial boundary and an earlier legal two-Stencil path can be checkpointed`). |

These checks use prices, fitted credit, launch source, the active reservation and the accepted-command boundary, without guessing prior policy on later ticks or reconstructing a command history. The R2 six-tag sweep, receipt/import, portable-limit, migration and injected file-fault tests still passed. No schema, simulation, file-store or runtime host change. S02B clocks/replay and discard/no-double-grant, command service and fencing, Electron, packaged bridge and native durability remain unwaived. Stop here for inspection.
