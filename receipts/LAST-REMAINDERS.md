# LAST-REMAINDERS — THE SPOKEN GOOF + THE TRUE BUS CAUSE

S6a's receipt named exactly two unwired items left in the
waves/death machinery: (2) "Summons trigger: the spoken
goof — no spoken-goof surface exists in the loop" and (4)
"Bus death cause is a proxy — map.js discards its transit
'hit' event inside Map.update; main.js infers 'bus' from
health falling during that call and a bus within 40px."
Both are closed here, in the shipped loop, proven by
`tools/last_remainders_test.mjs` (**39/39**, five green
runs: three consecutive at landing, one in the bundle
gates, one in the full gate).

Verification boundary: **TEST-VERIFIED** (headless shipped
loop + play-host byte proofs). No human playtest.

## Premise checks (inspection before building)

- **The word had lines but no mouth.** The goof economy's
  three authored lines (dlg-065 law, dlg-075 grandmother,
  dlg-131 grandmother) sat in the bank in NO tree. The
  bank's 158-line count is an asserted invariant
  (dialogue_test), so no line was added — dlg-065 is
  Park's own arrest line and fits law-stop exactly;
  dealer-court answers through its existing `refused`
  node (dlg-048, the connection's cold no).
- **dealer-court and law-stop were never started by the
  loop** (only dealer-approach by default and
  grandmother-court by loopCourt). Law bodies routed to
  the runner's bare 'talk' bark. So Unit 1 also wires the
  reachability its surface needs (below).
- **'bus' needed no vocabulary work**: it was already in
  stain.js's DEATH_CAUSES, already had its ghost skin
  ('flat') and its epitaph ('The bus did not stop. It
  never stops.'). The only defect was the discarded
  event and the proxy that replaced it.

## Unit 1 — the spoken goof (commit b366581)

- **Data** (`client/data/dialogue-street.json`): a `goof`
  option ("Say the word: \"Goof.\"", effect
  `{kind:'story', verb:'goof'}`) on dealer-court's
  `summons` node → `refused`, and on law-stop's `stop`
  node → a new `goofed` end node speaking dlg-065.
  validateTrees clean; dialogue_test 76/76 (158 lines
  intact, 8 trees).
- **Reachability** (`client/js/v1-entities.js`): a law
  body (Sergeant Park, dealt by the patrol cast) now
  opens 'law-stop' on interact instead of the bare talk
  bark. **Named remainder**: dealer-court still has no
  cast body of its own (the connection is not a dealt
  body); its goof mouth is wired in data and consumed by
  the same machinery, proven through the loop's own
  startDialogue seam — the status grandmother-court held
  at S6a before Wave-3 dealt its bodies.
- **Consumption** (`client/js/main.js`): a CHOSE handler
  on the dialogue bus — the CHOSE record IS the speech
  act. Hearer resolution by presence (partner by tree +
  census bodies within 180px, Lane G's loud noise
  radius), in the data's escalation order:
  1. **Dealer hears → the blanket closes.** The mark
     stands at `waves.goof` (day, speeches, heardBy,
     blanketClosed, adjudicated) and is receipted in
     `game.journal.burns`. While closed,
     `loopDealerCommit` and `loopVendorBuy` refuse with
     code 'blanket-closed' — no dealer trade settles.
     Inspect stays ungated on purpose: routeDialogueEffect
     falls through to a blind buy when inspect fails, so
     gating inspect would open a bypass; the blanket is
     about settlement, not sight.
  2. **The court is called in.** `waves.summons.pending`
     stands, named `summons.goof`; loopCourt convenes it
     where a grandmother stands (bench anchor fallback) —
     the waves machinery's own consequence, on its own
     schedule.
  3. **Tribe hears, no grandmother → physical.** NAMED,
     NOT BUILT: the shipped cast deals no tribe-typed
     bodies (the tribes ride the DEALERS faction; Dusty
     is type 'dealer' and is rung 1's hearer), so this
     rung has no hearers to resolve against. It fires
     for nobody today, and the receipt says so rather
     than staging a fake hearer.
  4. **The law hears → arrest as rescue.** Every held
     bag/good is confiscated through the dealing ledger
     with cause 'arrest-confiscation' (the patrol
     arrest's own shape), journaled in Park's words.
  A fresh speech after adjudication re-opens the account
  (a new debt; the old price covered the old word).
- **Adjudication**: the grandmother-court ENDED handler
  prices a standing goof on any hearing — treaty or
  closure, the blanket reopens — journaled.
- **FOUND + FIXED in this machinery**: the court's ENDED
  handler read its verdicts with
  `ended.choices?.includes('treaty')`, but the dialogue
  engine records choices as `{nodeId, optionId}` objects
  — the comparison could never match, so **the treaty
  never granted and the closure never closed** in the
  shipped loop. The handler now maps optionIds first.
  Proven in the suite: after the goof, the court convenes
  and `waves.treaty === true` lands, the blanket reopens,
  and a dealer commit settles again.

## Unit 2 — the true bus cause (commit 354281f)

- `client/js/map.js`: `Map.update` returns stepTransit's
  events (it discarded them; `updateBuses` already
  returned them). Every other caller ignores the return.
- `client/js/main.js`: the proxy block (health fell + bus
  centre within 40px → 'bus') is deleted. A 'hit' event
  in the returned events names the cause — buses are the
  only vehicles on this channel; cars keep naming
  'traffic' through loopDamage. The old read missed any
  hit whose bus centre stood >40px off, which is most of
  a 104px bus.
- `client/js/ui.js`: the death screen's epitaph lookup is
  exported pure as `deathCauseLine(cause)` (the
  darknessAt precedent); the screen reads it.
- **Proof** (suite §§6–8): overlapping a DWELLING bus
  through direct Map.update calls returns zero hit events
  and costs <24 health (proximity is not the signal);
  a real moving bus, tracked standing at its centre at
  exactly one hit of health, kills through the loop's own
  step and the stain reads **'bus'**, with
  `deathCauseLine('bus')` speaking its epitaph; a car
  kill through the damage door still reads 'traffic';
  death_causes suite green.

## Unit 3 — bundle v10 (manifest commit 4f45a9f)

- **Build-Id `skidz-bundle-v10-fffff2b239eb`** — 238
  content files, 47,645,945 B, CLIENT_MATCH true over
  the full hash inventory (inventory script at
  ~/workspace/skidz-bundle10-scratch/inventory.mjs);
  assembled from HEAD 4f45a9f with client/ clean.
- Gates against the bundle/tree: BOOT OK; bundle_test
  63/63; integration_acceptance 10/10 (exit 0);
  integration_closure 21/21; weed_supply 56/56;
  last_remainders 39/39; dialogue 76/76; death_causes OK.
- **Play host swapped: play.cutecity.cc serves v10** —
  deploy.py DEPLOY_DONE, verify.py VERIFY_OK;
  cache-busted decider: live /BUNDLE-MANIFEST.txt serves
  the v10 Build-Id; live /js/main.js sha256
  806c5f11a15518e6… byte-identical to dist; live
  dialogue-street.json carries both goof options.
- **Itch zip v10**: ~/workspace/skidz-upload/
  skidz-current.zip replaced — 27,537,089 B,
  sha256 037b95733e5bc91a59920cb9de640acb26f470dc956fc8a75a1a341150dedf1a,
  239 file entries (+16 directory
  records), index.html at root, zero *.sig / .edge-v1-*
  entries, CRC clean, zipped manifest reads the v10
  Build-Id. Packaged only — the upload remains the
  principal's Turnstile step.
- **Regression Refresh 10** (the full gate, run once,
  reported whole): `replay_regression` exit 0 —
  **107/107 suites, 4,949/4,949 checks, 26/26 scenarios,
  ALL PASS** (last_remainders listed as it landed).
  Named lines as-run: integration_closure 21/21, wave3
  40/40, weed_supply 56/56, last_remainders 39/39,
  transit_live 28/28 (a statement about this run only).
  Full output: ~/workspace/skidz-bundle10-scratch/
  gate10-output.txt.

## Commits

- `354281f` — Unit 2: bus hit event threaded
  (map/main/ui).
- `b366581` — Unit 1: the spoken goof (data,
  v1-entities, main) + the proof suite; the court
  verdict fix rides in it.
- `4f45a9f` — regression manifest: last_remainders_test
  listed (107 suites).
- This receipt's commit (dist/ is gitignored; the zip
  lives in ~/workspace/skidz-upload/).
