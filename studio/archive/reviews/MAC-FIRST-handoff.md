# MAC-FIRST — Author freeze and static handoff

[Registration](MAC-FIRST-registration.md). Exact candidate inventory: `studio/OPERATING-AMENDMENT-MAC-FIRST.md` and `studio/reviews/MAC-FIRST-registration.md`; old accepted/frozen payloads and `studio/QUEUE.md` excluded and unchanged. Hash recipe: `LC_ALL=C shasum -a 256` on the two paths in that order, producing lowercase hex, two spaces, path and LF; SHA-256 those exact manifest bytes including final LF.

```text
92e8f16ab06eaf59af56179e1a14fe7d499804886f58905290d1403d9a60ca33  studio/OPERATING-AMENDMENT-MAC-FIRST.md
1e413141e39fb69717185f04fb2ff8cca32922beb7c31b8e8c8c8248ff6c49ec  studio/reviews/MAC-FIRST-registration.md
0961ab4964df5784d46fb713c0f360875736e6022ebc7c8e3243262695be3e45  -
```

Author role: Mac-first sequencing amendment author. Actual runtime provider/model: `openai-codex/gpt-6-luna` (completed provider/model runtime metadata). This is not a reviewer identity or approval. Assumptions: user authorization as stated in registration; accepted baseline digest is as recorded there. No product behavior fixture applies to this design-only amendment; manual fixture: starting state = accepted S02C-R1 desktop baseline, input = prospective approved/activated amendment, expected observable order = Apple-silicon finished art/audio/accessibility → integration/recovery → actual Mac-packaged play/QA and fuller milestone review → user hands-on readability/fun acceptance → only then Windows/Linux work. Static checks verify explicit sequencing and retained constraints, not product quality or runtime behavior.

Exact post-author-edit static command:

```sh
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

Observed output (exit 0):

```text
MAC-FIRST-static: sequencing, platform deferrals, Intel/release gates, preserved requirements, authority and review checks matched
```

No product suite or app action, no review/activation/commit/release/remote action. Limit: author freeze only; director inspection is next. No owner transfer or product stage is authorized.
