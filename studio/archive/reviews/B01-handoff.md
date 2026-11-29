# B01 — Governance bootstrap: author freeze

- Registration: the approving retry request preregistered B00 then B01, with one active author and no reviewers yet. Dependency: B00 completed locally; see [observed commands](B00-local-git.md).
- Authority and scope: approved Phase 1 proposal §5; governance inventory below only. Acceptance is a single-owner serial queue, six actionable role skills, enforced immutable receipts, actual model identity and independent-grade requirements, and a fail-closed first-commit gate. This is not a game, package, verification-script or commit artifact.
- Author and current owner: Studio Operations Lead, `openai-codex/gpt-6.2-sol` (runtime metadata). Director inspection precedes further execution. Only when authorized, next owner is QA, pinned to `openai-codex/gpt-6.2-astra`. The subsequent independent grade audit/CTO sign-off is pinned to `openai-codex/gpt-6.1-sol`. These are planned routes, not observed reviewer identities.
- Assumptions and limits: static governance only; no product scripts, behavior changes, playtests, platform proof, grades or approval claims. B00's supplied origin is local configuration only. No reviewer call, selective draft or commit was made. The required product checks cannot yet run and the first commit remains blocked. Escalate scope, route, proof or digest discrepancies to Studio Operations; do not advance the queue.

## Frozen scope and evidence

**B01 artifact SHA-256: `f32df08c898d50a74ea9d10b860fd6b387e9a909b0bcec11533d363f739a3c49`**

Evidence log ID `B01-freeze-manifest`: SHA-256 each of the ten listed files over its exact on-disk bytes. In C bytewise path order concatenate each lowercase hex digest, two ASCII spaces, the exact repository-relative path, and one LF. SHA-256 that manifest, including its final LF. There is no content normalization; paths not listed have no hash entry. `studio/reviews/B01-handoff.md` is the eleventh created file, excluded from its own payload hash as the self-referential handoff envelope. No assets or other project paths are part of the bundle.

Observed per-file manifest:

```text
4515a2cbe49ced1268e0fb09c1681ee7c66fb56b761a03680ba5cbdb58423d36  .omp/skills/art-experience/SKILL.md
9b6c023a4664d6a66c115291fb84d96c76ad4b7137e5566ece7fbf2f3e03e44e  .omp/skills/cto-release/SKILL.md
30d0b0e36ebda2a7437689c0ceaf4a834f0f79c100c9a8e0e282ec31ccfc3d56  .omp/skills/qa-grading/SKILL.md
135ceff69a1a9806890575e0375dc8511ce4f30b058adbdadf7a2ed674ff0215  .omp/skills/studio-operations/SKILL.md
d97cac19ecd888aee5ef5ddf042a8baf5e517140bfca38adefd6c7463cd61180  .omp/skills/systems-simulation/SKILL.md
727c488782feef79cb837f28cf332a4755c1c12d0108a0f0dc4b4affbc7b4ccf  .omp/skills/vision-guardian/SKILL.md
5c72e1d24fe03d2c445ca82165f28a306f324a2e743445d54df8997bd626c896  AGENTS.md
2fbcfb849178039fc43d31a04c748da2bb3e9a9b423546e24ae80ac1ee069e94  studio/QUEUE.md
0afa1c755f6dcd814df4e672463a94c5430cdd4105158f49584483e027afb9fb  studio/reviews/B00-local-git.md
5726c949e09b600ed4aac101b717af3c4e2c6d9a66dec9c159900a3f735ee85d  studio/reviews/README.md
```

Exact freeze command, from the repository root; the first `printf` emits the evidence manifest, the second emits the aggregate hash via `shasum`:

```sh
manifest=$(LC_ALL=C shasum -a 256 \
  .omp/skills/art-experience/SKILL.md \
  .omp/skills/cto-release/SKILL.md \
  .omp/skills/qa-grading/SKILL.md \
  .omp/skills/studio-operations/SKILL.md \
  .omp/skills/systems-simulation/SKILL.md \
  .omp/skills/vision-guardian/SKILL.md \
  AGENTS.md \
  studio/QUEUE.md \
  studio/reviews/B00-local-git.md \
  studio/reviews/README.md) || exit
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
```

## Static acceptance trace

Author evidence ID `B01-static-trace`; these are policy walkthroughs, not runtime tests or QA. Starting state is the ten-file frozen payload plus this envelope. The reviewer can reproduce by running the freeze command, followed by the [static governance check](README.md#static-governance-check).

| Acceptance input | Observable result in the policy |
|---|---|
| Inventory and role review | The manifest resolves all six distinct skill paths. Each skill presents Authority, Inputs, Runnable checks, Rubric and Output. `AGENTS.md` binds scope, code, names, evidence and pre-commit rules; `studio/QUEUE.md` identifies one current owner and later routes, not concurrent work. The ledger separates registration, artifact, report, audit and post-commit confirmation. |
| Pinned request with absent completed-event identity | The ledger and QA skill reject the review; no report can pass on a pin alone. |
| Change a scoped byte, present the previous receipt | The digest recipe changes the candidate; `AGENTS.md` and the ledger invalidate the prior approval and require new review. No frozen file was modified for the walkthrough. |
| Missing required proof, or first commit with absent scripts | `AGENTS.md` and the shared rubric block approval; no draft may open. Static proof supports governance-only review, not a first-commit waiver. |

Disposition: authored, frozen and awaiting director inspection. No score or independent decision has been issued.
