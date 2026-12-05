# ORACLE-GATE — visual verification for SkidZ epics

Operator order: Dec 4, 2026 ("Yes" to Reddit item 9 — the visual oracle).
Principle: every gate before this one checked code and bytes. Every defect the
operator found on his phone (frozen crowds, invisible traffic, mid-road lights,
stacked menus, roof swallow) was a picture problem that passed text gates.
This gate looks at the game.

## Seed corpus (labelled bug examples, operator's phone, v16, Dec 4 2026)
- corpus/01-gameplay-hud-buttons.jpg — touch controls obtrusive; HUD readable
- corpus/02-gameplay-spray-panel.jpg — spray panel open over live HUD
- corpus/03-pause-menu-stack.jpg — THE stacking bug: pause menu over HUD text,
  account text bleeding through, unreadable
- corpus/04-cambie-street.jpg — street frame: sparse people, no visible traffic
- corpus/05-dtes-street.jpg — street frame: static crowd at spawn area

## Capture points (per epic build, headless, deterministic via ?oracle=1 hooks)
1. spawn-t2 — spawn street, seed fixed, t+2s
2. spawn-t7 — same frame at t+7s; NPC displacement vs spawn-t2 proves movement
3. road-traffic — road frame; vehicles present, visible, in lanes
4. streetlights — night frame; lights at sidewalk edges, never road centre
5. menu-pause — pause open; exactly one menu layer, HUD dimmed behind it
6. roof-fade — player under a roof; roof at low opacity, player visible
7. zone frames — one per new zone population the epic adds
8. spray-wall — sprayable wall in range; marker/outline visible

## Movement proof (reviewer refinement, adopted Dec 4, 2026)
Two screenshots alone cannot distinguish real movement from respawning or
camera drift. The t+2/t+7 pair is therefore judged on TRACKED IDENTITY:
in oracle mode the build must expose a machine-readable dump of every
live NPC — stable id + world coordinates (not screen coordinates) —
readable by the harness at each capture instant (e.g. window.__oracle.npcs()).
- REAL MOVEMENT: the same ids present in both dumps, world positions changed.
- RESPAWNING: ids turn over between dumps — FAIL (that is churn, not life).
- CAMERA DRIFT: ids stable, positions identical in world space while the
  screen moved — the movement verdict follows the world coordinates only.
Pass criteria live in THIS file. The model's summary is its prediction;
the runner records what actually happened; where they differ, the runner
is the record.

## Verdicts
- Each capture is compared against the epic's expected-frame descriptions
  (supplied in the model's own summary per the output contract) and against
  the seed corpus bug classes.
- FAIL classes: frozen crowd (no displacement), absent/invisible traffic,
  mid-road lights, stacked menus, un-faded roof, missing zone population.
- A FAIL blocks integration exactly like a failing test. The diff returns to
  the cascade as a failed artifact; partial credit does not ship.
- Captures are archived under release/<epic>/oracle/runs/<date>/ with the
  build id, so a regression has a before/after picture, not an argument.

## Application
- EPIC2 (in flight on a frozen pre-oracle packet): the gate runs at
  integration time on the validated artifact's build, using capture points
  1–6. If the build lacks oracle hooks, captures use timed scripted input
  via the existing tools/playtest harness; non-determinism is recorded.
- EPIC3 onward: hooks are contractual (EPIC3 prompt objective 13); a build
  without working ?oracle=1 hooks fails the gate on that ground alone.

Signed: Muse (integration owner)
