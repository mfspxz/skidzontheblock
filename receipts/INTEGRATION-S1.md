# Receipt — INTEGRATION STREAM 1 (coordinator's integration pass, lane S1)

Status: DONE — the shipped loop is wired to the proven
modules, in Session Zero's stranger-impact order (F1–F5)
plus the platform items. Files owned and edited:
client/js/main.js (six chunks, six commits), the ONE depot
rebind line + import in client/js/jobs.js (one commit).
client/index.html needed no change (SW registration lives
in main.js, per the U-018 note). Stream 2 owned
v1.js/v1-entities.js concurrently and was not touched.

Commits: 86d223f (chunk 1) · 37bda69 (chunk 2) · d3d55a8
(chunk 3) · 358068c (chunk 4) · 45b938a (rebind) · 46761c7
(chunk 5) · 540505e (chunk 6).

## Chunk 1 — foundation (F2 base + PLATFORM)

- Governor booted at module level (systems/governor.js).
  Chains persist in the save.js envelope under
  `skidz.governor.v1` and restore through the governor's
  audited wholesale door (restoreChains — a broken stored
  chain refuses whole and the governor starts fresh, warned
  in the open). persistGovernor() runs after every accepted
  proposal / start-life.
- The canonical character facade (WO-011 GAP-1): one
  object — { name, alive, cash (cents), inventory, respect,
  sleepSpotId, zone, x, y } — with `tier` a GETTER over
  governor.totals() (GAP-3: tier truth is the fold, callers
  mirror by construction) and `locker` a getter over the
  STAIN account's locker (GAP-1 ruling: locker is account
  property, spec §3.7).
- Zone feed created here per receipts/U-027-laneC.md:
  `createZoneStatusFeed({ governor })` + `UI.setZoneFeed`.
- Manuals shelf (WO-108 wiring note): `game.manuals` is the
  manuals.js reader surface; `game.manualShelf` is
  sections('part-v') (falling back to all sections). The
  RAG-side half — Rag.setBooks(governor) — fires at every
  dawn settlement (chunk 2). A MANUAL DOM section inside
  rag.js's own render is rag.js's file: CROSS-CALL below.
- Bus emissions (U-021 wiring note, its named sites):
  TIME_TICK in frame()'s accumulator loop, payload
  { dt, hour }; MOVEMENT in update() beside recorder.record(),
  emitted when the position changed, payload
  { x, y, facing, vx, vy } (vx/vy are the input vector —
  Player exposes no velocity; the note's player.js COLLISION
  site is Stream 2's file: CROSS-CALL below).
- SW registration (U-018): `navigator.serviceWorker.register(
  './sw.js', { type: 'module' })` in boot(), guarded by
  `'serviceWorker' in navigator` (absent in the boot-test
  stub, so the gate is untouched there).
- U-022 resume: loadPlayerState at boot, applied to Player
  when a save exists.

## Chunk 2 — the clock, sync, the dawn rite (F1/F2)

- Day cycle (U-019) created with resumeFromMs read RAW from
  the player-state envelope's savedAt (U-023's named
  one-liner — loadSlot does not surface savedAt). frame()
  calls dayCycle.update(Date.now()) once per frame and
  consumes every returned rollover IN ORDER via
  consumeRollover → settleNight(ev.previousDay).
- WO-102 sync boot (async, fire-and-forget from boot()):
  loadOrCreateIdentity → createSyncClient({ identity,
  governor, fetchTransport(), storage }) →
  resolveDivergence() called at boot per its contract
  (drain → pull → preserve → rehydrate; offline it refuses
  at stage 'sync' and touches nothing; the outcome is
  recorded on game.integration.divergence). If local
  proposals landed before the client existed, divergence
  resolution is DEFERRED (named on game.integration) and a
  plain sync() runs instead — restoreChains never
  overwrites unqueued local activity.
- proposeViaSync / startLifeViaSync: the loop's only doors
  for value-bearing change. With a client, proposals apply
  locally at once (provisional §6.7) and queue; without one,
  they go straight to the governor, flagged local-only.
