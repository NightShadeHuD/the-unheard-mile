# B01-R1-QA — Independent QA evidence and provenance

[Registration and transfer](B01-R1-qa-transfer.md) authorized QA only. [R1 author handoff](B01-R1-handoff.md) identifies the author-stage owner; the separate authorized QA transfer replaced that owner for this pass without editing the frozen files. QA holds the current handoff pending director inspection, with no authorized successor.

- Expected payload SHA-256: `4bd72d78a4c4f87c761785a926c5d758d1c658175362e524d7dc1f607fcfdae2`; observed: `4bd72d78a4c4f87c761785a926c5d758d1c658175362e524d7dc1f607fcfdae2`. All ten submitted payload file bytes matched their individual checked hashes.
- Submitted the ten exact payload files, R1 handoff and registration, original handoff, exact historical QA report, approved §5 and approval boundary, shared rubric and actual checks. SHA-256 of exact R1 handoff (outside payload): `0933e0b45f17a1d0aeb1cf0c888df9b4cb040f4156630ab521232cfae30f575b`; supplied historical QA report: `34d36428aec4170b226c0c16cbc8ec1be214d3f6dbe042e2f9ffbd23e261b647`; exact approved excerpt: `7497ecf35914fab3d1e2043ce4a83dc3248d1751acb551325d08d62187d6fc37`; exact prompt UTF-8 bytes on stdin: `915cb36f216d1a081e6a208b6497a1305dd0a59ff19b059cd730ddba141ad739`.

## B01-R1-QA-freeze — observed static check

Command from repository root:

```sh
set -e
skill=.omp/skills/cto-release/SKILL.md
pattern="on both macOS x64 and arm64, verify the app signature with \`codesign --verify --deep --strict <app>\`, the distributable's stapled ticket with \`xcrun stapler validate <dmg>\`, and Gatekeeper execution of the app with \`spctl --assess --type execute --verbose=4 <app>\`"
grep -F -o -- "$pattern" "$skill"
manifest=$(LC_ALL=C shasum -a 256 \
  .omp/skills/art-experience/SKILL.md \
  .omp/skills/cto-release/SKILL.md \
  .omp/skills/qa-grading/SKILL.md \
  .omp/skills/studio-operations/SKILL.md \
  .omp/skills/systems-simulation/SKILL.md \
  .omp/skills/vision-guardian/SKILL.md \
  AGENTS.md studio/QUEUE.md studio/reviews/B00-local-git.md studio/reviews/README.md)
printf '%s\n' "$manifest"
printf '%s\n' "$manifest" | shasum -a 256
```

Actual output (exit 0; matched):

```text
on both macOS x64 and arm64, verify the app signature with `codesign --verify --deep --strict <app>`, the distributable's stapled ticket with `xcrun stapler validate <dmg>`, and Gatekeeper execution of the app with `spctl --assess --type execute --verbose=4 <app>`
4515a2cbe49ced1268e0fb09c1681ee7c66fb56b761a03680ba5cbdb58423d36  .omp/skills/art-experience/SKILL.md
293ec7d8fb131f863569b974c3b261f7480ee57177a140963744c1dce8ac2085  .omp/skills/cto-release/SKILL.md
30d0b0e36ebda2a7437689c0ceaf4a834f0f79c100c9a8e0e282ec31ccfc3d56  .omp/skills/qa-grading/SKILL.md
135ceff69a1a9806890575e0375dc8511ce4f30b058adbdadf7a2ed674ff0215  .omp/skills/studio-operations/SKILL.md
d97cac19ecd888aee5ef5ddf042a8baf5e517140bfca38adefd6c7463cd61180  .omp/skills/systems-simulation/SKILL.md
727c488782feef79cb837f28cf332a4755c1c12d0108a0f0dc4b4affbc7b4ccf  .omp/skills/vision-guardian/SKILL.md
5c72e1d24fe03d2c445ca82165f28a306f324a2e743445d54df8997bd626c896  AGENTS.md
2fbcfb849178039fc43d31a04c748da2bb3e9a9b423546e24ae80ac1ee069e94  studio/QUEUE.md
0afa1c755f6dcd814df4e672463a94c5430cdd4105158f49584483e027afb9fb  studio/reviews/B00-local-git.md
5726c949e09b600ed4aac101b717af3c4e2c6d9a66dec9c159900a3f735ee85d  studio/reviews/README.md
4bd72d78a4c4f87c761785a926c5d758d1c658175362e524d7dc1f607fcfdae2  -
```

## B01-R1-QA-route — observed event

One requested serial route, no tools or saved model session:

```sh
omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --model openai-codex/gpt-6.2-astra --thinking medium
```

- Attempted: true; process exit: 0; preparation error: none. Completed assistant events: 1; tool execution events: 0.
- Event: `message_end`; `message.role=assistant`, `message.stopReason=stop`, `message.provider=openai-codex`, `message.model=gpt-6.2-astra`. Observed reviewer openai-codex/gpt-6.2-astra matched the exact pin and differed from R1 author openai-codex/gpt-6.2-sol; identity was not inferred from a request flag or from the text.
- SHA-256 of exact completed-event JSON line excluding line separator: `d768ee0a0d423587d4f66273f39d0e13e271a91a1b812aa1f22f52b3f44775a6`.
- [Exact QA report](B01-R1-qa-report.md): 7397 UTF-8 bytes from 1 completed assistant text block(s), without wrappers, trimming, added separators or normalization. Extracted SHA-256: `a313bf789d2c7e1393c5eef3e9d3fdd36068f64a65af8f72d6afbc25168378a8`. The storage check `shasum -a 256 studio/reviews/B01-R1-qa-report.md` exited 0; stored hash matches.

```text
a313bf789d2c7e1393c5eef3e9d3fdd36068f64a65af8f72d6afbc25168378a8  studio/reviews/B01-R1-qa-report.md
```

## Decision

**Independent QA: PASS, 100/100.** QA found the historical high-severity policy defect closed on x64 and arm64: codesign app, stapler DMG, spctl execution assessment app. The report found no open R1 issue or hard failure; its negative cases are static policy walkthroughs. The report's ownership description refers to the supplied author-stage snapshot before the separately registered QA transfer above.

Hold for director inspection. No grade audit, sign-off, core work, Git action, project remote contact or product/platform verification occurred. No frozen file was edited in this pass.
