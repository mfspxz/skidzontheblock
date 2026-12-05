# DOOR FOLLOW-THROUGH — Lane C, Wave 15, Unit 1

Status: DONE — built, tested, signed, committed.
tools/credits_test.mjs: **59 checks, ALL PASS** (was 57).
Regressions at unit end: boot OK.

## 1. What closed

Wave 14's door fix (receipts/CREDITS-DOOR-laneC.md §4)
named exactly one registry left outside the door:
`EPISODE_DIALS` in client/js/systems/episodes.js — at the
time Lane B's uncommitted WO-203 work, so named, not
wired, with the proposed door key `episodes`.

episodes.js has since committed (cc2b1b1, WO-203), so
this unit wires it: credits.js imports EPISODE_DIALS from
its own module and DIAL_REGISTRIES gains
`episodes: EPISODE_DIALS`. No import cycle: episodes.js
imports v1-corners.js and systems/store-catalog.js, both
already in the door's import set, and nothing in that set
imports credits.js back (the credits_test run is the
proof — the door module loads and seals).

Proof, in the established pattern (credits_test):
- the door key-list assertion now names 37 keys
  (36 static + the live `systems` getter), `episodes`
  included;
- **object identity**: `DIAL_REGISTRIES.episodes ===
  EPISODE_DIALS` — the door holds the registry itself;
- the snapshot seals the episodes registry alongside
  the rest.

No wall panel re-cut was owed — credits.js carries no
organelle panel of its own on CREDITS_WALL (the Wave 14
finding, unchanged), and the existing panels verify in
the same run.

## 2. ZONE_DIALS — named, not wired (still uncommitted)

A second registry has appeared since Wave 14 in the
same posture EPISODE_DIALS was caught in:
`ZONE_DIALS` in client/js/systems/zone-net.js (Lane B,
WO-301, Phase 3 zone netcode). At this unit's start the
module is **untracked work-in-flight** (`git status`:
`?? client/js/systems/zone-net.js`, alongside Lane B's
backend/src/zone.js and tools/wo301_zone_test.mjs).
Wiring the door to an uncommitted file would commit
credits.js against a moving target, so — per the Wave
14 precedent — it is named here, not wired, and this
unit does not touch Lane B's file. Proposed door key,
for when zone-net.js commits: **`zoneNet`**.

## 3. The door's final missing list after this commit

**Exactly one: `ZONE_DIALS`** — reason: its module
(client/js/systems/zone-net.js) is uncommitted Lane B
WO-301 work-in-flight at the time of writing. When it
commits, the follow-through is one import + one door
entry (`zoneNet`) + the identity/snapshot pair in
credits_test, same shape as this unit.

## 4. FOR LANE A — dial_sheet_test state after this unit

tools/dial_sheet_test.mjs and docs/DIAL-SHEET.md are
Lane A's surfaces; nothing here edits them. After this
commit, reconciling the checker against the door means:
- door static count: 35 → **36** (episodes wired);
- the door's `missing` list: `['EPISODE_DIALS']` →
  **`['ZONE_DIALS']`** (named in §2 above, proposed
  door key `zoneNet`);
- tree registry count rises by MERCH_DIALS (Wave 14)
  and EPISODE_DIALS as already named in
  receipts/CREDITS-DOOR-laneC.md §3 / MERCH-DIALS §1,
  plus ZONE_DIALS once Lane B commits zone-net.js.
