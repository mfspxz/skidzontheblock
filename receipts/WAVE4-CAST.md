# WAVE-4 — THE LAST TWO CAST DEBTS

The Last Remainders lane wired the dealer-court tree and
the goof economy's rungs, and its receipt named exactly
two debts left standing: dealer-court "still has no cast
body of its own," and the goof's tribe rung "has no
hearers to resolve against" because "the shipped cast
deals no tribe-typed bodies." Both are closed here, in
the shipped loop, proven by `tools/wave4_cast_test.mjs`
(**28/28**, in the regression manifest at 108 suites) and
shipped in bundle v11.

Verification boundary: **TEST-VERIFIED** (headless
suites + play-host byte proofs). No human playtest.

## Premise checks (inspection before building)

- **The bible gives the court a holder.** STORY-BIBLE §3
  (THE DEALERS): "Room: the blanket, and above it the
  Connection's court (tree: dealer-court). Ritual: the
  vouch — nobody reaches the court unvouched; Dusty's
  word is the door." §5's cast list closes it: "THE
  CONNECTION sits above the blanket selling the only
  product scarcer than product: permission." The gavel
  is the Connection's; Dusty is the door, not the judge.
- **The bank places the court itself.** Every
  dealer-court line (dlg-044..049) carries role
  `the_connection`, zone `merch_block_main_east`, time
  `night` — the court sits on the EAST blanket (not the
  south blanket Dusty sells on). Act III's set piece
  fixes the hour: "The court sits at midnight."
- **The tribes have addresses in their own voices.**
  dlg-108: "Rock tribe holds the east blanket."
  dlg-109: Down is the benches' promise. dlg-110: "Side
  tribe, north corners… Judge us at 4 a.m." Bible §3
  agrees verbatim. The map carries exactly one zone for
  each: merch_block_main_east, benches_south, nw_corner.
