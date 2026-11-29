# S02A — Node persistence foundation author freeze

**Disposition:** author verification passed; hold for director inspection under [S02A registration](S02A-registration.md), [G02 activation](G02-activation.md), and the approved [S01 headless dependency](S01-grade-provenance.md). Sole Systems & Simulation author: `openai-codex/gpt-6.2-sol`, from the trusted session runtime Model field. Route locality was not proved; this pass operated alone with no concurrent admission. No review or grade is claimed. If authorized after inspection, the next sole owner is independent QA pinned `openai-codex/gpt-6.2-astra`, followed by a separate independent grade/CTO pass pinned `openai-codex/gpt-6.1-sol`; verify actual runtime metadata on each route. No S02B admission is implied.

## Exact frozen payload

**SHA-256 `776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379`** (ten files). `S02A-scope-bind` exited 0. The exact changed paths are the inventory below, plus this excluded digest envelope. Existing core, CLI, configs/lock, governance and all earlier receipts were not edited. `dist/`, local dependency installations, and transient save fixtures are generated evidence resources, not source payload. The only changes to existing S01 product paths are the README/changelog and the root test command. No Git commands, draft, commit, GitHub-origin contact, package installation or Electron run.

```sh
set -e
manifest=$(LC_ALL=C shasum -a 256 \
  CHANGELOG.md \
  README.md \
  package.json \
  src/desktop/dto.ts \
  src/desktop/save-codec.ts \
  src/desktop/save-files.ts \
  src/desktop/save-state.ts \
  src/desktop/save-store.ts \
  studio/reviews/S02A-registration.md \
  tests/save.test.ts)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
```

This hashes exact file bytes, then the manifest lines in the displayed order, with the two spaces produced by `shasum` and one LF after each line.

## Executed checks

`S02A-verify`: executed once after the last code/test edit, from project root, on the registered macOS workspace. `set -o pipefail; node -v && npm -v && npm run verify |& cat` exited 0; Node `v24.22.1`, npm `12.2.3`. The transcript shows formatting, lint, typecheck, compilation, `node:test`, and pacing in that fail-fast order. **23/23 core/oracle/save tests** (including **15/15 save tests**, 625.26 ms for the combined suite) and **10/10 pacing tests** (155.81 ms), no skips, whole command 3.21 s. Tests exercised the installed project toolchain without changing it. Save fixtures performed real reads/writes in distinct directories under ignored `dist/` and removed them on teardown. Failure scenarios injected errors in filesystem operations and asserted on real files and store outcomes; no power-cut or cross-platform claim.

