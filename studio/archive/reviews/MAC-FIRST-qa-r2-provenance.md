# MAC-FIRST — QA R2 provenance and terminal hold

R2 was the one director-authorized corrected independent QA retry after terminal R1 FAIL. Candidate digest remained unchanged: `0961ab4964df5784d46fb713c0f360875736e6022ebc7c8e3243262695be3e45`. Current R2 transfer: [MAC-FIRST-qa-transfer.md](MAC-FIRST-qa-transfer.md). Exact report: [MAC-FIRST-qa-r2-report.md](MAC-FIRST-qa-r2-report.md).

CLI route: `omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --offline --thinking low --model openai-codex/gpt-6.2-astra`; process exit 0. Raw JSON transcript retained during capture at `/var/folders/yt/20vt5vhx5_q6ssv15vp53k7r0000gn/T/tmp.JaoVlVKBHe`. It contains exactly one final assistant completed message event, role assistant, provider `openai-codex`, model `gpt-6.2-astra`, stop reason `stop`. Exact streamed text extraction is 2724 UTF-8 bytes, no appended line ending; SHA-256 `3ac0445a3eece5c7e1d020e0a83853effb80a02093331c1862971c9988d357ef`.

Actual two-file ordered manifest recomputation:

```text
92e8f16ab06eaf59af56179e1a14fe7d499804886f58905290d1403d9a60ca33  studio/OPERATING-AMENDMENT-MAC-FIRST.md
1e413141e39fb69717185f04fb2ff8cca32922beb7c31b8e8c8c8248ff6c49ec  studio/reviews/MAC-FIRST-registration.md
0961ab4964df5784d46fb713c0f360875736e6022ebc7c8e3243262695be3e45  -
```

The exact registered static handoff command exited 0 and printed `MAC-FIRST-static: sequencing, platform deferrals, Intel/release gates, preserved requirements, authority and review checks matched`.

**R2 decision: FAIL verification, 75/100.** QA reports it did not independently recompute the digest and assigns edge/verification 0/25; mandatory R2 digest check therefore missing, a hard failure. Other scores: behavior/evidence 30/30, category craft 20/20, maintainability/accessibility 15/15, traceability/handoff 10/10. No digest mismatch observed; the failure is missing QA recomputation, notwithstanding the runner's actual manifest recomputation. This is QA's terminal FAIL and one-retry authorization is exhausted. Stop: no CTO audit, no Vision scope pass, no activation, milestone approval, commit, release, product stage or further retry. R1 report and provenance remain unchanged.
