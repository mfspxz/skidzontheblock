# PLAYTEST-CAMERA-ROADS — camera zoom-out + road/sideways diagnosis

Zack's phone playtest of the live build (2026-11-24): (a) "map should
be zoomed out a bit"; (b) "fucking constantly moving sideways" and
"roads are dumb and tiny". What he praised in the same message — the
shapes of everything — is the dealt geometry; it does not move, and
nothing in this lane re-deals map geometry, corners, or buildings.

Verification boundary: TEST-VERIFIED in-tree. NOT deployed; no dist/
committed. Proof builds were assembled on scratch disk from committed
HEAD (2c9d7be) — before = HEAD's client as shipped, after = HEAD +
this lane's map.js/main.js — and run at a phone viewport (390×844) in
the headless shell. Building scratch from the working tree was tried
first and discarded: sibling lanes' in-flight files (a broken audio
edit) contaminated the copy. Scratch: ~/workspace/skidz-camera-scratch/.

## (a) Zoom — FIXED, at the dial

There was no zoom mechanism to adjust: the camera was a fixed literal
960×540 world-px view (30.0 × 16.9 m at the frame's 32 px/m), the
canvas backing is 960×540, and no player-facing zoom control exists
anywhere in the client (the default view was the only view).

Change (smallest that shows meaningfully more world):
- `client/js/map.js`: MAP_RENDER_DIALS gains `viewWidthPx: 1200` and
  `viewHeightPx: 675` (37.5 × 21.1 m, 16:9 like the canvas); the
  camera literal now reads the dials. The keys went into the existing
  MAP_RENDER_DIALS — already sheeted and doored as `mapRender` —
  because dial_sheet_test enforces full registry closure; a new
  registry would have failed the sheet/door checks for no benefit.
- `client/js/main.js` draw(): one scale at the world-pass seam,
  `viewScale = canvas.width / camera.width` (= 0.8), wrapping every
  world-space pass; screen-space passes (Juice.drawScreen, HUD,
  status lines) stay unscaled. UI.drawLighting now receives the
  camera's dims instead of the canvas's — it fills the view and pools
  lamps at world-minus-camera, so under the scale it must work in
  view units or the night overlay would leave an unlit strip.
- `docs/DIAL-SHEET.md`: MAP_RENDER_DIALS snapshot re-captured
  (`{"cullMarginPx":0,"viewHeightPx":675,"viewWidthPx":1200}`) + the
  two dial rows documented. This is the DIALS8 precedent: expectations
  superseded in place only where the fix legitimately moves them.

## (b1) Roads — measured honest; no geometry or render-width change

Dealt widths (map.js AVENUE_SPECS / CROSS_SPECS): avenues and cross
streets 8 m of asphalt; arterials (Hastings, Main, Clark,
Prior/Terminal) 10 m. drawRoad renders the FULL dealt width plus a
1.5 m sidewalk band each side (352 px total for an avenue, 416 px for
an arterial). Render width == data width: roads are not under-width
in the data or in the render layer.

The "tiny" read is the phone squeeze of the whole view: 960 world px
letterboxed onto a 390 CSS px-wide portrait screen is a 0.406 scale,
so a 10 m arterial landed at ~130 CSS px and the 64 px (2 m) player
at ~26 CSS px. Honest trade, stated plainly: the zoom-out Zack asked
for makes any single road narrower on screen (~104 CSS px for an
arterial) and buys context instead — more street, more crossings,
more of the block in frame. That is the fix he ordered; no road
geometry was widened to fake it.

## (b2) Sideways — no axis defect exists; no mapping change made

Checked at every seam: input.js's joystick maps screen axes straight
to touchMove (fixed-base stick, bottom-left); player moveX→vx,
moveY→vy directly; the camera is a centred follow with no rotation
and no offset; there is no CSS transform on #game (the one transform
in style.css is a HUD tilt); the player figure is front-facing for
all facings. Anchor arithmetic also checks: projectLon(-123.09998) /
projectLat(49.28151) at 32 px/m from the frame origin lands exactly
on the binding Main×Hastings anchor (162586, 137111).

Probe proof (keyboard holds, 2.4 s, positions read from the live
game object; magnitudes vary with headless frame rate, direction is
the claim):
- Before build, walked session at Cambie×Hastings: up (0, −190),
  right (+167, 0), down (0, +217).
- Before build, seeded at the anchor: up (0, −255), right (+160, 0).
- After build, seeded at the anchor: up (0, −153), right (+137, 0).
- After build, seeded at Cambie×Hastings: up (0, −363), right (+419, 0).
Every cardinal push produced pure-axis displacement — zero lateral
drift on every sample, both builds. Push-up is along-street motion
(Main runs north–south through the anchor; Hastings east–west).

The feel Zack reported has two honest contributors, neither a defect
to patch: the analog stick has a 0.15 deadzone and no axis snap, so a
thumb pushing "mostly up" walks a long diagonal and slides laterally
across the street; and at the old tight view the world streamed past
fast enough to read as drift. The zoom-out reduces the second. The
first is a control-tuning question, not a mapping bug — inventing an
axis "fix" would have broken a correct mapping.

## Proof — screenshots (scratch, phone viewport 390×844)

- Cambie×Hastings (154606, 137102), before vs after
  (cambie-before.png / cambie-after.png in the scratch dir): the
  after frame shows five Hastings lamp pools where the before shows
  three, the cross street reads at the top of frame, and the
  building mass at left shrinks from half the frame to a third —
  the wider 37.5 × 21.1 m view, same dealt geometry.
- Main×Hastings anchor (162586, 137111), before vs after
  (anchor-before.png / anchor-after.png): same widening (an extra
  lamp pool and a building edge enter the frame at right).
- Observation, recorded not chased: in a seeded-save boot the anchor
  screenshots render washed out (uniform pale field, lamp pools
  visible) in BOTH builds identically, while Cambie renders clean in
  both, and a recording-ctx probe of Map.drawGround at the anchor
  shows the ground pass itself drawing 92.6% asphalt there. The wash
  is pre-existing, location-bound, identical before/after, and not
  one of the three complaints in this lane's brief; it is flagged
  here as a fact for whoever owns that layer.

## Suites (working tree, after the fix)

boot OK (180 frames, no throw) · dial_test 50/50 · dial_sheet_test
206/206 (during the lane it briefly read 201/205 with all four
failures inside the HUD lane's then-uncommitted DISPLAY_TEXT_DIALS
registry; that lane has since closed it, and MAP_RENDER_DIALS's own
snapshot checks passed throughout) · map_render_test 18/18 ·
lighting_test 22/22 · live_defects_test 16/16 · credits_test 91/91 ·
spawn_traffic_test 52/52 · stale_traffic_test 10/10.

## Files

client/js/map.js · client/js/main.js · docs/DIAL-SHEET.md · this
receipt. Signed with pl wsign; committed selectively (temporary
index, only these paths).
