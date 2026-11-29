# S02A-R1 — Causal save validation author freeze

**Disposition: author verification passed; hold for director inspection.** [R1 registration and transfer](S02A-R1-registration.md) returned sole ownership from independent QA to Systems & Simulation Director `openai-codex/gpt-6.2-sol` (trusted session runtime Model field). This was a serial pass under [G02 activation](G02-activation.md); route location was not proved for concurrent admission. The [original freeze](S02A-handoff.md) and its [QA report](S02A-qa-report.md) and [provenance](S02A-qa-provenance.md) are unchanged. The original **FAIL 25/100** is historical and does not grade R1. No reviewer was called. If the director authorizes transfer, next expected owner is independent QA pinned `openai-codex/gpt-6.2-astra`; a subsequent grade/CTO pass would be separate and pinned `openai-codex/gpt-6.1-sol`. Verify actual identities before accepting their evidence.

## Frozen payload

**SHA-256 `5ecabc820f7ae569960d49e97c4e4374f4777e80d210809e9811de5c68716920`**. `S02A-R1-scope-bind` exited 0. This is the complete ten-file S02A scope amended by three product edits (`src/desktop/save-codec.ts`, `src/desktop/save-state.ts`, `tests/save.test.ts`) and the appended R1 registration. This handoff is the excluded digest envelope. The other seven prior payload inputs retained their original hashes, including the original registration. All earlier receipts remain intact. Generated `dist/`, test save fixtures and installed dependencies are excluded. Core, persistence file/store semantics, toolchain, docs and runtime scope did not change in R1. No Git, network, dependency install, additional worker, review or Electron action occurred.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md README.md package.json \
  src/desktop/dto.ts src/desktop/save-codec.ts src/desktop/save-files.ts \
  src/desktop/save-state.ts src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md studio/reviews/S02A-R1-registration.md \
  tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
```

Hashes exact file bytes, then manifest lines in the listed order with `shasum`'s two spaces and one LF per line.

## Verification and repair evidence

`S02A-R1-verify-final`: `set -o pipefail; node -v && npm -v && npm_config_offline=true npm run verify |& cat` exited **0** after the last source/test edit. Observed Node `v24.22.1`, npm `12.2.3`, macOS workstation, 2.96 s wall time. All stages ran in order: format, lint, typecheck, build, test and pacing. **26/26** core/oracle/save tests (18 save tests), **10/10** pacing, no skips. The first attempt (`S02A-R1-verify-format`) stopped at formatting in the codec and test file (exit 1); two formatting-only corrections preceded the final run. No standalone reproduction was run.

| Starting fixture and input | Observed result and exact repeatable check |
|---|---|
| Fit the Reed at tick 66, retaining 125,000 Echo subunits from the pre-fit accrual. Rehash the valid latest `fitReed` receipt, then replace the state with the Chart state at tick 970 and rehash again. | Pre-Chart receipt and balance survive; post-Chart receipt fails saved-progress validation. Any accepted `soundSpan` would supersede a prior fit, and that Chart already fits the Reed. `npm run test`, `a latest Fit a Reed receipt survives before the Chart but not after it`. |
| Rehashed silent checkpoint after ten uncommitted ticks, imported silent checkpoint, imported listening checkpoint, and the same listening state with fence changed to zero. | Zero-fence blank and positive-fence imports with null receipts round-trip; listening with fence zero rejects. Existing accepted Listen receipt remains valid. `npm run test`, `a listening receiver requires a positive fence, not necessarily a receipt` and existing receipt validation. |
| Sound the Chart, advance one fitted tick, then rehash a version holding half that tick's Echo subunits. | 250,000 subunits round-trip; 125,000 reject only on the Chart, which reset the balance and never runs at the pre-fit rate. `npm run test`, `post-Chart Echoes are exact multiples of the fitted rate`. |
| Import a valid Chart with Dispatch Off (revision/fence 1). Submit manual Windowline at `limit - 96` for arrivals at `10^24 - 1`, `10^24`, and `10^24 + 1`. Install its accepted request/outcome at revision/fence 2, reopen in transit, then checkpoint after arrival at revision 3. | Exact manual source and full non-null receipt/fence survive in-flight reopen, settlement and post-arrival reopen. One arrival earns two Marks and no duplicate at the same tick. Below and at cap, exported snapshot retains source receipt/fence 2; importing into a separate profile at local revision 2 installs revision/fence 3 with null receipt, fresh timestamp and zero carry, preserving the former active bytes. Beyond cap, exact local recovery retains the receipt and export refusal leaves destination bytes unchanged. `npm run test`, the three `paid Windowline arrival at portable cap` fixtures. |

Validation still does not reconstruct a unique history. These are portable tick-cap cases, not seven-day wall-clock replay proof. S02B clocks, replay and discard/no-double-grant, command service and fencing/retry behavior, Electron lock/profile/publication and dialogs, real desktop restart and packaged/native verification remain unwaived. The earlier import confirmation/checkpoint race still requires S02B serialization or reconfirmation. Stop before any new pass or approvals.