- **The rung's consequence is the data's, not invented.**
  encounters-waves.json (goof-economy): "(3) if a tribe
  member hears it and no grandmother is in earshot, the
  confrontation goes physical (the jam insult/stab
  path)." The jam path survives as data in dialogue.js
  LINES (confrontation.insult: "You insulted them. They
  pulled a knife!" / confrontation.stab: "STABBED!
  Choose your words more carefully."), and the jam's
  physical answer has a standing weight and cause: the
  rival's hit in v1.js — 10 damage, cause 'rival'
  (a survivable cause in effects.js; a DEATH_CAUSES
  entry in stain.js).

## Unit 1 — dealer-court gets its body (cast commit e33eedb)

- **Data** (`client/data/npc-routines.json` `dealerCourt`):
  one record — THE CONNECTION at merch_block_main_east,
  offset [0,0] (the zone centroid: his table), window
  23:00–01:00 around the midnight sitting. The window's
  hour of grace either side of midnight is this lane's
  reading of the set piece, named in the record's source.
- **Dealer** (`npc.js dealDealerCourt`): the
  grandmothers' place-anchored idiom — zone by id,
  dealt windows (midnight-wrapping), finite, no rolls,
  every body carrying its because. Type/role
  'connection', named, faction DEALERS ("I am the tax,"
  dlg-049).
- **Census + door** (`v1-entities.js`): dealt in
  updatePopulation, merged into populationBodies as
  source 'dealer-court'; `encounterInteract` routes
  type 'connection' to `dialogueInteract(body,
  'dealer-court')` beside the law body's law-stop route;
  the prompt at his body reads the court's audience.
  His ear also counts as a dealer's in speakGoof's
  hearer resolution (he is the dealer above dealers).
- **Proof** (suite §§0/A1/B): the bank's placement pins;
  the deal (midnight + 23:30 stand at the centroid;
  12:30 and 01:00 honestly empty); in the loop at 23:50
  the census carries him on his ground, INTERACT opens
  dealer-court (view treeId pinned), the summons node
  offers the word, and choosing it through THIS mouth
  stands the mark (dealer heard, unadjudicated), closes
  the blanket, and stands the summons named goof.

## Unit 2 — tribe bodies for the goof rung (commits 4dfe234 + e33eedb)

- **Data** (`npc-routines.json` `tribes`): three
  records, two bodies each, offsets flanking the zone
  centroid, facing it. Rock — east blanket, 17:00–05:00
  (the blanket's dealing hours). Down — the benches,
  20:00–05:00: the dusk start is this lane's call, named
  in the record — the benches are the grandmothers'
  ground by day and the promise is a night promise; the
  20:00–21:00 overlap with the grandmothers' evening
  watch is deliberate, the one hour the rung's guard
  can fail in real play. Side — nw_corner, 22:00–06:00
  (the night shift dlg-110 describes).
- **Dealer** (`npc.js dealTribes`): same idiom. Typing
  is the point: role/type 'tribe', a `tribe` field
  naming the flag, faction DEALERS — Lane G's
  reactionFor reads them on the DEALERS rows (suite:
  a burn confronts, a sale is ignored), and the goof's
  hearer resolution finds them by the tribe field.
- **The rung** (`main.js speakGoof`, in the data's
  escalation order, between the summons and the law):
  a tribe hearer with NO grandmother in earshot →
  `goof.tribeAnswered` increments, the journal takes
  the jam's own lines, and `game.loopDamage(10,
  'rival')` answers through the lethal-damage door.
  A grandmother in earshot holds the hand; the court
  prices the word instead. The rung-3 comment that
  read "named, not faked" is rewritten to the built
  truth.
- **Proof** (suite §§A2/C/D/E): the deals (all three
  flags at 23:00 and 04:00; rock+down at 20:30; side
  alone at 05:30; nobody at 12:30); in the loop — at
  20:30 on the benches, with a grandmother AND a down
  body both staged inside the 180px earshot, the word
  is heard by both and NOT answered (health holds, the
  summons stands); at 23:00 on the north corners, side
  inside earshot and no grandmother anywhere, the word
  IS answered (health 100 → 90, tribeAnswered +1, the
  stab line in the journal); at 12:30 with no tribe
  hearer, the word stands unanswered. And the full
  chain in Unit 1's own proof: the word spoken in the
  Connection's court at midnight is answered by rock,
  who holds that blanket — body to consequence with no
  staging seams.
- **Staging lesson (in the suite)**: the entities clock
  re-reads the wall clock on its own ~1s timer, so a
  stubbed jump lands when the timer fires, not when the
  stub moves; the suite settles on the loop's own clock
  text before reading the census (settleClock).

## Unit 3 — bundle v11 (manifest commit 670adb3)

- **Build-Id `skidz-bundle-v11-b4402bde61bd`** — 238
  content files, 47,658,197 B, CLIENT_MATCH true over
  the full hash inventory (inventory script at
  ~/workspace/skidz-wave4-scratch/inventory.mjs);
  assembled from HEAD 670adb3 with client/ clean.
- Gates against the bundle/tree: BOOT OK; bundle_test
  63/63; integration_acceptance 10/10;
  integration_closure 21/21; wave4_cast 28/28;
  last_remainders 39/39; wave3_cast_stock 40/40;
  weed_supply 56/56. Grep proofs inside dist:
  dealerCourt in dist/data/npc-routines.json,
  tribeAnswered in dist/js/main.js, dealTribes in
  dist/js/npc.js + dist/js/v1-entities.js.
- **Play host swapped: play.cutecity.cc serves v11** —
  deploy.py DEPLOY_DONE, verify.py VERIFY_OK;
  cache-busted decider: live /BUNDLE-MANIFEST.txt
  serves the v11 Build-Id; live /js/main.js sha256
  6542e01e3086e55a… byte-identical to dist; live
  /data/npc-routines.json carries the dealerCourt
  record.
- **Itch zip v11**: ~/workspace/skidz-upload/
  skidz-current.zip replaced — 27,528,919 B, sha256
  20bdacccd1e135f97f22be1fd7218d180d6b7f00bf842ab073811b4d318b947e,
  239 file entries, index.html at root, zero *.sig /
  .edge-v1-* entries, CRC clean, zipped manifest reads
  the v11 Build-Id. Packaged only — the upload remains
  the principal's Turnstile step.
- **Regression gate, reported whole** (`replay_
  regression`, run once at 108 suites): **106/108
  suites, 4,975/4,977 checks, exit 1** — the two red
  suites are neither Wave-4's nor regressions:
  entities_update (11/12 — its diagnostic brackets the
  REAL vancouverNow at init and a real minute boundary
  crossed inside the bracket: clock=13:45 vs bracket
  13:44..13:44) and transit_live (27/28 — the live-feed
  suite, "rider ends at stop B" against the live
  repeater; it has tripped gates before, Wave-3's
  receipt records the same). Both re-run standalone
  immediately after: entities_update **12/12 twice**,
  transit_live **OK twice**. All Wave-4-adjacent lines
  in the gate as-run: wave4_cast 28/28,
  last_remainders 39/39, integration_closure 21/21,
  wave3_cast_stock 40/40, population 34/34, witness OK,
  dialogue 76/76. Full output:
  ~/workspace/skidz-wave4-scratch/gate11-output.txt.

## Commits

- `4dfe234` — Unit 2 (machinery): the tribe rung built
  in speakGoof (inert until hearers exist).
- `e33eedb` — Units 1+2 (cast): the data records, the
  two dealers, the census merge, the interact door,
  and the proof suite (28/28).
- `670adb3` — regression manifest: wave4_cast_test
  listed (108 suites).
- This receipt's commit (dist/ is gitignored; the zip
  lives in ~/workspace/skidz-upload/).
