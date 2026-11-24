# Per-system scorecards — skidz-bundle-v12-d91039bb6da8

Generated 2026-11-24T02:20:21.255Z from embodied session evidence only (tools/playtest). A system with no REACHED evidence is UNPLAYED.

| System | Verdict | Worked | Visible | Evidence |
|---|---|---|---|---|
| jobs | PLAYED | yes | — | J-key job starts + node-chase completions in S1/S2/S8/S10 |
| promotion | PLAYED | NO | — | S2 tier T0 -> T0 |
| dealing | PLAYED | NO | — | S3 stages: tier climb, dealer-body search, source attempt, queue check |
| bag-check | UNPLAYED | — | — | No session performed an inspect-bag action through input (dealer source stage did not get there). |
| food | PLAYED | yes | — | S4 sources: Mira (soup, $3); Mira (soup, $3); S1 first-food attempted |
| effects/powerups | UNPLAYED | — | — | No persona consumed an effect item through input in the baseline run-set (effects.active never observed non-empty in a summary). |
| vehicles/transit | UNPLAYED | — | — | S7 bus ride: null; S6 traffic death cause=null |
| witnesses | UNPLAYED | — | — | No landed/travelling witness report observed in any baseline summary (witness system never fired visibly during embodied play). |
| stealth | UNPLAYED | — | — | Exposure band is computed (tap reads it) but no session produced a stealth-relevant event (witness reaction / hidden-at-night evidence). |
| factions | PLAYED | — | — | Faction meters read at boot (all zero); no embodied session moved a meter observably in summaries. |
| courts/waves | PLAYED | NO | — | S7 grandmother attempt; dealer-court + Night Depot UNREACHED (named in S7 steps). |
| dialogue | PLAYED | NO | — | talkTo attempts: Mira (S1), grandmother (S7), law (S7). |
| story/endings | UNPLAYED | — | — | No mission completion or ending reached through input in baseline windows; win state never observed. |
| survival/dawn | PLAYED | NO | — | S5 hour trail: [{"hour":7,"day":1,"wallMs":8759},{"hour":7,"day":1,"wallMs":11281},{"hour":7,"day":1,"wallMs":13573},{"hour":7,"day":1,"wallMs":16167},{"hour":7,"day":1,"wallMs":18771},{"hour":7,"day":1,"wallMs":211 |
| death/haunting | UNPLAYED | NO | — | deaths recorded: none; respawn step in S6 |
| economy/governor | PLAYED | yes | — | Governor receipts counted via tap (receiptsCount) during job sessions. |
| store/appearance | UNPLAYED | — | — | Character boots as the dealt default ("green"); no select/store surface was entered through input in the baseline (boot goes straight to play; select only follows death/win). |
| identity/recovery | PLAYED | yes | — | S9 panel/code/wipe/restore steps via the real DOM form. |
| lighting/day-night | PLAYED | — | — | Luminance measured on spawn-dawn vs night-0300 screenshots (see visual section of the run index). Luminance: dawn=56.8, 03:00=undefined (threshold 90), brightFraction@03:00=undefined. |
| audio cues (state-claimed) | UNPLAYED | — | — | Harness runs muted (headless). Audio is state-claimed only; no embodied audio oracle exists in this pipeline. UNPLAYED by construction — named, not hidden. |
| save/load | PLAYED | yes | — | S9 storage wipe + restore; identity persists across reloads in every session boot. |
| party/federation | UNPLAYED | — | — | No baseline session enters party/federation surfaces (single-player embodied set). |

## Deaths

Total 0; distribution {}; max cause share 0; spawn-area deaths 0.

## Funnel (Stranger, REAL)

first verb 8s (target ≤60s) · first pay 294s (≤300s) · first food nulls (≤480s)

## Visual luminance

{
 "spawn-dawn": {
  "mean": 56.8,
  "pixels": 144000,
  "brightFraction": 0.021,
  "file": "000-spawn-dawn.png",
  "fromSession": "S1-first-fifteen"
 },
 "hud-purse": {
  "mean": 57.1,
  "pixels": 144000,
  "brightFraction": 0.021,
  "file": "001-hud-purse.png",
  "fromSession": "S1-first-fifteen"
 },
 "death-screen": {
  "mean": 60.4,
  "pixels": 144000,
  "brightFraction": 0.019,
  "file": "000-death-screen.png",
  "fromSession": "S6-death-and-after"
 }
}

## Coverage (Explorer)

{"ratio":0.006,"visited":3,"total":492}
