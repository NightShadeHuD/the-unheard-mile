The old process rules, ledger and amendments are kept in studio/archive/ for reference only and carry no authority.

# The Coast Beneath Our Tongues — repository rules

## Authority and scope

The approved Phase 1 proposal is the creative, technical and delivery brief.
This repository is public on GitHub (NightShadeHuD/the-unheard-mile). After a job's PASS, commit and push to main; CI must pass on all three systems. Before every push, run the step-1 privacy scan on what is being pushed; commits use only the noreply address. No releases, tags or other remote actions without the owner's say-so.
Never store credentials or player data.

## Code and experience

Prefer correctness, simple maintainable code, and precision: no avoidable allocation, copying or computation; no speculative abstraction, silent failure, stubs or fake verification. Pin the approved strict TypeScript, Node 24 and npm lockfile toolchain. `src/core/` is the only simulation and has no platform or renderer dependencies. Keep deterministic tick order and exact integer resource math; test state, ordering and rejection paths. Electron main alone writes saves; the renderer uses a read-only projection and typed intents. Enforce isolation, package and prove on native targets, and follow the approved stack and distribution policy.

Preserve canon and use clear names that describe a choice or consequence. Ban evasive euphemisms and euphemistic renames of rejected concepts; do not recycle worn idle-game themes or generic prestige jargon in place of the approved coastal story and vocabulary. Player-facing names for exchanges are **Press a Stencil**, **Sound the Span** and **Revoice the Coast**. Echoes are signal, not people. Keep the experience legible without color, motion, audio or a pointer. The Vision Guardian may veto weak or unclear experience regardless of technical grade.

How work is checked
- The author runs npm run verify and any check its job names, and pastes the actual output. A job is not done on a claim.
- One fresh reviewer per job, never the author, gets only the diff, the job's acceptance, the test output and the proposal sections the job implements. It answers PASS, or FAIL with file, line, what is wrong and why. No grades, scores, receipts or sign-off chains.
- On FAIL the author fixes only the listed defects and it is reviewed once more. A second FAIL stops the job: tell me what is stuck.
- Small jobs (text, docs, a rename) skip the reviewer.
- After PASS, commit with plain git. One short CHANGELOG.md line per change. No registrations, freezes, digests, ledgers, amendments or post-commit confirmations.
- A broken or flaky test, harness or driver is a bug like any other: fix it as a normal job. A test that cannot tell the game from its own timing is wrong; make it wait for the state it checks.

When to stop and ask me
- At the end of each milestone: tell me exactly how to play it (one command and what to press). I play it. The bar is that I want to keep playing.
- A second FAIL on one job.
- Two parts of the proposal that contradict each other, or a rule that cannot work: list them, do not invent a fix.
- A release or tag, or any remote action other than pushing to main
- Anything that installs or adds to the machine.
Otherwise keep going: finishing one job means starting the next.

How work is run
- One worker per job, fresh each time; kill it when done. Give it only its job, its acceptance and the files and proposal sections it needs.
- Keep each job small enough for one worker in one go.
