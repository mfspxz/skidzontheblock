# CLOSURE LANE D — VEHICLES + THE UNWIRED WORLD

Closure wave, 2026-11-23. Indictment: docs/GAP-AUDIT-2026-11-23.md
(+ BODY/STORY registers). Owned: client/js/player.js,
client/js/v1-rides.js, client/js/transit.js (fare),
client/js/v1-sros.js, and consumption surfaces in client/js/v1.js
(+ zone-net.js's draw-list surface). main.js untouched — see §6.

Commits: fb4ba67 (U-047) · 7b869c6 (U-065) · 9aecadf (Unit 3) ·
8934ee5 (Unit 4) · 8cdcf06 (wave-end maintenance).
All deliverables Ed25519-signed (pl wsign, manifest-verified).

## 1. U-047 RIDES PHYSICS — DONE, TEST-VERIFIED

Player.update consumes the mounted ride's stats: velocity approaches
input × topSpeedPxS at the ride's accelPxS2 (braking costs the same
rate), at the world's 8 px/m from the roster table — the only table.
Player gains `rideWeatherFactor` (host-published, fail-open at 1) and
a `frozen` scene gate with the same fail-open shape as `sleeping`.
Weather (U-050): v1.js's beforeUpdate derives the factor from the
entities weather view's measured rain via v1-rides.js
`weatherFactorFor` (RIDE_PHYSICS.rainSlowMax 0.35 — named RIDE_PHYSICS,
not a *_DIALS export, so the closed 40-registry census is untouched);
wheeled rides only — crutches are feet with furniture.
The loop mounts the WHOLE parked roster through Player.mount
(prompts carry each ride's m/s; the jam bicycle is the roster's
bicycle at 8 m/s — the flat 310 is gone from beforeUpdate), draws
every parked ride (thirteen of them were invisible data before —
Entities.draw has no caller in the shipped loop), and dismounts on
respawn. Vendor-sold bicycles mount as the roster's 'bicycle'.
Suite: tools/rides_physics_test.mjs 12/12 — wheelchair settles at
0.5 m/s = 4 px/s, BMX at 12 m/s = 96 px/s with time-to-top
4.29 s = topSpeed/accel, over a measured Hastings course in the
loop's own movement code (course probed against Map.isSolid: the
centreline east of x=13896 is clear for 4,340 px; west of there the
shipped building layer crosses the street band — the known
world-data misalignment, named in the suite, not a physics fact).
rides_test stays 25/25.

## 2. TRANSIT COMPLETED (U-065) — DONE, TEST-VERIFIED

THE FARE (transit.js): TRANSIT_CONFIG gains fareCents 310 +
evasionHeat 25 (dials; DIAL-SHEET rows + snapshot updated). The
boarding model settles the fare at the boarding moment through a
host-attached purse gate (attachFareGate/setFareMode): paid boards
(fare-paid event, fare on the boarded event); refused stays waiting
and is NOT re-asked while that bus dwells (the next bus is a fresh
ask); evasion is a DEALT mode — chosen at the stop before the bus
comes, its cost the fixed heat dial named on the fare-evaded event.
No roll decides anything (chance doctrine). No gate = unmetered.
THE LOOP SURFACE (v1.js): nothing in the shipped loop called
Map.rideBus before this unit — buses were boardable only in suites.
Now: the five Hastings stops are targets, E waits, Space while
waiting flips the dealt fare mode, boarding events drain into
notices + the suspicion pool, and the gate is the character purse
settled through the governor's spend transition on the papers.js
pattern (pre-flight the fold via syncClient.localTotals, propose,
then mirror the purse — books and pocket never diverge).
SKYTRAIN: the hop is now a RIDE. Map.trySkyTrain still runs (it owns
the cooldown and the event); the loop puts the body back at the
platform and carries it along the line at 420 px/s, smoothstepped,
to exactly where the hop would have landed, drawing the car. Named
precisely: the ride is built AROUND the hop because trySkyTrain and
its tuning live in minigames-extra.js/map.js, outside this lane's
ownership — no cross-lane edit was needed or made.
Suites: transit_fare_test 18/18 (new); transit_integration extended
(rider funded via governor+purse; exactly one fare-paid at the dial;
purse exact) GREEN; transit_test GREEN.

## 3. THE UNWIRED WORLD, WIRED — DONE, TEST-VERIFIED

