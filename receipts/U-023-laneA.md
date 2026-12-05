# Receipt — U-023 PERSISTENT CLOCK INTEGRATION (Lane A, Wave 10, Unit 1)

Package: docs/production-package/PRODUCTION-PACKAGE.md U-023
(files: client/js/main.js, client/js/config.js, systems/day.js;
deps: U-021; test: real Vancouver time advances continuously
across sessions without compression). Built at harness level
per the wave brief: the composition is day.js + the U-022
player-state persistence; main.js wiring stays the
coordinator's integration pass (notes below).

## The gap the composition exposed (named, then closed)

U-019's day cycle keeps its day baseline in memory only: the
first update() of a fresh cycle baselines silently, by design,
so a cycle created at reload never reports a 07:00 break that
was crossed while the game was closed — the break was skipped,
not accounted. And the U-022 loader returns the player state
but not the save.js envelope's `savedAt`, so nothing in the
composed surfaces carried "when was this session saved" into a
new cycle. The harness proves both halves of that in the open
(a fresh cycle at the reload instant fires nothing).

## Built — one minimal day.js seam (the only product edit)

- `createDayCycle({ resumeFromMs })`: when the host passes the
  previous session's save instant (the envelope's savedAt it
  read back from storage), the cycle baselines on THAT
  instant's game day (exposed as `resumeDayKey()`) instead of
  baselining silently. The first update() then emits the gap's
  missed rollovers.
- Rollover accounting generalized: `rolloverEvents(from, to)`
  emits one event per 07:00 break crossed, oldest first, each
  naming the day that ended and the day that began — so a
  three-day gap fires three rollovers, never one compressed
  event. Same-hour updates behave exactly as U-019 (one event
  per crossing); a backwards clock still reports its single
  step back. A fresh cycle (no resumeFromMs) is byte-for-byte
  the U-019 behaviour — day_cycle_test passes unmodified.
- No config.js edit was needed: the resume instant is data the
  host reads from the save envelope, not a new registry value.
  No timers, no polling, no accumulator (G2) — the clock is
  still vancouverNow() re-derived per call; the resume point
  only seeds which day the cycle last accounted.

## Acceptance — tools/clock_continuity_test.mjs (18/18 PASS)

- Scripted session: state saved at Nov 23 23:40 Vancouver via
  the real U-022 save (envelope savedAt == the save instant);
  reloaded at Nov 24 08:15 — the full 8h35m later. The loaded
  state deep-equals the saved state; the resumed cycle fires
  exactly one rollover (2026-11-23 → 2026-11-24) on its first
  update, exactly once; the snapshot reads 08:15 on the new
  game day.
- A same-day gap (08:15 → 12:00) fires nothing and advances
  the full 3.75h. A three-day gap (Nov 20 23:40 → Nov 23
  08:15, 56h35m) fires three rollovers in order, one per
  missed break — elapsed time is accounted, not compressed.
- The 07:00 edge: a save at 06:59 resumes from yesterday's
  game day and fires the break at 07:01; a save at exactly
  07:00 already belongs to the new day (no phantom rollover).
- Two saves written at the same instant are byte-identical on
  disk and resume to identical rollovers and snapshots
  (interchangeable).
- Regressions: day_cycle OK · save_schema 27/27 · boot OK.

## Wiring notes (for the coordinator's integration pass — main.js)

```js
// At boot, after loading the player state:
const stored = JSON.parse(storage.get(PLAYER_STATE_KEY)); // save.js envelope
const day = createDayCycle({ weatherClient, resumeFromMs: stored?.savedAt });
// First frame: consume every returned rollover — a multi-day
// gap settles each missed dawn in order.
for (const ev of day.update(Date.now())) { /* settleDawn per ev */ }
```

The host needs the envelope's savedAt, which loadPlayerState
does not return; reading the raw envelope (or loadSlot) at
boot is the integration pass's one-liner — the schema itself
is unchanged.

## G4 manual section (draft, for the docs/manual owner)

§PERSISTENT CLOCK. The game wears one watch, and the watch is
real Vancouver time — closing the game does not pause it. How:
the day cycle is seeded at boot with the save's timestamp, so
its first update reports every 07:00 break that passed while
you were gone, one per day, in order; the dawn settlement
consumes them like any other dawn. Why: a day skipped silently
is a night the block never settled — debts, digs, and dawns
would vanish into the gap. ELI25: you left at 11:40 at night
and came back at 8:15 the next morning; the game doesn't
pretend no morning happened — it shows you the morning, dated.
