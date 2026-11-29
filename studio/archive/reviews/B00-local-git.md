# B00 — Local Git setup

- Registration and authorization: execution requested before setup; local initialization only, exact supplied origin, no commit or remote contact.
- Author: Studio Operations Lead, `openai-codex/gpt-6.2-sol` (runtime metadata).
- Scope and acceptance: local Git metadata only; initialize an unborn `main`, record exactly `https://github.com/NightShadeHuD/the-unheard-mile` as `origin`, and leave `HEAD` without a commit.
- Assumption: the supplied URL is approved for local configuration only. Reachability, ownership and credentials were not tested.
- Actions executed: `git init -b main` and `git remote add origin https://github.com/NightShadeHuD/the-unheard-mile`. Both succeeded. No push, fetch or other remote contact; no staging, commit or selective draft.

Evidence log ID: `B00-local-git` (complete acceptance command outputs below; no machine identifiers).

| Command | Observed output | Exit | Acceptance |
|---|---|---:|---|
| `git symbolic-ref --short HEAD` | `main` | 0 | Matches branch. |
| `git config --local --get remote.origin.url` | `https://github.com/NightShadeHuD/the-unheard-mile` | 0 | Exact supplied URL. |
| `git rev-parse --verify HEAD` | `fatal: Needed a single revision` | 128 | Expected nonzero; branch is unborn. |

Author disposition: local acceptance observed, no operational blocker. No independent review or grade is claimed. Escalate any discrepancy to Studio Operations before further Git actions. Next owner: Studio Operations Lead for B01 governance authoring; no remote action is authorized.
