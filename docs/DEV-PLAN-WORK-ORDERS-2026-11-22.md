SKIDZ ON THE BLOCK — DEVELOPMENT PLAN + WORK ORDERS v1.0
Derived from: DESIGN-SPEC-2026-11-22 (v1.0) + RFC-001 rev3

Date: 2026-11-22 · Status: READY TO DISPATCH
How to use: each work order is a self-contained unit — ID,
phase, dependencies, deliverable, acceptance. A builder
(human, Kimi, or lane) takes ONE order, builds exactly it,
and proves acceptance with the stated receipt. Orders do not
freelance scope: anything not in the order is a new order.
Sign every deliverable (pl wsign) — unsigned is unfinished.

GLOBAL GATES (apply to every order):
  G1. RFC-001 invariants C1–C6 hold; a deliverable that
      violates one fails regardless of its own acceptance.
  G2. No D1 polling loops, anywhere, ever (spec §6.6).
  G3. Numbers are literal; dials are config, never constants
      buried in code.
  G4. Every deliverable: code + tests + its SupDox manual
      section, or it is not done (Manual Forge rule).

======================================================================
PHASE 0 — THE BOOK EXISTS (single-player core, offline-complete)
Exit gate: a stranger can download the game, play a full life
offline — hustle, climb, sleep, get dug, die, haunt — and the
itch page ships. NO press or network features beyond §0 scope.
======================================================================

WO-001 WORLD PIPELINE. Deps: none.
  Build: OSM extract for the spec §2.1 box → typed-traits
  graph entities + compiled tile data (streets, buildings,
  surfaces registry incl. paintable surface_ids, box
  locations, stations, stops). Offline build tool, rerunnable.
  Acceptance: box renders in a test harness; entity count and
  bounds verified against the spec; ≤ 8 MB compiled world;
  every surface/building/stop has a stable ID; rerun is
  byte-identical.

WO-002 SHELL REFACTOR. Deps: WO-001.
  Build: jam client (index.html/main.js/style.css) modularised
  — renderer, input, camera, entity store, feed clients —
  vanilla JS, no framework; WASM loader for organelle modules
  (organelle-host pattern) with ref-geo-point + ref-hash-seal
  loaded as proof.
  Acceptance: jam build's existing loop (move/dodge/deal/
  survive) plays inside the new shell at 60 fps on a mid
  phone; the two WASM modules load and answer test calls.

WO-003 TRANSIT CLIENT. Deps: WO-002.
  Build: consume translink-repeater /v1/vehicles|trips|alerts;
  interpolate vehicle motion from feed timestamps; boarding
  model (wait at stop → board on departure → ride → alight);
  SkyTrain + SeaBus as routes on the same feed. Fallback:
  bundled schedule simulation when the repeater 503s
  (key not yet set) or is unreachable.
  Acceptance: with the repeater live on any GTFS-RT feed, real
  vehicles move on the twin and are rideable end-to-end;
  with it down, simulation runs and the UI says so honestly.

WO-004 WEATHER + CLOCK. Deps: WO-002.
  Build: world clock = America/Vancouver; weather client
  (Open-Meteo) with KV-cached server poller (10-min floor,
  one writer); rain/cold states into the survival model.
  Acceptance: in-game conditions match the real Vancouver
  reading at check time; clock drift vs real time < 1 s.

WO-005 CHARACTER + STATUS. Deps: WO-002.
  Build: account/character model (spec §3.1–3.2); status
  ladder T0–T4 with dial-driven thresholds; promotion as a
  governor-verified transition (local governor for Phase 0 —
  same interface as §6.3, in-process).
  Acceptance: a scripted life climbs T0→T2 on receipts alone;
  client-side threshold forgery fails verification in tests.

WO-006 FACTIONS + RESPECT. Deps: WO-005.
  Build: four faction meters, opposed-pair action effects,
  respect gates on jobs/prices/spots; LAW attention as patrol
  pressure.
  Acceptance: the spec §3.3 example actions move exactly the
  specified meter pairs; gates open/close at dial thresholds.

WO-007 JOBS v1 — TRIKE + DEPOT + ERRANDS. Deps: WO-005, WO-006.
  Build: trike shift loop (pick up, ride the twin's streets,
  fares), depot run loop (VanCan simulation rules — depot
  count pays, is_simulated always true, locked split math),
  errand board. Cash-handled accounting to receipts.
  Acceptance: all three loops complete end-to-end; depot
  payouts match the locked test vectors (1000¢→690/210/100
  family) in unit tests.

WO-008 SURVIVAL + THE NIGHT CURVE. Deps: WO-004, WO-005.
  Build: hunger, cold/wet, exhaustion; hazard pressure curve
  22:00→04:00 peak → 07:00 break (dial-shaped); daylight
  service hours.
  Acceptance: a simulated 24 h shows the specified curve;
  a character who ignores all three pressures dies of it.