| Starting fixture and input | Observed outcome | Repeatable check |
|---|---|---|
| Synthetic v1 request, state and accepted reply/projection with 1,024-digit values, alongside invalid DTO mutations. | Exact bigint→canonical decimal→JSON→bigint round-trip for revision, counters, balances and a paid carrier; malformed request, DTO, API version and noncanonical decimal forms rejected or distinguished; synthetic wide state not accepted as a portable save. | `npm run test`, `tests/save.test.ts` tests starting `v1 request` and `checksum`. |
| Valid v1 at tick 970 with keys rearranged; edit data without recomputing the checksum; supply malformed UTF-8 or properly rehash impossible progress or invalid fence/receipt. Also encode every golden state through tick 1066 and a legal faster path to the Chart at tick 745. | Canonical checksum ignores object key order, sorts numeric names lexically and preserves array order; detects damage; invalid shape and causal/balance/dispatch/carrier/proof/receipt contradictions rejected; all legal sampled states and fast exchange accepted. | Tests starting `checksum`, `rejects rehashed` and `every core`. |
| Test-only schema 0 (renamed carry), duplicate/missing or malformed migration and bad output; newer schema supplied with its own body. | Adjacent in-memory migration preserves revision and validates the resulting current state. Missing/duplicate/skipped/changed identity or invalid-state steps reject. Future schema is not treated as a migration candidate. | Test starting `test-only historical`. |
| Fresh profile; install revisions 1/2/3 across chapters, corrupt either/both, test ties, unreadable sibling and ahead/older/bad-checksum future. | Active bytes preserved while updating the alternate slot; restart picks highest valid revision and recovers the paid launch source. No usable slot, divergent ties and I/O-indeterminate sibling block. A checksum-valid newer future version blocks writes and exports raw bytes unchanged; older or checksum-invalid future does not override the current usable slot. Profile paths are refused as export destinations. | Tests starting `real alternating`, `equivalent ties` and `newer checksum-valid`. |
| Invalid files at 1 MiB + 1 external or 4 MiB + 1 local; oversize next local checkpoint with an exact enormous timestamp. | Oversized files rejected with no content read, hence no parse. Oversized write suspends the instance without creating/replacing a slot; old slot's bytes and restart revision stay intact. | Tests starting `portable and local size` and `an oversized checkpoint`. |
| Valid Chart with Off; use core to pay Windowline to arrive at `10^24 - 1`, `10^24`, `10^24 + 1`; checkpoint before/after arrival and reopen. | One paid call settles to one arrival and two Marks, with no regrant at the same tick. Below/at cap, portable export and import reproduce exact state after restart, preserve prior slot, assign a fresh revision/fence, clear receipt/carry and use supplied local Unix baseline. A stale confirmation cannot replace; modifiying the source path after confirmation read does not change the selected candidate. Beyond cap, local state is exact, both portable directions reject, and the pre-existing destination bytes remain unchanged. | Three tests starting `paid Windowline arrival`. These are portable **simulation tick** limits, not the seven-day replay cap. |
| Active revision 1; fault during temp write/sync, just before/after rename, on first/all parent sync attempts, or on reread after a possible rename. | Pre-replacement failures preserve revision/bytes with temp cleanup. Ambiguous rename adjudicates prior or new exact snapshot only after rereading both slots and parent sync. Unconfirmable results suspend further writes; a subsequent open with failed parent sync also refuses to publish, while a successful sync confirms the installed revision. | Tests starting `temp write/sync` and `ambiguous rename`. |

## Calls that need explicit operating rules

- `SaveStore.open(directory)` requires an existing profile directory and the caller's OS-managed single-instance lock; S02B is responsible for both. Supported cold startup confirms parent sync where available so a prior process dying between rename and sync cannot silently bypass the durability check. `SaveStore.#install` treats any attempted rename as potentially completed and reconciles exact slot/checksum plus parent sync before returning `committed` or a reconciled `unchanged`. An I/O-indeterminate slot is not the same as a known absent or malformed slot: `inspect` holds for recovery rather than overwrite possibly newer unreadable data. Directory-sync capability handling on Windows and other filesystems is not native-tested in this pass.
- `inspect` treats equal revisions with the same canonical checksum as equivalent, even if file whitespace or property order differs. At the same revision, differing checksums require recovery, including a future-versus-supported tie. `exportFutureBackup` preserves a newer checksum-valid envelope byte-for-byte using the local read budget, not v1 portable validation. `readPortableSave` can identify a future envelope within the external byte budget, but `installImport` rejects it; no downgrade is performed.
- `SaveStore.installImport(candidate, expectedLocalRevision, nowUnixMs)` accepts exactly the previously inspected candidate, requires the same confirmed local revision, and installs a fresh fenced baseline rather than inheriting source timing or receipt. Phase 1 does not specify how a confirmation dialog races autonomous checkpoints; S02B must serialize the dialog/confirmation with local writes or re-confirm a changed revision. It must not use a stale confirmation to overwrite a newly committed profile.
- `decodeSave`/`validateSaveState` enforce the saved causal milestones and bounded economy/history. A snapshot does not contain a historical command log, so validation checks necessary causal and cumulative invariants, not a proof of a unique replay or authentication. `lastCommandBatch` stores one canonical accepted request and its accepted outcome/revision, or `null`; exact duplicate matching, fencing and response publication are the next transaction-host pass. No real pre-v1 format exists; migration history is test-only.

**Unwaived:** S02B monotonic/UTC clock, catch-up and seven-day discard/no-double-grant, command service/fence/retry, Electron main lock/profile/checkpoint/publication and native dialogs. Real restart or crash under the desktop host, packaged bridge 1,024-digit fixture, native filesystem/installer matrix, presentation/accessibility and milestone authorization are later gates. S01 borrowed readonly references are explicitly documented without modifying the core. No further worker or review call started.
