# PLAYTEST-MOBILE-CONTROLS — touch controls + chat numbers (phone playtest fix)

Zack, playing the live build on his phone (2026-11-24): *"How the fuck do
you sprint or do other shit on the cell phone controls"* and *"Can't pick
numbers in chat on the phone."* Both reproduced, diagnosed to root cause,
fixed at the true gaps, and proven embodied on a phone-shaped build.

## (a) Touch controls — the audit

The keyboard carries 13 actions (input.js): move (WASD/arrows), interact
(E), action (Space), journal/jobs (J), mute (M), **sprint (Shift)**, pause
(Esc), spray (G), color (C), finish (Enter), and dialogue choices 1–4
(digits). Every one has a live consumer (sprint: v1.js speed 255 vs 180;
spray/color/finish: v1-spray.js; pause: main.js togglePause).

The touch cluster had DOM buttons for only **four** of them — journal,
mute, interact, action — labelled with bare keyboard letters (`J`, `M`,
`E`, `ACT`) that teach a phone player nothing (and `J` even misleads: the
binding is the jobs board). **Sprint, pause, spray, color and finish had
no touch path at all.** The only teaching surface, the prompt line,
recited keyboard keys verbatim to phone players.

### The fix

- `client/index.html`: the cluster now carries all nine non-choice
  actions, each labelled in words with an aria-label — JOBS, MUTE,
  PAUSE, SPRAY, COLOR, DONE (finish), USE (interact), **RUN (sprint,
  hold)**, ACT. Sprint is a dedicated labelled button beside ACT, wired
  through the same `[data-action]` pointer pipeline as its siblings, so
  holding it reads through `Input.isDown('sprint')` exactly like Shift.
- `client/style.css`: the cluster is a 3×3 grid (board/sound/pause ·
  spray set · USE/RUN/ACT); the container is `pointer-events: none` with
  only the buttons taking taps, so the gaps between buttons stop
  swallowing canvas taps (see (b)).
- Prompts teach the controls the player has: `input.js` exports
  `touchControlsLikely()` (coarse-pointer / touch detection); ui.js's
  DEFAULT_PROMPT and v1.js's prompt lines name the touch buttons on a
  touch device ("Stick move · USE interact · ACT action · RUN sprint
  (hold) · JOBS board · PAUSE") and keep the keyboard text otherwise.
  The Mira prompt names USE/ACT on touch instead of E/Space.

## (b) Chat numbers — two stacked breaks

Dialogue option rows are canvas hit targets registered by ui.js in the
canvas's **internal 960×540** space. Picking one by tap was broken twice
over:

1. **Coordinate space.** input.js's canvas pointerdown handler passed
   raw CSS pixels (`clientX − rect.left`) to the registry. style.css
   scales the canvas element to the viewport — on a 390px-wide phone
   the display scale is ~2.46× — so a tap landed nowhere near the row
   it touched. (On a desktop window that happens to size the element
   to exactly 960 CSS px the spaces coincide, which is why it ever
   worked anywhere.)
2. **Overlay swallowing.** `#touch-controls` overlays the canvas;
   `#joystick-zone` (left 50%, bottom 75%, pointer-events auto) and
   the `#touch-buttons` container (pointer-events auto across its
   whole box) intercept pointerdown before it reaches the canvas.
   The dialogue box renders bottom-centre — its rows' left half sits
   under the joystick zone, so even a perfectly aimed tap started
   the joystick instead of picking the number.

### The fix (all in input.js, one input contract preserved)

- `canvasPointFromClient(canvas, clientX, clientY)` — the single
  client→canvas conversion (scales by `canvas.width / rect.width`),
  exported and used by the canvas pointerdown handler.
- A capture-phase window pointerdown router: a tap that lands on an
  overlay element is hit-tested in canvas space; if it is on a
  registered canvas target, the target wins (activate + stop
  propagation, so the joystick never claims it). Taps on real DOM
  controls (`[data-action]` buttons, the account panel, the start
  screen, the DOM menu) are never routed around, and taps that miss
  every target fall through untouched — joystick and buttons behave
  exactly as before.
- The style.css container change above removes the button-box half of
  the swallowing at the source.

## Proof

**Headless** — new suite `tools/mobile_controls_test.mjs`: **42/42**
(shell carries a word-labelled button per action, sprint included;
scaler math on the phone shape; canvas handler hit-tests in canvas
space; overlay router fires a choice over the joystick zone, leaves
real buttons and empty taps alone; RUN holds/releases sprint through
the shared pipeline).

**Embodied** — scratch dist assembled from the fixed client/ by the
standing copy method (Build-Id `skidz-bundle-mobile-controls-0137064df3ef`,
inventory sha256 `0137064df3ef9ad73f6274634f957860b8b841573cba73c35389af0b2bde69c9`),
real Chromium (headless shell), phone viewport 390×844, touch enabled;
driver + screenshots in `~/workspace/skidz-mobile-controls-scratch/`
(`proof.mjs`, `controls.png`, `dialogue-before.png`, `dialogue-after.png`):
**14/14**.

- The cluster renders on the phone shape: 9 word-labelled buttons,
  every one ≥44px (58×58, ACT 68×68); the prompt line reads the touch
  text.
- Sprint by touch (CDP multitouch: joystick at full deflection, second
  touch holding RUN): |v| **197 → 281 px/s** — ratio 1.426 against the
  dial ratio 255/180 = 1.417. Both modes read ~1.10× the bare dial (a
  uniform game-side factor, identical with and without RUN); the
  sprint delta is the dial's own. Joystick-only travel stays at walk.
- Chat numbers: a dealer's conversation open (node `approach`, 3
  numbered options); a real touchscreen tap at x=98 — the left part
  of option row 1, which renders **under the joystick zone** — picked
  the option: the dialogue advanced `approach → wares`, and the
  player moved **0px** (no joystick theft).

**Suites re-run green:** boot (BOOT OK) · wo_x04_a11y · dialogue_ui
39/39 · dialogue_box_loop 24/24 · dialogue 76/76 · dialogue_loop 25/25 ·
hud_layout 1269/1269 · start_screen 24/24 · mobile_controls 42/42.
No expectation was superseded: no prior suite pinned the old button
set, the unscaled tap math, or the keyboard-only prompt on touch.

## Commit shape (shared-tree disclosure)

This batch's sibling lanes are mid-flight in the same files. This
lane's commit carries, via temporary index with its hunks replayed
onto HEAD: `client/js/input.js` (wholly this lane), the prompt/import
hunks of `client/js/ui.js`, the button hunk of `client/index.html`,
the touch-cluster hunk of `client/style.css`, the new suite, and this
receipt. The ui.js/index.html/style.css working trees ALSO carry the
HUD-readability lane's in-flight hunks (minimap growth, display-fit
text boost, dead #hud-bar removal) — not booked here; that lane lands
them under its own receipt. This lane's `client/js/v1.js` prompt hunks
were swept into HEAD by the soundtrack-removal commit `96f1800`,
which disclosed the sweep-in in its commit message; v1.js is
therefore not in this commit (its diff to HEAD is empty).

Boundary: TEST-VERIFIED in-tree + embodied on a scratch phone-shaped
build. Not deployed — the live bundle still ships the old cluster
until the next integration deploy. `client/v1-test-dom.html` is a
saved test-output artifact, not a shell mirror, and was not touched.