- Dawn settlement (U-011 + DAWN-LIVE composition, proven
  44/44 + live): settleNight(nightKey) hands settleDawn a
  governor whose propose() IS proposeViaSync — the exact
  DAWN-LIVE facade. It folds tonight's stains + dig reports
  + a real runDawnBuff pass (piece/crew stores on the loop's
  storage) + the depot ledger (chunk 5), and on success:
  settlement headline via UI.showPrompt, Rag.setBooks(
  governor), tonight reset, player state saved. Exactly-
  once is dawn.js's already-settled refusal per night key.
- savePlayerNow(): snapshotPlayerState(Player, { inventory:
  { cash: character.cash, items: [] } }) through
  savePlayerState — the envelope whose savedAt seeds the
  next session's resumeFromMs. Called at dawn and death.

## Chunk 3 — F1: survival and the dealt night

- Survival (WO-008) consumed per fixed step in
  stepIntegration(): env = { hourFloat: game.hour (the jam
  clock, per survival.js's own header), effects: the day
  cycle's live survivalEffects(), sleeping, sheltered:
  false }. Returned damage lands on Player.stats.health —
  the CHARACTER's health pool (harness ruling: survival
  returns damage, the caller applies; the pool is the
  character's). Player.stats.sleep = restedness(survival)
  every step — restedness IS the HUD sleep stat.
- Collapse (§3.6): survival's collapse event →
  beginNightSleep(): placementFor(character, spotRegistry)
  (chosen spot if set, else where they lie, street tier);
  the night is DEALT (dealNight seeded from day key +
  death count + instant) and resolved by simulateNight
  against the facade + stain account; the report joins
  tonight.digReports for dawn. A dig's first cause string
  is shown verbatim (CHANCE-DOCTRINE rule 5 — the loss
  names digger, route, hour, exposure). The sleeper body
  is put in the sleeper store and DRAWN (drawSleeper) for
  the sleep's duration; the recovered event ends the sleep
  and removes the body.
- Sleep spots (content, §3.6 ladder): shelter at Carnegie
  (spawnPoints[0]), doorway at Main (spawnPoints[1]), couch
  at Cordova (spawnPoints[2]), squat at Pigeon Park
  (spawnPoints[4]). Standing within 30px of a spot marks it
  the character's chosen spot.
- The jam day's 07:00 break: game.day increments and the
  in-session night settles under a `jam:day-<n>` key — it
  can never collide in the dawn ledger with a real-clock
  rollover settlement (previousDay keys), and dawn.js
  refuses any key twice regardless.

## Chunk 4 — F2: standing the player can read (gate T2)

- Per step: game.globalRep = governor.totals().rep (the
  HUD's GLOBAL REP reads state.globalRep first — it now IS
  the receipt fold) and game.status = statusOf(governor).
- A status line is drawn under the transit label in the
  same style: `T0 · REP 30 · HANDLED 488¢ · PURSE 0¢` —
  tier, rep, and cash-handled folded from the chains at
  that step; PURSE is the facade's cash on hand, a
  different quantity, labelled as itself. This is the
  surface T2's non-waivable comparison reads.
- Zone feed fed per step: zoneFeed.update(Player.x,
  Player.y, census) where census is game.npcBodies IF
  Stream 2 publishes it, else [] — at this stream's wiring
  time no npcBodies surface existed, so the feed runs on
  governor meters + standing affinity (its named derivation
  mode); the plate (Lane C's U-030) already reads the feed
  through UI.setZoneFeed. CROSS-CALL below.

## Chunk 5 — F3: the earn loops + THE DEPOT REBIND

- THE REBIND (commit 45b938a, jobs.js — exactly the
  DEPOT-SWAP receipt's two moves, no other line):
  `import { depotPayout } from './depot.js';` added and
  `const split = depotPayoutPlaceholder(grossCents, dials);`
  → `const split = depotPayout(grossCents);`.
  depotPayoutPlaceholder remains exported (the brief scoped
  the rebind to the call + import; deletion is a later
  cleanup, not this pass). Verified: jobs 46/46,
  depot_swap 36/36, depot 33/33, boot OK.
- The job system rides a street graph built from the
  twin's own spawn points (5 nodes, 5 edges, Dijkstra
  routes) with places named from the same points. J
  (Input 'journal', incl. the touch button in index.html)
  starts the next loop in rotation — errand → depot →
  trike — when no job is active; tier gating is jobs.js's
  own read of the facade's tier getter (trike refuses
  'tier-locked' below T1, prompt names the need).
- Per step: jobs.update(dt); completions collected from
  jobs.receipts. Each receipt's transition goes through
  adapter.transitionFromReceipt (GAP-2: nested → flat)
  into proposeViaSync. Depot receipts are ALSO counted
  into the depot ledger via recordRun({ runId: jobId,
  containers, rejects }) — the book dawn settles.
  Parity discipline (DEPOT-SWAP §2/§4): the jobs receipt's
  transition is the one proposed; the ledger's own
  governorTransitionFor is never proposed a second time.
  Held (review) runs propose nothing — their jobs receipt
  carries cashHandled 0 and no transition is emitted by
  the adapter for it, matching the core's null.

## Chunk 6 — F4/F5: death and the haunt

- handleDeath reworked onto the facade. GAP-4 composition
  (the full_life_live proof, 119/119): account.rep is set
  to governor.totals().rep BEFORE applyDeath, so stain.js's
  tithe arithmetic runs on the canonical number; the tithe
  (repBefore − account.rep after) lands as
  { type: 'rep-grant', amount: −tithe, source:
  'death-tithe' } through proposeViaSync; startLifeViaSync
  archives the life and queues behind the tithe. The stain
  joins tonight.stains for dawn.
- F4: this handler takes NO cash outside applyDeath +
  governor transitions — there is no skim on this side.
  THE SKIM ITSELF is one line in v1.js respawn()
  (`const penalty = Math.min(10, state.cash); state.cash
  -= penalty;`, v1.js:398–399 at wiring time) — Stream 2's
  file, not edited here: CROSS-CALL below.
- F5: on death the stain is published through the WO-103
  haunting client (submitDeath; offline it queues inside
  the client). refreshHauntings() — called from the sync
  boot continuation — fetches the zone pool via
  hauntingClient.fetchZone(ZONE, { localStains,
  curatedStains: curatedHauntings() }) and records the
  source honestly on game.integration.haunting ('server'
  or 'local-only (<code>)', RFC-001 C3 labelling).
  game.hauntingPool holds the merged pool. And the
  returning player is POINTED: the respawn prompt names
  the stain's coordinates — "Your stain waits at (x, y) —
  go and meet yourself." game.stainList = mergeStains(own)
  (own + curated, deduped) is the list surface; the drawn
  ghost visuals stay own-stain-only because curated
  replayRefs are provenance refs, not logs in the local
  replay store (stainPlayback returns null for them and
  the existing filter drops them — unchanged behaviour).

## Cross-calls for Stream 2 (named, not edited)

1. F4's skim line: v1.js respawn() — remove the
   `Math.min(10, state.cash)` penalty so death costs flow
   only through applyDeath + governor transitions. (S2's
   receipt 3e9732d landed during this stream; if the line
   already went there, this call is answered.)
2. U-021 COLLISION emission: the receipt's exact site is
   inside Player.update where canOccupy() zeroes an axis —
   player.js/v1 territory. This stream emits TIME_TICK +
   MOVEMENT from main.js per the same receipt.
3. Zone census: the feed reads game.npcBodies if present.
   S2's population wiring (receipt 3e9732d) consumes the
   spawner inside v1-entities; if it also publishes bodies
   on game.npcBodies, the census lights up with no further
   main.js change.
4. rag.js: a MANUAL DOM section beside THE BOOKS (WO-108
   note's suggested render) — this stream exposes
   game.manuals + game.manualShelf and feeds
   Rag.setBooks(governor) at dawn; the render is rag.js's.

## Seams named (not papered)

- Sleep does not arrest movement: collapse resolves the
  night and the body record exists in the world, but the
  player can still walk while `sleeping` restores
  exhaustion. Arresting input is a player.js/v1 seam —
  no main.js surface owns the player's velocity.
- Governor persistence is this stream's addition (the
  envelope above): WO-102's design rehydrates from the
  server; the local envelope keeps offline chains across
  reloads until resolveDivergence next runs. Both doors
  are audited (restoreChains); neither invents state.
- accountsById for runDawnBuff is {} in the loop: pieces
  authored by loop players carry author ids the loop does
  not resolve to stain accounts, so longevity rep reaches
  the settlement fold through dawn.js's buffs count (the
  repAwarded sum) — the governor move is settleDawn's
  rep-grant of that sum, exactly as composed in DAWN-LIVE
  where the author was a test account. In-loop piece
  authorship resolution is a walls/spray seam (Stream 2's
  spray surface), not a settlement gap.

