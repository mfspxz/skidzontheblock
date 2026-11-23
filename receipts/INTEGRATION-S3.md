# Receipt — INTEGRATION STREAM 3 (micro-stream: the last named seams)

Status: DONE — all three units landed in this stream's
files (client/js/v1.js, client/js/player.js), boot green
after every unit, one commit per unit. Two of Stream 1's
three cross-calls are answered outright; the third is
answered with the gate built on this side and the exact
two publisher lines spec'd for Stream 1's file (Unit 3 —
the flag it gates on is a main.js module-local and is not
readable from these files today; the reasoning and the
evidence are below, per the brief's spec-is-a-deliverable
rule).

Commits: d60c8e3 (unit 1) · b1096b0 (unit 2) · 59cefde
(unit 3).

## Unit 1 — KILL THE SKIM (Session Zero F4)

Stream 2's receipt did NOT take the skim (its chunks were
the entities clock, stale traffic, population), so Stream
1's cross-call 1 stood open. The line was live at
v1.js:411–412, inside respawn():

    const penalty = Math.min(10, state.cash);
    state.cash -= penalty;

Removed. respawn() now takes no cash at all — health,
position, velocity and jam state reset, and the journal /
notify text no longer claims a charge ('Respawned at
Cordova and Cambie.' / 'Respawned.'). A comment at the
site records why: death costs flow ONLY through
applyDeath + governor transitions (main.js handleDeath,
the GAP-4 composition). Grep evidence: `Math.min(10`
appears nowhere in client/js after this commit; the only
remaining state.cash mutation in v1.js is changeCash
(additive, jam systems).

One assertion re-pointed, on Stream 2's precedent (the
stream that fixes a bug re-points the diagnostics that
documented it): client/js/v1-test.js's hazard/respawn
check asserted the skim itself (`debug.state.cash ===
Math.max(0, before - 10)`, 'respawn penalty was not
applied once'). It now asserts `debug.state.cash ===
before` — respawn took nothing. v1-test.js is v1's own
in-browser test module (main.js imports it dynamically);
the change is that one line, named here in the open.

### The acceptance pack's F-SKIM probe, accounted to the cent

Lane D's pack (tools/integration_acceptance.mjs) was run
against the post-fix tree. Items (a)–(e), (f1), (f2), (g)
PASS (full table under Gates). (f3) F-SKIM still reads
FAIL — and its own numbers now account for every cent,
which they did not before this unit:

- character purse 360¢ → 0¢: applyDeath's purse-zeroing.
  The pack's evidence line explains this part itself
  ('applyDeath purse-zeroing -360¢') — stain.js's design:
  death takes the cash on the character; the account's
  locker/safeCash is what survives.
- jam purse $5 → $0, the pack's 'unexplained -500¢':
  NOT the skim (the skim is gone; respawn's path moves
  $0). It is the ambulance's medical-completion fee in
  client/js/v1-entities.js:471, updateMedical():

      context.changeCash(-Math.min(5, context.getState().cash));

  A designed, player-notified jam mechanic ('AMBULANCE:
  medical complete. Back into traffic.'). It fired inside
  the probe's window because the probe kills by setting
  health to 0, and health < 45 IS the medical dispatch
  condition: the ambulance was sent by the dying state,
  its 3-second treatment completed during the probe's
  post-death pumps, and the fee took the whole $5 the
  jam purse happened to hold.
  PROOF BY ISOLATION (throwaway probe, this stream):
  health set to 40 — alive, no death, no stain — and the
  same fee lands: cash $40 → $35 at ~95 frames, health
  restored to 70, the medical-complete notify on the
  state. The fee is charged identically to the living;
  it is a service price, not a death cost, and it does
  not flow from respawn().
- governor cash record Δ 0¢, new receipts [none]: at
  rep 0 the death tithe is 0, so handleDeath proposes
  nothing — consistent with Stream 1's composition.

CROSS-CALL (named, not reached into): v1-entities.js is
Stream 2's file and outside this stream's ownership. If
the coordinator wants the pack's F3 literally green, the
decision is a design one, not a wiring one: either the
medical fee becomes a receipted transition (a governor /
economy seam), or the pack's F3 window learns to name
service fees the way it already names applyDeath's
zeroing. The skim this unit was briefed to kill is dead
either way.

(Related, not this stream's unit: the pack's (f4)
F-HAUNT also reads FAIL in the same run — the pointer
text never appears among drawn fillText. Stream 1 DOES
issue the pointer, via UI.showPrompt in handleDeath
(main.js) — a DOM prompt surface the pack's
fillText-only probe cannot see; Lane D's own pack
receipt (d36dc8d) names a 'pointer-overwrite' mechanism.
Both candidate mechanisms live in main.js/UI and Lane
D's probe, none in this stream's files; flagged for the
coordinator.)

## Unit 2 — COLLISION EMISSION (U-021 wiring note)

Player.update (player.js) now emits at the U-021
receipt's exact site: inside the axis step, where
canOccupy() refuses the move and the axis velocity is
zeroed — the axis is known there and nowhere else.

    gameBus.emit(BUS_EVENTS.COLLISION, { axis: 'x', x: this.x, y: this.y });

Payload per the receipt: { axis: 'x' | 'y', x, y } — the
position the body stayed at. Emitted only when movement
on that axis was actually attempted (velocity non-zero
at the refusal), so resting contact with a wall does not
spam the bus; a held direction against a wall emits one
record per refused step, the same cadence as MOVEMENT's
per-step emission. Import is { gameBus, BUS_EVENTS }
from './systems/bus.js' (bus.js imports only config.js —
no cycle; player.js already imports config.js).

PROOF (throwaway probe, this stream; boot surface per
tools/boot_test.mjs with a registering addEventListener):
player placed 40px left of a solid tile (618,2), KeyD
held for 60 steps — travelled 39px, stopped at x=19769
(body's edge 1px short of the wall face), 47 COLLISION
records, seqs 1..47, first payload
{"axis":"x","x":19769,"y":80}; control run with no input:
0 records, no motion. bus_test 40/40 unedited; boot OK.

## Unit 3 — SLEEP ARRESTS MOVEMENT (gate built; publisher spec'd)

Why the flag is not readable from these files today
(grep-verified): Stream 1's sleep state is a module-local
`let sleeping = false` at main.js:321, set at main.js:337
(beginNightSleep) and main.js:359 (endNightSleep). It is
published NOWHERE: no `game.sleeping` exists (the game
object carries survival, sleeperStore, spotRegistry,
lastNight — not the flag), and survival.js only consumes
it as a per-call env input (survival.js:145) without
storing it on any surface player.js/v1.js can reach.
Player.update is called from main.js:633 with only dt.
Wiring the gate to any existing surface would mean
guessing at a proxy (e.g. 'a sleeper record exists in
game.sleeperStore' — keyed to no identity player.js
holds), which is exactly the blind wiring the brief
forbids.

BUILT (this side, complete): the gate itself, in
Player.update, on a host-published flag on the Player
object — the pattern main.js already uses (it writes
Player.stats.* and Player.x/y per step in
stepIntegration):

- Player gains `sleeping: false` (documented at the
  field): until a host publishes, the flag stays false
  and movement is byte-identical shipped behaviour —
  the gate fails open, never shut.
- update() opens with: if (this.sleeping) { this.vx = 0;
  this.vy = 0; return; } — position and facing stay as
  dealt; nothing downstream sees a sleeper in motion.

PROOF (throwaway probe, this stream): KeyD held —
awake Δx = 90.00 over 30 steps; Player.sleeping = true →
Δx = 0 over 30 steps, vx/vy zeroed; flag cleared →
Δx = 90.00 again. Boot OK.

SPEC for the publisher (Stream 1's file, two lines —
this is the complete remaining wiring):

- In beginNightSleep() (client/js/main.js:336), beside
  `sleeping = true;` (line 337), add:
      Player.sleeping = true;
- In endNightSleep() (client/js/main.js:358), beside
  `sleeping = false;` (line 359), add:
      Player.sleeping = false;

main.js already imports Player and mutates its fields in
exactly these code paths' neighbourhood (stepIntegration
writes Player.stats.health / .sleep every step), so the
two lines follow the file's own idiom; no new import, no
new surface. Condition at the gate is exact:
`Player.sleeping === true` between beginNightSleep and
endNightSleep — the same interval the survival env's
`sleeping` input is true, by construction of the two
functions being the flag's only writers.

## Gates (stream end, this tree)

- boot_test: BOOT OK after EVERY unit (3/3 commits).
- bus_test 40/40; full_life_test 46/46;
  full_life_live_test 119/119 (run at unit 1 and again
  inside the pack).
- Lane D's integration acceptance pack, run whole
  against the post-stream tree: 8/10 items PASS —
  (a) entities_update 12/12, (b) stale_traffic 10/10,
  (c) full_life 46/46, (d) full_life_live 119/119,
  (e) boot OK, (f1) F-NIGHT rollover + settlement,
  (f2) F-HUD shown == fold, (g) perf_composed inside
  the 16.70 ms budget (dry 2.430 ms at load ~11; the
  delta vs PERF5's baseline is reported by the pack,
  not gated). The two reds are (f3) and (f4), both
  root-caused above to surfaces outside this stream's
  files, with the mechanisms named to the line.
- Full regression gate (tools/replay_regression.mjs),
  run twice at wave end — the tree is MOVING (Lanes B/C/D
  landing concurrently), reported as observed:
  Run 1: 74/74 suites, 3,793/3,793 checks, ALL suites
  PASS; scenario side 25/26 (the failing scenario check
  was not in the output tail captured; by elimination
  against run 2 it is the manifest guard — inference,
  named as such).
  Run 2 (minutes later): 73/74 suites, 3,388/3,404 —
  the two failures are the manifest guard naming three
  unlisted suites on disk (dialogue_test.mjs,
  wo401_operator_kit_test.mjs, wo402_federation_test
  .mjs — Lane B/C files landing mid-wave; listing them
  is Lane D's refresh posture, per the manifest's own
  rule) and manuals_test failing on snapshot drift
  from Lane D's in-flight manual fold (SKIDZ-MANUAL.md
  + manual-index.json modified, uncommitted, in the
  working tree). Neither failure touches this stream's
  files; every suite that exercises them passed in
  BOTH runs (boot, bus 40/40, entities_update 12/12,
  stale_traffic 10/10, full_life 46/46,
  full_life_live 119/119, save_schema 27/27,
  sleep 53/53, stain 38/38). transit_live PASSED in
  run 2 (28/28) — the documented load flake did not
  fire; in the pack run it was not exercised.

## Verification boundary

TEST-VERIFIED: headless probes + the full suite gate +
Lane D's acceptance pack, all against the real shipped
loop. Not OPERATIONALLY VERIFIED: no human playtest.
Unit 3's gate is verified at the player.js seam; its
end-to-end effect waits on the two publisher lines
spec'd above landing in main.js.

## G4 manual addendum lines (for §INTEGRATION's fold-in)

- Death is free of silent hands: the jam build's respawn
  once kept a $10 'sidewalk service charge' for itself;
  that skim is deleted, and the only money death moves
  is what applyDeath and the governor's receipts say it
  moves. (The ambulance still charges its $5 when it
  finishes treating you — that is a price, posted by a
  notify, charged to the living and the dying alike.)
- The bus hears collisions where they happen: when the
  body is refused by a wall, Player.update emits the
  collision on the game bus with the axis and the spot —
  the third of U-021's three emissions, at the site its
  receipt named.
- A sleeping body does not walk: Player.update refuses
  movement while the host's sleep flag stands on the
  player — the gate is built and proven; the host raises
  the flag when the dealt night begins and lowers it at
  recovery (two lines, spec'd in this stream's receipt).
