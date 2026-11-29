# G02 — Hosted scheduling amendment author freeze

[Registered transfer](G02-registration.md): the director's accepted [S01 headless-only disposition](S01-grade-provenance.md) remains history and dependency evidence. Under the prior serial rule, the author and sole holder is Studio Operations Lead, `openai-codex/gpt-6.2-sol` (actual runtime metadata); the author pass is now on hold. Future review pins only: independent QA `openai-codex/gpt-6.2-astra`, then independent grade/CTO `openai-codex/gpt-6.1-sol`. No successor is active. No reviewer was called and no grade, approval or activation is claimed.

**G02 policy payload SHA-256: `b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0`.** The five-file policy payload is the exact inventory in the observed manifest below: four existing operating rules updated and one amendment added. This handoff and registration are outside that payload. Both prior and new digests hash each exact file's bytes, then SHA-256 the ordered lowercase-hex, two ASCII spaces, repo-relative-path, LF manifest with its final LF. Compare these as the prior four-file policy scope and the superseding five-file scope, not as all-repository hashes or as replacements for the historical Phase 1/B01/S01 artifact digests.

The [amendment](../OPERATING-AMENDMENT-G02.md) is linked to approved historical Phase 1 whole-design SHA-256 `22593e71b267a9850237aa9bd8c55c51f2045c32e2c24fdf752b9e2152e58cbe`. Its only precedence change is prospective, independently approved scheduling and ownership. Product plan, stage dependencies, rubric, model independence, proof, release, GitHub and commit gates stay intact. Historical plan and receipts were not edited.

## G02-prior — pre-edit baseline

After registration and before policy writes, checked that the amendment path was neither an existing file nor a symlink and ran `LC_ALL=C shasum -a 256 .omp/skills/studio-operations/SKILL.md AGENTS.md studio/QUEUE.md studio/reviews/README.md`, then hashed that four-line manifest using `printf '%s\n' "$prior" | shasum -a 256`. Observed exit 0:

```text
ABSENT studio/OPERATING-AMENDMENT-G02.md
135ceff69a1a9806890575e0375dc8511ce4f30b058adbdadf7a2ed674ff0215  .omp/skills/studio-operations/SKILL.md
5c72e1d24fe03d2c445ca82165f28a306f324a2e743445d54df8997bd626c896  AGENTS.md
2fbcfb849178039fc43d31a04c748da2bb3e9a9b423546e24ae80ac1ee069e94  studio/QUEUE.md
5726c949e09b600ed4aac101b717af3c4e2c6d9a66dec9c159900a3f735ee85d  studio/reviews/README.md
e3fe1e6fb8b1b9832dbb23ac6ad286991f5632d9f8151cc5a3a1ab6a85861b9c  -
```

## G02-static and G02-freeze — post-edit evidence

Ran once after the final policy edit. Exact command, from repository root:

```sh
set -e
amendment=studio/OPERATING-AMENDMENT-G02.md
ops=.omp/skills/studio-operations/SKILL.md
queue=studio/QUEUE.md
ledger=studio/reviews/README.md
require() { grep -Fq -- "$2" "$1"; }
fixture() {
  row=$(grep -F -- "| $1 —" "$amendment")
  [[ "$row" == *"$2"* && "$row" == *"$3"* ]]
  printf '%s\n' "$row"
}
require "$amendment" '22593e71b267a9850237aa9bd8c55c51f2045c32e2c24fdf752b9e2152e58cbe'
require "$amendment" '989061439337781bafc3b8f684704f9aeb57ad062488791ef5093ed2deff0f7a'
require "$amendment" 'Only actions after that receipt use the new policy.'
require "$amendment" 'one role per pass'
require "$amendment" 'A write by either pass must intersect neither'
require "$amendment" 'exact freeze/hash and digest rechecks'
require "$amendment" 'carry that artifact into one per-artifact chain without adding a second owner'
require AGENTS.md 'separate director activation on the exact frozen digest'
require AGENTS.md 'No push, fetch, release or other remote action without explicit user authorization.'
require AGENTS.md 'post-commit' || require AGENTS.md 'resulting commit SHA and frozen digest'
require "$ops" 'Until G02 activation, admit one active pass globally.'
require "$queue" 'S01 headless signed; G02 author freeze under the previous serial policy.'
require "$queue" 'Desktop persistence and replay | Held; no active owner'
require "$ledger" 'Route location evidence enables scheduling only'
require "$ledger" 'scope/digest mismatch, missing/failing required check'
printf '%s\n' 'G02-static: authority, activation, identity, reservations, gate, ownership and resume anchors matched'
fixture H1 'separate test/build state' 'Admit overlap.'
fixture H2 'shared integration file' 'Deny overlap for write/write and write/read conflicts'
fixture H3 'unapproved output' 'Block B until the dependency clears'
fixture H4 'before the frozen handoff' 'Deny QA admission'
fixture L1 'active local pass' 'Deny overlap; local inference runs alone.'
fixture U1 'no trusted route class' 'Do not admit B concurrently.'
fixture G1 'no immutable director activation receipt' 'Enforce the old global one-pass rule.'
fixture G2 'shared install' 'Admit no simultaneous gate.'
manifest=$(LC_ALL=C shasum -a 256 "$ops" AGENTS.md "$amendment" "$queue" "$ledger")
paths=$(printf '%s\n' "$manifest" | awk '{print $2}')
expected=$(printf '%s\n' "$ops" AGENTS.md "$amendment" "$queue" "$ledger")
[[ "$paths" == "$expected" ]]
printf '%s\n' 'G02-freeze: exact five ordered policy paths' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
```