WO-009 SLEEP + DUG. Deps: WO-008.
  Build: sleep spots (quality ladder, spec §3.6), log-off =
  sleep in place, scripted diggers in SP (NPCs + hazard
  events rob sleepers at the jam's 10–90% cash range), dream
  stain recording on the owner.
  Acceptance: sleeping rough loses more, on average, than
  sleeping in the best spot across 100 simulated nights;
  locker contents are never touched (test asserts).

WO-010 DEATH + LOCKER + FIRST HAUNTINGS. Deps: WO-009.
  Build: permadeath; account persistence (rep with death
  tithe, cosmetics, locker 4 slots); bloodstain write + local
  replay playback (input-log format, hash-sealed); ghost
  sampler from local replay store.
  Acceptance: die → new character → walk to your own stain →
  watch your own last 30 s. The full loop, offline, in a
  test playthrough recording.

WO-011 OFFLINE BUNDLE + ITCH SHIP. Deps: WO-001..WO-010.
  Build: downloadable bundle (world, curated hauntings slot —
  empty-but-formatted at launch, launch manuals), itch page
  refresh: free browser edition + downloadable, donations on,
  supporter pack file slot prepared (content lands Phase 1).
  Acceptance: clean-machine install plays the WO-010 loop
  with networking disabled at the OS level. THIS is the
  Phase 0 exit gate; the principal plays it before it ships.

======================================================================
PHASE 1 — FIRST ISSUE (haunting live + the press opens)
Exit gate: two strangers' deaths haunt each other's games;
the RAG Vol. 1 No. 1 sits in the boxes; a wall downtown
carries a player's piece; a second paper exists that the
estate did not write.
======================================================================

WO-101 BACKEND FOUNDATION. Deps: Phase 0 exit.
  Build: account service + governor as Workers (spec §6.3);
  D1 schema (haunting index, paper registry, surface
  registry — zone-indexed); R2 blob store; KV dials; receipt
  chain live. Reads on player events only (G2).
  Acceptance: governor verifies/rejects the spec §6.3
  transition list in integration tests; D1 read pattern
  audit shows zero polling reads.

WO-102 SYNC (NOTER ENVELOPES). Deps: WO-101.
  Build: offline queue → signed envelopes → governor
  resolution at sync ("the block settles its books", §6.7);
  notebook sync (papers taken, notes left, manuals held).
  Acceptance: play offline 1 h, reconnect, state reconciles
  with receipts for every queued action; forged envelopes
  reject.

WO-103 HAUNTING SERVICE. Deps: WO-101.
  Build: stains/ghosts/dream stains served per zone from D1
  index + R2 replays; view-count persistence rule (§4.1);
  golden stain rendering for T4 deaths.
  Acceptance: player A's death appears in player B's world
  within one zone-entry; replay integrity verifies by seal.

WO-104 NOTES. Deps: WO-103.
  Build: template-phrase note system + rating trickle to rep.
  Acceptance: the template grammar cannot encode a string
  outside its phrase parts (property test); ratings move rep
  by dial amounts only.

WO-105 PAPERS + BOXES. Deps: WO-101, WO-102.
  Build: paper manifest format + publish flow (print-cost
  sink), box stocking per zone, reading in the notebook;
  the RAG as paper #1 (content: principal's, his voice pass
  is the acceptance signature).
  Acceptance: a test publisher (not the estate) publishes a
  paper that appears in their home zone's boxes and is
  readable by a second account; the RAG ships in the same
  flow with no special-casing in code.

WO-106 THE WALLS. Deps: WO-101.
  Build: stroke-set paint system on registered surfaces;
  paint item + LAW witness pressure; buff crew event +
  operator buff-rate dial; cover/notify mechanics (§5.4).
  Acceptance: paint a full building face; another account
  sees it; buff removes it on the dial's schedule; the
  covered-author letter fires in a cover test.

WO-107 NPC COGNITION v1. Deps: WO-101.
  Build: named NPCs via ref-model-call → exchange, per-NPC
  token budget dial, scripted fallback on exchange failure.
  Acceptance: kill the exchange mid-session; NPCs degrade to
  scripted behaviour and the world does not stall (test
  asserts frame budget); cognition receipts show exact-model
  binding.

WO-108 MANUALS IN-WORLD. Deps: WO-105.
  Build: SupDox manuals placed at their in-world homes
  (§5.6); single-source check (in-world text == SupDox text,
  hash-compared in CI).
  Acceptance: five manuals placed and hash-verified; a
  system without a placed manual fails the release checklist
  automatically.

WO-109 FIRST ISSUE CEREMONY. Deps: WO-103..WO-108.
  Build: RAG Vol. 1 No. 1 published; launch zine placed;
  supporter pack content (soundtrack/art/dev notes) live on
  itch as a priced file.
  Acceptance: the principal reads his own paper in a box
  in-game. Phase 1 exit gate.

