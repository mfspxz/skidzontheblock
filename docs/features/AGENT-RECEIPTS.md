# AGENT RECEIPTS — feature wave, 2026-11-23

Zack's standard: maxed agents, receipts or it didn't happen.

## Dispatch (16 agents this wave sequence)
- 8 dossier agents x 4 features = 32 dossiers (batches A-H)
- 1 golden-standard research agent (sourced web brief)
- 1 player-guide agent (manual Part I draft)
- 6 Rust port agents, one tool each (validate-features,
  nim-package, build-dtes-places landed at writing time;
  compile-world, build-corners, estate-demo in flight)
Plus the night's earlier waves: visual, writing, brainstorm,
estate-demo (4) and the factory waves before them.

## Production
- Dossiers on disk: 32 files, 212441 bytes total
- GOLDEN-STANDARD.md: 21,627 B, sourced, 2 items UNVERIFIED
- Player guide draft: ~11.6 KB, [PREVIEW]-marked
- SKIDZ-MANUAL.md: assembled from the above (SupDox form)

## Model honesty (the 550B finding)
32 comparative calls requested nim/nvidia/nemotron-3-ultra-
550b-a55b. Answered: poolside/laguna-xs-2.1 x25,
ministral-8b-2512 x7, nemotron-3-ultra-550b-a55b x0.
Owner probes x2: ministral both. Substitute drafts fabricated
golden-game facts repeatedly; every fabrication the agents
caught is recorded in the dossier headers. Router binding =
prove-or-break register entry #1, OPEN.

## Validation
Validator (Rust port of tools/validate_features.py, compiled
by the owner from tools/rust): first run FAIL — 16 dossiers
flagged on a header check that searched for the word "model";
the dossiers recorded requested-vs-answered IDs instead. Spec
bug in the check, fixed to verify the real invariant; re-run:
VALIDATOR: PASS — 32/32 dossiers, all sections, all unit
refs in range (U-001..U-150).

## Package erratum
WO-20 cited client/audio.js; real path client/js/audio.js.
Fixed (5 occurrences), package re-signed with this commit.
