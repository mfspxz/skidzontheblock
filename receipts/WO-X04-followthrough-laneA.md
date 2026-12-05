# WO-X04 FOLLOW-THROUGH — REFLOW + CANVAS HIT TARGETS (Lane A, Wave 4, Unit 1)

Closes the two limits stated in receipts/WO-X04-laneA.md:
"layout positions do not yet reflow" and "canvas-drawn prompts
have no hit targets yet". Scope held: client/js/ui.js +
client/js/input.js only; main.js / map.js untouched.

## (a) Layout reflow (ui.js)

- The HUD is now a FLOW LAYOUT. drawHUD builds items (cash,
  product, clock, global rep, 4 stat blocks, 3 faction rep
  tags), each knowing its content box; a layout pass places
  them left→right and wraps to a fresh row at the right edge.
  The HUD background grows with the rows — at 1.6× text scale
  the HUD is taller than the shipped 66 px and nothing is
  pushed off-canvas. Stat bars scale with the text dial.
- New A11Y_DIALS (G3): charWidthRatio 0.62 (conservative
  monospace width estimate, layout only), layoutGapPx 14,
  layoutRowGapPx 6, panelMarginPx 16, promptMaxLines 2.
  NOTE for the dial-sheet owner: DIAL-SHEET.md needs these
  five added to the A11Y_DIALS addendum.
- Panels reflow too: drawPanel widens until the scaled title
  fits (est. width + 64) and grows taller as the title font
  grows, clamped inside panelMarginPx of the canvas edges.
  Menu body lines wrap to the panel width via drawMenuLine.
- The prompt wraps to at most promptMaxLines lines; its box
  is sized from the widest wrapped line.
- Layout probe surface: every placed box is recorded —
  UI.getLayoutBoxes() returns [{ id, x, y, w, h }] for the
  last draw (hud, each HUD item, minimap, prompt, panel,
  panel-title, menu lines).

## (b) Canvas hit targets (input.js + ui.js)

- input.js gains a hit-target registry: registerHitTarget
  grows the source rect symmetrically to at least
  INPUT_DIALS.touchTargetMinPx (44) in both dimensions and
  clamps it inside optional bounds; hitTestTargets /
  activateHitTarget / unregisterHitTarget / clearHitTargets /
  getHitTargets are exported and also on the Input object.
- A canvas pointerdown listener (bound to #game at module
  load, same pattern as the joystick) routes taps through
  activateHitTarget, which press+releases the target's
  action through the shared press pipeline — a tap is
  exactly one isPressed(), never a hold.
- ui.js: showPrompt(text, action) — when an action is named,
  drawPrompt registers its box as the 'prompt' hit target
  every draw; a prompt with no action, or no prompt,
  unregisters it. The menu/select primary action lines
  register as 'menu-action' → 'action', so "Press ACTION to
  start" is tappable, not just readable.

## Acceptance — tools/wo_x04_a11y_test.mjs, 56 checks, ALL PASS

- All 39 Wave-3 checks still pass (dial, scaling, faction
  coding, HUD wiring).
- Layout probe: at 1× and at 1.6× (menu open) every recorded
  box lies inside the 960×540 canvas; at 1.6× the panel
  exists, the scaled title box fits inside the panel box,
  and the HUD box is taller than the shipped 66 px.
- Hit targets: a 20×12 rect registers at ≥44×44 and still
  covers its source centre; a miss returns null; activation
  fires exactly one press and no hold; unregister removes.
  Wired path: UI.showPrompt('E — talk to the lookout',
  'interact') + UI.draw → a 'prompt' target ≥44 px exists;
  tapping its centre makes Input.isPressed('interact')
  true; clearing the prompt removes the target.
- boot_test BOOT OK (180 frames, zero throws).

## Chance doctrine

No randomness touched. Deterministic layout + registry only.

## G4 manual section (draft — accessibility chapter addendum)

At large text sizes the HUD wraps onto extra rows and menu
panels grow to fit their titles — text never runs off the
screen. Prompts drawn on the canvas are buttons too: any
prompt that names an action can be tapped, and its tap area
is at least 44 px even when the drawn box is smaller.
