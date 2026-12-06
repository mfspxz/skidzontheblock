# A3 — zone coverage re-derived from the shipped record

Date 2026-12-06. Tree: this repo at HEAD 4eb3d1a + working-tree edits.
Command: `node tools/measure_zone_coverage.mjs` (exit code in the log).

Coverage means what the compiler says it means
(`tools/rust/src/bin/build-corners.rs`, section "coverage: the ledger
must be exact"): a place is covered when its point falls inside a
set-piece rect, otherwise inside an emitted derived rect. The
`derived.members` arrays in the record are a different relation — the
nearest-face dealing band — and summing them is not a coverage test.
An earlier pass of this receipt did exactly that and reported 707;
that figure was a method error and is withdrawn. The numbers below
are the record on its own definition.

```
rects in the record       : 6 authored set pieces + 73 derived zones
point-in-rect covered     : 711  (set pieces 9 + derived zones 702)
openStreets entries       : 184
anchor rows               : 895 at 32 px/m, world 220589 x 181675 px
ledger covered + open     : 895 == total (exact)
places in neither         : 0
--- separately, the dealing band (not coverage) ---
derived member rows       : 698 entries, 669 distinct names — nearest-face membership, so a place inside a
                            rect with no band link is covered but not a member
--- the record's own stamp ---
stamp                     : 711 of 895, openStreet 184, derivedZones 73, facesClassified 74, facesBuilt 324
RESULT: coverage reproduces the stamp exactly — the claim is measured, not quoted.
--- anchor file vs the shipped game ---
dtes-places.js          : 907 places; the zone record was compiled over 895 — a drift of 12 places the record has never seen
EXIT=0
```

## What this settles

- **711 of 895 covered is PROVEN, not quoted.** Recomputed from the
  shipped geometry: 711 = 9 in the authored set pieces + 702 in the
  derived rects; 184 openStreets; 711 + 184 = 895 exactly; 0 places in
  neither list. The record's own stamp matches on all four fields.
- **80 zones is stale; 79 is what ships.** 6 authored + 73 derived.
  The stamp carries `facesClassified: 74` beside `derivedZones: 73`
  because the 32 px/m conversion merged one Pender-north face — two
  pieces of 3 and 5 members became one piece of 8, same classification
  (receipts/WORLD-SCALE.md, "The lost derived zone — a merge").
  Member totals are unaffected: 698 dealing-band entries reproduce the
  census per kind (180/258/159/58/34/9), except anchored-retail, which
  shows 14 zones where the census said 15.
- **895 is the anchor file, 907 is the game.** `client/js/dtes-places.js`
  now ships 12 places that `data/derived-anchors.json` has never seen —
  the additions the frame conversion made (0 removed, 0 coordinate
  changes, multiset diff proven in WORLD-SCALE). Until build-corners is
  re-run over a regenerated anchor file, the true sentence is: the
  record covers 711 of the 895 places it was compiled from, in a world
  that now lists 907.

## Addendum, same day (late) — the record is byte-reproducible

X-58 had this record framed as stale/unreproducible. That framing is
**superseded**: the compiler was built and run in a scratch copy over
nothing but tracked inputs (`data/playable-anchors.json`,
`data/derived-anchors.json`), and its output is **byte-identical to the
committed blobs** once line endings are normalized:

```
stdout: derived layer: 324 faces built, 74 classified, 73 zones emitted, 711/895 places covered
stdout: client/data/corners.json: 6 set pieces + 73 derived zones + 184 open-street places
EXIT=0

git show HEAD:client/data/corners.json | tr -d '\r' | cmp - <rebuilt>   -> identical
git show HEAD:data/corners.json        | tr -d '\r' | cmp - <rebuilt>   -> identical
index blob 163,163 B / worktree 169,306 B   (delta 6,143 = the \r bytes, 6,143 lines)
index blob   2,008 B / worktree   2,170 B   (delta   162 = the \r bytes)
core.autocrlf=true; `git ls-files --eol` -> i/lf w/crlf for both files
```

So: no content drift, the stamp is compiler-current, and the earlier
6,143-byte "size mismatch" scare was git's checkout line-ending filter.
Committed bytes are LF, so a Linux clone regenerates without a diff.

**The 12-place drift is real and recompiling does not fix it.** The
compiler's input is `data/derived-anchors.json` (895 rows); the 12
extra places exist only in `client/js/dtes-places.js` (907). Closing
the gap means regenerating the anchor file from the client list, which
is a build-lane job, not a re-run.
