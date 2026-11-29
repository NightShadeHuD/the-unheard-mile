# G02 — Registration and prospective activation

**Registered action and authority.** G02-ACTIVATE is one bounded action authorized by the director's explicit activation instruction, issued after inspecting and accepting the independent QA result and governance-only sign-off. The only durable output authorized is this immutable receipt; the freeze, queue snapshot and prior receipts are unchanged. Acceptance requires exact hash and decision binding below. Before issuance, the prior global serial rule governed; no other pass was active. On a binding mismatch this action cannot activate the amendment and must be escalated to the director.

**Decision: ACTIVATED, PROSPECTIVE ONLY.** This receipt is the cutover boundary for the approved [G02 scheduling amendment](../OPERATING-AMENDMENT-G02.md), five-file payload SHA-256 `b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0`, as defined in the [author freeze](G02-handoff.md). The independent static verification passed; QA graded **100/100 PASS**. The independent grade auditor supported that grade without rescoring and signed governance only. **Vision Guardian countersign: NOT APPLICABLE.** This is scheduling governance, not a product scope or experience change or a milestone. The accepted [grade provenance](G02-grade-provenance.md) is bound by SHA-256 `a3d9f0d1af752a9d58daefe6f816f94ea6f9574345ad7e623cea645288597d2a`. The verification log below also binds the exact QA report, executed independent QA check evidence, QA provenance and exact grade audit response.

**Owner cutover.** The last valid serial holder under the [QA → CTO transfer](G02-grade-transfer.md), SHA-256 `12d7165050f6101057ac43dd5778e9e1b5c186ca931176a274303394ee7c95bf`, is the CTO / independent grade reviewer `openai-codex/gpt-6.1-sol` (trusted completed-event metadata). Carry that same holder forward **once** as the G02 artifact owner at its decided/activated phase. This is not another transfer, an active reviewer pass, or ownership of any other artifact. Earlier ownership receipts and decided artifacts remain history without reopening. Other work, including desktop persistence/replay, remains held until separately registered and authorized. The frozen queue remains an index, not a competing owner record.

No actual hosted overlap was tested or started. Admission after this receipt still requires trusted hosted-route evidence, cleared dependencies, and disjoint resources, with local/unknown serial restrictions and shared gates unchanged. This activation authorizes no product pass, milestone, commit, GitHub access, remote contact, push or release. No new reviewer, Git or network action was taken.

## G02-activation-bind — observed prerequisite verification

Ran once before issuing this receipt, from repository root. Exit **0**. No prior check suite or review was rerun.

```sh
set -e
r=studio/reviews
payload=b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0
check=9c666df3a9430d08546ef05c66873d6e0145e2823272a4c2ae9da9f9c6fce6df
qa=3199608bb620b4e4496344c4a4d443bda7df26a412f219412044dfd34200cfb7
audit=747bd74e611404bfb143194741f0d698a81e7221312207f3fdb0e71c518276b6
qa_prov=45c2e60f8b857b6b5a6c122274ec45f980a297947787f4994cc0810fd367c7a2
require() { grep -Fq -- "$2" "$1"; }
match_line() { grep -Fxq -- "$2" "$1"; }
check_file() {
  record=$(shasum -a 256 "$1")
  [ "$record" = "$2  $1" ]
  printf '%s\n' "$record"
}
[ ! -e "$r/G02-activation.md" ] && [ ! -L "$r/G02-activation.md" ] || exit 1
manifest=$(LC_ALL=C shasum -a 256 .omp/skills/studio-operations/SKILL.md AGENTS.md studio/OPERATING-AMENDMENT-G02.md studio/QUEUE.md "$r/README.md")
aggregate=$(printf '%s\n' "$manifest" | shasum -a 256)
[ "$aggregate" = "$payload  -" ]
printf '%s  G02 five-file payload\n' "$payload"
check_file "$r/G02-qa-static-checks.md" "$check"
check_file "$r/G02-qa-report.md" "$qa"
check_file "$r/G02-grade-audit.md" "$audit"
check_file "$r/G02-qa-provenance.md" "$qa_prov"
for binding in "$payload" "$qa" "$check" "$audit" "$qa_prov"; do require "$r/G02-grade-provenance.md" "$binding"; done
for binding in "$payload" "$qa" "$check"; do require "$r/G02-grade-audit.md" "$binding"; done
require "$r/G02-qa-static-checks.md" "$payload"
match_line "$r/G02-qa-static-checks.md" 'G02-QA-MANIFEST MATCH'
match_line "$r/G02-qa-static-checks.md" 'G02-QA-STATIC-EXIT 0'
match_line "$r/G02-qa-report.md" 'Decision: PASS'
match_line "$r/G02-qa-report.md" 'Total: 100/100'
match_line "$r/G02-grade-audit.md" 'Decision: SUPPORT'
match_line "$r/G02-grade-audit.md" 'Sign-off: GOVERNANCE-ONLY'
match_line "$r/G02-grade-audit.md" 'Vision countersign: NOT APPLICABLE'
require "$r/G02-qa-provenance.md" 'message.model=gpt-6.2-astra'
require "$r/G02-grade-provenance.md" 'message.model=gpt-6.1-sol'
require "$r/G02-grade-provenance.md" 'differed from author'
require "$r/G02-grade-provenance.md" 'The CTO / grade reviewer remains sole holder pending director inspection.'
require "$r/G02-grade-transfer.md" 'transfers sole ownership to the CTO / independent grade reviewer'
shasum -a 256 "$r/G02-grade-provenance.md" "$r/G02-grade-transfer.md"
printf '%s\n' 'G02-activation-bind: exact payload and evidence matched; QA PASS 100/100; grade SUPPORT, GOVERNANCE-ONLY; Vision NOT APPLICABLE; sole CTO holder verified'
```

```text
b7703020a8c6f58ba8a1e08d90bb28c3cacb7602e424cc0f0b24f4f01c545da0  G02 five-file payload
9c666df3a9430d08546ef05c66873d6e0145e2823272a4c2ae9da9f9c6fce6df  studio/reviews/G02-qa-static-checks.md
3199608bb620b4e4496344c4a4d443bda7df26a412f219412044dfd34200cfb7  studio/reviews/G02-qa-report.md
747bd74e611404bfb143194741f0d698a81e7221312207f3fdb0e71c518276b6  studio/reviews/G02-grade-audit.md
45c2e60f8b857b6b5a6c122274ec45f980a297947787f4994cc0810fd367c7a2  studio/reviews/G02-qa-provenance.md
a3d9f0d1af752a9d58daefe6f816f94ea6f9574345ad7e623cea645288597d2a  studio/reviews/G02-grade-provenance.md
12d7165050f6101057ac43dd5778e9e1b5c186ca931176a274303394ee7c95bf  studio/reviews/G02-grade-transfer.md
G02-activation-bind: exact payload and evidence matched; QA PASS 100/100; grade SUPPORT, GOVERNANCE-ONLY; Vision NOT APPLICABLE; sole CTO holder verified
```
