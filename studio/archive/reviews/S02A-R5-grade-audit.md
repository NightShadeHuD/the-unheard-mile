Decision: SUPPORT
Sign-off: NODE-SAVE-ONLY

Support existing QA 100/100 without rescoring, based on the supplied frozen source, tests, independent execution evidence and provenance.

- **Behavior / evidence fidelity:** R4’s exact 12-Echo settled fallback accepts with its reservation retained; changing only `fallbackUsed` to `false` and rehashing rejects on receipt conflict—not checksum damage. Legitimate preferred payment clears the reservation at zero Echoes; preferred settlement and the ensuing live fallback round-trip.
- **Edge cases / verification:** Independent QA observed offline verification exit 0, 34/34 core/oracle/save and 10/10 pacing tests, zero skips, with matching payload hashes before and after. Coverage includes affordability equality, transit accrual, recovery faults and portable boundaries.
- **Category craft:** The repair enforces a necessary cross-field spending/reservation constraint. A live fallback cannot also fund a settled fallback. This supports approved §4’s typed, cross-field-valid Node saves; it does not claim unique historical reconstruction.
- **Maintainability / accessibility:** The bounded repair retains the schema and service contract, documents conservative bounds, and includes consumer-visible regression assertions. No new UI surface or accessibility acceptance is claimed.
- **Traceability / handoff:** Supplied completed QA metadata identifies `gpt-6.2-astra`, distinct from author `gpt-6.2-sol`; this nonauthor audit uses `gpt-6.1-sol`. Frozen bindings and executed-check references support the bounded handoff.

The chronology distinction is correct: a retained latest manual receipt excludes later accepted human policy changes; older proof alone does not establish delivery under the latest policy. Reject necessary contradictions without demanding unrecorded global or latest-`setDispatch` history.

Exact bindings:
```text
Payload:   c87916d6026864ec8d2ca5eef39699034b434970bc84cb8561432e89450e7572
QA report: 9daec415bba23f742d5b9650f8976ce640e4e4274b745ec14c44ffc4bf2c29f2
Checks:    01aeb066e8e12b808e4946d5857ff2e0db886e47e85442fab72241d67ca2c7e7
```

No tools, tests or edits performed by this audit. Hold for inspection. No host, clock, fencing, native, platform, product milestone or commit approval.