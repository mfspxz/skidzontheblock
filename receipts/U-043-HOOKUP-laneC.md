# U-043 HOOKUP — THE CONVERSATION IN THE LOOP — Lane C, Wave 20, Unit 1

Status: DONE — built, tested, signed, committed.
tools/dialogue_loop_test.mjs: **25 checks, ALL PASS**
(new suite — the loop-side proof). tools/dialogue_
test.mjs: **76 checks, ALL PASS** (was 73; +3 shipped-
tree pins, one supersession, below). Regressions at
unit end: dialogue_ui OK; zone_encounters 27/27;
npc_spawn ALL PASS; population 34/34; boot OK.

The condition: receipts/INTEGRATION-S3.md committed
(1653c0a) — v1-entities.js was free. The wiring is
§3 of receipts/U-043-U-044-laneC.md, executed as
spec'd, with the two authored-data links §3 assumed
but the bank did not yet carry (§2 below).

## 1. What shipped (client/js/v1-entities.js)

- The engine stands beside the encounter runner:
  `createDialogueEngine({ bus: gameBus })`, gameBus
  imported from systems/bus.js — the same shared
  instance main.js owns (main.js imports it from the
  same module; there is one bus). Built lazily by
  ensureDialogue(), next to ensurePopulationSurfaces().
- encounterInteract routes by the runner's own typing:
  a body whose encounterKindFor is 'negotiate' (a
  dealer's cast row) leaves the quote path for
  dialogueInteract(); every other body is byte-for-
  byte the shipped path (the runner surfacing was
  factored into surfaceEncounterResult, shared by
  both paths — no fork). The vendor regression is
  pinned in the loop suite: buy path, outcome bought,
  no session opened.
- dialogueInteract folds the session context from
  live state at start, exactly as §3 wrote it:
  npcId = body.id || body.name; zoneId = zoneAtAll
  (body.x, body.y)?.id (the zone the BODY stands in,
  both compiled layers); tier = governor.totals()
  .tier; factionMeters = Factions.meters(governor)
  (plain numbers — the engine still never imports
  the governor). No governor → T0 + {} — the engine
  reads that as neutral standing, so the shipped
  no-governor behaviour holds and is pinned (the
  opening falls through standing to the blanket
  variant).
- Session discipline on the loop side: E on the same
  dealer re-shows the open conversation (outcome
  'session-active', nothing restarts or stacks); E
  on a different dealer ends the open one first with
  reason 'walked-away' — on the bus, by name, never
  silently discarded (the engine's law, hosted).
- Rendering is §3's shape: every node view through
  context.showDialogue(body.name, view.text, null, 1).
- Entities.dialogueChoose(optionId) is the choice
  seam — the surface the host's choice keys call
  (the U-045 box's handler contract). On session end
  it routes the ended record's effect:
  routeDialogueEffect executes { kind:'encounter',
  verb:'buy' } through encounterRunner.interact
  (body, { hour, take: true }) — the same interact
  the bare quote used — and surfaces it through the
  shared shape. The loop suite proves execution, not
  surfacing: the runner's ledger gains exactly one
  negotiate entry, itemId 'phone', outcome
  'deal-closed' at the band price, and the closed
  deal notifies like any encounter.
- populationPrompt for a dealer now reads "E talk to
  X" (E opens the conversation; the buy lives inside
  it). getDebug() gains a dialogue record { active,
  bodyName }.

## 2. The authored-data links (client/data/dialogue-street.json)

§3 assumed the shipped tree would colour its opening
by standing. Two links were missing, both authored
here in U-043's own idiom:

- The approach node declares `faction: 'DEALERS'`
  (the node field U-043 built and no shipped node
  used).
- dlg-039 gains DEALERS variants carrying the
  package's own test lines — solid "Boss says you
  been solid lately", rookie "Watch yourself,
  rookie", plus the known line — mirrored from
  dlg-043, which keeps them as the dedicated tag
  line. The approach greeting IS where a dealer
  references your standing; the words have one
  authored text, spoken from two lines.

The composed chain does the rest: resolve() only
lets the faction layer win when it finds a variant
on the walk to neutral, so every pre-hookup pin
survives untouched — meterless sessions still open
on the blanket variant (U-041 section), the T3
boss register still opens the meterless T3 walk,
the zoned brush-offs still differ by ground
(U-044 section). One supersession, in place in
dialogue_test: the faction audit now walks two
tagged lines × 4 bands = 8 rows (was 4).

## 3. The package acceptance, loop side (dialogue_loop_test)

The same dealer body (Dusty, standing at (7100, 2750)
inside merch_block_south), folded by two governors:
at DEALERS +80 the interact opens the conversation
and the first rendered line is "Boss says you been
solid lately" (via faction:solid, zone named
merch_block_south, the started record on the shared
gameBus); at DEALERS −60 it opens with "Watch
yourself, rookie" (factionBand rookie named in the
view). Between them the suite walks the whole loop
path: holding → wares line → buy → deal closed in
the runner's ledger; the brush-off shows its line
before the session ends; walked-away is named;
the choice seam refuses by name with nothing open.

## 4. Named, not built (other files' surfaces)

- The U-045 box's host glue in main.js (S4's file,
  in flight): subscribe UI.setDialogueView to the
  dialogue-node records this wiring already emits
  on gameBus, and route the box's choice handler to
  Entities.dialogueChoose(optionId). Until then the
  conversation renders through showDialogue — the
  shipped dialogue surface — and plays end to end.
- The reputation/vouch effect ({ kind:'reputation',
  verb:'vouch' }) still has no consumer: it rides
  the chose/ended bus records as data (U-041's
  posture) and is never executed or marked done.
  Its consumer is a governor-transition unit, not
  this one.
- opts.take on a dealer interact is superseded by
  the conversation (the tree's buy option is the
  confirm); take still governs the direct path for
  the host's other callers, unchanged.

## 5. G4 manual section (addendum draft)

§THE WORD ON YOU — the loop addendum (U-043 hookup).
How: the word is now spoken in the game, not just
resolved in the engine. Walk up to a dealer on the
blanket and press E: instead of a priced quote, the
conversation opens, and its first line is the one
authored for your standing — the boss's greeting if
the dealers' meter says solid, the rookie warning
if it says burned, the plain blanket line if it
says nothing yet. The price negotiation still
exists, one choice inside the talk ("Yeah — what
are you holding?" → "I'll take it"), and taking it
closes the same deal the old quote priced, through
the same runner, in the same ledger. Why a
conversation in front of the price: because the
package's order is the block's order — who you are
to them is read before what's in the bag, and a
dealer who quoted a stranger and a solid the same
flat line would be lying about the only currency
that matters here. ELI25: the dealer sizes you up
out loud now. What he says first is your reputation
read back to you; the deal comes after, inside the
talk, at the price your standing already earned.

## 6. Boundaries

- v1.js / main.js untouched (S4 in flight); ui.js,
  input.js untouched (U-045's surfaces stand).
- dialogue.js itself needed NO change: the hookup
  is the consumer §3 designed it for.
- tools/dialogue_loop_test.mjs is unlisted in the
  regression manifest — the guard will name it for
  Lane D, the designed posture.
