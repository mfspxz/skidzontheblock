# Provenance — which commit is which build

Last verified: 2026-12-06 by `git log`, `git status --short`,
`head dist/BUNDLE-MANIFEST.txt`, `curl` of the served bundle.

## Identities

| thing | value | evidence |
| --- | --- | --- |
| working tree | `C:\Users\user\skidz-rc-scratch\skidz-rc` | — |
| branch | `rc/qwen4-release` | `git branch --show-current` |
| release base (rollback revision) | `c1bb68daeeea7f117fc0f110d26901326f079178` — "v19 freeze: DEFECT-FIX bundle manifest", 2026-12-05 17:03:44 +0000 | `git log -1 --format=%H%n%ad` |
| Build-Id of that base | `skidz-bundle-v19-01fcb86907` | `dist/BUNDLE-MANIFEST.txt` (v19) |
| Inventory-Sha256 | `01fcb8690763d2ca15ae69302421415935c60d464405d76bcde6db0abd04e0ca` | same |
| content files | 624 | same |
| **RC v20 Build-Id** | `skidz-bundle-v20-d54b7f42fd` | `dist/BUNDLE-MANIFEST.txt`, 2026-12-06 |
| RC v20 Inventory-Sha256 | `d54b7f42fd05b8cd9ff5d02df75f4b5a97bb2ce7ed4e94800604bc3bc1032c60` | same |
| RC v20 content files | 875 (381.2 MB; 110 `*.sig` sidecars dropped) | same |
| v20 delta over v19 | Art Desk + 123 installed boards, the rickshaw chain, DEPLOY-V20 bundle integrity (generated SW module precache, webp/jpg runtime caching), 12 gate repairs | `git diff c1bb68d` |

The inventory hash reproduces **by construction**: sort
`"<path> <sha256>"` lines (manifest excluded) + trailing newline,
sha256 the joined text. One normalization is carried from v18 —
`js/config.js` is hashed with its `BUILD_ID` value normalized to
`skidz-bundle-v19-0000000000`, because the freeze stamps the served
copy afterwards. A verifier un-stamps and gets the same digest. The
exclusion rule (v5) drops `*.sig` sidecars and every `.edge-v1-*`
browser profile directory.

`c1bb68d` is the commit to return to. It is also what is deployed:
reading its tree reproduces the deployed Inventory-Sha256 exactly,
which is the only reason it is called the release base rather than
"recent history".

## Uncommitted work on this branch (as of the stamp)

Modified: `client/data/missions/v1-missions.json`,
`client/js/{input,main,ui,v1,v1-rides}.js`,
`client/js/systems/{quests,sync}.js`, `client/style.css`,
`tools/{quests,rides}_test.mjs`.
New: `tools/{freeze,shell_manifest,art_desk,touch_gating,
death_cause_surface,rickshaw_robbery}_test.mjs`,
`client/js/{art-boards,shell-modules}.js`,
`client/js/systems/art-desk.js`,
`client/assets/art/weave-2026-12/` (248 files), `docs/LLM-WIKI.md`,
`docs/wiki/`, `receipts/GATE-SWEEP-2026-12-06.md`.

That is the whole RC delta: the story-lead mission, its gate, the
ride/mission fixes it forced, the Art Desk, the bundle-integrity
work, and these notes. Committed on `rc/qwen4-release` as the v20
freeze; **not deployed** — play.cutecity.cc still serves what it
served before, so v20 is "built and gated", never "live".

## How to start it

- **Deterministic gates** (no server, no network):
  `node tools/<name>_test.mjs` — e.g. `node tools/boot_test.mjs`,
  `node tools/rickshaw_robbery_test.mjs`. See harness for the set.
  `C:\tmp` must exist: the storage stubs write there.
- **The bundle**: `dist/` is a static PWA. Serve the `dist/`
  directory over HTTP (a service worker will not register from
  `file://`) and open `/`. `client/js/config.js` inside the bundle
  carries the Build-Id for a tester to grep.
- **Embodied playtest** (real Chromium, real input, reads state
  through a defensive tap on `window.__eastVanGame`):
  `cd tools/playtest && npm install && node run.mjs`, then
  `node gate.mjs --build <Build-Id>`. Design:
  `docs/SOTA-AGENT-PLAYTESTING.md`. This is the established lane's
  machinery — reuse it, do not hand-roll a driver.

## Known noise, not a defect

`Merch Block initialization failed: Error: Merch data HTTP 404` at
`client/js/v1-merch.js:297` appears in every headless boot: the
fetch stub returns 404 because nothing serves `client/`. It does
not affect the assertions in any gate below.

## Deploy

**The recorded blocker was a misdiagnosis.** Probed 2026-12-06 through
the authenticated Cloudflare session (account `243aabef9144fd3b8dd334
cb19319e75`, zone `cutecity.cc` id `e20c4e7b38be982059e9f06ec807d93e`):
the account has **zero Pages projects**, and `play.cutecity.cc` is an
AAAA `100::` proxied custom hostname on the **`skidz-play` Worker with
Static Assets** (`env.ASSETS.fetch(request)`). Publishing this RC is
therefore an asset upload plus a Worker version — not a Pages deploy —
and it needs no token pasted into chat.

Outstanding instead: the operator's go-ahead for a production publish
(a deploy is not mine to reverse alone), and a read-back of the
deployed Build-Id afterwards. Everything upstream — build, gates,
replay, manifests — runs locally and is what gets reported.

Same listing, other estate Workers relevant to the brief:
`odin-map` (the maps surface; its deployed code carries a binding
"everything private" directive that conflicts with shipping map
content in a public bundle — needs a ruling, not a silent choice),
`skidz-governor` (dials + governor), `skidz-oldplay`, `skidz-kit`,
`cute-city`, `indy-reads`, `tricycles`, `lucidota-ai`.

Re-freeze after any client change with:
`node tools/shell_manifest.mjs && node tools/freeze.mjs --version 21
--title "..." --gate "..." --provenance "..."`.
