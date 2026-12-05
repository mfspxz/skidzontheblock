# JOURNAL-PANEL-FIT — pause/journal panels fit the 390px phone viewport

**Boundary: TEST-VERIFIED.** Proven in node with an honest measuring ctx
(the hud_layout_test convention: monospace 0.6em/char, bold 1.04x) driving
the real `client/js/ui.js`. An embodied phone check is Zack's next play
report — not claimed here. Not deployed; rides the next bundle.

## The remainder

Named in receipts/PLAYTEST-JOURNAL-FIX.md ("Phone-width panel fit"): at
390 px the pause/journal panels render wider than the viewport — title
and account line clip at the edges in the embodied screenshots. The
surfaces open and operate; the fit was the defect.

## Reproduction (measured at HEAD 724ec5d, before the fix)

The panels are canvas-drawn by `drawPanel` in `client/js/ui.js` on the
fixed 960×540 backing store; CSS displays the canvas at the phone's
width, so at 390 CSS px the display-fit boost is 2
(`refreshDisplayBoost`: min(2, 960/390)) and every scaled font doubles.

- **Panel rect itself: inside the viewport.** `drawPanel` already caps
  panelW at `width − panelMarginPx×2` = 928 canvas px → displayed
  377.0 CSS px, 6.5 CSS px margins per side.
- **The panel title: wider than the viewport, wider than the glass.**
  The title is drawn at the full scaled size regardless of the capped
  panel. Pause title 'PAUSED — EVEN THE PIGEONS ARE WAITING' (37 chars):
  estimated measure 1101.1 canvas px; recorded `panel-title` box spans
  [−70.6, 1030.6]; honest glyph extent spans [−74.1, 1034.1] — **74.1
  canvas px = 30.1 CSS px past each canvas edge**; displayed title
  width 447.3 CSS px against a 390 CSS px viewport. That is the clip
  the playtest screenshots show.
- Journal surface at HEAD: panel 570 canvas px → 231.6 CSS px, title
  fits, no text overflow — the journal rides the same `drawPanel`, so
  the shared fix covers it; its numbers are pinned by the gate below so
  it cannot regress into the pause's failure mode.

Reproduction harness: `~/workspace/skidz-journalfit-scratch/repro.mjs`
(scratch, not committed).

## The fix (smallest targeted change, geometry only)

`client/js/ui.js`, `drawPanel` only. When the scaled title's measure
outruns the capped panel (`titleW > panelW − 64`), the title draws at
the largest size whose measure fits the panel's own title allowance —
the same 64px the panel's widen rule grants (`panelW − 64`):

- `titleDrawPx = max(1, floor(titlePx × (panelW − 64) / titleW))`,
  `titleDrawW` re-measured at that size with the module's own estimator.
- The drawn font and the recorded `panel-title` box use the fitted
  size; **the panel's geometry is untouched** (panelW/panelH rules
  unchanged — panelH still reflows off the unfitted title size, so no
  row moves). Content, layout order, colours, face and weight are
  unchanged; no other surface's code is touched.
- When the title fits — every desktop case and every other menu title
  at boost — the fit factor is exactly 1 and the dealt font string is
  byte-identical to before (`bold ${scaledFontPx(24)}px monospace`).

After the fix, phone shape: pause title box [55.6, 904.4] canvas px —
inside the panel [16, 944]; displayed title 344.8 CSS px ≤ 390; no
drawn text crosses the canvas edge. Desktop shape: pause panel 614.6
(the pre-fix title-widened width), journal panel 570 (PANEL_WIDTH),
title at 'bold 24px monospace' — identical to pre-fix, measured.

## Proof

- **New gate `tools/panel_phone_fit_test.mjs`: 20/20 PASS** on the
  fixed tree — phone shape: panel + title boxes resolve to ≤ 390 CSS
  px displayed, title box inside the panel box, no recorded layout box
  leaves the canvas, no drawn text clips, for both pause and journal;
  desktop shape: boost exactly 1, pre-fix panel widths preserved,
  shipped title size preserved.
- **The gate FAILS on the pre-fix code** (verified both directions):
  run against `git show HEAD:client/js/ui.js` in a scratch tree it
  exits 1 with exactly the four pause-title checks red (title
  displayed 447.3 CSS px; title box [−70.6, 1030.6] vs panel
  [16, 944]; panel-title leaves the canvas; title text clips).
- **Boot:** `node tools/boot_test.mjs` — BOOT OK.
- **Adjacent suites, all green:** wo_x04_a11y OK · hud_readability
  33/33 · hud_layout 1269/1269 · journal_open 14/14 · dialogue_ui OK ·
  credits 91/91 · mobile_controls 42/42.

## Out of scope, untouched (as briefed)

- The ui.js journal dead toggle branch — left exactly as found
  (settled-decision design call above lane level).
- The J-while-paused key behaviour — untouched (main.js is another
  lane's file besides; not read for edit, not modified).
- The OG-canon look — no restyle; geometry only.

## Files

- `client/js/ui.js` (drawPanel title fit; +ui.js.sig re-signed)
- `tools/panel_phone_fit_test.mjs` (new gate; +sig)
- `receipts/JOURNAL-PANEL-FIT.md` (this file; +sig)
