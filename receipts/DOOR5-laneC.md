# DOOR5 — FEDERATION DOOR WIRING — Lane C, Wave 20, Unit 3

Status: DONE — built, tested, signed, committed.
tools/credits_test.mjs: **67 checks, ALL PASS**
(was 65; +2). Boot OK at unit end.

The condition: client/js/systems/federation.js
committed (0d1daad, Lane B WO-402) — MET, checked
at wave start via git ls-files and again here.

## 1. What shipped

FEDERATION_DIALS (systems/federation.js, WO-402) is
wired into credits.js DIAL_REGISTRIES under the
proposed key **`federation`** (DIALS5 §3's key),
with the follow-through comment in the door's
standing idiom. credits_test proves it the door's
way: the sorted key list (40 keys now), object
identity (DIAL_REGISTRIES.federation ===
FEDERATION_DIALS — the registry itself, not a
copy), and the snapshot seal at shipped values
(attestationTtlS 86400, carrySource
'federation-carry', defederatedSource
'federation-defederated').

**The door's missing list is EMPTY again** — every
registry in the committed tree is reachable through
the door. No import cycle (federation.js imports
sync.js + governor.js; credits.js already carries
both surfaces; boot green).

## 2. For Lane A — the flip lines, confirmed against the live checker

Lane A's checker (tools/dial_sheet_test.mjs) was
re-run at this wiring: **126/128, red on exactly
the two checks this flip owns** —

- **line 175**: `doorValues.size === 39` → **40**
  (label 'door has 39 static entries + systems'
  → 40; the run reports "40 static").
- **line 200**: `EXPECTED_MISSING =
  ['FEDERATION_DIALS']` → **`[]`** — the run
  reports `missing=` (empty); the gap check
  becomes the pure closure assertion outright,
  as the checker's own prose at lines 176–199
  anticipates ("When it lands, this list returns
  to []").
- Header prose (file header ~lines 38–44 and the
  comment block at 176–199) refreshed to record
  the federation closure.

The sheet's snapshot side already passes:
FEDERATION_DIALS' committed values equal the
DIALS5 capture (attestationTtlS 86400,
carrySource 'federation-carry', defederatedSource
'federation-defederated') — the flip changes no
sheeted value. Tree count is unchanged by this
wiring (the registry was already sheeted; only
the door moved).

## 3. G4 manual section (addendum draft)

§THE DOOR — addendum (DOOR5). The door's last
named gap is closed: the federation registry —
how long a home block's word stands abroad, and
the source names a carried locker and a
defederated one travel under — now hangs on the
credits door beside every other dial in the game,
by identity, sealed in the snapshot at the values
it shipped with. The door's missing list stands
empty; the next registry any module grows reopens
it by name, the way each of these did.
