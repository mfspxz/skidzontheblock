# WO-X04 — ACCESSIBILITY + MOBILE FOUNDATIONS (Lane A, Wave 3, Unit 2)

Dev plan WO-X04: touch controls, text scaling, colour-blind-
safe faction coding (never colour-only). Foundations scope
per brief: ui.js + input.js only; main.js / map.js untouched
(integration is the coordinator's).

## Built

### client/js/input.js
- `INPUT_DIALS` (exported): joystickDeadzone 0.15 (the old
  module constant, now a dial — updateJoystick reads it at
  call time), touchTargetMinPx 44 (WCAG 2.5.8 AA floor).
  This is the client's single touch-target dial.
- `meetsTouchTarget(w, h, dials)` — pure check.
- `applyTouchTargets(elements, dials)` — grows any element
  under the dial via min-width/min-height styles; applied at
  bind time to every [data-action] button and the joystick
  zone. The Input contract (getMoveVector / isPressed /
  isDown / getHoldTime) is unchanged.

### client/js/ui.js
- `A11Y_DIALS` (exported): textScale 1, textScaleMin 0.8,
  textScaleMax 1.6, touchTargetMinPx mirrored from
  INPUT_DIALS (single source).
- `setTextScale()` clamps to the dial range; non-numeric
  input falls back to the shipped value. `scaledFontPx()`
  rounds scaled sizes. Every ctx.font assignment in the
  module (11 sites: HUD, minimap, prompt, panel, menus) now
  goes through the internal `font()` helper — no unscaled
  shipped size survives at 1.5× (test-asserted).
- `FACTION_CODING` (exported): all 7 factions the client
  names — jam tribes rock/down/side and spec §3.3 DEALERS /
  OUTREACH / SECURITY / LAW — each with label + distinct
  glyph (▲▼●◆✚■★) + distinct canvas shape (triangle-up,
  triangle-down, circle, diamond, cross, square, star) +
  Okabe–Ito colourblind-safe colour. Coding is triple-redundant:
  no faction is ever carried by colour alone.
- `factionTag(id)` — glyph + label text form; the HUD rep
  row now renders tags in faction colours (was: plain labels
  in muted grey).
- `drawFactionMarker(ctx, id, x, y, size)` — canvas shape
  form for world/HUD markers; unknown id draws nothing and
  returns false.
- UI export gains setTextScale / getTextScale /
  scaledFontPx / factionTag / factionCoding /
  drawFactionMarker / getA11yDials.

### docs/DIAL-SHEET.md
Addendum section: A11Y_DIALS + INPUT_DIALS (the sheet stays
complete against the exported-registry grep).

## Acceptance — tools/wo_x04_a11y_test.mjs, 39 checks, ALL PASS

- Touch: dial is 44; 44×44 passes, 43 wide fails, short
  fails; custom dial respected; applyTouchTargets grows
  only the undersized fake element and sets 44px min sizes.
- Scaling: identity at 1; 1.5× rounds (13→20, 10→15, 12→18);
  clamps at min/max dials; junk input falls back.
- Coding: 7 factions; glyph/shape/colour all pairwise
  distinct; tags pair glyph with label; every marker draws
  a measurably different op stream; unknown faction draws
  nothing.
- HUD wiring (recording ctx, real UI.draw): shipped sizes
  at scale 1; rep row texts carry ▲ ROCK / ▼ DOWN / ● SIDE;
  at 1.5× all fonts scale and no unscaled size survives.
- boot_test BOOT OK after every change (180 frames, zero
  throws).

## Known limits (foundations, stated plainly)

- Text scales; HUD layout positions do not yet reflow —
  at 1.6× the longest menu titles can crowd the panel.
  Layout reflow is a follow-up unit, not claimed here.
- Touch targets are enforced on the DOM buttons input.js
  binds (index.html owns their markup); canvas-drawn
  prompts have no hit targets yet — that is WO-X04's
  remaining surface for whoever wires canvas hit-testing.
- Faction markers exist as a helper + HUD text tags; world
  rendering of markers (NPC heads, stall signs) is wiring
  for the coordinator / owning lanes.

## G4 manual section (draft — accessibility chapter)

WO-X04 accessibility: text size is a dial (UI.setTextScale,
0.8–1.6×, default 1) applied to every HUD font. Factions are
coded three ways at once — colour (Okabe–Ito safe palette),
glyph, and label in text; shape markers on canvas — so no
information rides on colour alone. Touch targets are at
least 44 px (INPUT_DIALS.touchTargetMinPx), enforced on
every action button and the joystick zone at bind time.

## Chance doctrine

No randomness touched. Deterministic helpers only.
