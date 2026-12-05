# Receipt — MANUAL GAPS CLOSURE (Lane D, Wave 4, Unit 1)

Drafts the G4 manual sections for the six receipts that
shipped without one at consolidation v1, and clears them from
the manual's GAPS list. Target: docs/manual/SKIDZ-MANUAL.md,
Part V only (Parts I–IV untouched).

## What landed

Six sections, each marked as a consolidation draft with its
source receipt named, each written in the Law of Root shape
(how / why / ELI25) so Unit 2's re-cut of them is a
verification pass, not a rewrite:

- **§SLEEP-CHANCE** (new § section, after §SLEEP) — from
  receipts/CHANCE-FIX-laneC.md + docs/CHANCE-DOCTRINE.md:
  the dealt night (bags, roster, routes, windows, sweep),
  barrier-minute nerve budgets, the exposure model, the
  100-night acceptance numbers, the dealt dawn roster and
  the Mik/Doreen roster rules, and the deleted-dial list.
- **§WEATHER + CLOCK addendum** (under §WEATHER + CLOCK) —
  from receipts/WO-004-wiring-laneB.md: one weather client,
  one clock, the deleted private fetch and label, preserved
  rush windows, the 8/8 forced-failure wiring test.
- **§SAVES** (new § section, after §HAUNTING) — from
  receipts/WO-011-readiness-laneB.md: the version-stamped
  save envelope, legacy v0 wrap-migration, refused-never-
  guessed loads, and the offline audit (exactly two external
  URLs, both labelled). The receipt is silent on what the
  player sees when a save is refused; the section says so
  instead of inventing a surface.
- **§CREDITS addendum** (under §CREDITS) — from
  receipts/CREDITS-REPOST-laneC.md: the seven re-cut wall
  hashes (prefixes as posted), the dials door at all 19
  registries, the repaired test fixture, 41/41.
- **§FULL-LIFE** (new § section, after §DIALS) — from
  receipts/WO-011-harness-laneB.md: the 46-check scripted
  life through the real modules, and the five composition
  gaps + health-pool seam it named — stated as named at
  harness time, not fixed.
- **§PERFORMANCE** (new § section, after §FULL-LIFE) — from
  receipts/WO-X05-laneA.md: PERF_DIALS budgets, the two-run
  measurements, map.draw as the named first target, and the
  probe's stated limits (JS-side cost only, no 60 fps
  certification).

Facts come only from the receipts (plus the chance doctrine
doc for §SLEEP-CHANCE's why, cited in the section). Nothing
was drawn from module sources beyond what the receipts state.

## GAPS, after this unit

The six v1 gap bullets are removed. GAPS now holds: WO-X03
(no section by design, per its receipt), the DEPOT-SWAP and
U-014 not-a-gap pointers (unchanged), the Structure entry
(Unit 2's subject), the Uncommitted entry (now: none), and a
new **post-census** entry. The v1 census counted 30 committed
receipts; `git ls-files receipts/` now lists 37. Named there
so the list stays complete: U-026/U-027/U-028 drafted G4
sections in their receipts that are not yet transcribed into
Part V; GAP-FIXES (v1's uncommitted receipt — since landed),
WO-101, WO-011-bundle and DIAL-SHEET-ADDENDUM are committed
with no G4 section found in the receipt. Folding those in is
the next consolidation pass, not this unit.

## Bookkeeping in the manual

- Part V contents list renumbered: 23 entries (22 § sections
  incl. the three new ones + GAPS); the addenda ride inside
  their parent entries, per the §JOBS addendum precedent.
- A marked "Consolidation v1.1" note in the Part V intro
  records the closure; the v1 census paragraph is preserved
  as written.

## Verification

- TOC-vs-headers check (scripted): Part V contents list =
  23 entries; Part V `## ` headers = 23; in order, matching —
  CONSISTENT.
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero
  throws) after the splice.

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only)
- receipts/MANUAL-GAPS-laneD.md (this receipt)