## Gates (stream end, this tree)

- boot_test: BOOT OK after EVERY chunk (6/6 commits).
- full_life_test: 46/46. full_life_live_test: 119/119.
- credits_test: 63/63 — one mid-stream red, diagnosed:
  editing jobs.js (the rebind) stale-dated its credits
  wall panel until the module was re-signed (the wall
  verifies against the proof-ledger manifest; re-signing
  the edited organelle is Lane C's designed maintenance
  rule). jobs.js re-signed this stream; NO credits.js
  edit was needed or made.
- Suites re-run at stream end, all green: bus 40,
  save_schema 27, day_cycle OK, clock_continuity 18,
  offline_chain 20, wo102 50, wo103 31, telemetry 29,
  dawn 15, dawn_live 44, depot_live (gate), sleep 53,
  survival OK, stain 38, hauntings_curated 22,
  zone_status ALL PASS, wo005 PASS, manuals 405.
- Full regression gate (tools/replay_regression.mjs):
  run 1 — 72/74 suites, 3,787/3,790 checks, the two reds
  being transit_live (1 check) + one further load flake;
  run 2 — 73/74 with transit_live the only red. The two
  red-by-design acceptances FLIPPED GREEN with Stream 2's
  wiring (entities_update 12/12, stale_traffic 10/10,
  re-run individually at stream end). transit_live re-run
  standalone at stream end: TRANSIT LIVE OK — it is the
  documented load flake (Lane A W12 / Lane D W15: flakes
  under load ~10–25, green on individual re-run), not a
  regression from this stream: no transit or map code was
  touched here.
