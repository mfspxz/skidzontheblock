# WO-20 — MANUALS THROUGHOUT (Wave C addendum)

**Lane:** Wave C, WO-20 (manual + artist's rationale, the brochure
layer). **Result: BUILT + TEST-VERIFIED in-tree. NOT wired** —
the addendum ships as data; the integration lane merges it into
the manual snapshot. Verification boundary: TEST-VERIFIED
(headless suite below). No claim that any entry renders in-game
yet.

## Delivered (NEW FILES ONLY — manuals.js untouched)

- `client/data/manuals-wave-c.json` — the Wave C catalogue:
  19 entries, each a section record in the exact shape
  `client/js/systems/manuals.js` serves from
  `client/data/manual-index.json` (`{id, part, title, level,
  shape, how, why, eli25, pointer, body}`, shape `root`, the
  three Law of Root layers carried verbatim in the body, source
  line opening the body). Declared part: `part-vi` — PART VI —
  WAVE C ADDENDUM. Format string: `skidz-manual-index/1`,
  identical to the shipped index.
- `tools/manuals_wavec_test.mjs` — **485 checks, ALL PASS.**

## The 19 entries

Systems (13): density · topography · pigs · charactergen/
Percyphon · waterfront/SeaBus · teamjerks (crews) · gender ·
sewers · washrooms · the dial (WO-19) · furniture (WO-16) ·
train yards (WO-6) · bathhouse.

RFC-004 §4 showcase (6, per brief): Noter/SupDox · Organelles ·
Proof Ledger · VanCan · PercyphonAI · Park Send Wreck — each
framed on §4's own "Demonstrated in SKIDZ" line, expanded only
with facts verified from this session's receipts.

## Grounding discipline (spot-checked by the suite)

Every entry was written against its system's own receipt/data,
read before writing: DENSITY.md (42 sources, Gastown counts,
DERIVED labelling), TOPOGRAPHY.md (HRDEM + AWS Terrain Tiles,
validation points), WAVE-B-PIGS-PERCY.md (16-pig roster,
jurisdiction law, the JS port's 6-persona / 768-slot golden
proof), WO2-WATERFRONT.md (GTFS feed 26SEP_20261120, 81/67/57
sailings, 12-minute crossing, 24 exception trips never dealt),
WO12-GENDER.md (no-target-parameter dealer, hour curve),
WO13-TEAMJERKS.md (5 crews, heat as a fold over history),
sewers.json (trunk 2.4 m @ 6.5 m, flow depths, verified
underground washrooms; pipes labelled fictionalised in the
data itself), dial.js's header (the documented exception;
three inputs only; source-scanning test), furniture.json
(OSM-node-id anchors), train-yards.json (notModelled list),
WO15-WASHROOMS.md (23 sites, need meter, witness receipt) and
bathhouse.json (door policy, F212 schedule sources) for the
two units that landed while this lane was writing.

## Honest boundaries, printed in the entries themselves

- **Two entries were rewritten mid-lane — the ground moved.**
  This lane's first pass grounded the bathhouse as [PREVIEW]
  (the WO13 receipt's scope note leaves it open) and the
  washrooms as placement-only (furniture.json's provenance
  assigns the system to WO-15). Before commit, `git status`
  showed both units landing concurrently: WO-15 (23 washrooms,
  dealt service state, the bodily system — receipts/
  WO15-WASHROOMS.md, 210 checks) and WO-13b the bathhouse
  (door policy + the real F212 Steam all-genders windows cited
  in client/data/bathhouse.json; this lane ran
  tools/bathhouse_test.mjs itself — 58 checks, 0 failures).
  Both entries were rewritten to the built facts and the
  suite's honesty checks now assert the built claims. Neither
  is wired into the loop yet, and both entries say so.
- **Unwired modules say so.** Pigs, charactergen, gender and
  waterfront entries each state their TEST-VERIFIED /
  not-yet-wired boundary, matching their receipts.
- **Sewers:** the entry repeats the data's own honesty split —
  washrooms verified, pipes fictionalised design on the real
  grid. WO-14's cryptid encounters are not claimed (no receipt
  in-tree proves them).

## Integration note

Merge path for the coordinator: fold `entries` into
`docs/manual/SKIDZ-MANUAL.md` as Part VI (or regenerate the
snapshot with the addendum as a source), re-run
`tools/manual_snapshot.mjs`, and manuals.js serves them with
zero code changes — the records already speak its format.
