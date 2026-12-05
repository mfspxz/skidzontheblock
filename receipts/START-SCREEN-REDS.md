# START-SCREEN-REDS — the start-screen boot red family (5 suites)

Lane: SkidZ start-screen red family repair, routed by
receipts/CREDITS-WALL-REPAIR.md §5 (the credits_test exit-1
straggler) and receipts/JOBS-DIALS-FRAME.md (the four
`root.setAttribute` baseline reds).

Verification boundary: TEST-VERIFIED in-tree. Not deployed;
dist/ untouched; **no game source changed** — the fix is
entirely in test stubs.

## 1. Survey (before any change)

Full sweep: every suite in tools/ + tools/playtest/, run
sequentially, exit codes recorded (script + per-suite logs at
~/workspace/skidz-startscreen-scratch/before/). **163 suites,
7 red.** Exactly five carry `start-screen.js` frames:

- **credits_test** — exit 1 despite printing 91/91 ALL PASS:
  after the summary, an unhandled rejection crashes at
  client/js/start-screen.js:124 — `root.classList.add` —
  TypeError: Cannot read properties of undefined (reading
  'add'). (The CREDITS-WALL-REPAIR §5 straggler, reproduced.)
- **integration_closure_test, respawn_body_test,
  secret_loop_test, unwired_world_loop_test** — exit 1:
  TypeError: root.setAttribute is not a function at
  client/js/start-screen.js:108 (onDismiss), reached via each
  suite's own key dispatch → start-screen's capture-phase
  keydown listener → dismissKey → dismiss → onDismiss.

The other two reds have no start-screen involvement:
bundle_test and zone_derivation_test — corners derived zones
73 vs the pinned 74, the known drift already named in
JOBS-DIALS-FRAME. Not this family; untouched.

## 2. Common cause, and which side owns it

start-screen.js's boot entry (module bottom) fires at import
in any suite whose document stub answers
`getElementById('start-screen')` with an element. It is
reached via client/js/credits.js (which imports
start-screen.js for START_SCREEN_DIALS) directly in
credits_test, and via main.js → credits.js in the four loop
suites. Mounting and its callbacks dereference three Element
surface members on the root: `classList.add` (the art-missing
fallback, line 124), `setAttribute` (dismissal, line 108),
and `getAttribute` (the art swap, loaded branch).

The stub element is one logical stub replicated per suite —
47 files define `elStub`; credits_test's own header names the
source: "the same headless stubs tools/boot_test.mjs uses".
The canonical copy (boot_test) carries `classList` but not
`setAttribute`/`getAttribute`; the four loop copies are
identical to it; credits_test's copy drifted further and
dropped `classList` too. Census of the copies: 44 lacked
`setAttribute`; exactly one (credits_test) lacked `classList`.

**Ownership: the stub side.** In a real browser the root is
index.html's `<section id="start-screen">` — a real Element,
which carries classList, setAttribute and getAttribute
unconditionally. Neither the art-missing fallback nor
dismissal can ever fire against a root lacking them;
mountStartScreen's contract is a real element and the game
code honours it. (boot_test itself stays green only by
accident: its addEventListener is a no-op, so dismissal never
fires, and its Image stub never settles loadArt.) The game
code is sound and was not touched.

## 3. Repair (smallest change, stub side only)

The canonical stub contract completed — `setAttribute() {}`
and `getAttribute: () => null` added to the element stub —
applied identically to the canonical copy and to every red
copy, each carrying the comment "every real Element carries
these; start-screen's boot entry uses them":

- tools/boot_test.mjs — the canonical stub (contract source
  for the copies; prevents the next copy inheriting the gap)
- tools/integration_closure_test.mjs
- tools/respawn_body_test.mjs
- tools/secret_loop_test.mjs
- tools/unwired_world_loop_test.mjs
- tools/credits_test.mjs — the two methods, plus `classList`
  restored to the canonical shape (its drifted copy had
  dropped it; its header's "same stubs as boot_test" claim is
  true again for this surface)

Total diff: 6 files, +13/−0, insertions only. No suite logic,
no expectation, and no game file changed.

## 4. Proof (after the repair)

The five repaired suites, verdicts **and** process exit
codes:

- credits_test — 91 checks, ALL PASS, **exit 0** (the
  straggler is gone: the loadArt failure callback now finds
  classList and completes)
- integration_closure_test — 21 checks, 0 failures, exit 0
- respawn_body_test — 32 checks, ALL PASS, exit 0
- secret_loop_test — 21/21 checks passed, exit 0
- unwired_world_loop_test — 8/8 checks passed, exit 0

Neighbours: boot_test BOOT OK exit 0; start_screen_test
24/24 exit 0 (the module's own suite — it installs no
document stub and never fires the boot entry); dial_sheet
203/203 exit 0.

Full after-sweep (same script, logs at
~/workspace/skidz-startscreen-scratch/after/): **165 suites**
(two added by sibling lanes mid-window), **3 red, zero
start-screen frames in any red** — bundle_test +
zone_derivation_test (the same pre-existing corners drift,
red before this lane) and transit_live_test (§5). Suite-state
diff between the two sweeps: the only changes are the five
family members, red → green.

## 5. Named remainders (not this lane's, not touched)

- **transit_live_test** — green in the before sweep, red in
  the after sweep and on a standalone re-run, on exactly one
  check: "rider ends at stop B, a different stop than the
  origin" (dist(Player, stopB) ≤ boardRadiusPx after alighting
  from LIVE vehicle 8101). Not attributable to this lane: the
  suite file is untouched, it runs in its own process, this
  lane's diff is stub members inside six other suites' files,
  and no commit in the window touched client/js/transit.js,
  main.js or map.js (latest 21cce57, hours before either
  sweep). Every other live check passes (boarded the live
  vehicle, rider pinned 10/10 frames, alighted event names
  stop B, label LIVE verbatim). The check's truth rides on
  where the live bus's fix sits against stop B at run time —
  live-feed geometry, varying by run. Recorded here as
  observed variance for the transit owner; not repaired
  (outside the family, outside this brief).
- **Latent stub gap** — 38 further elStub copies still lack
  setAttribute/getAttribute. They are green because they
  never load start-screen.js or never trigger dismissal /
  art-failure. The canonical contract in boot_test now
  carries the members; a future suite that loads
  start-screen must copy the current canonical stub. Not
  churned here: editing 38 green signed suites is not the
  smallest change.