======================================================================
PHASE 2 — THE STORE
Exit gate: a stranger buys an outfit on itch, and their ghost
shows up wearing it in another stranger's game.
======================================================================

WO-201 ENTITLEMENT LEDGER. Deps: WO-101.
  Build: ownership ledger (proof-ledger pattern) for SKUs;
  itch server-side purchase verification; refund revocation.
  Acceptance: purchase → entitlement verifies → refund →
  entitlement revoked, earned world untouched (test).

WO-202 COSMETICS + SLOTS. Deps: WO-201, WO-103.
  Build: §7.1 launch SKUs (outfits, phantom skins incl.
  golden stain, locker/inventory/character slots, titles,
  the pigeon); rendering on ghosts/stains/sleepers.
  Acceptance: §7.2 NEVER LIST audit is a release-blocking
  checklist with a named reviewer; a bought outfit renders
  on the buyer's ghost in a second client's world.

WO-203 EPISODE FRAMEWORK. Deps: WO-202.
  Build: district-as-expansion packaging (content manifest +
  entitlement gate at the district edge, in-fiction: the
  bridge fare, the new block's introduction).
  Acceptance: a test district loads for entitled accounts
  and is politely, diegetically closed for others.

======================================================================
PHASE 3 — THE LIVING CITY (realtime zones)
Exit gate: 50 strangers share one zone, dig a sleeper
together, and the zone's DO holds its event budget.
======================================================================

WO-301 ZONE DO NETCODE. Deps: Phase 1 exit.
  Build: one Durable Object per zone; WebSocket with
  Hibernation API only; 10 Hz state, client interpolation;
  50–100 concurrent per zone design point; reconnect/resume
  across runtime drains.
  Acceptance: load test at 100 concurrent/zone holds the
  event budget (≤ 500 events/s/DO sustained) and the cost
  model in spec §6.6 within 2×.

WO-302 BLOCK PARTY MODE. Deps: WO-301.
  Build: scheduled event nights — full co-presence in the
  event zones; most-cash-by-7am scoring on governor receipts.
  Acceptance: a 4-player party completes a night; the winner
  is provable from receipts alone.

WO-303 TRADE (gift first). Deps: WO-301, WO-201.
  Build: player-to-player gift as a ledger operation;
  trade windows deferred to the O3 review.
  Acceptance: a gifted outfit's ledger chain verifies
  end-to-end by a third party.

======================================================================
PHASE 4 — THE NETWORK (federation)
Exit gate: a block the estate does not operate serves a
travelling player whose locker and rep verify.
======================================================================

WO-401 OPERATOR KIT. Deps: WO-102 (envelopes), WO-301.
  Build: reference zone-server package + twin-data importer
  (any neighbourhood's OSM box → a block), dial surface
  (§8.1), operator manual (SupDox).
  Acceptance: a clean operator (test account, docs only)
  stands up a block in under a day.

WO-402 TRAVEL + ATTESTATION. Deps: WO-401.
  Build: cross-block identity/rep/locker travel (§8.2);
  receiving-block trust weighting; defederation switch.
  Acceptance: the Phase 4 exit scenario, scripted end-to-end.

WO-403 SYNDICATION. Deps: WO-401, WO-105.
  Build: paper carry between blocks (republication under the
  author's key, carrying block's endorsement recorded).
  Acceptance: a paper born on a foreign block is readable in
  the flagship's boxes, labelled as carried, after the
  flagship operator enables the carry.

======================================================================
CROSS-CUTTING (start any time, land before their phase exits)
======================================================================

WO-X01 BALANCE PASS + DIAL SHEET. Feeds O1. Playtest receipts
  → launch dial values for thresholds, caps, curves, prices.
WO-X02 ART PASS — districts beyond the Core to launch density
  (spec §9.1); the 18 jam art prompts extended per district.
WO-X03 AUDIO — the city's own sounds (spec §9.4).
WO-X04 ACCESSIBILITY + MOBILE — touch controls, text scaling,
  colour-blind-safe faction coding (never colour-only).
WO-X05 PRESS KIT — the out-of-world voice: itch page copy,
  Substack launch essay (principal's voice pass), screenshots
  from the real twin at real night.

======================================================================
SEQUENCING NOTES (for whoever runs the board)
======================================================================

- Critical path: WO-001 → 002 → 005 → 009 → 010 → 011.
  Transit (003) and weather (004) parallelise after 002.
- Kimi (or any builder) takes orders whole; an order's
  acceptance receipt is the only definition of done.
- The TransLink key (principal's dashboard step) blocks
  nothing: WO-003 ships on the simulation fallback.
- Workers Paid ($5 base) is assumed from Phase 1; the
  estate's upgrade decision is the principal's, already
  priced and waiting.
- Every phase exit gate is played by the principal before
  the next phase dispatches. F1 (RFC) is the risk this
  sequencing exists to kill: the book exists first.

END OF DEV PLAN v1.0
