# B01-R1 — Author freeze

This handoff supersedes the [B01 author freeze](B01-handoff.md) only as the current candidate. The original digest and [70/100 FAIL](B01-qa-report.md) remain historical records. Under the [B01-R1 registration and transfer](B01-R1-registration.md), the sole current owner is Studio Operations Lead, `openai-codex/gpt-6.2-sol`; QA no longer holds the handoff. Hold for director inspection; no successor is active or authorized by this receipt.

The only scoped change is the macOS rule in `.omp/skills/cto-release/SKILL.md`, correcting the approved §5 command/object mapping for x64 and arm64. The ten-file payload uses the original B01 digest recipe: SHA-256 over the C-ordered manifest of lowercase file SHA-256, two ASCII spaces, exact relative path and LF, with the final LF included. The new registration and handoff are outside the payload, as are the earlier review envelopes and reports.

**B01-R1 payload SHA-256: `4bd72d78a4c4f87c761785a926c5d758d1c658175362e524d7dc1f607fcfdae2`.**

## Observed verification

Ran once after the scoped edit, exit 0. `B01-R1-static`: `grep -F -o` on the CTO skill matched the exact architecture and three-pair clause reproduced below. `B01-R1-manifest`: `LC_ALL=C shasum -a 256` over the ten paths in the printed order, compared positionally to the first `text` block in `B01-handoff.md` using `awk`; required ten lines on each side, matching ordered paths, and only the CTO skill line differing. The final `shasum -a 256` hashed the new manifest with its final LF.

```text
B01-R1-static: exact macOS rule
on both macOS x64 and arm64, verify the app signature with `codesign --verify --deep --strict <app>`, the distributable's stapled ticket with `xcrun stapler validate <dmg>`, and Gatekeeper execution of the app with `spctl --assess --type execute --verbose=4 <app>`
B01-R1-manifest: ten identical ordered paths; sole changed entry: .omp/skills/cto-release/SKILL.md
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

This was static verification of policy text, not execution of macOS checks or independent approval. No QA call, grade audit, core work, Git or network action occurred. Escalate any proof or scope discrepancy to the director before advancing.
