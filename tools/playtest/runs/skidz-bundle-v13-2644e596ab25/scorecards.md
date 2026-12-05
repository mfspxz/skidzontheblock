# Per-system scorecards — skidz-bundle-v13-2644e596ab25

Generated 2026-11-24T08:52:42.539Z from embodied session evidence only (tools/playtest). A system with no REACHED evidence is UNPLAYED.

| System | Verdict | Worked | Visible | Evidence |
|---|---|---|---|---|
| jobs | PLAYED | NO | — | J-key job starts + node-chase completions in S1/S2/S8/S10 |
| promotion | UNPLAYED | NO | — | S2 tier undefined -> undefined |
| dealing | UNPLAYED | NO | — | S3 stages: tier climb, dealer-body search, source attempt, queue check |
| bag-check | UNPLAYED | — | — | No session performed an inspect-bag action through input (dealer source stage did not get there). |
| food | PLAYED | NO | — | S4 sources: none; S1 first-food attempted |
| effects/powerups | UNPLAYED | — | — | No persona consumed an effect item through input in the baseline run-set (effects.active never observed non-empty in a summary). |
| vehicles/transit | UNPLAYED | NO | — | S7 funded wait at Cambie stop: rideEnd=null stopSnapPx=undefined purseAfterJob=undefined; S6 traffic death cause=undefined |
| witnesses | UNPLAYED | — | — | No landed/travelling witness report observed in any baseline summary (witness system never fired visibly during embodied play). |
| stealth | UNPLAYED | — | — | Exposure band is computed (tap reads it) but no session produced a stealth-relevant event (witness reaction / hidden-at-night evidence). |
| factions | UNPLAYED | — | — | Faction meters read at boot (all zero); no embodied session moved a meter observably in summaries. |
| courts/waves | UNPLAYED | NO | — | S7 grandmother attempt; dealer-court + Night Depot UNREACHED (named in S7 steps). |
| dialogue | PLAYED | NO | — | talkTo attempts: Mira (S1), grandmother (S7), law (S7). |
| story/endings | UNPLAYED | — | — | No mission completion or ending reached through input in baseline windows; win state never observed. |
| survival/dawn | UNPLAYED | NO | — | S5 hour trail: [] |
| death/haunting | PLAYED | NO | — | deaths recorded: starved, starved, starved, starved, starved; respawn step in S6 |
| economy/governor | PLAYED | NO | — | Governor receipts counted via tap (receiptsCount) during job sessions. |
| store/appearance | UNPLAYED | — | — | Character boots as the dealt default ("green"); no select/store surface was entered through input in the baseline (boot goes straight to play; select only follows death/win). |
| identity/recovery | PLAYED | yes | — | S9 panel/code/wipe/restore steps via the real DOM form. |
| lighting/day-night | UNPLAYED | — | — | Luminance measured on spawn-dawn vs night-0300 screenshots (see visual section of the run index). Luminance: dawn=54.5, 03:00=undefined (threshold 90), brightFraction@03:00=undefined. |
| audio cues (state-claimed) | UNPLAYED | — | — | Harness runs muted (headless). Audio is state-claimed only; no embodied audio oracle exists in this pipeline. UNPLAYED by construction — named, not hidden. |
| save/load | PLAYED | yes | — | S9 storage wipe + restore; identity persists across reloads in every session boot. |
| party/federation | UNPLAYED | — | — | No baseline session enters party/federation surfaces (single-player embodied set). |

## Deaths

Total 5; distribution {"starved":5}; max cause share 1; spawn-area deaths 0.

## Funnel (Stranger, REAL)

first verb 4s (target ≤60s) · first pay nulls (≤300s) · first food nulls (≤480s)

## Visual luminance

{
 "spawn-dawn": {
  "mean": 54.5,
  "pixels": 144000,
  "brightFraction": 0.026,
  "file": "000-spawn-dawn.png",
  "fromSession": "S1-first-fifteen"
 },
 "hud-purse": {
  "mean": 54.7,
  "pixels": 144000,
  "brightFraction": 0.026,
  "file": "001-hud-purse.png",
  "fromSession": "S1-first-fifteen"
 }
}

## Coverage (Explorer)

null
