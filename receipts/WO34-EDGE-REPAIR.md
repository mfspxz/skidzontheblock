# WO34 REGISTRY REPAIR — The Edge name expectation restored

Repo: skidzontheblock. Base HEAD at repair time: 4707732 (FACTORY-QUEUE
closure pass 75). Boundary: TEST-VERIFIED.

## The gap, as found

ART-126 (The Edge, way 255837632, commit 9b1af00, booked verified on all
four legs by closure pass 73, cf0c684) added its entry to BUILDING_ART in
client/js/building-art.js but never added the matching name expectation
to tools/wo34_art_test.mjs. The gap was named on ART-127's receipt and
re-confirmed still open by closure pass 75. This lane re-confirmed it
independently at HEAD 4707732 before touching anything:

- `grep -n "255837632" tools/wo34_art_test.mjs` — no hits.
- `grep -n "The Edge" tools/wo34_art_test.mjs` — no hits.
- EXPECTED_NAMES in tools/wo34_art_test.mjs ran, in order:
  [297424755, 'Tweedale Block'] → [136962423, 'Chinatown Plaza'] →
  [1369715859, 'Double Corridor'] → [224056913, 'Portland Hotel'] —
  no Edge entry anywhere in the map.
- `grep -n "255837632" client/js/building-art.js` — line 4037:
  `[255837632, 'the-edge'],` (with the ART-126 comment at line 3947).
  The registry entry and the asset exist; only WO34's name expectation
  was missing.

Consequence of the gap: WO34 iterated BUILDING_ART unconditionally, so
the id-exists and asset checks for 255837632 already ran — but the
name check (`id <id> is <name>`) is gated on EXPECTED_NAMES.has(id),
so a future rename or id collision on The Edge would have passed WO34
silently.

## The edit

One line inserted into EXPECTED_NAMES in tools/wo34_art_test.mjs,
between Chinatown Plaza (ART-125) and Double Corridor (ART-127) —
the chronological position of ART-126 in the map's ordering:

```
  [136962423, 'Chinatown Plaza'],
  [255837632, 'The Edge'],
  [1369715859, 'Double Corridor'],
```

Name string: 'The Edge' is the geometry's own name — ART-126's suite
(tools/rfc004_art126_test.mjs) asserts `te.name === 'The Edge'` for
way 255837632, and EXPECTED_NAMES is checked against `src.name`.
building-art.js carries the asset KEY 'the-edge' for the same id;
keys and names are different fields, and the suite-family convention
for EXPECTED_NAMES is the display name, so 'The Edge' is correct.
No other file was edited. client/js/building-art.js was read-only
evidence only.

## Counts, before and after

- WO34 at HEAD (unmodified file, run from a scratch copy):
  **WO34 ART OK: 467/467 checks pass**.
- WO34 after the edit: **WO34 ART OK: 468/468 checks pass**, the +1
  being exactly the restored check:
  `PASS  id 255837632 is The Edge — got The Edge`.

## Superseded assertions

NONE. No count assertion moved:

- WO34's only size assertion (`BUILDING_ART.size === 115`, under the
  file's stale 'exactly 100 footprints' label — the in-place label
  convention of this file) is unaffected: BUILDING_ART was not touched.
- No other suite asserts WO34's check total. Grep evidence:
  `grep -n "467" tools/*.mjs` returns only fragments of way id
  1364673705 (Keefer House) and unrelated coordinates — no suite
  carries a 467 expectation for WO34. ART suites assert the dressed
  count (112 of 353) and registry size, neither of which this repair
  changes. replay_regression.mjs runs wo34_art_test.mjs in its list;
  it stays green.

## Full sweep

At HEAD 4707732 (ART-129 in flight, not yet landed):

- ART-021..128 sibling suites: **108/108 pass**.
- WO34: **468/468**.
- Boot test (tools/boot_test.mjs): **exit 0, OK**.

## Boundary

TEST-VERIFIED. This repair changes a test expectation only; no game
code, asset, or registry content changed, and nothing here is in or
out of the live bundle. A later FACTORY-QUEUE closure pass books
this repair.