(a) SRO INTERIORS (v1-sros.js + v1.js): the module gains
enterInterior/exitInterior/interiorState/drawInterior. Rooms are
DERIVED from each site's cast — one door per resident, numbered in
cast order, presence read off the same rotation rule the stoop uses
(IN when the shift covers the hour, following the hour live).
NAMED MISSING DATA: data/sros.json carries no floor plans, no room
layouts, no interior collision, no per-room contents — the interior
invents none of it and says so on its face; rooms carry exactly the
derived fields, pinned by suite. The loop imports SROS at last:
stoops + on-shift residents stand in the target space, E at a door
loads the interior scene (the body freezes via Player.frozen; the
housing note is the fallback if an interior cannot open), E inside
steps back out, the corridor view draws over the street.
Suite: sro_interior_test 13/13 on the real bundled data.
(b) BLOCK PARTY (zone-net.js + v1.js): the client gains
remotePlayers() — every remote player in the newest frame, sampled
through the same interpolation as sampleRemote, local player
excluded. The loop runs a per-zone client (zone from zoneAtAll;
socket to the flagship's /v1/zones/<zoneId>/connect; identity from
the sync signer): presence out per frame, remotes drawn as SOLID
named bodies in party mode and translucent ghosts in phantom mode,
and the BLOCK PARTY badge in drawOverlay while the player's zone
parties. No identity/WebSocket = no client, plainly single-player
(C3). Suites: zone_remotes_test 8/8; wo301 26/26; wo302 42/42.
(c) THE BRIDGE GATE (v1.js): crossing into a Gastown episode zone
asks the WO-203 gate once per entry (store client + gate built
lazily off the loop identity). Entitled: the package intro, once.
Refused: the Bridge Keeper's closed lines + the store's name/price,
and the body is put back on the last ground outside the district
(re-asserted every frame while a closed verdict stands). Withheld:
closed with the code named. The last completed verdict stays
readable on the debug surface (lastEpisodeVerdict) after the
working verdict clears on exit.
(d) THE TRAVEL DESK (v1.js): a target at the Main Street–Science
World station runs WO-402's flow — attest(SYNC_DIALS.endpoint,
'gastown') then arrive('https://gastown.cutecity.cc') — and speaks
the weighted standing the other block computed. Failures answer
with stage + code, never a fake arrival.
Loop proof: unwired_world_loop_test 8/8 — in the shipped loop the
gate closes on an unreadable fold and pushes the body out; the desk
runs its attestation and returns the named offline refusal; zone
status reads honestly null headless.

## 4. THE ENDING IMPORT — DONE, TEST-VERIFIED

