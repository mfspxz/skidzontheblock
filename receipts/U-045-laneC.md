# U-045 DIALOGUE UI WITH OFFLINE FALLBACK — Lane C, Wave 19, Unit 1

Status: DONE — built, tested, signed, committed.
tools/dialogue_ui_test.mjs: **39 checks, ALL PASS** (new
suite). Regressions at unit end: dialogue 73/73;
credits 65/65 (was 63 — +2 for the door wiring below);
zone_ui 27/27; wo_x04_a11y OK; bus 40/40; boot OK.

Package line: files client/js/ui.js, client/js/input.js,
client/data/dialogue-street.json; deps U-041. Test:
"Dialogue box renders with spray-paint aesthetic,
persists through offline mode, shows attribution for
OSM-derived street names." All three clauses proven
against a REAL engine session (dealer-approach, below).

## 1. What shipped

**The box (client/js/ui.js).** A conversation surface
for the U-041 engine's node views, in the UI's standing
disciplines (scaled fonts, flow layout, recorded layout
boxes, PALETTE-only colours):

- Host surface, mirroring setZoneFeed: `UI.setDialogue
  View(view)` / `getDialogueView`, `UI.setDialogue
  Offline(bool)`, `UI.setDialogueChoiceHandler(fn)`
  (also settable via `UI.init({ dialogueChoiceHandler })`),
  `UI.getDialogueDials()`, `UI.getDialogueAttribution()`.
  The view is module state set ONCE — it persists across
  frames until the host advances or clears it. That
  persistence is the offline clause's mechanism at this
  layer: rendering waits on nothing but the view.
- Render: speaker (bank role, stencil-cased, cash
  yellow), the resolved line wrapped through the
  existing wrapText discipline, numbered options, and
  the attribution footer. Drawn in UI.draw between the
  prompt and the menus.
- Spray-paint aesthetic: drawPanel's graffiti print
  (hard offset shadows — pink low-right, green
  high-left, no blur) plus drips under the top rule.
  The drips are DEALT from the words: `dealDrips()`
  FNV-1a-hashes speaker + text and derives count,
  positions, lengths deterministically — same line,
  same drips, every redraw, every machine. Decoration,
  never an outcome; no Math.random exists in ui.js
  (suite-grepped). CHANCE DOCTRINE not engaged.
- Offline: the engine and bank are local data, so the
  box's native state IS offline-capable; when the host
  flags it, the box LABELS the state — an "OFFLINE —
  LOCAL WORDS" tag on the box (RFC-001 C3: fallbacks
  are named, never silent). The suite proves the same
  view renders identically flagged, attribution and
  all, and that choices still route offline.
- Choices: `UI.update` polls choice1..choice4 while a
  view with options is up and calls the host handler
  with the option's id (the UI routes input; the host
  owns the engine — the U-041 hookup shape). The suite
  walks dealer-approach end to end through the box:
  tap → 'holding' → wares; Digit2 → 'pass' → brush-off
  renders, session ends on the real bus (record
  payload reason 'node-end').

**Choice input (client/js/input.js).** Digit1..Digit4
and Numpad1..Numpad4 now map to actions choice1..
choice4 (ACTION_NAMES extended). The box's option rows
register canvas hit targets under the SAME action
names — one choice contract, two surfaces.

**A found-and-fixed defect (in this unit, named):**
the first cut let input.js grow 18px option rows to
the 44px touch dial, and the grown rects overlapped
the next row — a tap on row 1's centre hit row 2's
target and chose the wrong option. Fix at the design
level, not the hit-test: option rows are now REAL
touch rows, `optionRowH = max(optionPx + rowGapPx,
INPUT_DIALS.touchTargetMinPx)`, so a target never
outgrows its row. The suite's tap assertion pins it.

