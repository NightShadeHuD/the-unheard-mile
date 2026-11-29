# MAC-FIRST R3 — Independent QA report

**Decision: PASS, 100/100, for serial CTO grade audit only.** Frozen ordered manifest SHA-256: `0961ab4964df5784d46fb713c0f360875736e6022ebc7c8e3243262695be3e45`. Both file hashes, the manifest digest including its final LF, and the static check output matched the handoff exactly. No R2 evidence used.

**Identity boundary:** The handoff and R3 transfer identify the candidate author as `openai-codex/gpt-6-luna`, not the reviewer. My session identifies its model as `openai-codex/gpt-6.2-astra`; this statement is not a completed-event receipt. Do not act on this grade without matching trusted completed QA provider/model fields and the digest of the exact report bytes.

## Rubric

| Dimension | Points | Evidence on the frozen candidate |
|---|---:|---|
| Behavior / evidence fidelity | 30/30 | Manual reading confirms the order, not merely the presence of keywords: from the registered S02C-R1 baseline, **after independent approval and separate activation**, finish chapter art/audio/accessibility on Apple silicon → integration/recovery → actual Mac-packaged play/QA and fuller M1 review → user hands-on acceptance of **both readability and fun** before any Windows/Linux work. |
| Edge cases and verification | 25/25 | Recomputed both hashes and the ordered digest; ran all eleven registered predicates verbatim. The policy distinguishes Intel Mac access, which does not block Apple-silicon playtest, from Intel release proof, which remains required. Receipt and proof rejection cases are recorded below. |
| Category craft | 20/20 | Applied `.omp/skills/qa-grading/SKILL.md` to the registered static fixture. Amendment defers Windows-native work and Linux Flatpak proof on **both Ubuntu 24.04 and Debian 12** without waiving the original signed gates before claims or distribution. No product outcome inferred from a text check. |
| Maintainability / accessibility | 15/15 | Linked amendment and registration distinguish changed sequence from unchanged canon, chapter contract, architecture/isolation, accessibility, pacing and eventual release acceptance. Accessibility is explicit in the first product stage; the user’s readability decision remains a separate gate. |
| Traceability / handoff | 10/10 | Two named candidate files in fixed order; registration names dependency and non-scope; handoff provides fixture, byte recipe and repeatable check; R3 transfer specifies distinct serial decisions. Review envelopes are not inputs to the manifest. |

## Execution record — `MAC-FIRST-R3-QA-static-01`

Exact Bash commands executed:

```sh
LC_ALL=C shasum -a 256 studio/OPERATING-AMENDMENT-MAC-FIRST.md studio/reviews/MAC-FIRST-registration.md
{ LC_ALL=C shasum -a 256 studio/OPERATING-AMENDMENT-MAC-FIRST.md studio/reviews/MAC-FIRST-registration.md; } | LC_ALL=C shasum -a 256
set -e
amendment=studio/OPERATING-AMENDMENT-MAC-FIRST.md
registration=studio/reviews/MAC-FIRST-registration.md
require() { grep -Fq -- "$2" "$1"; }
require "$amendment" 'finished chapter art, audio and accessibility on Apple silicon'
require "$amendment" 'integration and recovery'
require "$amendment" 'actual Mac-packaged play and QA'
require "$amendment" 'before Windows/Linux work begins'
require "$amendment" 'Ubuntu 24.04 and Debian 12 floors'
require "$amendment" 'Intel Mac release proof'
require "$amendment" 'No release or platform claims are authorized now.'
require "$amendment" 'architecture/isolation requirements, accessibility or pacing targets'
require "$registration" 'No release, platform claims or remote action now.'
require "$registration" 'actual completed provider/model runtime metadata'
require "$registration" 'separate nonauthor Vision Guardian scope/experience countersign'
printf '%s\n' 'MAC-FIRST-static: sequencing, platform deferrals, Intel/release gates, preserved requirements, authority and review checks matched'
```

Observed stdout; command completed successfully:

```text
92e8f16ab06eaf59af56179e1a14fe7d499804886f58905290d1403d9a60ca33  studio/OPERATING-AMENDMENT-MAC-FIRST.md
1e413141e39fb69717185f04fb2ff8cca32922beb7c31b8e8c8c8248ff6c49ec  studio/reviews/MAC-FIRST-registration.md
0961ab4964df5784d46fb713c0f360875736e6022ebc7c8e3243262695be3e45  -
MAC-FIRST-static: sequencing, platform deferrals, Intel/release gates, preserved requirements, authority and review checks matched
```

## Unhappy paths and limits

Manual policy fixtures, not injected faults or model calls:

- **Stale digest:** a changed input byte or reordered manifest invalidates the old approval. Stop; bind the new digest and require fresh authorization and affected gates. No replay under R3.
- **Absent or wrong identity:** reject a missing or conflicting author identity, an author acting as reviewer, or a missing/mismatched completed reviewer receipt. A requested pin or self-identification cannot substitute. The author identity here is documentary evidence from the handoff and transfer, not an independent inspection of the raw author event.
- **Missing or failing static proof:** reject even if the hashes match. Neither an earlier result nor a product-suite claim substitutes. Conversely, this exact snapshot with direct static proof is eligible for grade audit without a product suite.
- **Evidence limit:** the hashes cover only the two listed files. The checks establish written governance, not implementation, playability, accessibility conformance, user acceptance or platform readiness. No edits, Git, network, app or product commands performed.

**Findings:** no candidate defect, hard failure or dissent. Every dimension meets its minimum.

**Next owner:** only after receipt validation, nonauthor CTO `openai-codex/gpt-6.1-sol` audits this exact report’s UTF-8 bytes without trimming or adding a newline, bound to the frozen manifest. CTO supports or rejects the grade; no rescore. Only if supported may a separate nonauthor Vision Guardian pass assess canon preservation and Mac-first scope. Stop on drift, identity mismatch or rejection. **No activation, product work, milestone approval, commit, platform claim, distribution or release is authorized.**