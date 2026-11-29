# The Coast Beneath Our Tongues

You operate an earhouse on a missing coast. Answer Mara, carry replies to Understep and Windowline, then prove the two-bank Dispatcher. The local Electron chapter now opens on a projection-driven screenprint atlas for Listen → Fit a Reed, with a semantic transcript and controls; this is an opening visual pass, not final chapter art, audio or native installers.

## Run the chapter trace

Use the Node 24 LTS patch in `.nvmrc` and npm version in `package.json`:

```sh
npm ci
npm run verify
npm run --silent pace -- --scenario tutorial --seconds 266
npm run --silent pace -- --scenario steady-understep --seconds 3600
```

After building, `npm start` opens the actual Electron chapter. Use the native **File** menu to import, export, or back up a blocked profile. Import requires separate confirmation; it does not replay time from the selected file.

## Build the local Apple silicon app

Run `npm run verify`, then `npm run package:mac` to build an unsigned arm64 `.app` directory. The packaging script compiles its files before packaging. Open the generated app under `dist/package/mac-arm64/` to play; this local package does not sign, publish, or install into Applications. It packages only compiled desktop/core code, the actual renderer bundle, and the app manifest—not tests or player data.

The tutorial trace shows the first **Press a Stencil** at 92 seconds, the second and **Sound the Span** at 196, and the two-bank acknowledgement at 266. Trace boundary and launch-arrival timestamps are decimal ticks relative to **Listen**; in the steady fixture, milestone timestamps are relative to the Chart. The final projection uses absolute simulation ticks, with relative remaining durations. Four ticks equal one second. Echo amounts are integer millionths; Marks, Stencils and arrival counts are integers. The CLI prints all bigint quantities as exact decimal strings.

`npm run verify` checks formatting, lint, types, compilation and the Chromium-targeted Vite bundle, then runs core, save and pacing checks. Build output is under `dist/`.

## Simulation boundary

`src/core/simulation.ts` exposes `initialState`, `advance`, and `project` without host dependencies. Supply absolute integer ticks and a sorted schedule; commands on the same tick execute in input order after any arrival and before automation. `project` supplies live exchange previews, intent eligibility, transit and dispatch forecasts, and missing proof. It does not commit anything.

A host can call `beginAdvance` with the same inputs and resume at most 1,024 event boundaries at a time. Keep the input schedule, including its commands, and the returned slice state stable until the final slice: the continuation borrows their readonly references. Projection `arrivals` and `proof.delivered` also borrow the state's records. Do not mutate these views or reuse them as writable objects, including from untyped code. Copy at a boundary that needs ownership. Each slice returns its delta of outcomes, milestone events and delivery rollups.

## Save boundary

`src/desktop/save-store.ts` provides the two-slot Node store. Open an existing profile directory while holding the host's OS-managed process lock. Install the next revision, and publish only a committed result. A recovery or future-version status blocks profile writes; a future raw backup preserves the original version rather than converting it to v1. Portable v1 export is preflighted before touching the chosen file. Read and confirm the exact portable candidate before calling `installImport` with the current local revision and a new clock sample.

`src/desktop/dto.ts` handles exact decimal wire representations independently of portable save limits. `save-codec.ts` verifies the checksum and validates or migrates the envelope; the checksum detects corruption, not tampering.

`src/desktop/authority.ts` is the Node transaction authority. The process adapter must hold the profile lock before opening it, await `start()` before enabling input, call `poll()` from its active timer, and await `suspend()`, `resume()` and `close()` for lifecycle transitions. Publish only returned publications; command replies carry the current projection and a replayed receipt does not emit a second publication. On recovery keep input disabled. File paths and confirmations come from trusted host UI; the authority never exposes them as renderer commands.

The Electron main process owns the profile and accepts chapter commands only from the exact `app://game/` top frame; the sandboxed preload exposes only the chapter bridge. Signed installers, per-platform packaging and packaged bridge evidence are separate release gates.