- Grep evidence: `depotPayout(` in jobs.js = 1 (the
  rebind; 0 before this pass); `serviceWorker.register`
  in main.js:766; `resolveDivergence` main.js:291;
  `createDayCycle({ resumeFromMs:` main.js:176;
  `createZoneStatusFeed` main.js:146.

## G4 manual section (draft, for the SupDox fold-in)

§INTEGRATION. The loop and the ledger are the same game
now. How: at boot the governor's receipt chains are
restored from the save envelope, the sync client resolves
any divergence against the server's canonical chains, and
the day cycle is seeded with the save's timestamp so
dawns that passed while the game was closed are settled,
in order, before play resumes. Every value-bearing act in
the loop — a job's pay, a death's tithe, dawn's longevity
grant — is a governor transition, proposed through the
sync client, applied locally at once and queued for the
wire. The HUD's standing is the governor's fold read at
the same step: the rep on screen is the rep in the
receipts, and the status line prints tier, rep, and
cash-handled beside the purse so the two quantities are
never confused. Sleep is physical: exhaustion collapses
the character where they lie (or at the spot they chose),
the night is dealt face-up from its seed, diggers pay
barriers and accumulate exposure, and every dig's cause
is printed with the loss. Dawn settles the night once —
stains, digs, the depot book, the buff crew's rep — and
refuses a second settling of the same night before
anything moves. Why: Session Zero showed a jam loop whose
numbers answered to nothing, a night that could not
occur, and a death that silently took $10; integration is
the pass that makes the shipped loop be the game the
modules already proved — one set of books, one night,
one death, all receipted. ELI25: before, the game kept
its diary in pencil in a drawer nobody opened; now the
diary is the game — what the screen says happened is
what the receipts say happened, and the morning clerk
stamps each night exactly once.
