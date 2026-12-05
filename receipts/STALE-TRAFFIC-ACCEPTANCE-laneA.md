# STALE-TRAFFIC ACCEPTANCE (Lane A, Wave 14, Unit 2)

Failing-first acceptance harness for the coordinator's
integration pass: tools/stale_traffic_test.mjs. TEST ONLY —
no product module was edited.

## The fault, named exactly

client/js/v1-entities.js, `weatherView()` (line 47), the
rain normalization at lines 54-56:

  rain: weatherClient.mode === 'LIVE'
    ? Math.max(0.08, Math.min(1, (weatherClient.rain
        || weatherClient.precipitation || 0) / 5))
    : weatherClient.cfg.offlineRain,

The predicate keys on LIVE only. Under U-020's contract a
STALE reading is a real measurement with its true age
labelled — weather.js's own survivalEffects() already
treats the two alike (`hasReading = mode === 'LIVE' ||
mode === 'STALE'`). The entities view does not: identical
measured rain under STALE takes the else branch and traffic
scales by the offline prior instead. That rain factor is
what updateTraffic scales by (active count × (1 + rain ×
0.25); speed × (1 − rain × 0.3)).

The coordinator's edit is that one predicate, widened:

  weatherClient.mode === 'LIVE' || weatherClient.mode === 'STALE'

No seam exists to express the widened behaviour without
editing the module — weatherView is internal, the only
surface is getDebug() after init/syncWeather — so, per the
brief, the red checks plus this named site are the
deliverable, stated plainly.

## Method and results (run output, two consecutive runs identical)

The real module booted through main.js; states assigned to
the live internal client (getDebug().weatherClient) in
weather.js's own client-state shape (STALE carrying the
U-020 skidzCache fields: staleAgeS 3600, cachedAt), throttle
pinned via lastAttemptAt, view re-derived through the
module's own sync path (Entities.update → syncWeather).

- LIVE, measured rain 2.5 mm: factor 0.5 — PASS (correct
  today, must not move).
- STALE, identical measurement: label reads STALE (differs
  from LIVE, intended) — PASS; survivalEffects on the same
  client reports rainMm 2.5 (weather.js already treats
  STALE as measured; the fault is isolated to the entities
  normalization) — PASS; diagnostic: today's STALE factor
  is 0.35, exactly cfg.offlineRain — PASS (the bug in one
  number).
- EXPECTED RED ×3: STALE factor vs LIVE factor (0.35 vs
  0.5); traffic speed scaling (0.895 vs 0.85); traffic
  active-count scaling (1.0875 vs 1.125).
- OFFLINE MODEL: factor stays the offline prior 0.35, label
  verbatim — PASS (must hold before and after the fix).

Totals: 7/10 pass, 3 expected-red, 0 unexpected failures;
exit code 1 by design until the predicate widens.
boot_test BOOT OK.
