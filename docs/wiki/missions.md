# Missions — the engine contract and the story lead

Last verified: 2026-12-06 by reading `client/js/systems/quests.js`,
`client/data/missions/v1-missions.json`, the rickshaw surfaces in
`client/js/v1.js`, and by running
`tools/rickshaw_robbery_test.mjs`'s data layer.

## The engine (`client/js/systems/quests.js`)

Missions are **data**. Nothing about RICKSHAW ROBBERY exists as a
literal in the engine, which is the point: the same machine runs
FAIRY PHONE, SOUP NOT EXCUSES and whatever ships next.

A mission is `{ id, title, speaker, briefing, completion_text,
after_text, objectives[], reward, reward_by_choice?, kind?,
available_after?, auto_complete }`. An objective is
`{ id, prompt, complete_text, dialogue[], requires_context?,
consume?, grant?, outcomes? }`. `validateMissionData(book)` runs at
load; a branch with no reward, or a faction name the ledger does not
know, **fails the load** instead of defaulting.

Engine behaviours a gate must respect:

- `requires_context` is checked before anything is spent
  (`quests.js:221-223`) → `{ ok: false, code: 'context-mismatch',
  key, want, got }`. The world has to actually satisfy it (`ride:
  'pedicab'`, `recipient: 'eileen'`).
- Objectives are sequential: jumping ahead → `wrong-objective`.
- A choice objective cannot be skipped or guessed: no outcome →
  `outcome-required` with `allowed`; an outcome the data did not
  author → `unknown-outcome`. Neither invents a default.
- `grant`/`consume` move items through the **host** inventory, so
  the fare slip's lifecycle is testable independently of dialogue.
- `reward_by_choice[outcome]` pays the branch that was taken — cash,
  `rep`, and a `factionAdjust` whose `source` is
  `mission:<id>:<outcome>`. That source string is what "paid once"
  is counted against in the ledger.

## RICKSHAW ROBBERY — what it is and why

The brief's first story lead: *"A passenger, a fare, a missing ride
and a witness can carry more of this city than a paragraph of
lore."* Four beats, one of them a choice that survives reload.

1. `hear_the_word` — Wings at the Rickshaw door on Pender, east of
   Main. Grants the fare slip. Gated: before the soup has been
   carried, Wings refuses and **no mission starts** ("Bring the
   corner some soup first. Then we can talk about my bicycle.").
2. `find_the_cab` — a storefront west, at the old Avella loading
   lip; Breeki asleep in the passenger seat.
3. `run_the_fare` — pedal the cab with Breeki aboard to Eileen at
   Hastings and Main. `requires_context: { ride: 'pedicab',
   recipient: 'eileen' }`, consumes the slip.
4. `the_choice` — 1 hand it back to Wings (returned: $45, rep +3,
   OUTREACH +12), or 2 pay Breeki and work the ride yourself (kept:
   $90, rep −4, LAW +18).

Geography is the dataset's own (see geography) and the prose names
only streets the game already ships.

**Authorship decision (recorded in the data file, on purpose):** the
estate proves a real MOTUS pedicab operation on these streets, and
one private legal file whose *name* reads like this mission. Nothing
from either is asserted as fact in the game. The theft, Wings, the
fare slip, Breeki's deal and both outcomes are authored fiction built
on the shipped ride, street and ledger systems. No private case
detail is published in the client. This is the brief's instruction —
"if the archive gives only the name, write an explicitly fictional
incident and record that authorship decision" — discharged in
`client/data/missions/v1-missions.json`'s `source` field.

## World wiring (`client/js/v1.js`)

- State: `state.rick` (null → 'cab' → 'fare' → 'choice' → settled)
  and `state.rickChoice` ('returned' | 'kept').
- `rickshawSeats()` derives the gate from The Rickshaw record and
  the lip from the Avella record, both on the Pender frontage
  (`frontagePoint`, `RICK_FRONTAGE_PX = 40`);
  `rickshawCabSeat()` places the kept cab on the Main/Pender
  frontage. Everything goes through `fitSeat()`.
- `seatRickshawCast()` re-seats the people per phase: 'cab' → lip
  +16, 'choice'/kept → Eileen's corner +30, returned → gate +34.
- `resolveRickshaw(choice)` queues the outcome's own dialogue at
  resolve time, so the branch's lines are spoken, not just stored.
- `nearestTarget()` treats `state.rick === 'choice'` as *deciding*:
  `E` reaches **people**, not the bike, so the touch path can make
  the same choice the keyboard can (Digit1/2). The kept branch is
  reachable by walking up and talking to Breeki — the phone
  player's only route to it.
- The HUD's next-action line is the **data file's own objective
  prompt** (`hud: missionText()` in `getDebugState()`), so the
  sentence the player reads is the sentence in the mission JSON.
  `state.mission === 'soup_done'` reads: "Soup delivered · talk to
  WINGS at the Rickshaw door on Pender".

## What the gate insists on

Refusal spends nothing and opens no ledger. A context the world
doesn't satisfy is refused before the slip is consumed. One
consequence, collected once, paid as receipts, and nothing else on
the block pays for the ride. After reload: the choice still stands,
the slip stays spent, the cab is re-parked where the decision left
it, the cast is re-seated, the boot re-sync records the completion
as observed and pays nothing. A torn record falls back to a fresh
jam rather than stranding the player mid-ride.
