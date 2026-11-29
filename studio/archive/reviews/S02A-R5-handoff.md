# S02A-R5 — Author freeze

[Registration](S02A-R5-registration.md); sole Systems author `openai-codex/gpt-6.2-sol` (trusted runtime, low effort), serial. Prior QA FAIL preserved. Hold for director inspection; no review, Git, network or next phase.

Payload SHA-256 `c87916d6026864ec8d2ca5eef39699034b434970bc84cb8561432e89450e7572`. Hash the [R4 inventory](S02A-R4-handoff.md) in the same order with `studio/reviews/S02A-R5-registration.md` inserted immediately before `tests/save.test.ts` via `LC_ALL=C shasum -a 256`, then hash the manifest including line feeds. Product changes: `src/desktop/save-state.ts`, `tests/save.test.ts`; handoff and generated outputs excluded.

`npm_config_offline=true npm run verify` passed once after edits on Node v24.22.1/npm 12.2.3, 34/34 core/oracle/save and 10/10 pacing; no skips. `dist/s02a-r5-verify.log` SHA-256 `75c5e539e88699dc577ab912666eff0d948a3c1f25ed753555ea466d4058e4df`.

The exact R4 rehashed 12-Echo settled fallback with cleared reservation rejects. Legal checkpoints pass when the preferred launch clears the reservation and when it settles and pays another live fallback. The live fallback consumes the extra opportunity rather than also funding a settled fallback. No global or latest-setDispatch chronology was inferred: proof may predate the relevant rule, and policy changes can clear reservations. Schema, service and later gates unchanged.
