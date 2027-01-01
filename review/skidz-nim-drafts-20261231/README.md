# SkidZ NIM draft fixtures — night-bus batch 20261231

For Qoder (Windows, owns build/skidz-night-bus-20261231). Base: mfspxz/skidzontheblock cb0eed6f (fix/skidz-verified-first-frame-20261231).
Finite 64-job NIM draft batch SKZ-A-01..SKZ-H-08 via governed NVIDIA route, model nvidia/nemotron-3-nano-omni-30b-a3b-reasoning.
Only drafts whose extracted code passed `node --check` AND their own tests are in this directory (20/64). Unverified drafts stayed private.
Each file is self-contained (Node >=20, .mjs): run `node SKZ-X-0N.mjs`. Draft code unedited; a provenance header was prepended and, where marked, labelled harness glue appended to invoke exported runTests().
Topics: A R5 arrivals via map.js transitVehicles; B rotate Mr MRSA/Mr Pokey/Illuminaughty per arrival; C Percyphon crowd identity+shelter; D actual weather vs 0.08 cosmetic rain; E tinfoil lizard suits/slime/original characters; F lizard toilets over 25 sites; G 32px/m traffic paint retaining physics; H independent browser replay.
Kinds: 01 interface, 02 core, 03 negative control, 04 collision/edge, 05 reset+save, 06 offline fallback, 07 performance, 08 cross-feature integration.
Note: Mr MRSA/Mr Pokey/Illuminaughty/tinfoil/slime and a weather 0.08 constant were NOT found in fetched source at cb0eed6f — drafts treat lore as UNKNOWN/original, per prompt.

| SKZ id | Topic | Kind | Harness glue | Test |
|---|---|---|---|---|
| SKZ-A-01 | Real R5 stop arrivals from map.js transitVehicles (NOT any event bus) | interface sketch | no | PASS `node SKZ-A-01.mjs` |
| SKZ-A-04 | Real R5 stop arrivals from map.js transitVehicles (NOT any event bus) | collision or interaction edge | no | PASS `node SKZ-A-04.mjs` |
| SKZ-A-05 | Real R5 stop arrivals from map.js transitVehicles (NOT any event bus) | reset and save tests | no | PASS `node SKZ-A-05.mjs` |
| SKZ-B-01 | Rotate Mr MRSA, Mr Pokey and Illuminaughty per bus arrival | interface sketch | no | PASS `node SKZ-B-01.mjs` |
| SKZ-B-04 | Rotate Mr MRSA, Mr Pokey and Illuminaughty per bus arrival | collision or interaction edge | no | PASS `node SKZ-B-04.mjs` |
| SKZ-C-02 | Percyphon crowd identity and shelter | core implementation | no | PASS `node SKZ-C-02.mjs` |
| SKZ-C-03 | Percyphon crowd identity and shelter | negative control | no | PASS `node SKZ-C-03.mjs` |
| SKZ-C-04 | Percyphon crowd identity and shelter | collision or interaction edge | no | PASS `node SKZ-C-04.mjs` |
| SKZ-D-01 | Actual weather vs 0.08 cosmetic rain | interface sketch | no | PASS `node SKZ-D-01.mjs` |
| SKZ-D-08 | Actual weather vs 0.08 cosmetic rain | cross-feature integration test | no | PASS `node SKZ-D-08.mjs` |
| SKZ-E-08 | Tinfoil lizard suits, slime, and original characters honoring existing lore | cross-feature integration test | no | PASS `node SKZ-E-08.mjs` |
| SKZ-F-01 | Functional lizard toilets over 25 real game sites | interface sketch | no | PASS `node SKZ-F-01.mjs` |
| SKZ-F-02 | Functional lizard toilets over 25 real game sites | core implementation | no | PASS `node SKZ-F-02.mjs` |
| SKZ-F-04 | Functional lizard toilets over 25 real game sites | collision or interaction edge | no | PASS `node SKZ-F-04.mjs` |
| SKZ-G-01 | 32px/m traffic paint retaining physics | interface sketch | no | PASS `node SKZ-G-01.mjs` |
| SKZ-G-02 | 32px/m traffic paint retaining physics | core implementation | no | PASS `node SKZ-G-02.mjs` |
| SKZ-G-05 | 32px/m traffic paint retaining physics | reset and save tests | no | PASS `node SKZ-G-05.mjs` |
| SKZ-G-07 | 32px/m traffic paint retaining physics | performance case | no | PASS `node SKZ-G-07.mjs` |
| SKZ-H-06 | Independent real browser replay | offline fallback | no | PASS `node SKZ-H-06.mjs` |
| SKZ-H-07 | Independent real browser replay | performance case | no | PASS `node SKZ-H-07.mjs` |

Not included: 35 syntax-ok drafts failing own tests, 9 ids with no syntax-ok draft (SKZ-B-02, B-06, B-07, B-08, C-05, C-06, E-05, F-05, H-01) — attempts exhausted (max 3/job) amid Exchange claimant stalls/timeouts. Full ledger private in run dir.
