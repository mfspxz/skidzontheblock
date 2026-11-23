# S6B — FIXES + CLOSURE BOOKKEEPING (receipt, 2026-11-23)

Seven units against Session One's findings (F1/F2),
Refresh 5's three reds, and the closure receipts'
named items. Per-unit commits, selective adds, no
history rewritten. The tree was shared throughout —
S6a's lane landed its own commits between these units
(4a63f66, 9d9c6c1, 39a89a1, c4fe38b) and its remaining
work stands uncommitted; nothing of S6a's was swept
into an S6b commit.

## U1 — F1 FIXED: diggers can dig (89213df)

Session One proved the seam: digger routes live in a
1000×920 design space, loop placements in world
pixels; every route sat >1,000px from every placement
and the dig band (30–150px) never met a sleeper —
0 digs in 2,400 dealt nights.

Direction chosen: **placements projected into route
space at the loop seam**, not routes rebuilt in world
space. The grain: sleep.js declares itself
geography-free on purpose; every dig dial is tuned to
the route frame; and a uniform scale preserves the
dig math exactly, where an affine stretch would warp
the radii and world-space routes would need ~90-hour
traverses under the tuned speeds. sleep.js gains
ROUTE_SPACE and projectPlacementToRouteSpace()
(uniform scale by width ratio, letterboxed
vertically, pure, pass-through when no world is
passed — every pre-existing caller and test
byte-identical). main.js projects in beginNightSleep;
the sleeper record keeps world coordinates for
rendering. sleep.js's rates and radii are untouched.

PROOF — tools/night_loop_space_test.mjs (12/12):
**665 digs across 3,600 dealt nights at the loop's
own spots**, exposure records standing on 1,036
nights; the unprojected control arm still digs 0
(the pre-fix world, kept as the receipt); determinism
intact; haunting consumes the exposures. sleep_test
53/53 unregressed.

## U2 — F2 FIXED: the respawn death-loop (463a1fc, hardened d36ef0e)

survival.js gains resetSurvival(state): an in-place
reset to createSurvival's spawn values read from the
state's own dials — loads cleared, hunger at start,
sanity 100, od null, downed/collapsed false,
damageByCause zeroed. main.js's handleDeath calls it
before startLifeViaSync — ending the night first if
the death came in sleep, because the 'recovered'
event that clears Player.sleeping keys off the
collapsed flag the reset clears. The account object
is never touched: deaths advance, stains and rep
persist; only the body resets.

