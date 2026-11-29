# Studio review ledger

Use separate immutable records for registration, artifact handoff, QA report, independent grade audit/sign-off and post-commit confirmation. A small registered slice may bundle compatible evidence under one digest. A registration is recorded before the action; an author report may cite the approving request. Never overwrite an issued record: append a new record linked to the superseded ID and rerun affected gates. Do not store credentials or player data.

## Record requirements

- Registration: unique action/artifact ID, title, authority and authorization, acceptance, explicit scope/non-scope, cleared dependency receipts, one current owner, scheduled reviewer identities, planned evidence and escalation. If requesting hosted overlap after G02 activation, record trusted route classification evidence and concrete read/write reservations, including generated/test/install resources and shared gates. Do not record credentials.
- Handoff: registration ID, scoped SHA-256 and exact digest recipe; exact path/file, patch or asset inventory; author role and actual runtime provider/model; assumptions; behavior fixtures and proof; commands or steps with log IDs, results, limitations, blockers and next owner. For changed behavior name starting state, input, expected observable result and exact repeatable check. For static artifacts, give a reproducible manual checklist with the same fixture/input/result shape.
- QA: exact frozen artifact reference, observed QA runtime provider/model, checks and log IDs, exact QA report digest, dimension scores, total, decision, evidence limits and findings/severity/dissent. The QA report need not contain its own digest; record its digest in the grade audit or separate receipt.
- Nonauthor audit/sign-off: bind the artifact digest, exact QA report digest, actual distinct reviewer metadata and supported/rejected decision; point to the exact immutable audit response. Check QA's grade, do not issue a new score. Bind exact subject/body for any commit authorization and add Vision Guardian countersign for scope/experience changes and every milestone.
- Post-commit confirmation: link the approved artifact digest, resulting commit SHA, scope match and confirming nonauthor identity before another commit or milestone.

Record provider and model from trusted runtime fields (for the pinned CLI route, final completed assistant event `message.provider` and `message.model` in JSON mode). An alias, requested `--model`, or model self-identification is not proof. Capture review text without event wrappers and record its SHA-256 over those exact UTF-8 bytes, without trimming or adding a line ending; document any different approved scope explicitly. Finish each review before that artifact's next pass. If an independent pinned route is unavailable, stop; an author cannot approve their own artifact or grade. Never act on a grade if the receipt, frozen inputs or required checks do not match.

Use the historical serial chain and one active pass globally until [G02](../OPERATING-AMENDMENT-G02.md) is activated. An activation receipt binds the exact amendment digest, static checks, independent QA and grade/sign-off, any otherwise applicable approval, director authorization and last valid serial holder. Thereafter append separate single-successor chains per artifact, preserving prior receipts and incorporating rather than duplicating the last serial owner. Serialize registrations, receipt writes, exact gates and other shared actions; an artifact-specific receipt path does not provide concurrent ledger-write authority. Stop on unknown route evidence for concurrent admission, incomplete reservations, unresolved dependencies or a competing owner. Route location evidence enables scheduling only; it never substitutes for actual completed runtime identity.

## Shared grading rubric

| Dimension | Weight | Full credit requires |
|---|---:|---|
| Behavior / evidence fidelity | 30 | Every acceptance claim maps to direct evidence on the frozen artifact. |
| Edge cases and verification strength | 25 | Relevant unhappy paths, boundaries and registered checks are reproducible and evidenced. |
| Category craft | 20 | The applicable role skill's craft and required outcomes are evidenced. |
| Maintainability / accessibility | 15 | Clear upkeep and applicable accessibility acceptance are evidenced. |
| Traceability / handoff | 10 | Scope, digest, actual identities, proof/log references, limits and next decision reproduce. |

Award full weight when all listed acceptance checks are evidenced, half only for evidenced nonblocking deficiencies, and zero when evidence is missing or a requirement fails. PASS requires ≥90/100, at least half in every dimension, and no hard failure. Hard failures include wrong/missing model receipt, scope/digest mismatch, missing/failing required check, nondeterminism, data loss/duplication, stack isolation or security violation, blocked progression, naming violation, accessibility blocker, or a failing claimed target. Unobserved goals are not evidence.

## Static governance check

For an audit of the historical B01 files and B00 evidence, recompute the B01 manifest only on that frozen revision, not on a superseding operating policy. For a current governance change, recompute that candidate's disclosed manifest and compare its in-scope inventory and excluded envelopes with its registration. Trace role authority, handoffs and pre-commit steps using `AGENTS.md`, `studio/QUEUE.md`, this ledger and the applicable skills. For G02, also follow the amendment's static admission cases and check activation authority and the carry-forward chain. Apply the gate to these three separate hypothetical handoffs (not actual review receipts):

| Input on the frozen policy | Required decision |
|---|---|
| Requested reviewer is pinned but completed-event runtime identity is absent. | Reject review; no grade or sign-off accepted. |
| A listed input byte changes while the old receipt is presented. | Reject the stale approval; assign a new digest and rerun affected gates. |
| An otherwise passing submission omits its required proof or asks to use absent verification scripts to justify the first commit. | Reject approval; do not draft or commit. |

Check also the benign case: an exact governance snapshot with direct static evidence may be submitted for independent QA without running nonexistent product scripts, but can never authorize a commit by itself. Record the checked rules, observations, limits and disposition under an actual log ID; never claim hypothetical fixtures were model calls or runtime tests.
