# Per-system scorecards — skidz-bundle-wave2-9bc0f1b59364

Generated 2026-11-25T00:29:13.420Z from embodied session evidence only (tools/playtest). A system with no REACHED evidence is UNPLAYED.

| System | Verdict | Worked | Visible | Evidence |
|---|---|---|---|---|
| jobs | UNPLAYED | NO | — | J-key job starts + node-chase completions in S1/S2/S8/S10 |
| promotion | UNPLAYED | NO | — | S2 tier undefined -> undefined |
| dealing | UNPLAYED | NO | — | S3 stages: tier climb, dealer-body search, source attempt, queue check |
| bag-check | UNPLAYED | — | — | No session performed an inspect-bag action through input (dealer source stage did not get there). |
| food | UNPLAYED | NO | — | S4 sources: none; S1 first-food attempted |
| effects/powerups | UNPLAYED | — | — | No persona consumed an effect item through input in the baseline run-set (effects.active never observed non-empty in a summary). |
| vehicles/transit | UNPLAYED | NO | — | S7 funded wait at Cambie stop: rideEnd=null stopSnapPx=undefined purseAfterJob=undefined; S6 traffic death cause=undefined |
| witnesses | UNPLAYED | — | — | No landed/travelling witness report observed in any baseline summary (witness system never fired visibly during embodied play). |
| stealth | UNPLAYED | — | — | Exposure band is computed (tap reads it) but no session produced a stealth-relevant event (witness reaction / hidden-at-night evidence). |
| factions | UNPLAYED | — | — | Faction meters read at boot (all zero); no embodied session moved a meter observably in summaries. |
| courts/waves | UNPLAYED | NO | — | S7 grandmother attempt; dealer-court + Night Depot UNREACHED (named in S7 steps). |
| dialogue | UNPLAYED | NO | — | talkTo attempts: Mira (S1), grandmother (S7), law (S7). |
| story/endings | UNPLAYED | — | — | No mission completion or ending reached through input in baseline windows; win state never observed. |
| survival/dawn | UNPLAYED | NO | — | S5 hour trail: [] |
| death/haunting | UNPLAYED | NO | — | deaths recorded: none; respawn step in S6 |
| economy/governor | PLAYED | NO | — | Governor receipts counted via tap (receiptsCount) during job sessions. |
| store/appearance | UNPLAYED | — | — | Character boots as the dealt default ("green"); no select/store surface was entered through input in the baseline (boot goes straight to play; select only follows death/win). |
| identity/recovery | PLAYED | yes | — | S9 panel/code/wipe/restore steps via the real DOM form. |
| lighting/day-night | UNPLAYED | — | yes | Luminance measured on spawn-dawn vs night-0300 screenshots (see visual section of the run index). Luminance: dawn=undefined, 03:00=41.4 (threshold 90), brightFraction@03:00=0.035. |
| audio cues (state-claimed) | UNPLAYED | — | — | Harness runs muted (headless). Audio is state-claimed only; no embodied audio oracle exists in this pipeline. UNPLAYED by construction — named, not hidden. |
| save/load | PLAYED | yes | — | S9 storage wipe + restore; identity persists across reloads in every session boot. |
| party/federation | UNPLAYED | — | — | No baseline session enters party/federation surfaces (single-player embodied set). |

## Deaths

Total 0; distribution {}; max cause share 0; spawn-area deaths 0.

## Funnel (Stranger, REAL)

first verb nulls (target ≤60s) · first pay nulls (≤300s) · first food nulls (≤480s)

## Visual luminance

{
 "night-2100": {
  "mean": 43.7,
  "pixels": 144000,
  "brightFraction": 0.037,
  "file": "000-night-2100.png",
  "fromSession": "night-0300-capture"
 },
 "night-0300": {
  "mean": 41.4,
  "pixels": 144000,
  "brightFraction": 0.035,
  "file": "001-night-0300.png",
  "fromSession": "night-0300-capture"
 }
}

## Coverage (Explorer)

{"ratio":0.055,"visited":45,"total":811}
