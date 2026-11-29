# G02-QA-static — Independent subprocess check evidence

[G02-QA registration](G02-qa-transfer.md) authorized one static shell check executed by the reviewer subprocess. The command below begins with the exact registered static verification, followed only by a comparison of the computed manifest with the expected digest and an exit marker. No product or model-concurrency test was run.

Correlated `tool_execution_start` and `tool_execution_end`, tool `bash`, tool call ID `call_71c2917468cd4eeaa1fe1de435f2c32e|fc_0d3ec8e7943e0bfe016b094590d09087d2b30e4a0d667c6841`. Tool `isError`: false. Shell trace exit: 0.

## Exact observed command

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
computed=$(printf '%s\n' "$manifest" | shasum -a 256)
q_expected='b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0  -'
if [ "$computed" != "$q_expected" ]; then printf '%s\n' 'G02-QA-MANIFEST MISMATCH'; exit 1; fi
printf '%s\n' 'G02-QA-MANIFEST MATCH' 'G02-QA-STATIC-EXIT 0'
```

## Exact textual tool result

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
G02-QA-MANIFEST MATCH
G02-QA-STATIC-EXIT 0


Reset before the next call: set -e off.
```

- Start-event line SHA-256 (excluding JSONL separator): `4cdc5becaf830378b23fd64578d6fc71e39da8bb8b3678da006cf7b2d4dea3e8`. End-event line SHA-256 (same scope): `b207e78987e36c18475e2342b8ab4320442372811ae8db96577414221df74770`. Exact tool result text SHA-256: `570520aba6d0522fb154887bf9d49ee14cc88f0b7c21be63052838025ce53650`.
- Observed aggregate: `b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0`; expected: `b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0`. Every observed in-scope file digest matched the corresponding exact bytes supplied to QA. The executed anchors and printed fixture rows are static evidence; policy application is in the separate exact QA report.
