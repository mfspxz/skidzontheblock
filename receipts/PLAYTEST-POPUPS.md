# PLAYTEST-POPUPS — centre rectangle + popup competition (phone playtest fix)

Zack, playing the live build on his phone (2026-11-24): (a) "what's the
little rectangle in middle of everything floating"; (b) "Text pop-ups
compete a LOT". Both reproduced on a scratch dist build at a phone
viewport (844×390 landscape, touch/coarse pointer, headless shell via
the playtest harness's server), fixed, and re-proven on the fixed
build. Driver + screenshots + samples: ~/workspace/skidz-popups-scratch/
(driver.mjs, shots/before/, shots/after/, dist-before/, dist-after/
assembled by the repo's own copy method: `cp -a client/. <dist>/`,
*.sig deleted).

## (a) The rectangle — the dead DOM #prompt element. REMOVED.

Audit of every centred/absolutely-positioned UI surface found it: the
`<div id="prompt"></div>` inside the DOM #hud in client/index.html.
The real prompt is canvas-drawn (ui.js drawPrompt); NO code anywhere
writes to the DOM #prompt (nor to #hud-resources/#hud-day/#hud-rep —
the whole DOM HUD is vestigial). The empty div still rendered: pink
2px border, dark background, 7×14px padding, positioned left:50% /
bottom:190px under the (pointer: coarse) media rule.

Measured on the before build, in play, start screen dismissed:
#prompt bounding rect = x 406, y 182, 32×19 px, textContent "",
display block — dead centre of the 844×390 phone screen, over the
world. Screenshot: shots/before/rect.png (the small empty
pink-bordered box floating mid-screen).

Fix: the element is removed from client/index.html (one line). It was
a stray/vestigial element, not a mis-anchored live one — nothing ever
filled it. The #prompt rules in client/style.css are now inert (left
in place; style.css is the HUD lane's active file this wave). The
sibling dead #hud-bar removal is the HUD-readability lane's item,
landed in their commit 94675e3.

After build: document.getElementById('prompt') returns null;
shots/after/rect.png shows the same screen with no floating box.

## (b) Popup competition — the v1 notice slot is now a FIFO queue.

How popups worked: v1.js `notify(text, seconds)` (68 call sites
across v1.js, v1-entities.js, v1-spray.js, v1-merch.js) wrote a
SINGLE slot — `state.notice = { text, until }` — drawn as the centred
panel in drawOverlay. Every new notify() instantly overwrote the
text on screen, whatever was showing, however long it had been up.
In a busy moment the popups clobbered each other mid-sentence; most
were never read. (The cybertruck telegraph banner's 323-in-180 s
flood, damped at its source on 2026-11-23, was this same contention
in one caller.) No manager existed to bypass — the slot WAS the
system — so the queue was built into it, smallest shape:

- `state.noticeQueue = []` joins `state.notice` in the state init.
- `notify()` now: if the slot is free, the notice shows immediately
  (unchanged first-notice behaviour); otherwise it queues FIFO.
  A consecutive repeat of the text already showing or last queued
  is dropped (it adds nothing). The queue is capped at
  NOTICE_QUEUE_MAX = 4 pending; overflow sheds the OLDEST pending
  entry, never the one on screen.
- The three expiry sites in update() (secret scene, SRO interior,
  main step) now call one `expireNotice()`: when the showing
  notice's time is up it retires and the next queued notice is
  promoted with its own full duration. Content, wording, durations,
  draw position and panel are untouched — only the contention is
  gone. Dialogue, floaters and the slotted top stack were audited
  and already disciplined (WO-17 slots; floaters are world-space
  and capped) — not touched.

Proof (same driver, same burst on both builds — four real notify
paths fired in one tick: Spray.start, V1.togglePause ×2,
Spray.start; state sampled for 20 s):

- BEFORE: after each burst step the showing notice was already the
  newest text — "Paused." and "Back to poor decisions." were visible
  for zero frames; only the last text ("No wall close enough…") ever
  displayed, then nothing. shots/before/burst-1-t0.6s.png.
- AFTER: the first notice holds the screen while the queue grows
  0→1→2; the fourth call (same text as the one showing) is dropped
  by the consecutive-repeat rule. Samples then walk the queue in
  arrival order, one at a time, each for its full duration:
  "No wall close enough…" (q2) → "Paused." (q1) → "Back to poor
  decisions." (q0). shots/after/burst-3-t9s.png still shows the
  FIRST notice holding at t9s — in the before build the slot was
  already empty by then and the middle texts never appeared at all.
  (Durations are game-time seconds; the sim's step rate stretches
  them against the wall clock on this VM — identically in both
  builds. The order and the one-at-a-time discipline are the claim.)

## Suites

Full tools sweep on the fixed tree: 182 pass / 1 fail of 183.
The one red is tools/dial_sheet_test.mjs (201/205): the dial-sheet
door does not yet reach DISPLAY_TEXT_DIALS — a registry the
HUD-readability lane added in ui.js in this same wave; their file,
their expectation to supersede, not this lane's change (no file of
this lane touches ui.js, credits.js or the dial sheet). Boot:
`node tools/boot_test.mjs` → BOOT OK. No expectation anywhere was
moved by this lane.

## Commit provenance (the shared-tree sweep, disclosed)

This lane's code delta — client/js/v1.js (noticeQueue init, queue
notify(), expireNotice(), the three call sites) and the
client/index.html #prompt line — was swept into the concurrent
HUD-readability lane's commit 94675e3 from the shared working tree
and stands at HEAD after that lane's forward-fix repair 78e7bb1.
Verified directly against HEAD (78e7bb1) before this receipt was
written: HEAD's notify/expireNotice block is byte-identical to this
lane's authored text, all three expireNotice() call sites present,
the old overwrite notify and old expiry lines absent, and HEAD's
index.html carries no id="prompt". The chronic shared-index disease
also staged a reversion of client/index.html (restoring #prompt and
#hud-bar) after those commits; repaired with `git restore --staged`
on exactly that path. This receipt is committed alone.

## Boundary

TEST-VERIFIED in-tree (scratch dist builds of the tree's client/,
phone viewport, real Chromium). Not deployed — the live bundle
still serves v13.1; this fix ships with the next bundle assembly.
OPERATIONALLY-VERIFIED waits on that deploy + Zack's phone.