PROOF — tools/respawn_body_test.mjs (32/32, twice
standalone, 32/32 in the Refresh 6 gate): the shipped
loop driven headlessly through two wrecked-body
deaths (overdose, then a beating) — each next life
starts on a fresh body (module-level reset proof,
field by field), stands its first minutes at the
respawn church, and the account carries both deaths
with both stains named for the runner. The suite's
first cut asserted `lastHarmCause === null` after a
live-loop stand; ambient traffic legitimately writes
a fresh cause first, so the loop assertion now checks
the claim it makes (the wreck's OD does not survive)
and the reset itself is proven deterministically.
Ambient traffic deaths at a stand are Session One's
F3 (the v1 damage funnel), measured by
session_one_test, not this unit.

## U3 — DIALS8: the closure flip (27dcd1d + d916696)

credits.js doors the four undoored closure registries
by identity — dealing (DEALING_DIALS), heat
(HEAT_DIALS), lighting (LIGHTING_DIALS), quests
(QUEST_DIALS) — and credits_test asserts the identity
at the door. The tree in fact holds **46 registries**:
WITNESS_DIALS and STEALTH_DIALS had arrived doored
since the sheet last counted. The snapshot was
re-captured over all 47 names (46 + Dials) through
canonical(); the diff against the old snapshot is
exactly +6 names, JOBS_DIALS moved (Closure A's job
kinds), SURVIVAL_DIALS moved (Closure C's OD/sanity
dials) — nothing else moved. docs/DIAL-SHEET.md
carries Addendum v10 with the four registries' tables
and canonical lines; the checker counts flipped to
tree 46 / door 46 by what the tree holds.
**dial_sheet_test 146/146.**

## U4 — CREDITS WALL REPOSTED (23e2d5f; panels rode d916696)

The wall's stale panels re-cut to the settled tree:
stain.js → 8a7a8b6c… (post-Lane-C), sleep.js →
605444d2… (post-F1); transit.js verified standing.
credits_test's door enumeration extended with the
DIALS8 keys and identity assertions. **credits_test
73/73.** One attribution note, stated plainly: the two
panel lines landed inside the U3 snapshot commit
(d916696) rather than the U4 commit — the content is
correct at HEAD and no history was rewritten to
re-home two lines.

## U5 — NAME FACADE: verified in tree; its commit is S6a's

Lane F's named item — the character facade's name
reading the runner's picked name instead of the
constant 'green' — was found already present in the
working tree, inside S6a's uncommitted main.js wiring
(the facade now derives `name` from
currentAppearance(), lowercased). Verified
behaviourally against the shipped modules: the
default facade reads 'green'; after
setRunnerName('Vesper') it reads 'vesper', and a
death's stain carries charName 'vesper'. Boot OK.
The line's commit rides with S6a's landing of that
file — it was not swept into an S6b commit, and this
receipt claims the verification, not the authorship.

## U6 — MANUAL v3.2 (4f1ab99)

The closure folded into docs/manual/SKIDZ-MANUAL.md
at the manual-forge standard (How / Why / ELI25 on
every new section; the inline root-layer census holds
at exactly 28): §JOBS gains THE FULL BOARD (six
kinds) and THE LADDER MOVES (promotion); new §DEALING
and §THE BAG CHECK; §FOOD, §POWERUPS, §HOW YOU DIE
(causes, OD, naloxone); §WITNESSES; §RIDES — physics
and §FARE; §THE FRONT DOOR (recovery code, creation
picker, pause settings); §THE WAVES and §THE STORY
(the five acts in brief, pointing at
docs/STORY-BIBLE.md). Lane drafts were re-cut to root
form where they arrived as subsections (A/G4, B, D);
Lane C's and Lane G's landed verbatim. An S6b
addendum under §INTEGRATION VERIFICATION records
U1/U2 with their proof numbers; the section's pinned
10/10 content is untouched. TOC 94 entries, GAPS
renumbered; the snapshot regenerated (131 sections,
6 parts). **manuals_test 586/586** (was 508).

## U7 — REGRESSION REFRESH 6 (d36ef0e + REGRESSION-REFRESH6.md)

The manifest lists 103 suites == the committed on-disk
set (appearance, lighting, night_loop_space,
respawn_body newly listed; sro_interior already listed
by Lane D). Two full runs, both reported in
receipts/REGRESSION-REFRESH6.md: run 1, 101/103
(4,750/4,753) with this lane's respawn assertion and
transit_live's boarding check red; run 2, after the
respawn proof was re-cut, **103/103 suites green,
4,783/4,783 checks**, transit_live 28/28 — the gate
exiting 1 on the manifest guard alone, naming
integration_closure_test.mjs, another lane's
uncommitted suite that landed mid-run. The guard
doing its designed job; the next refresh lists that
suite the day it commits.

## Gates on the settled tree

- Boot: OK (main.js imported, 180 frames pumped).
- Integration acceptance pack: **10/10 items PASS**.
- dial_sheet_test 146/146; credits_test 73/73;
  manuals_test 586/586 — green by construction
  (snapshot and wall re-cut from the tree), not by
  assertion edits.

## The boundary

TEST-VERIFIED. F1 and F2 are fixed in product code
with shipped-loop proofs; the closure's bookkeeping
(dials, credits, manual, manifest) is reconciled to
the tree as it stands. What this receipt does not
claim: Session One's F3 (ambient v1 traffic damage)
remains open under its own finding; transit_live's
boarding check has been seen at 21/28, 27/28 and
28/28 across successive trees and is reported as-run;
U5's facade line awaits S6a's commit of main.js; and
OPERATIONALLY VERIFIED — a human playing the deployed
build through a dealt night and a death — is a
playtest's verdict, not this lane's.
