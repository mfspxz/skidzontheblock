# DEPLOY-V15 — the black-screen fix (urgent live defect)

Zack, live on his phone (Galaxy S23, play.cutecity.cc, 2026-11-24
23:25 CST via the factory chat): "What the FUCK still nonvideo
game video asshole". His screenshot
(~/workspace/factory-takeover-2026-11-24/skidz-defects/2026-11-24-black-screen-v14.jpg,
sha256 68ce3cb9aa93e427…) shows the failure shape exactly: the
DOM touch controls drawn (RUN / MUTE / JOBS, USE / ACT, the
joystick — the v14 nine-button cluster overflowing the old
layout), the start screen dismissed, and the canvas — the
pink-bordered element is #game itself (style.css) — painting
nothing. Black, on every load. He had played v13.1 fine the
same day.

**Live now: Build-Id `skidz-bundle-v15-de6b534b1306`**
(Inventory-Sha256 de6b534b1306d8160b7f1ca782b4ec1dfe4e3c6a63226c78e29254d03d721f69;
497 content files, assembled from HEAD 746085b by clean
git-archive extraction). deploy.py → DEPLOY_DONE; verify.py →
VERIFY_OK (live / and /index.html identical to the dist bytes
after stripping the zone's CF Web Analytics beacon; main.js and
data files byte-identical; exclusion 404 holds). Decider: the
cache-busted live fetch of /BUNDLE-MANIFEST.txt serves the v15
Build-Id; live js/config.js carries SW_CACHE version 5; live
sw.js carries install-time skipWaiting. (Repeated plain curl
grabs of /index.html through this VM's egress proxy came back
truncated — grep counts of 0 on partial bodies; the one
complete grab and verify.py's retry-until-complete comparison
both show the watchdog in the served HTML. The proxy's
truncation is the documented quirk verify.py exists to
survive; it is not a serving defect.) Itch zip refreshed:
~/workspace/skidz-upload/skidz-current.zip is now the v15
bundle (526 files); the v14 zip is preserved as skidz-v14.zip.
The upload itself still waits on Zack's Turnstile click.

## Root cause — PROVEN, end to end (cause class (a); (b) and (c) refuted)

A returning client's still-active OLD service worker serves
its precached shell **cache-first** while every module outside
the shell arrives fresh from the network. After the v14
deploy, Zack's phone ran exactly that mix under the v3 worker:

- `js/ui.js` — IN the precache → served as **v13.1 bytes**,
  which do not export `DISPLAY_TEXT_DIALS` (the HUD lane added
  it in v14, ui.js:395).
- `js/credits.js` — NOT in the precache → served as **v14
  bytes**, whose line 50 is
  `import { A11Y_DIALS, ZONE_UI_DIALS, DIALOGUE_UI_DIALS, DISPLAY_TEXT_DIALS } from './ui.js'`.

The ES module link error — *"The requested module './ui.js'
does not provide an export named 'DISPLAY_TEXT_DIALS'"* —
kills the entire module graph before a single line of main.js
executes: boot() never runs, `window.__eastVanGame` is never
set, the frame loop never starts, the canvas is never painted.
The DOM shell is innocent HTML/CSS (navigation is
network-first), so the controls render over the corpse. And
it repeated on EVERY load because the v4 worker **installed
but waited**: sw.js's install never called `skipWaiting()`,
and although the worker has a SKIP_WAITING message handler,
nothing in the game ever sent it (grep: zero callers). The
v3 worker — whose cache-first shell is the skew — kept
control indefinitely.

Reproduction (headless Chromium, phone viewport 390×844,
persistent profile, one origin): phase 1 serves the preserved
v13.1 bundle — renders, gameReady set, v3 worker activated +
controlling, save keys written. Phase 2 swaps the server to
the v14 bundle under the same profile: canvas 0% non-black /
1 distinct colour, gameReady null, the DISPLAY_TEXT_DIALS
pageerror, and the registration shows the new worker
`waiting: "installed"` behind the old active one. A plain
reload: still black. The same state was also reproduced
synthetically (v14 dist with its 39 shell files replaced by
v13.1 bytes, no SW involved) — identical error, identical
black. Class (b) is refuted: a fresh v14 profile boots and
renders (100% non-black), and the failure needs no save at
all — it is the worker, not the returning state. Class (c) is
refuted by the same fresh boot in the same browser engine.

## The fix (commit 746085b — smallest targeted change, three parts)

1. **client/sw.js** — install now `await self.skipWaiting()`
   after the precache. A new worker activates immediately;
   the existing activate handler purges every non-current
   cache and claims clients, so activation becomes the
   consistency point and no future worker waits behind an
   open tab.
