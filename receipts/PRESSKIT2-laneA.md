# PRESSKIT2 — Lane A, Wave 20 (2026-11-23)

## Unit 1 — BUNDLE v5: SKIPPED on its condition

At wave start, `receipts/INTEGRATION-S4.md` is not
committed (absent from git and from disk; HEAD 2b9f7a8),
so the condition — S4 committed AND its acceptance
table at 10/10 — is unmet. Per the brief: skipped with
this line, not waited on. Bundle v5 remains a clean
standalone dispatch the moment S4 lands at 10/10; the
grep proofs (depotPayout call site, placeholder absent,
skim absent from bundled v1.js) and the acceptance-pack
run against the bundled tree are already specified in
the Wave 20 brief.

## Unit 2 — FACT-SHEET technical refresh

`docs/press-kit/FACT-SHEET.md`, technical lines only.
Gameplay claims (what-it-is, pillars, offline guarantee,
chance doctrine) untouched word-for-word, per the W7
discipline. Every number below was measured or re-run
this wave at HEAD 2b9f7a8:

- Client code: 24,026 → **27,379 lines** (`client/js`,
  wc -l); backend service code **9,570 lines**
  (`backend/src`) added to the same bullet.
- The twin: six authored corner zones → **six authored
  + 74 derived = 80 zones covering 711 of 895 places**
  (Lane C Wave 13 census figures).
- Bundle line: v3 figures replaced with the on-disk
  **v4** truth (1,528 files, 113,673,749 B, build id
  `skidz-bundle-v4-1df41524bbdc`) and the line is
  explicitly marked **awaiting the v5 refresh** from
  the integrated tree.
- Frame cost: PERF5 figures (1.241/1.770 ms) replaced
  with the post-integration composed measurement
  (Integration Stream 2: **1.546 ms best rain-pinned /
  1.808 ms offline-model**, population in the loop)
  against the same 16.7 ms budget; the 396-op map
  figure stands (unchanged by integration).
- Suites: "all 63 suites" → **all 74 suites**, with the
  gate standing from a full regression run executed
  this wave: **72/74 suites green, 3,828/3,833 checks,
  replay scenarios 24/26**. The two reds, named: (1)
  transit_live — the documented load flake (1 check;
  green on standalone re-runs all day); (2) dial_sheet
  123/127 standalone — the sheet snapshot lagging two
  registries landed the same day (DIALOGUE_UI_DIALS
  committed at HEAD; FEDERATION_DIALS in flight with
  Lane B's WO-402) — the factory's known pattern, and
  the next dial flip's named work. The designed reds
  of the pre-integration era (entities_update,
  stale_traffic) are green inside this gate.
- The estate: the "awaiting the integration pass"
  sentence replaced — depot economics and Noter-
  envelope sync are wired into the shipped loop
  (Integration Streams 1+2, coordinator-verified).
- State of the build: the playable-now list now
  carries the integrated systems (governor/HUD,
  errands/trike/depot, dealt-night sleep, survival,
  dawn settlement, zone encounters, map-wide
  population); a new "In fix now" line names the two
  death-path defects the acceptance pack caught
  (silent purse zeroing; haunt pointer not drawn) and
  their owner, micro-stream S4. Principal gates line
  unchanged (publication; live TransLink key).

## Gates

- boot_test: BOOT OK at wave end.
- No client sources edited; no other lane's files
  touched (the working tree's backend/tools changes
  are Lane B's in-flight WO-403, untouched).
