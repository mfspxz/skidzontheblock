# Receipt — INTEGRATION STREAM 4 (micro-stream: the two acceptance FAILs)

Status: DONE — **the acceptance pack reads 10/10** against
the shipped loop, probes unedited. Both Lane D W19 reds
closed from this stream's files (client/js/main.js,
client/js/v1.js); v1-entities.js was NOT touched (Lane C
Wave 20 held it; the F3 close below is the brief's
preference (1) — gated from the death path's own files,
no cross-call outstanding). One unit landed first, per
the coordinator's fold-in of INTEGRATION-S3.

Commits: 6b74cea (unit 0) · abc063a (F3) · 77aebdb +
9e4ac3c + 6ef9f08 (F4, incl. its first-fix correction).

## Unit 0 — the sleep gate's publisher (S3's spec, landed)

S3 built the gate player-side (Player.sleeping in
player.js, proven: asleep Δx = 0) and spec'd the two
publisher lines for main.js. Landed verbatim in shape:
`Player.sleeping = true;` beside `sleeping = true;` in
beginNightSleep(), `Player.sleeping = false;` beside
`sleeping = false;` in endNightSleep() — the same
interval the survival env's `sleeping` input is true,
by construction of the two functions being the local
flag's only writers. S3's end-to-end caveat is now
closed: a dealt night arrests movement in the shipped
loop. sleep 53/53, boot OK.

## F3 — the death window is billed by death alone

The mechanism, as S3 root-caused it (receipt
INTEGRATION-S3, isolation-proven): the pack's
unexplained −500¢ was the ambulance medical-completion
fee, v1-entities.js updateMedical() —
`changeCash(-Math.min(5, cash))` when a treatment timer
expires. A treatment dispatched for the dying body
(health < 45 IS the dispatch condition, and the probe
kills at health 0) completed during the post-death
frames and billed the NEXT life's jam purse. The fee
itself is a designed, notified price for the living
(S3: a living player at health 40 pays it identically);
the defect is that it could land ACROSS a death,
outside applyDeath + the governor's accounting.

THE CLOSE TAKEN — preference (1), gated from v1.js,
two moves:

1. **Death is processed at the top of V1.update.** The
   `health <= 0` check now stands before
   `Entities.update(dt, state)`: a body the death path
   owns is not treated, billed, or revived by a service
   later in the same step (the completion also sets
   health to 70 — a same-step revival of a corpse was
   the other half of the hazard). The check ALSO stands
   at the step's end, where it always stood: a body
   killed mid-step (traffic, puddles, the rival) is
   processed in the step that killed it, exactly as
   shipped — after either check fires, the other reads
   health 100 and stands down, so death is processed
   exactly once. (Removing the bottom check was tried
   first in design and rejected: main.js's own
   `health <= 0 → setState('dead')` would have
   intercepted mid-step kills into the death-screen
   state and deferred their stains — a timing change
   the brief did not ask for.)
2. **respawn() cancels the call.** Any ambulance/fire
   vehicle in 'responding' or 'medical' state is stood
   down to 'return' with timer 0 — the exact state a
   completed treatment leaves behind — and
   `state.downed` is cleared with the body (it is the
   other half of updateMedical's dispatch condition;
   respawn already guarantees health 100). v1.js holds
   the entities module's own serviceVehicles array
   (taken in init via Entities.getDebug()), so the
   cancellation writes the same vehicle records
   updateMedical reads. A treatment in flight at death
   therefore never completes against the new life, and
   no new dispatch can start against a body at health
   100 with downed false.

Probe result, unedited: jam purse $5 → $5 across the
scripted death; character purse 360¢ → 0 explained by
applyDeath's purse-zeroing; governor Δ 0¢; unexplained
**0¢**. The Session Zero T1 loop is untouched: the jam
purse's earn/spend surfaces (dig → sell → cash grows,
soup, the ditch IPO, Brisket's dollar) run on the same
pool through the same changeCash as before — the only
change is that a death can no longer be followed by a
service bill. Boundary, stated plainly: in-life jam
prices (the ambulance fee for the living, the police
processing fee, vendor offers) remain jam-pool
mechanics, notified and journaled as designed; what
closed here is the death window, which is what the
probe measures and what Session Zero F4 named.

## F4 — the pointer reaches the glass

