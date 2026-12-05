# CREDITS-DOOR FIX — Lane C, Wave 14, Unit 1

Status: DONE — built, tested, signed, committed.
tools/credits_test.mjs: **55 checks, ALL PASS** (was 41).
Regressions at unit end: boot OK. tools/dial_sheet_test.mjs
is RED by design after this unit — the flip list for its
owner (Lane A) is §3 below, exact lines named.

## 1. What closed

The WO-X01/DIALS2 audits (receipts/DIALS2-laneA.md,
docs/DIAL-SHEET.md Addenda v2 + v3) found 13 dial
registries exported by the client but unreachable through
credits.js `DIAL_REGISTRIES` — the RAG office door posted
a sealed snapshot that silently omitted them. All 13 are
now wired into the door under the exact keys the sheet
proposed:

| Door key | Registry | Module |
|---|---|---|
| `day` | DAY_DIALS | systems/day.js |
| `sync` | SYNC_DIALS | systems/sync.js |
| `notes` | NOTE_DIALS | systems/notes-grammar.js |
| `press` | PRESS_DIALS | systems/papers.js |
| `walls` | WALL_DIALS | systems/walls.js |
| `cognition` | COGNITION_DIALS | systems/cognition.js |
| `npcSpawn` | NPC_SPAWN_DIALS | npc.js |
| `npcRoutines` | NPC_ROUTINE_DIALS | npc.js |
| `npcWeather` | NPC_WEATHER_DIALS | npc.js |
| `barCrowd` | BAR_CROWD_DIALS | npc.js |
| `zoneStatus` | ZONE_STATUS_DIALS | v1-corners.js |
| `mapRender` | MAP_RENDER_DIALS | map.js |
| `store` | STORE_DIALS | systems/store-catalog.js |

No key collided; no export shape differed — every registry
is a plain exported object, imported directly. No module
in the new import set imports credits.js back (grep-proven
over client/js), so the door's graph stays acyclic.

## 2. Proof (credits_test, extended)

- The door key list assertion now names all 35 keys
  (34 static + the live `systems` getter).
- **Object identity**: the test imports each of the 13
  registries from its own module and asserts
  `DIAL_REGISTRIES[key] === registry` — the door holds the
  registries themselves, not copies or re-typed values.
- The snapshot assertion proves `snapshotDials()` seals
  every one of the 13 alongside the rest; the existing
  door-flow checks (initial posting, dial-change repost
  within the window, nested-change catch, tamper refusal)
  run over clones of the full door, new registries riding
  along. 41 → 55 checks, all green.
- The wall is untouched by this unit: credits.js carries
  no organelle panel of its own on CREDITS_WALL, so no
  panel re-cut is owed (the panels that exist — stain,
  replay, sleep, buff, transit, weather, jobs — verify
  unchanged in the same run).

## 3. FOR LANE A — dial_sheet_test flip list (do not edit, per brief)

The checker was written to go red when the door closed
the gap ("by design", its own header). After this unit it
stands at 107/112 with these reds:

- **tools/dial_sheet_test.mjs line 143** —
  `check('door has 21 static entries + systems', doorValues.size === 21, …)`
  now reads 34 static. After Wave 14 Unit 2 (MERCH_DIALS,
  receipts/MERCH-DIALS-laneC.md) it reads **35**.
- **Lines 145–149** — `EXPECTED_MISSING` (the 13 names)
  and its check text: the door's `missing` list is now
  exactly `['EPISODE_DIALS']` (see §4). When EPISODE_DIALS
  is dispositioned, EXPECTED_MISSING goes to `[]` and the
  check becomes a closure assertion.
- **Line 137 comment** ("the gap is exactly the named 7")
  and **lines 11–13** (header: "13 since Addendum v3") —
  stale prose describing the pre-closure gap.
- **Line 96** — tree count `=== 34`: red since Lane B's
  EPISODE_DIALS landed (35 found); Unit 2's MERCH_DIALS
  makes it **36**. The count is Lane A's to set at
  reconciliation.
- **docs/DIAL-SHEET.md** — `sheet names EPISODE_DIALS`
  and the snapshot-coverage check are red on the same
  in-flight landing; the snapshot also needs MERCH_DIALS
  (Unit 2) re-captured. Sheet + snapshot are Lane A's
  surfaces; nothing in this unit edits them.

## 4. The 14th registry — EPISODE_DIALS (named, not wired)

Baseline at wave start was already 108/112: Lane B's
WO-203 work-in-flight added `EPISODE_DIALS` in the
**untracked** client/js/systems/episodes.js. It is a real
14th door-gap registry, but its module is another lane's
uncommitted work — wiring the door to an uncommitted file
would commit credits.js against a moving target. It is
therefore named here, not wired. Proposed door key, for
when Lane B commits the module: **`episodes`**. The
coordinator routes it; dial_sheet_test's `missing=` line
will keep naming it until then — the checker working as
designed, same as it caught WALL_DIALS/COGNITION_DIALS
mid-audit in Wave 12.

## G4 manual section (draft)

§THE DOOR — The RAG office door posts the block's dials,
sealed, and re-posts within the hour when any dial turns.
For a stretch the posting had a hole in it: thirteen
systems kept their dials in registries the door never
aggregated — the day cycle, the sync layer, the press,
the walls, the NPC casts, the zone status feed, the map
renderer, the store — so the sealed snapshot a reader
verified was complete-looking and wasn't. The fix is
aggregation, not origination: the door now imports each
registry from the module that owns it and holds the
object itself, proven by identity in the test, so the
snapshot seals what the systems actually run on. A
fourteenth registry (episodes) was caught by the checker
the same way the earlier ones were — named in the
receipt, wired when its module lands. The door's rule
stands: if a module grows a registry, it joins the door,
and the reconciliation test is the bell that rings when
one hasn't.
