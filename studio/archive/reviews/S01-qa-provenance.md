# S01-QA — Independent QA provenance and disposition

The [registered transfer](S01-qa-transfer.md) moved sole ownership from the S01 Systems author `openai-codex/gpt-6.2-sol` to independent QA. Scope is the [frozen headless payload](S01-handoff.md), SHA-256 `0b0377dea32d3cdae93565d0cfa663cd602a7f9d4be9a028a21b898c4e9fa431`. QA retains ownership on hold for director inspection; no successor has been authorized.

## Route and identity

```sh
omp -p --mode json --no-session --no-tools --tools read,bash --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --no-pty --offline --auto-approve --model openai-codex/gpt-6.2-astra --thinking high
```

- Process exit 0; preparation error none. The final completed assistant `message_end` event has `role=assistant`, `stopReason=stop`, `provider=openai-codex`, `model=gpt-6.2-astra`. Observed `openai-codex/gpt-6.2-astra` matched the pin and differed from the author. The 25 assistant segments from this one subprocess all report the same pinned identity. Exact final event line SHA-256 (excluding separator): `93dabf9c0b6b1688fcd9e9a8b40674db915dd770a2178fbbcca05545e8ee6fd2`.
- Prompt restricted the allowlisted read and bash tools to local S01 reads and one registered shell command. Observed 23 in-scope read calls and 1 shell call; all tool starts matched the authorized tool scope. No install, Git, project network action or other model route was used. npm used its registered local dependencies in offline mode; the CLI offline switch is not a network firewall.
- Exact prompt stdin SHA-256: `59e99db4359e9222b45c04e5c89d68682412a5881f753710009c5a90263afcb4`. Exact supplied S01 handoff SHA-256: `d33a7ced2b60ee12c9cd03487206c887c8b5ba72531972118ab6462a484405ef`. Exact supplied design excerpt (§§2–4 and ordered roadmap/verification) SHA-256: `dd623ea00a62e2846a779d7bafaffc9cba099c0f4d9abe36848f936a14944809`. Shared rubric was included from the governance ledger.

## Bound check and report

- [S01-QA-local-checks](S01-qa-local-checks.md) stores the actual QA command, textual tool result, event correlations and exits. Evidence file SHA-256: `77d09e8f0a00f8cc77d06cb311cca80903ee072bfcae459937e361ec4b4cacae`. Payload matched before and after; Node v24.22.1/npm 12.2.3. `npm run verify` exited 0 through format, lint, typecheck, build, core/oracle (8/8), pacing (10/10); no skips. Build evidence is headless only.
- [Exact QA report](S01-qa-report.md): 5180 UTF-8 bytes, extracted only from final assistant text blocks without wrappers, trimming, added separators or normalization. Extracted SHA-256: `e85e463d18bb7b291b4b5ac260b9b778c200f5058cf5dcd78aa4cca558a426e8`. Stored SHA-256: `e85e463d18bb7b291b4b5ac260b9b778c200f5058cf5dcd78aa4cca558a426e8` (match).

## Decision and hold

**PASS — 92.5/100.** QA recorded a low, nonblocking inference about documenting borrowed state and projection references at the continuation boundary; existing readonly TypeScript callers did not exhibit a violation. No desktop persistence, codecs, native package/platform, player accessibility or playtest result was exercised or approved. No grade audit, further author, commit or remote work was started. Frozen artifact and governance files were left unchanged; the normal headless build regenerated local output.
