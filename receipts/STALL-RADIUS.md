# STALL INTERACT RADIUS — RESTATED IN METRES

**Lane:** STALL_INTERACT_RADIUS remainder (flagged in
receipts/A1-ANCHOR.md), 2026-11-24.
**Result: the jam stall's interact radius was a stale
old-frame px constant. FIXED in-tree, TEST-VERIFIED.
NOT deployed.**
**Verification boundary: TEST-VERIFIED (headless).**

## The flag

receipts/A1-ANCHOR.md closed with a named remainder:
`STALL_INTERACT_RADIUS = 88` in client/js/systems/
economy.js is an old-frame px value — 11 m at the old
8 px/m frame, 2.75 m at the shipped 32 px/m. It is the
gate in `isNearStall(player)`: the distance from the
player to the stall inside which the interact press
serves the first waiting buyer (economy.js's update
loop; main.js reads the same gate). At 2.75 m the
player had to stand implausibly close to work the
stall — inside the queue's own standing geometry
(queue head stands 5.5 m south of the stall).

## The fix (smallest targeted change)

client/js/systems/economy.js only — the constant
restated in metres off the world's one scale
(`Map.pixelsPerMeter`, the A1 fix's pattern), no
second constant:

- STALL_INTERACT_RADIUS 88 px → Math.round(11 ×
  Map.pixelsPerMeter) = **352 px = 11 m** at the
  shipped frame.

The constant's only use is the `isNearStall`
comparison in the same file (grep-verified: no other
file references it). The A1 lane's restated stall/
queue constants were not touched.

## Proof (this session's runs, assembled tree)

- **Dealt scenario, added to tools/dealing_test.mjs**
  (new section "the stall interact radius: the
  authored 11 m", 8 checks): the serves run the real
  `Economy.update()` path — a seeded rng, a checker
  that settles clean, the interact press the only
  stubbed edge; the gate under test is `isNearStall`
  itself. Stall pinned at (20000, 20000):
  - player at exactly **352 px (the authored 11 m
    edge)**: isNearStall true, the press serves the
    first waiting buyer ('served' receipted);
  - player at **353 px**: isNearStall false, no serve
    fires;
  - player at **200 px (6.25 m)**: serves — the band
    the stale 88 px radius refused outright (both
    scenario distances exceed 88, so the section
    fails against the old constant by construction).
- Suites, post-change (baseline in parentheses, all
  green before the edit as well): dealing **55/55**
  (47 + the 8 new) · economy_core **71/71** ·
  dealing_crime **31/31** · dealing_supply **54/54**
  · wave3_cast_stock **40/40** · boot_test **BOOT
  OK**.

## Notes

- No existing test pinned the old radius (grep: the
  constant is named nowhere outside economy.js); no
  test expectation needed restating — the scenario
  above is the pin, added with the fix.
- Authored intent: 11 m is the value the constant
  held at the frame it was authored in (88 px ÷
  8 px/m), the same conversion the A1 lane proved
  for the stall/queue geometry from the census
  record. No record speaks to this radius directly;
  the restatement preserves the authored number
  rather than re-tuning gameplay.
