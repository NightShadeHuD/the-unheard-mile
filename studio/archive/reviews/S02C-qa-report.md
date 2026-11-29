**Material defect — suspend during startup can bypass absence replay.** [INFERENCE from source, not an observed OS suspend.] `src/desktop/main.ts` registers the suspend handler before `await window.loadURL(page)`, then calls `authority.start()` without checking `sleeping`. If suspend arrives during that await, `DesktopAuthority.suspend()` returns `saveUnavailable` because the phase is still `starting`. Startup can then commit and enter `ready` while the host still considers the app asleep. On resume, `DesktopAuthority.resume()` returns `idle` for `ready`, and main clears the input gate without a resume replay. The UI block prevents clicks; it does not preserve the authority’s suspend boundary.

**Independent checks.** The prescribed shell ran once. Payload SHA-256 matched `0d1e1ce7ef0a76815ac9a6bb8ce56971fc3849257df8ad6bcd89b9ab1b93a186` before and after. Offline `npm run verify` exited 0 on Node v24.22.1/npm 12.2.3: 42/42 tests and 10/10 pacing cases passed. Fresh-profile native smoke exited 0 at `app://game/`, with `command`, `observe`, `read`, and no renderer `require` or `process`. Its Listen predicate did not check ancestor visibility or `aria-disabled`; it proves startup and bridge exposure, not usable input.

Source and tests support exact signed absence publication, foreground import reservation and confirmation of inspected bytes, durable command receipts, and main-only save ownership. The separate author transcript (`06fabde77565bdbfc0dabd1163024acc492c7a57a8d0d4a3e20033864b42dd40`) supplies the native interaction evidence through both-bank acknowledgement; those interactions were not QA execution. No final Art, packaged/native matrix, or OS suspend acceptance.

| Ledger dimension | Score |
|---|---:|
| Behavior / evidence fidelity | 0/30 |
| Edge cases and verification strength | 0/25 |
| Category craft | 10/20 |
| Maintainability / accessibility | 15/15 |
| Traceability / handoff | 10/10 |

Decision: FAIL  
Total: 35/100

Hold for director inspection. No grade audit or sign-off.