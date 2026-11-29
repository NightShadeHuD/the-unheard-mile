# S02B — Node authority freeze

[Registration](S02B-registration.md); sole Systems author `openai-codex/gpt-6.2-sol` (trusted session runtime), serial under G02. Hold for director inspection. Future independent QA `openai-codex/gpt-6.2-astra`, then grade `openai-codex/gpt-6.1-sol`, only upon authorization. No review, Git, network, or next phase.

Payload SHA-256 `25a2893739db669b4a6e51ca05754ca9375ceef955fdf64991fc30c46a97940d`. Hash exact bytes with `LC_ALL=C shasum -a 256 CHANGELOG.md README.md package.json src/desktop/authority.ts studio/reviews/S02B-registration.md tests/authority.test.ts` and hash its output, including all newlines. Prior accepted save/core sources and receipts unchanged. This handoff and generated outputs are excluded.

`npm_config_offline=true npm run verify` passed once after edits (Node v24.22.1/npm 12.2.3; 3.35 s), all six stages, 41/41 core/oracle/save/authority and 10/10 pacing, no skips. `dist/s02b-verify.log` SHA-256 `8cfb7d2360d44d5a0b89edb798edeabc0eb7e31263114d15f0ab13765bf643dc`.

`npm run test`, `tests/authority.test.ts`, exercised seven cases with real local slot files and injected clocks/faults:

- Listen installed before reply; reopening without its ACK returns the exact accepted revision with no second publication, detects changed UUID payload and stale fences, tolerates autonomous revision changes, and separates malformed, busy and core rejections. Checkpoint advances at 15 seconds, not before.
- A human receipt on the exact affordable boundary is assigned to the next one. After a stall and late timer, the earlier paid Dispatcher call wins; the attempted manual send sees the carrier busy.
- Seven days plus ten seconds cold replay credits exactly 33,599 calls, yields 65 times, preserves carry, reports discarded time and awards none again on immediate restart. Close checkpoints the remaining carry. Rollback retains the watermark, silent replay earns nothing, duplicate resume is idle, and a failed suspend flush replays from the prior durable tuple rather than the previously visible volatile suffix.
- Definite failure and unconfirmable replacement preserve the previous visible proof/totals, with recovery for the latter; confirmed installation publishes arrival totals, proof and acknowledgement together, exactly once.
- Import reserves foreground through confirmation, uses the inspected candidate despite subsequent file edits, installs a fresh local timestamp/carry/fence without replaying imported elapsed time, and clears the old receipt. Cancellation and suspend during confirmation do not import. Export uses the committed snapshot.

The Node authority owns one writer per opened profile; its caller must hold the OS lock, drive `poll()` and await lifecycle hooks. Startup/resume must not enable gameplay or expose command IPC until ready; wire binding must not forward pre-start unavailability as a command DTO. The native host still needs a registered artifact for Electron runtime pin/security refresh, actual OS single-instance lock and profile, app origin and sender validation, scheduler/lifecycle events, narrow preload, dialogs, and packaged wide DTO/native proof. No Electron dependency/bootstrap or renderer was shipped; Node tests do not prove native behavior or the release performance target.
