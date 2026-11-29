# S02C-R1 — Audit provenance and hold

[Serial transfer](S02C-R1-grade-transfer.md). SHA-256 of the ordered manifest matched f7be5f5a06fb835d2d1964c342506baf451652ebff08b4c1d30445f4167f95eb; exact QA f7c4a9af1172a28841c281ca35f13a2dd56966b43c2ccdae27370e33eabd44f0 and executed checks faad181dfeffd0146b175e68821137ea692954153b400279f6e72ac14dac4fbb matched. No checks rerun.

```text
527e6e10b35e0b9e62f75dd81aee62568abc8bfae388258777705da0469504df  CHANGELOG.md
f082c94cad9510083019d4657d39bbb454a6dece4635b1d88b98dcebf4abe90b  README.md
9b5303be31206758d326f9114708fe2c08b44a86da532c1be3a209abecbcdceb  eslint.config.mjs
a9da1a67d5afcbc85a0ff6579792fc06ceb022a60d05f615a0098ee11e41abb5  package-lock.json
d8a018eab3569972d1b09eb965f61eb6c0fdab6f6665f81b0b21261e195b5cb7  package.json
798be9c710a9f8cb01ded79963ae6451ab16478eb923e1ce1bb3bd97d6b686d0  src/desktop/bridge.ts
5fb29a5accd90cbfe3d8d617b7d5c58110d1cf6aa503d3864cb2227c52031dc2  src/desktop/main.ts
3771434987f07c4bfe61a09b86b505ec83a18a4bc8783d94d08f51948d54e383  src/desktop/preload.cts
56a32269ed26ca34ef26ca83c7fd1af37c049bb1d1e8b342c3273e7e1b039cbc  src/desktop/publication-wire.ts
98d12a2080c844fe88cd188030b3cabae49debabb12d0e4f209e2822778ab19d  src/renderer/chapter.css
4c041de2b9b911c531a789090399facf206942db17923071649fcc0a219aceab  src/renderer/chapter.ts
9635fed044b98c74a6c85d6a1387f188780d3b5cb50b750a4d33a96b324ff961  src/renderer/index.html
7998e3a1a50587ca785cda91bf8a7a3ef3197a3eb2ed0e7728b8a6b4cf8c30b0  studio/reviews/S02C-registration.md
ceeb38b092cb94f2192dbc0b34dbbb8779ae6acce24dd4636d5c844085c6bcf8  studio/reviews/S02C-R1-registration.md
c8d4320e204d9d6bca8097d4143c130dabf3f85ffa0418a7d8115fd6e788f9ea  tests/authority.test.ts
afc0bc62af389ea2e2a37e01e3deaa4781785f7abc4d981831b79d964ebace75  tests/bridge.test.ts
41f9f0e82f38c7d82708591e86eb12ca6fe72dcfc28b3a1acae8223d1df40728  tsconfig.json
02f41556b460307c76322ecd74b7d6cfd48cfe93116998bf158d3576e82e50e8  vite.config.mjs
```

Route: `omp -p --mode json --no-session --no-tools --no-extensions --no-skills --no-rules --no-context-files --no-title --no-judge --no-spotlight --no-prewalk --offline --model openai-codex/gpt-6.1-sol --thinking low`. Process exit 0; 0 tool calls. Completed message_end role assistant, stop stop, provider openai-codex, model gpt-6.1-sol; exact identity distinct from author openai-codex/gpt-6.2-sol and QA openai-codex/gpt-6.2-astra. Event-line SHA-256 387b634edc6c217cae9a7888aca370bc972f0ecc9dc41a0b85acdcbac04637c0 (separator excluded); prompt SHA-256 9542e39eaa13d92b7252e629d3e81321a583d25333ce91e256dc6a3725d6996d. [Exact audit](S02C-R1-grade-audit.md) SHA-256 6b5346e0959474e7420856e7aa12bf3f5c3ba6434ca5104864a6adc4166a9eef; stored bytes match extracted text without normalization.

**SUPPORT; DESKTOP-BASELINE-ONLY.** Existing QA 100/100 supported without rescoring. Durable tick 1065 is asserted on reread; arrival and acknowledgement are asserted on publication only. Native UI evidence remains author-only. CTO holds for director inspection. No physical suspend, package matrix, final Art/experience, milestone or commit approval; no frozen edit, Git or further pass.
