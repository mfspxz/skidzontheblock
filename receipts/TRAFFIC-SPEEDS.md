# TRAFFIC SPEEDS — general-traffic tempo restated at the life-size frame

**Lane:** traffic estate remainder (flagged in
receipts/SERVICE-SPEEDS.md as the same old-frame class, not
named in that lane's item).
**Result:** general traffic's `baseSpeed` literal, authored at
the old 8 px/m frame, is replaced by a named m/s band table in
the SERVICE_SPEED_MPS style, converted at the shipped 32 px/m
frame. TEST-VERIFIED in-tree; NOT deployed (dist/ untouched —
ships with the next integration).

## The defect

In `client/js/v1-entities.js` `init()`, each of the 84 ambient
traffic cars was dealt `baseSpeed: 60 + random × 75` px/s. At
the shipped 32 px/m frame that reads as 1.9–4.2 m/s — slower
than the 180 px/s foot baseline (5.6 m/s). Ambient cars crawled
slower than the player walks, and the 60→135 px/s spread (a
2.25× factor) mixed parked-crawl with freeway tempo on the
same street.

## The change (one file: client/js/v1-entities.js)

New exported dial table `TRAFFIC_SPEED_MPS` beside
`SERVICE_SPEED_MPS`, with the derivation in comments; `init()`
now reads `trafficSpeedPx(road, seed)` = band centre × 32 px/m
× a per-car band fraction. The band follows the road's own
cross-section — map.js deals 10 m of asphalt on the arterials
(Hastings, Prior/Terminal, Main, Clark) and 8 m on the rest of
the downtown grid:

| band | dial (m/s) | km/h | centre px/s | dealt range (±10%) |
|---|---|---|---|---|
| arterial | 13.9 | 50 | 444.8 | 400–489 |
| downtown-core | 11.1 | 40 | 355.2 | 320–391 |
| residential | 8.3 | 30 | 265.6 | 239–292 |

Derivations: arterial 50 km/h = Vancouver's posted arterial
limit; downtown-core 40 km/h = the 8 m DTES grid's flow;
residential 30 km/h = Vancouver's residential pace. No
residential street is dealt in the DTES slice yet (the WO-2
compiler's west side will bring them); the residential band is
also the fallback for a road whose cross-section is unknown —
unknown ground gets the slowest band, never the fastest.

Composed with the update loop's existing scales (untouched):
at the 0.85× cruise scale an arterial flows at ~42 km/h and a
core street at ~34 km/h; at the 0.42× rush scale, ~21 and
~17 km/h. The slowest car the deal can produce (239 px/s)
still outruns the 180 px/s foot baseline — no ambient car is
slower than the player on foot any more.

Per-car variation is preserved as a band fraction: ±10%
around the band centre, drawn from the same seeded `random`
with the same per-car seed (`index * 43 + 11`) the old literal
used, so each car's place in the deal is unchanged — only its
tempo is restated. Same-street traffic now varies by a few
km/h, not by a multiple.

## Proof (this tree, this run)

- boot_test: **BOOT OK** (180 frames, no throw)
- spawn_traffic_test: **52 checks, 0 failures**
- stale_traffic_test: **10/10 pass** (weather speed scaling
  composes unchanged on the new base)
- live_defects_test: **16 checks, 0 failures**

No test expectations pinned the old literal; no test files
changed.

## Scope notes

- `SERVICE_SPEED_MPS` / `serviceSpeedPx` untouched — the
  service lane's work, landed immediately before this one.
- Cybertruck's 170 px/s telegraph approach (updateCybertruck)
  is a authored chase speed, not a cruise tempo; unchanged,
  same as the service lane ruled.
- v1-entities.js re-signed after the edit.