v1-secret.js ("The Night Depot") is imported and reachable, its
ladder wired onto the shipped events as its own code specifies:
soup delivery = eileen-basement; a dug phone RETURNED to Devon
(the player chooses it over Mira's $10 resale) = devon-phone;
Rita's messages carried to Mira = rita-messages; Mira's stock
counted after the soup = mira-stock. Every conversation with the
four is a counted relationship event (per-NPC counters;
recordRelationship dedupes by id — no talk counts twice, none is
invented). Brisket's returns record per-return events and the
loop's dogTrust syncs per frame. The office is a target on the
module's own prompt; the clerk answers the phrase at 3+ clues;
Jo's talkTo hands the invitation to the eligible; two knocks open
the scene. DEVIATION, NAMED: the secret's context omits the game
object — enterScene would set game.paused, and main.js starves
V1.update while paused, freezing the scene's own input mid-scene.
The freeze rides Player.frozen instead (published per frame from
getState().inScene); the module paints its own scene/credits
through draw/drawOverlay, and the loop routes E (advance) and 1/2
(choose keeper/light) while it runs. Story progress persists
across deaths (module state is account-level; respawn does not
reset it — trust is the save file).
Suite: secret_loop_test 21/21 — the whole ladder climbed through
the loop's own key-driven events, NO qaSeed; the opening state
(arrival) reached; scene played through host → choice → keeper →
credits → free-roam with completed + title kept.

## 5. WAVE-END MAINTENANCE (commit 8cdcf06)

- replay_regression manifest: this lane's six new suites listed
  (rides_physics + transit_fare arrived via manifest refresh 5;
  secret_loop, sro_interior, unwired_world_loop, zone_remotes here).
- Credits wall: the transit organelle panel re-cut to the U-065
  signed hash f36a8666… (the by-design bell for re-signing a walled
  module; credits_test's transit checks pass again).
- transit_live_test: the standing 21/28 red recorded by manifest
  refresh 5 was THIS LANE's fare refusing its unfunded rider —
  root-caused and fixed by funding the rider through governor +
  purse; the suite is GREEN 3 consecutive runs.
- REDS THAT ARE NOT THIS LANE'S, named for their owners:
  credits_test's stain panel (stain.js re-signed by the death-causes
  lane; its wall panel awaits that lane's re-cut); dial_sheet's four
  undoored sibling registries (DEALING_DIALS, HEAT_DIALS,
  LIGHTING_DIALS, QUEST_DIALS) and the stale JOBS_DIALS /
  SURVIVAL_DIALS snapshot entries (their lanes' bells, by design).

## 6. main.js — NO LINES REQUIRED

Every surface this lane needed was reachable from v1.js: the fare
gate attaches to Map.transit.boarding (a module singleton main.js
already steps), the purse/fold/propose read through the game object
V1.update already receives (held as lastGame), and the secret's
freeze rides Player.frozen instead of game.paused (see §4). The
one candidate line — registering the fare purse in main.js beside
the other boot wiring — is done from v1.js's first update instead,
on the zone-feed pattern. Recorded so no one hunts for it.

## 7. GATES AT WAVE END (coordinator-standard, run by this lane)

boot OK · rides 25/25 · rides_physics 12/12 · transit GREEN ·
transit_fare 18/18 · transit_integration GREEN (fare assertions
included) · transit_live GREEN ×3 · sro_interior 13/13 ·
zone_remotes 8/8 · unwired_world_loop 8/8 · secret_loop 21/21 ·
wo301 26/26 · wo302 42/42 · wo203 25/25 · wo402 24/24 ·
entities_update 12/12 · dialogue_box_loop GREEN ·
INTEGRATION ACCEPTANCE PACK: 10/10.
Verification boundary: TEST-VERIFIED. Not OPERATIONALLY VERIFIED —
no human has ridden a BMX, paid a fare, entered an SRO, partied, or
knocked twice in a browser yet. NAMED FOLLOW-UP: dist/ bundle v6
predates the whole closure wave — play.cutecity.cc and the itch zip
do not contain any of this until the bundle is rebuilt (Lane A's
bundle machinery; the closure coordinator's wave-end call).

## 8. G4 — MANUAL DRAFTS (for the manual lane to fold)

### §RIDES PHYSICS
How: Walk up to any ride parked west of spawn and press E. The
ride's name and top speed are on the prompt. E again steps off; the
ride stays where you left it. Why: A wheelchair and a BMX are not
the same vehicle with different paint — each ride carries its real
top speed and acceleration, and your body obeys them: the BMX takes
over four seconds to reach full speed, and braking costs the same.
Rain slows anything with wheels; crutches don't care. ELI25: You
don't teleport onto a bike at full speed — you push off, gather
speed, and slow down before the corner, because the numbers are
the ride's, not a costume.

### §THE FARE
How: At any Hastings stop, E waits. The prompt shows the fare
(310¢). Space before the bus comes chooses: pay it like a citizen,
or ride free and take +25 heat when you board. Why: The fare is a
price you can read before you commit, not a dice roll at the door.
Paying settles through your books like any other spend; evading is
a decision with a named, fixed cost — the driver writes something
down, and the street notices. No fare, no ride: a refused bus
leaves without you, and the next one asks again. ELI25: The bus
costs what the sign says. Sneaking on always works and always
costs the same heat. Nothing about it is luck.

### §SRO INTERIORS
How: SRO doors on the block take E now. Inside is a corridor: one
door per resident, lit when they're home. E steps back out.
Why: The buildings were never scenery — people live in them on
rotations, and the inside keeps the same hours as the stoop
outside. ELI25: A room is lit if its person is home this shift.
The game knows who lives there; it does not invent their
furniture — the data carries the cast, not floor plans, and the
corridor says so.

### §THE PARTY IN THE LOOP
How: When your zone throws a block party, the badge says so, and
other players in the zone stand there as solid people with names
over their heads. The rest of the time they're ghosts — outlines
you can see but not touch. Why: Presence has two honest modes:
haunting (you were seen) and party (you were THERE). The game
never blurs them. ELI25: Ghost outline = someone passed through.
Solid body = they're standing here with you, right now.

### §THE BRIDGE GATE
How: Walk west past Carrall into Gastown and the Bridge Keeper
decides. If the district is yours, the intro plays and you walk
in. If it isn't, he tells you why, names the book and the price,
and you're back on your side of the bridge. Why: New ground is
earned on the books, not unlocked by walking far enough — and a
gate that can't read its books doesn't wave anyone through.
ELI25: The bridge checks your name in the book. No name, no
crossing, and he tells you exactly what the book costs.

### §THE TRAVEL DESK
How: At Main Street–Science World, the travel desk (E) stamps
your name at home and carries it to Gastown. The desk reads back
the standing the other block computed for you. Why: Your name
travels at the trust the other block extends to yours — rep 30
here can be worth 15 there, and the desk shows the arithmetic
instead of hiding it. ELI25: Another block doesn't take your word
for who you are. Your home block vouches, their block weighs it,
and the number they give you is the number you see.

### §THE NIGHT DEPOT
How: Help people and be seen helping: deliver the soup, count the
stock, return the phone instead of selling it, carry the
messages, bring Brisket his ball. Then find the lost-property
office by Clark & Georgia, ask the clerk about the phrase, and
talk to Jo. When Jo hands you the ticket, knock twice at the
crooked cyan door. Why: The ending was never hidden behind a
boss — it's behind being the kind of neighbour the block
remembers. Every rung is something you actually did; the game
keeps the receipts and invents none of them. ELI25: Do the small
things for the same people, more than once, and one night a door
you've walked past a hundred times is open — because you knocked
twice, and because it was you knocking.
