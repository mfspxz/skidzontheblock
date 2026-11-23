# RECEIPT — U-013 BUFF CREW PASS (Lane C)

Date: 2026-11-23 · Builder: Lane C subagent · Status: DONE (local/offline half)
Queue U-013 = brainstorm doc's "U-011 BUFF CREW PASS (brainstorm
#7, #41)" — numbering per FACTORY-QUEUE renumbering. Spec §5.4
(the walls), §9.2 (the crew), §4.3 (template-note grammar).

## Built

- `client/js/buff.js` (new) — built ALONGSIDE v1-spray.js, which
  is NOT edited. The baseline spray model is strokes grouped by
  wall id ({color, points}); buff.js is the registry layer over
  that shape:
  - `createPieceStore` — a piece is a signed stroke set on a
    surface: {id, surfaceId (= baseline wall/building id), zone,
    strokes, drips, authorId, at, precipMm, buffed, buffedAt,
    buffedBy}. Registration computes the drip pass from the
    precipitation at signing — the streaked version is what's
    signed (#41).
  - `dripStrokes` — the rain-drip pass: deterministic in the
    stroke geometry (stable per-point variation hashed from the
    point itself), length scaled by live precipitation (dials
    dripPxPerMm / dripMaxPx), sources every Nth point. 0 mm →
    no drips.
  - `BUFF_CREW` — the named dawn crew (§9.2): Doreen (foreman,
    leaves notes), Pete (roller), Alba (bucket), Mik (ladder —
    secretly paints). Crew state persists (`createBuffCrewStore`:
    buffsTotal, per-member counts, notesStarted).
  - `runDawnBuff` — one dawn pass: `dawnRoute` orders live
    pieces zone-by-zone, oldest first; the crew buffs up to the
    operator buff-rate dial (buffsPerDawn); each buff pays the
    author §5.4 longevity rep (0.25/h, dial-capped at 10). Once
    the crew's lifetime buffs cross the grievance-threshold
    dial, the foreman rates every destroyed piece with a
    template note delivered into the author's notebook
    (`deliverNote` → account.notes, grown on old saves). The
    secret painter, on a chance dial, answers the first buffed
    wall with a tiny live piece of his own (#7).
  - `NOTE_GRAMMAR` + `composeBuffNote` — three fixed phrase
    parts (opener / verdict / closer, incl. #7's "SORRY / IT WAS
    BEAUTIFUL"); the grammar cannot encode anything else (§4.3).
  - `drawPiece` — renders a live piece (strokes + signed drips)
    in v1-spray's world-draw style; buffed pieces don't render.
  - ALL numbers in `BUFF_DIALS` (G3; buff rate is the §8.1
    operator dial).

## Acceptance — proven headless

`node tools/buff_test.mjs` → 25 checks, ALL PASS (exit 0). The
unit's acceptance verbatim:
- "A buffed piece leaves the crew's note in the author's
  notebook" — dawn pass over 3 pieces: notes land on the author
  account, kind 'buff-note', from the foreman, naming the
  destroyed piece, grammar-closed text.
- "Drip rendering differs rain vs dry on the same stroke
  fixture" — the same FIXTURE stroke registered at 0 mm vs
  30 mm: recorded canvas call streams differ; the storm piece
  draws drip tails, the dry piece none; the pass is
  deterministic, so the signed streaked version reproduces.
Plus: buffs stop at the operator rate; longevity rep pays
exactly and caps; before the grievance threshold the crew
buffs in silence; the secret painter fires only on his chance;
route order is zone-then-age over the whole live registry.

Regression: `node tools/boot_test.mjs` BOOT OK (180 frames,
zero throws); `node tools/stain_test.mjs` 38 ALL PASS;
`node tools/sleep_test.mjs` 21 ALL PASS.

## Wiring notes (for the main.js owner — NOT done here by design)

1. Piece registration: v1-spray's `Spray.finish()` currently
   pushes {color, points} into its strokes map with no author
   or timestamp. When a piece finishes, ALSO call
   `pieceStore.register({surfaceId: wall.id, zone, strokes:
   finishedStrokes, authorId, at: now, precipMm:
   weatherState.precipitation})` — weather.js (Lane A) carries
   `precipitation` in mm; that value is what signs the drips.
   Until registration exists, the registry only holds pieces
   registered by tests/other systems.
2. Dawn trigger: at the 07:00 day break (WO-008's curve), call
   `runDawnBuff({pieceStore, crewStore, accountsById, at, rng})`
   and surface `result.notes` as notebook arrivals (§5.5) and
   `result.secretPiece` as a normal live piece. Accounts map:
   authorId → the stain.js account record (rep + notes live
   there; `saveAccount` after the pass).
3. Rendering: draw live registry pieces with
   `drawPiece(ctx, piece, camera)` in the world pass where
   `Spray.drawWorld` runs; a buffed piece disappears from both.
   The baseline strokes map and the registry converge in
   WO-106 (walls) — the registry is the authority from there.
4. Deps named in the unit: U-006 walls (registry shape is
   ready for it; surface ids adopt the baseline wall ids) and
   the weather feed (wired via precipMm injection, above).

## G4 manual section (draft — for the docs/manual owner to place)

SKIDZ MANUAL §THE BUFF (local): Every dawn the city sends its
saddest crew to paint your work back into the wall. They work
in order, they only have so much beige in the truck, and a
piece that survives the nights earns its author a little name
for every hour it stood. Buff enough pieces and their foreman,
Doreen, starts leaving notes in your notebook rating what she
destroyed — sorry, it was beautiful, paint again. Rain is a
co-author: paint laid in a storm streaks as it dries, and the
streaked version is the one that's yours. ELI25: the wall
belongs to everyone in turns, the crew are people too, and one
of them is definitely painting on the side.

## Gates

G1 RFC-001 invariants: offline-first (C3); no network scope —
the zone-store half is WO-106's. G2: zero polling — the dawn
pass is one event at the day break. G3: every number is a dial
in BUFF_DIALS. G4: code + tests here; manual section above.
