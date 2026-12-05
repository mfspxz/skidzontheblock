# U-029 ZONE ENCOUNTERS — Lane C, Wave 7, Unit 1

Coordinator's brief (production package U-029 slot): files
client/js/minigames.js, client/js/npc.js; deps U-027,
U-028. Brief test: trigger an encounter in each zone
headlessly and the zone-appropriate encounter fires;
wrong-zone encounter types are unreachable; every outcome
names its inputs. (The package's own U-029 line is a merch-
logic unit on other files; this build follows the brief —
the encounter runner — and npc.js needed no change: the
runner consumes the spawner's active entries as dealt.)

## Built

client/js/minigames.js — the 1-line stub (chartered for
the core bag-check minigame) is now the encounter runner;
the bag-check lives inside the dealer negotiation, where
you inspect what's on offer before money moves:

- createEncounterRunner({ governor, exchange, economy,
  dials }).interact(npc, { hour, take }) — npc is a U-028
  spawner body ({ type, faction, name, npcId, named,
  zoneId, because }). Encounter kind is typed by the cast
  row alone (encounterKindFor): vendor → buy, dealer →
  negotiate, outreach/security/law → talk, regular → none.
  Typing is the whole law: a kind can only fire where a
  cast row of its type can stand, so wrong-zone encounters
  are unreachable by construction, not by check.
- Outcomes compose from live state (CHANCE-DOCTRINE —
  input, never output): the governor's meters + tier, the
  Vancouver hour, the player's cash. Every result carries
  its `because` — the spawn trace plus each input that
  moved the outcome — and lands on the runner's ledger.
- Resolution through the existing surfaces only:
  talk serves npc-exchange.js offer lines (state-selected,
  token-charged; unnamed bodies get an honest 'unnamed'
  outcome — the exchange names its cast); buys execute
  through v1-economy.js Economy.buy at the ware's true
  catalog price (first ware within the player's cash,
  wares per zone kind in ENCOUNTER_DIALS); the negotiation
  is the bag check — the deal item's catalog price read
  through the WO-006 dealer price bands
  (Factions.priceMultiplier), Vic's offer line served
  alongside, and take:true closes through Economy.buy at
  the quoted price. Prices shown are true prices (rule 4).

## Acceptance — tools/zone_encounters_test.mjs, 27 checks, ALL PASS

- Each zone fires its scene: merch vendor → buy (soup $3,
  cash and inventory move through v1-economy); Native
  Block outreach → talk (Ana's state line, token-charged);
  Native Block smoke vendor → buy; benches dealer →
  negotiate; Carnegie security (Doyle) + outreach → talk;
  NW corner vendor → buy (the zone's wares put coffee
  first); the merch blanket's night dealer → negotiate.
- The sweep: 3 governor states × 6 zones × 6 hours, every
  standing body interacted with — zero wrong-zone
  encounters (negotiate only on merch-blanket/benches,
  buy only on merch-blanket/native-block/nw-corner, talk
  only from outreach/security/law), every kind fires
  somewhere (buy 108, talk 128, negotiate 50), every
  outcome carries a because and named state (tier +
  meters).
- State composes, traceably: DEALERS 0 → band 1.1, phone
  $7, Vic's standard line; DEALERS 30 → band 1.0, $6,
  vic-regulars; DEALERS 50 → band 0.9, $5, vic-audience
  (the audience gate opens); OUTREACH 30 → ana-couch with
  the spot:couch gate named in the because; cash $1 →
  no-sale naming the $1; identical state replays the
  identical encounter. One test-side miscount (ledger 9
  vs the 10 interactions made) was fixed in the test —
  the module was right.

Regressions at unit end: boot OK (180 frames, zero
throws), npc_spawn_test ALL PASS.

## Wiring notes (for the coordinator)

In main.js, beside the governor boot and the U-015
exchange:

    import { createEncounterRunner } from './minigames.js';
    game.encounters = createEncounterRunner({ governor, exchange });

on the interact key, with the spawner's nearest active
body to the player:

    const r = game.encounters.interact(npc, {
      hour: Math.floor(game.hour), take: uiConfirmedDeal,
    });
    // r.kind / r.outcome drive the scene UI; r.because is
    // the trace the UI can show; r.line is the exchange
    // serve (talk/negotiate); r.purchase is the economy
    // result (buy/deal-closed).

No main.js, npc-exchange.js, v1-economy.js, or factions.js
edits made, per lane rules.

## G4 manual section (draft)

§ENCOUNTERS — Walk up to somebody and the corner decides
what kind of conversation it is. A vendor sells — what's
on the blanket, at the price on the blanket, first thing
your cash covers. Outreach talks, and what Ana can offer
you depends on the doors your reputation has opened: earn
the block's trust and the couch appears. A dealer
negotiates, and the negotiation is the bag check — you
look at what's on offer, and the price is the street
price bent by your standing: run the dealer meter up and
the bands soften, fifty buys you the audience rate. None
of it is chance. The cast was dealt by the corner, the
price was composed by your record, and every outcome
will tell you exactly which inputs made it so.
