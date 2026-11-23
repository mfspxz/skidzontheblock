# Receipt — U-025 OFFLINE FALLBACK CHAIN + U-024 ACCEPTANCE (Lane A, Wave 10, Unit 2)

Packages: docs/production-package/PRODUCTION-PACKAGE.md U-025
(files: client/sw.js, client/js/config.js; deps U-021 U-022
U-023 U-024; test: simulate complete network loss and verify
the game continues with cached world state and local saves)
and U-024 (weather cache layer; files config.js, day.js;
test: Open-Meteo data caches locally and serves fallback
weather when offline).

## Verdict up front

No product edits were needed. The chain already composes —
this unit is the end-to-end proof, in one run, over the real
surfaces. U-024's build is U-018's service-worker envelope
plus U-020's client consumption of the stale contract; it was
never given a single acceptance run of its own, so Section A
of the harness re-pins its contract and the package unit
closes on that evidence.

## Acceptance — tools/offline_chain_test.mjs (20/20 PASS)

### Section A — U-024 weather cache layer, re-pinned

- Install precaches the shell into the config-stamped cache
  (SW_CACHE from config.js is the stamp, as U-018 built it).
- Offline with an EMPTY cache: the weather request rejects —
  the SW invents nothing — and the client lands on the
  labelled OFFLINE MODEL.
- Online: the fetch serves LIVE and seeds the envelope;
  network-first is proven, not assumed — when the upstream
  reading changes (5.3 → 9.9), the fresher reading is what
  the client gets and what replaces the cached envelope.

### Section B — U-025: complete network loss, one chain

With the network fully down, in a single composed run:

- Shell: js/main.js serves from the static cache (200).
- Weather: the one-hour-aged cached reading serves as STALE
  with its true age (3595s ≤ age ≤ 3700s after a 3600s age —
  never understated), modeText renders the STALE … OLD label,
  and survivalEffects drinks the measured rain flagged stale.
- Saves: a U-022 player state saved locally loads back
  deep-equal, offline.
- Transit: the repeater's failure degrades to the bundled
  simulation and says so — statusLine is exactly
  'SIMULATED TRANSIT — repeater: unreachable', and every
  simulated vehicle carries simulated: true in the data.
- Sync: WO-102 proposals under total loss apply locally
  (provisional totals rep 30 / cashHandled 488 on the local
  governor) and queue without erroring the caller; sync()
  reports { ok: false, code: 'offline', pending: 2 } and the
  persisted outbox is intact — nothing settles silently.
- Clock: the day cycle (U-023) keeps Vancouver time from the
  platform tz with the network gone (03:00 scripted instant,
  game day 2026-11-22) and carries the STALE weather label
  through its snapshot.
- Label audit: under total loss no surface claims to be
  live — weather is STALE/OFFLINE MODEL, transit is
  SIMULATED, sync says 'offline'. No unlabelled silent
  fallback was found anywhere in the chain, so no finding
  was owed and no sw.js/config.js gap edit was forced.
- G2: no timers/polling in sw.js or day.js (source-asserted).

Regressions: boot OK · day_cycle OK · clock_continuity
18/18 · u020_fallback OK · sw_cache OK · save_schema 27/27.

## Wiring notes (for the coordinator's integration pass)

The chain's surfaces are all host-composed already; the one
standing prerequisite is U-018's: the service worker must be
registered by the page — `navigator.serviceWorker.register(
'./sw.js', { type: 'module' })` in main.js/index.html —
without it the SW half of this chain is inert in a real
browser (the headless lifecycle here is the proof of the
worker itself). Everything downstream of registration is
proven above.

## G4 manual section (draft, for the docs/manual owner)

§OFFLINE CHAIN. Pull the plug and the game keeps its feet.
How: the service worker serves the shell and the last real
weather, labelled with its age; saves live on the device;
transit falls back to the printed schedule and calls itself
SIMULATED; anything owed to the server waits in a queue that
says 'offline' out loud; the clock is the city's real time
and needs no network at all. Why: the block does not stop
existing when the wifi dies, and a fallback that hides itself
is a lie the player pays for later. ELI25: every crutch in
this game has its name written on it in marker — you always
know which parts are real, which are remembered, and which
are waiting to be true.