**Attribution (bank + dialogue.js).** dialogue-
street.json gains a top-level `attribution` record
(text names OpenStreetMap, the ODbL licence, and
openstreetmap.org/copyright; note records why it
travels with the conversation: zone ids and street
names resolve against the compiled twin). dialogue.js
re-exports it as DIALOGUE_ATTRIBUTION — one line, so
the JSON stays the single source; ui.js imports it
from there (a view may override via `view.attribution`).
The box renders it as the footer on every view.

**Dials + door.** New registry DIALOGUE_UI_DIALS on
ui.js (namePx 13, textPx 13, optionPx 12, attribution
Px 9, tagPx 9, padPx 12, rowGapPx 6, bottomPx 24,
maxWidthPx 640, maxTextLines 3, dripMax 7,
dripLenMaxPx 14) — wired into credits.js DIAL_
REGISTRIES as `dialogueUi` IN THIS UNIT (the
ZONE_UI_DIALS precedent: a registry is doored by the
unit that creates it), with credits_test extended:
sorted key list (39 keys) + identity + snapshot
assertions at shipped values (maxWidthPx 640,
dripMax 7). FOR LANE A: the sheet now lags one
registry — DIALOGUE_UI_DIALS is in the tree and at
the door but not yet sheeted; the checker's
EXPECTED_MISSING gains exactly that name until the
next flip (the PARTY/FEDERATION bell, rung again).

## 2. The conditionals (Wave 19 units 2 + 3) — NOT RUN

- **Unit 2 (U-043 v1-entities hookup): NOT WIRED —
  receipts/INTEGRATION-S3.md is not committed** (not
  in git, not on disk at wave start; S3 work is still
  landing piecemeal — cf. 59cefde). v1-entities.js
  untouched. The §3 spec in receipts/U-043-U-044-
  laneC.md stands as the wiring order when the file
  frees.
- **Unit 3 (federation door wiring): NOT WIRED —
  client/js/systems/federation.js is not committed**
  (on disk untracked, Lane B WO-402 in flight).
  FEDERATION_DIALS stays the sheet's named gap under
  the proposed key `federation` (DIALS5 §3). The
  door's missing list after this wave: EMPTY for
  committed modules (dialogueUi joined above);
  federation joins it the same way when Lane B's
  module commits.

## 3. G4 manual section (draft)

§THE BOX (U-045). How: when somebody talks, the block
answers in a box at the bottom of the screen — the
speaker's name stencilled in yellow, the line itself,
your numbered answers, and a small credit at the
bottom naming OpenStreetMap. The box is painted, not
printed: hard shadows dropped pink and green like the
menus, and drips under the top edge that come from
the words themselves — the same sentence deals the
same drips every time, because the paint is a hash of
what was said. Why a box at all: because a conversation
is a place you stand in, not a subtitle — it has to
hold still while you decide, survive the network
dying (the words were never on the network; the bank
is in the bundle and the engine is local, so offline
changes nothing but the label that says so), and it
has to carry its attribution, because the street names
in those lines are real streets taken from
OpenStreetMap's survey of the actual corner, and the
licence rides with the words, not just the map. Your
answers are real buttons: number keys or a thumb, and
the rows are honestly thumb-sized — a target that
outgrows its row would let a tap choose the
neighbour's answer, so the rows themselves are built
to the touch size. ELI25: talk happens in a painted
box that stays put, works with the internet dead,
credits the mapmakers in the corner, and never lets
your finger pick the wrong reply by accident.

## 4. Boundaries

- main.js untouched (the host wiring — setDialogueView
  from dialogue-node events, the choice handler calling
  engine.choose — is the integration surface, shaped
  exactly like the zone feed's: UI.init options +
  setters; the suite plays the host's part).
- v1.js / v1-entities.js untouched (Unit 2's condition,
  above). dial_sheet files untouched (Lane A's flip
  names DIALOGUE_UI_DIALS next).
- tools/dialogue_ui_test.mjs is unlisted in the
  regression manifest — the guard will name it for
  Lane D, the designed posture.