Actual output (exit 0):

```text
G02-static: authority, activation, identity, reservations, gate, ownership and resume anchors matched
| H1 — disjoint hosted | Activated; two different verified hosted artifacts; cleared immutable dependency `D@digest`; A writes in `root-A` and B in `root-B`, including separate test/build state; both read only approved `D` in common; no gate checkpoint overlaps. | Admit overlap. Serialize any later shared/gate checkpoint independently. |
| H2 — competing writers | Same as H1, but both write the same `dist/` or test/cache output; or B reads a shared integration file that A writes. | Deny overlap for write/write and write/read conflicts, even with different primary source paths. |
| H3 — uncleared dependency | Same as H1, but B depends on A's unapproved output rather than a cleared immutable snapshot. | Block B until the dependency clears; mere serialization is not approval. |
| H4 — same artifact | Activated; verified hosted author A still owns artifact X and QA for X requests a pass before the frozen handoff. | Deny QA admission even if it will only read; require author end and registered transfer before QA, and QA end before grade/sign-off. |
| L1 — two local | Activated; a second local pass requests overlap with an active local pass on a different artifact. | Deny overlap; local inference runs alone. |
| U1 — unknown cannot bypass | Activated; A is active hosted; B's requested hosted-looking alias has no trusted route class or the route evidence conflicts. | Do not admit B concurrently. Hold contradicting active evidence; an otherwise authorized unknown route may run only alone. |
| G1 — no effects before approval | Both H1 passes would qualify, but G02 has no immutable director activation receipt bound to completed checks, independent QA and sign-off on its exact digest (including a QA-pass-only or sign-off-only state). | Enforce the old global one-pass rule. No concurrent admission, queue transfer under new rules or product step based on the draft. |
| G2 — shared gate | Two eligible hosted passes request receipt mutation, exact digest/checkpoint, shared install or exact commit/milestone gate at the same time. | Admit no simultaneous gate. Serialize with proper authorization; block conflicting active reservation(s) first. |
G02-freeze: exact five ordered policy paths
486fa200617ef4543096d328e7ff188a64aa83567c46f839df93eaf8f73334be  .omp/skills/studio-operations/SKILL.md
57ed1422f4c3ee753285784d4a1cda6aebae15c9457a0f93f46e2c84fa1f3ac2  AGENTS.md
08054412d737899c8968d19f38601e1113f52caf0f72d9792b608f1e5fb5aa49  studio/OPERATING-AMENDMENT-G02.md
2af30e3bfa2a228993dc817f48984dc42d5a2d1ec297447e250201bf9e5ad12e  studio/QUEUE.md
888179e05f0e9e0e13786b442fd917cc4ad4b51c5bf3b86b3ad8498fa81d6834  studio/reviews/README.md
b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0  -
```

### Static policy walkthrough

On the final text, apply the amendment's admission rules to the printed fixtures (not live inference or automatic scheduling). H1 reaches admit only after activation, compatible route class, distinct artifacts, cleared inputs and no conflicting reservations. H2 fails the symmetric write/read and write/write test; H3 fails the upstream receipt test even if serialized. H4 fails the same-artifact pass/transfer test. L1 and U1 fail the all-hosted concurrency gate regardless of path separation. G1 stops at the prospective activation gate before testing eligibility; G2 goes through the single gate lane even if substantive work may overlap. The ownership-cutover clause preserves prior receipts and replaces rather than duplicates the last holder. The queue is an index only and keeps desktop persistence/replay held for a separately authorized Systems registration after G02.

The executable check confirms clause and fixture text and the exact scope hashes, not a running admissions controller, route classification, model execution, or product behavior. No product, Git, project remote or reviewer action was taken. Hold for director verification; future review requires an authorized immutable transfer under the old global serial rule. Only a later director activation bound to completed checks and the same independently approved policy digest can change that rule.