The mechanism (Lane D's pack receipt + S1's wiring):
handleDeath issued the pointer via UI.showPrompt inside
V1.update's death check, and v1.js's per-step
`UI.showPrompt(currentPrompt())` overwrote it in the
SAME step — 0 of 13,780 post-death drawn texts carried
it. The fix removes the pointer from the prompt surface
entirely: it is now a **canvas record** owned by
main.js. handleDeath stores
`{ stainId, x, y, drawnFrames, text, untilMs }` with
S1's text verbatim ("You died. Your stain waits at
(x, y) — go and meet yourself."), and draw() renders it
every frame — screen-space banner under the HUD's
standing lines, in the stain's red — until the named
dial **HAUNT_POINTER_SECONDS = 20** (single-sited with
main.js's other timing constants beside FIXED_DT; a
module constant, not a *_DIALS registry — credits
65/65 and dial_sheet 128/128 confirm the door is
untouched) expires, or the player reaches the stain.

First fix, owned: the arrival-clear originally sat in
update()'s stain-touch branch — and the pack still read
(none). The geometry is the probe's own: the player
dies where it stands and respawns at the same spawn
point, INSIDE the 28px touch radius of its own stain,
so the clear fired in the death step, before the first
draw. The clear now lives in draw() and requires
`drawnFrames >= 1`: the pointer is guaranteed at least
one drawn frame in every geometry, arrival still
clears it (from the second frame on), and expiry
bounds it regardless. Probe result, unedited: pointer
drawn — "You died. Your stain waits at (1255, 2663) —
go and meet yourself." — stain s_0c02bab9 listed in
game.stainList.

## The pack, verbatim (final run, this tree)

```
INTEGRATION ACCEPTANCE: 10/10 items PASS
  PASS  (a)    entities_update_test — 12/12 (expect 12/12), exit 0
  PASS  (b)    stale_traffic_test — 10/10 (expect 10/10), exit 0
  PASS  (c)    full_life_test — 46/46 (expect 46/46), exit 0
  PASS  (d)    full_life_live_test — 119/119 (expect 119/119), exit 0
  PASS  (e)    boot_test — BOOT OK, 180 frames, exit 0
  PASS  (f1)   F-NIGHT rollover + dawn settlement — day 2026-11-22 → 2026-11-23; settlements for 2026-11-22: 1; ledger total 1
  PASS  (f2)   F-HUD shown totals == governor fold after earn — shown "T0 · REP 0 · HANDLED 360¢ · PURSE 360¢" vs fold rep=0 handled=360¢ purse=360¢ (job receipts: 1)
  PASS  (f3)   F-SKIM death cash delta fully receipted — jam purse $5 → $5; character purse 360¢ → 0¢; unexplained 0¢
  PASS  (f4)   F-HAUNT returning player pointed at their stain — pointer drawn: "You died. Your stain waits at (1255, 2663) — go and meet yourself." across 13781 post-death drawn texts; stain s_0c02bab9 in game.stainList: true
  PASS  (g)    perf_composed vs PERF5 baseline — dry 2.897 ms vs baseline 1.241 ms (+133.4%); rain 3.074 ms; frame budget 16.70 ms
```

(The run before it read 9/10 — F3 already green, F4
still red on the first fix's geometry, named above.
Perf deltas track host load — 17.65 on the 9/10 run,
4.59 on this one; both sit far under the 16.70 ms
budget, which is the pack's gate.)

Neighbour suites after both fixes: credits 65/65,
dial_sheet 128/128, bus 40/40, stain 38/38,
dialogue_loop 25/25 (Lane C W20's U-043 hookup, landed
concurrently in v1-entities.js — no contention, no
edits crossed), wo004_wiring 9/9, sleep 53/53, boot OK
after every commit.

## Verification boundary

TEST-VERIFIED: Lane D's acceptance pack (the spec,
unedited) at 10/10 against the real shipped loop,
headless, plus the neighbour suites above. Not
OPERATIONALLY VERIFIED: no human playtest — the
pointer's readability at 20 seconds and the death
window's feel are a player's to confirm.

## G4 manual addendum lines (for §INTEGRATION's fold-in)

- Death owns its window: the death check stands at the
  top of the v1 step as well as the bottom, and
  respawning stands down any ambulance or fire truck
  still answering the dead body's call — a treatment
  billed to the living can never be collected from the
  next life, and the only money a death moves is what
  applyDeath and the governor's receipts say it moves.
- The pointer is painted, not prompted: the jam loop's
  prompt is rewritten every step and swallowed the
  death pointer whole, so the pointer is now drawn on
  the canvas itself for twenty seconds (the
  HAUNT_POINTER_SECONDS dial) or until you reach the
  stain — and it cannot be cleared before it has been
  drawn at least once, not even by dying where you
  stand.
- The night holds the body: when the dealt night
  begins, main.js raises Player.sleeping beside its own
  sleep flag and lowers it at recovery — the two lines
  S3 spec'd — so a sleeper in the shipped loop does not
  walk, end to end.