2. **client/js/config.js** — SW_CACHE.version 4 → 5 (the
   standing bump discipline): the fixed worker gets a clean
   cache namespace and retires every v4 cache on activate.
3. **client/index.html** — a **boot watchdog**, a classic
   script standing before the module tags so a dead module
   graph cannot take it down with it. main.js's healthy boot
   sets `body[data-game-ready="true"]`; if that flag is still
   unset 7 s after window load AND the page is
   service-worker-controlled (only a controlled page can be
   running a stale shell — an uncontrolled slow first boot is
   left alone), the watchdog heals ONCE per session:
   unregister every worker, delete every cache, reload. The
   next load has no controller, so the entire bundle arrives
   from the network as one consistent build, and the game
   re-registers its (fixed) worker during boot. If the heal
   reload still does not boot, the watchdog shows an honest
   "SKIDZ FAILED TO START" note instead of looping or
   sitting black. This heals Zack's actual phone state —
   v3 controlling, v4 stranded — without him clearing
   anything by hand: his next open of the game runs the
   skewed graph once, the watchdog fires, and the reload
   renders.

Proof against the failure shape, via the new gate session
(below): against the v14 bundle it FAILS with the production
pageerror and a 0% canvas. Against this v15 bundle the same
session PASSES — phase 2's first load still hits the skew
(the old worker serves its cache before any new code can
run; the DISPLAY_TEXT_DIALS pageerror appears once, in the
log) and then the watchdog's heal reload reaches gameReady
with a 100% non-black canvas, state 'play'. Fresh-profile
v15 boot also verified (renders; worker activated, none
waiting).

## The gate gap — named

v14 passed **187/187** and shipped a black screen because
**no gate surface exercised a returning client**. The suite
sweep is browserless DOM stubs — it imports modules from one
consistent tree, so a cross-version link break is invisible
to it by construction. The embodied playtest pipeline
(tools/playtest) drives the real bundle in real Chromium but
every session boots a **fresh profile**: no localStorage
save, no previously installed service worker, no version
transition — the three facts that define a real player's
second visit. The SW's own contract (precache list, cache
names, fetch strategy) had no test at all.

Closures, both landed in 746085b:

- **tools/playtest/transition.mjs** — the embodied
  returning-client session: persistent profile plays the
  previous bundle (v13.1 from the preserved zip), then the
  same profile meets the current dist/ on the same origin;
  PASS requires gameReady + a painted canvas in phase 2. It
  FAILS on the pre-fix bundle and PASSES on this one (runs
  recorded above). It belongs in the deploy gate from now
  on: no bundle ships without it.
- **tools/sw_guard_test.mjs** — in the sweep (928 checks):
  pins install-time skipWaiting, the watchdog's load-bearing
  pieces (classic script, before the module tags, gameReady
  key, controller gate, unregister+purge+reload heal,
  once-per-session flag, honest failure surface), the
  existence of every precache path in client/ (a miss
  rejects cache.addAll and the new worker never installs),
  and full in-tree module link consistency — every named
  import in every client module names an export its target
  provides (928 checks include ~880 link edges; the checker
  flags v13.1's ui.js as missing DISPLAY_TEXT_DIALS in the
  negative control).

Gate for THIS deploy: full sweep on HEAD 746085b —
**198 pass / 1 fail, the fail being transit_live's known
live-feed rider check ("rider ends at stop B"), which passed
on the immediate solo re-run (TRANSIT LIVE OK)** — the same
tolerated variance class as the v14 gate, transit owner's.
sw_guard_test 928/928 and boot OK are inside that count
(199 suites total now).

## Named remainders (not fixed here — smallest-change discipline)

- **frame() schedules the next rAF AFTER update/draw**
  (client/js/main.js): any future runtime throw mid-frame
  kills the loop permanently and silently. Not this defect
  (here the graph never linked), and the watchdog now covers
  the boot-time case; a mid-play throw after gameReady is
  set would still freeze on a painted frame. Worth its own
  lane: schedule first / guard the frame body.
- The transition session should join the standard deploy
  gate checklist beside the sweep (noted above); it is a
  pipeline run, not a *_test.mjs, so the sweep alone does
  not invoke it.

## Verification boundary

**OPERATIONALLY-VERIFIED for the bundle as served** (deploy
+ verify.py + cache-busted live manifest, same standard as
DEPLOY-V14) and **TEST-VERIFIED for the fix itself** in the
exact reproduced failure state (persistent-profile
transition, headless Chromium on this VM). The one surface
no headless run can sign for is Zack's actual Galaxy S23:
his next open of play.cutecity.cc is the operational proof
of the heal on a real device — expected shape: one brief
black load while the watchdog fires (~7 s), an automatic
reload, then the world.
