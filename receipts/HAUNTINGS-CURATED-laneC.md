# CURATED HAUNTINGS SLOT — Lane C, Wave 7, Unit 2

The remaining WO-011 scope: WO-011's offline bundle ships
"curated hauntings", but no such file existed and no code
read one. This unit creates the slot and teaches stain.js
the layer.

## Built

- client/data/hauntings-curated.json (new) — 6 stains in
  stain.js's own record shape, each carrying curated: true
  and a named source. Derived from the WO-010 acceptance
  fixtures (the hero's bus death at Main & Hastings; the
  dug sleeper) and the U-014 cinema programme vocabulary
  (fixtures b/c/d placed at the venue, Pigeon Park; the
  T4 'old' stain, golden regardless of cause). The meta
  block states the provenance plainly: replayRef values
  are curated:<slug> provenance refs, not local replay-
  store keys — playback resolves only if a matching sealed
  log is ever published under that ref.
- client/js/stain.js — the read-only haunt layer:
  CURATED_HAUNTINGS (frozen, loaded from the JSON via the
  same import-attribute pattern as v1-corners.js),
  curatedHauntings() (fresh copies out), isCurated(),
  mergeStains(playerStains, curated) (player stains lead,
  curated merge in deduped by id, flag on the record).
  sampleGhosts gains includeCurated (default false — a
  player's own hauntings remain the default pool); drawn
  ghosts now carry curated + source. Prune treats curated
  records as invisible: they do not count toward the zone
  cap and never fade — a strengthening of the prune
  contract that leaves all pre-existing prune behaviour
  (stain_test 38/38) unchanged.
- Maintenance the change obliged, done in the same unit:
  the U-017 credits wall panel for stain re-cut to the new
  manifest hash (the wall's by-design rule), and
  ENCOUNTER_DIALS (new in U-029's minigames.js) joined
  DIAL_REGISTRIES — the door's own rule is that a module
  which grows a registry joins the door; credits_test's
  expected key list updated to match.

## Acceptance — tools/hauntings_curated_test.mjs, 22 checks, ALL PASS

- The file on disk loads and matches the stain.js export;
  every record carries the full stain shape, the curated
  flag, and a named source; ids unique; the layer is
  frozen against handed-out copies.
- Merge: a zone's curated stains layer under the player's
  own (player leads, unflagged); the store never returns
  a curated stain and no curated id resolves in it — they
  are never counted as the player's own.
- Prune: player stains fade to the cap while the curated
  layer stays byte-identical; a curated record seeded
  inside a store list survives prune and does not eat cap.
- Sampler: default draws player-only (empty store → no
  ghosts); includeCurated draws the zone's 3 shipped
  stains, each flagged curated with its source and its
  U-014 skin (the rain stain drips); a lived-in zone mixes
  both pools, flags apart.

Regressions at unit end: stain 38/38, credits 41/41,
corners 43/43, zone status / npc spawn / npc exchange /
zone encounters ALL PASS, boot OK (180 frames).

## Note for the bundle owner (Lane A, WO-011)

The file sits at client/data/hauntings-curated.json —
inside the client tree dist/ is assembled from, so the
next bundle assembly carries it with no further work.
stain.js imports it directly (no fetch), so the offline
bundle serves the layer with the network dead, same as
corners.json.

## Wiring notes (for the coordinator)

Ambient shipped haunts are opt-in per call:

    sampleGhosts({ stainStore, zone, rng, includeCurated: true })

Everything else (cinema programme over a merged list,
zone haunt displays) can consume mergeStains(store.list(
zone)) and read isCurated(stain) to tell the worlds apart.
No main.js edits made, per lane rules.

## G4 manual section (draft)

§THE SHIPPED HAUNTS — A fresh copy of the game is already
haunted. Six deaths ship with it — the hero the bus got,
the sleeper who was dug, the old-timer whose stain turned
gold — each one a real fixture from the game's own
testing, each one labelled with where it came from. They
are not yours: they never fade, they never prune, and
the game never counts them as your dead. They're the
block's memory before you arrived. Your own stains join
the same ground the first time you die — and yours are
the ones the block can forget.
