# S02A-QA — Independent QA provenance and disposition

The [authorized transfer](S02A-qa-transfer.md) moved the sole S02A owner from Systems & Simulation to independent QA under [G02](G02-activation.md). This pass executed alone without using route locality for admission and reserved shared verification resources. Frozen [S02A handoff](S02A-handoff.md) payload SHA-256: `776da0c1cf90dd50035aa8a0a114fc7951e67292d5483bb3419eab07f67ed379`. QA holds the handoff for director inspection; no successor has been authorized.

## Route and binding

```sh
omp -p --mode json --no-session --no-tools --tools read,bash --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --no-pty --offline --auto-approve --model openai-codex/gpt-6.2-astra --thinking high
```

- Attempted: true; process exit: 0; preparation error: none. Final event `message_end` reports `message.role=assistant`, `message.stopReason=stop`, `message.provider=openai-codex`, and `message.model=gpt-6.2-astra`. Actual `openai-codex/gpt-6.2-astra` matched the pin and differed from author `openai-codex/gpt-6.2-sol`. All 11 assistant segments in the one review reported that exact identity. Identity was not inferred from report text or the request flag. Exact final event line SHA-256 (no separator): `25c6b7a81d7c64f75c7ad9071705d1d2522b326094363f0a0db34fd954d570ec`.
- Observed 9 read calls and 1 Bash call; all observed tool starts matched the declared scope and the exact authorized shell command. No installation, edits, Git or project network command was observed. npm was set offline; the runner's offline flag is not a network firewall.
- Exact stdin prompt SHA-256: `e6e5f0b78f2fd16f602819c7ad71efa819addf1855827d7ef1a390dc16377772`. Included exact author handoff (SHA-256 `55f6ebc8b33837d897fc5dfa43c270be61b426ff7028095ece8075a02f4c0434`), registration and QA transfer, approved §4 and verification contract excerpt (SHA-256 `8cb209fdbb6232d1f5e0956811c8716a9b656a0f92266044878c7872569610b1`), and shared rubric. QA used local reads for implementation and tests.

## Executed check and exact report

- [Independent check evidence](S02A-qa-local-checks.md) SHA-256 `2a799c10d15edb76b779dabcf98166198c47a50f51106ea58b1321ffea145192` records the exact command, textual output, event-line hashes and observed exits. Node v24.22.1, npm 12.2.3, shell and npm verify exit 0. Frozen manifest matched before and after. All six stages ran in order: format, lint, typecheck, build, 23/23 core/oracle/save, 10/10 pacing; no skipped tests.
- [Exact QA report](S02A-qa-report.md): 6411 UTF-8 bytes from 1 final assistant text block(s), without wrappers, added separators, trimming or normalization. Extracted SHA-256 `1097533d042747a4c4891abf7f8119a3015f7a72b548a4238a10b636ae151f55`; stored SHA-256 `1097533d042747a4c4891abf7f8119a3015f7a72b548a4238a10b636ae151f55` (exact match).

## Disposition

**FAIL — 25/100.** Despite the passing independent command, the reviewer reported two High and one Medium static findings: an accepted `fitReed` receipt can survive with a Chart although no such latest accepted request is reachable, a progressed listening profile can decode with fence zero and no receipt, and a post-Chart half-fitted-tick Echo balance can decode although unreachable. The reviewer found no concrete false rejection in the examined cases. These are reviewer source deductions, not separately executed reproducers. Existing cap fixtures also do not exercise import clearing a non-null receipt.

No reviewer edit, install, Git, project remote contact, concurrency, grade audit or next product pass. No Electron locking/publication, durable fencing/retry service, replay clock or packaged/native proof is established or waived. Preserve the failed frozen artifact and hold for director inspection.
