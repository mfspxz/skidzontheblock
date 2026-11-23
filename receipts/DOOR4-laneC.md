# DOOR FOLLOW-THROUGH 2 (party) — Lane C, Wave 17, Unit 1

Status: DONE — built, tested, signed, committed (bc8e47f).
tools/credits_test.mjs: **63 checks, ALL PASS** (was 61).
Regressions at unit end: boot OK; jobs_test 46/46;
dial_sheet_test red on exactly the two checks Lane A
flips next (see §3) — the designed bell, named here,
not papered over.

## 1. What closed

Lane A's DIALS4 receipt named the credits door's one
missing registry: `PARTY_DIALS` in client/js/systems/
party.js — named, not wired, because the module was
then uncommitted Lane B WO-302 work, with the proposed
door key `party`.

party.js has since committed (d4d6ab0, WO-302), so this
unit wires it: credits.js imports PARTY_DIALS from its
own module and DIAL_REGISTRIES gains `party:
PARTY_DIALS`. No import cycle: party.js imports
save.js, replay.js, sync.js and governor.js — all
already in the door's import set — and nothing in that
set imports credits.js back (the credits_test run is
the proof — the door module loads and seals).

Proof, in the established pattern (credits_test):
- the door key-list assertion now names 39 keys
  (38 static + the live `systems` getter), `party`
  included;
- **object identity**: `DIAL_REGISTRIES.party ===
  PARTY_DIALS` — the door holds the registry itself;
- the snapshot seals party alongside the rest, at its
  shipped values (startHour 21, endHour 7,
  maxEntrants 100).

## 2. The door's final missing list after this commit

**EMPTY — again.** PARTY_DIALS was the last name on
it. Every dial registry the client exports is
reachable through credits.js DIAL_REGISTRIES: the 13
Addendum v2/v3 gap registries (Wave 14), MERCH_DIALS
(Wave 14), EPISODE_DIALS (Wave 15), ZONE_DIALS
(Wave 16), and now PARTY_DIALS (Wave 17). This unit
adds NO new dial registry of its own (the U-041/U-042
dialogue engine carries no tuning numbers — authored
content lives in data, structure in code), so the
list stays empty when this wave's later units land.

## 3. FOR LANE A — the checker's next flip, confirmed

tools/dial_sheet_test.mjs and docs/DIAL-SHEET.md are
Lane A's surfaces; nothing here edits them. This unit
re-ran the live checker after wiring: **120/122**, red
on exactly two checks — the flip DIALS4's "next flip"
section already specifies, confirmed against the live
file:

- **line 155**: `check('door has 37 static entries +
  systems', doorValues.size === 37, ...)` → **38**
  (the run reports "38 static").
- **lines 166–173**: the comment + `const
  EXPECTED_MISSING = ['PARTY_DIALS'];` (line 170) →
  **`[]`**; the run reports `missing=` — empty. The
  gap check's label becomes the pure closure
  assertion.
- **Header prose (lines 20–21)** says EXPECTED_MISSING
  names PARTY_DIALS alone because its module had not
  committed — now stale; party.js committed in
  d4d6ab0 and the door wires it as `party`.
- **Tree count (38)**: unchanged — wiring a door key
  adds no registry to the tree.
- docs/DIAL-SHEET.md: the snapshot check passes
  unchanged (PARTY_DIALS' committed values equal the
  Addendum v5 mid-flight capture — the run's snapshot
  checks are green); only the addendum's "captured
  from the on-disk, uncommitted module" flag prose is
  stale, Lane A's call.

## 4. Drive-by repair, named (not this unit's scope)

credits_test arrived red on ONE check before this
unit's work was even tested: `jobs: wall hash == the
file on disk`. Cause: the integration stream's depot
rebind (commit 45b938a) changed client/js/jobs.js
after its last signature, so the file on disk
(32a6f5cf…) no longer matched the wall panel or the
manifest (both 2511b759…, the Wave 4 tip-fix hash).
The U-017 wall rule is mechanical — a changed module
is re-signed and its panel re-cut, or the test fails
by design — and jobs.js stands committed and stable
at HEAD (not among the integration stream's
uncommitted files), so this unit performed both
halves rather than ship a red door suite:

- `pl wsign op=sign` over client/js/jobs.js as it
  stands (new manifest record, sha256 32a6f5cf…);
- the jobs panel in credits.js re-cut to that hash.

credits_test is green in full (63/63) with the repair
in. If the integration stream changes jobs.js again,
the bell rings again — that is what it is for.

## 5. G4 manual section (draft)

§THE DOOR (third addendum). The roster is complete
again, and the way it completed is the lesson the
door keeps teaching. How: the block-party night's
dials — doors at 21:00, scoring closed at the 07:00
dawn, a hundred entrants at most — took their place
on the RAG office door under their proposed key,
proven the registry itself and sealed into the
snapshot with the rest; the door's missing list,
which named exactly one registry when this wave
opened, is empty. Why the wait, once more: the
module was another crew's uncommitted work, and a
door that points at a moving file verifies a
fiction. The same run caught a second truth the
door exists to tell: a module changed by the
integration stream had outrun its signature, and
the wall said so in one red line until the re-sign
and the re-cut landed. ELI25: the bell over the
door rings for two things — a name missing from
the roster, and a face that no longer matches its
photograph — and this week it rang for both, and
both were answered in the open.
