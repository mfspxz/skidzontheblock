# LABEL-NORM — 18 §4 steps 1–3 applied

Date 2026-12-06. Tree: this repo at HEAD `4eb3d1a` + working tree.
Plan source: the 2026-12-06 audit register, `18-LABELLING-STANDARD.md`
§4 ("recommended order, cheapest and safest first"). Steps 1–3 are the
paperwork band: **additive or comment-only, no geometry, no renames.**
Steps 4–7 were not attempted (§5 below).

Everything here was read out of the files, not out of the register: the
register had two wrong rows in the section being fixed (see §4).

---

## 1. Step one — receipt ↔ art key headers (§2.5)

Twelve `receipts/RFC004-ART-NNN.md` documented a real asset without
carrying the kebab key a string-joining agent searches for. All twelve
now carry one machine-greppable line under the H1:

```
Registry key `the-mcintosh-block` · asset `client/assets/buildings/the-mcintosh-block.png` (+ `.sig`) · registry `client/js/building-art.js`, entry keyed to OSM way 299755488.
```

| ART | key | way |
|---|---|---|
| 110 | the-mcintosh-block | 299755488 |
| 111 | first-united | 297426484 |
| 112 | cecilia-house | 297830100 |
| 113 | burns-block | 264402765 |
| 114 | 188-keefer | 136962402 |
| 115 | saint-james-place | 1356080984 |
| 116 | chinese-nationalist-league-building | 297618721 |
| 117 | sparrow-chinatown | 297614066 |
| 118 | brixton-flats | 963624584 |
| 124 | tweedale-block | 297424755 |
| 125 | chinatown-plaza | 136962423 |
| 141 | terminus-lofts | 136571587 |

Tool: `label_norm_receipts.mjs`, kept in the scratch lane outside this repo
(per the standing rule that installers and patches live outside cloned
trees). It resolves every key/way pair from
`client/js/building-art.js` itself, refuses to run unless it resolves
all 12, and rewrites an existing key line instead of duplicating it.

```
run 1: DONE inserted=0 rewritten=12 skipped=0 rows=12   EXIT=0
run 2: DONE inserted=0 rewritten=0  skipped=12 rows=12  EXIT=0   (idempotent)
```

Post-check: each of the 12 keys resolves to **exactly one** receipt
(12/12; before this pass, 0/12). All 12 PNG assets and their `.sig`
sidecars exist on disk.

**One format correction inside this pass.** The first insertion cited
`client/js/building-art.js:2745` style line numbers. Editing that file's
header shifted every later entry by +13 and made all twelve pointers
stale on the same day they were written. Line numbers were removed and
replaced with the way id, which is the actual join key. Verified:
`grep -rn "building-art.js:[0-9]" receipts/` returns nothing.

## 2. Step two — `osmNames` on the avenues (§2.4)

`client/js/map.js` `AVENUE_SPECS` drew seven avenues under bare names.
Downtown east-west streets change name at Carrall Street (lon ≈
−123.1043), so inside the authored slice they run under two prefixes; a
bare name matches no OSM way, and a name-keyed join returning nothing
reads as "this street does not exist". Each spec now carries `osmNames`
— every `highway` name that line bears in the frozen extract — and the
field is propagated onto the built street objects.

Probed 2026-12-06 from `data/osm-dtes-core-raw.json` (all `highway`
ways bearing the name; lon extents from the ways' own `geometry`):

| OSM name | highway ways | lon extent | oneway-tagged |
|---|---|---|---|
| Powell Street | 19 | −123.10387 .. −123.07405 | 15 |
| West Cordova Street | 7 | −123.11095 .. −123.10431 | 0 |
| East Cordova Street | 12 | −123.10431 .. −123.08128 | 2 |
| West Hastings Street | 8 | −123.11289 .. −123.10435 | 8 |
| East Hastings Street | 18 | −123.10435 .. −123.07411 | 14 |
| West Pender Street | 17 | −123.11293 .. −123.10438 | 9 |
| East Pender Street | 10 | −123.10438 .. −123.07411 | 0 |
| Keefer Street | 11 | −123.10447 .. −123.07923 | 2 |
| East Georgia Street | 7 | −123.10053 .. −123.07417 | 0 |
| West Georgia Street | 1 | −123.11208 .. −123.11198 | 1 |
| Prior Street | 12 | −123.09995 .. −123.08260 | 6 |
| Terminal Avenue | **0 — absent from this extract** | — | — |

`Prior Street / Terminal Avenue` was the slash-composite. It is now the
honest split: the display name keeps both, `osmNames` carries `Prior
Street` only, and the comment states that `Terminal Avenue` is absent
from the frozen extract rather than aliasing it to nothing silently.
No street name was invented to make a join succeed.

## 3. Step three — false canon labels (§3, 16 §3.2, 17 §6)

| file | what changed |
|---|---|
| `client/js/building-art.js` | the false "fictional-legacy" canon clause replaced with a CANON CORRECTION: *The 44* is the Evelyne Saller Centre, 404 Alexander St, OSM node 12532262697, present in this repo's own extract |
| `client/js/map.js` | storefront-card comment rewritten — the card is not fictional; it sits ~1.17 km west of the real door and moving it is an operator call |
| `docs/KIMI-V1-SCOPE.md` | the same correction under the 62-locations bullet, plus the render-scale hedge (8 px/m is the imported baseline, the running client ships 32 px/m) |
| `data/SRO-NIGHTLIFE-REVIEW.md` | the two "not present" rows rewritten as CORRECTED, and the U-006 recommendation clause **withdrawn** — neither venue may be described in canon as invented |
| `docs/features/F08-sros-nightlife.md` | fictional-legacy list reduced to The Local + Brandiz Pub; the near-name `node#773916863 "Local Public Eatery"` is explicitly **not** accepted (GAP, not fiction either way); acceptance criterion now fails an audit that flags Dugout/44 |
| `receipts/WO34-ART.md` | the withdrawn parenthetical on the The-44 card row |
| `tools/rust/src/bin/build-corners.rs` | header no longer claims the tool reads `data/world.json`; it reads `data/playable-anchors.json` + `data/derived-anchors.json` and writes `data/corners.json` + `client/data/corners.json` |
| `tools/rust/PORT-NOTES-build-corners.md` | the golden-file section marked SUPERSEDED with the current IO, and the byte-reproduction proof appended |
| **`docs/LABELLING-STANDARD.md`** | **created.** Two comments in-tree cited it (`client/js/map.js:95`, `docs/features/F08-sros-nightlife.md:40`) and it did not exist — the register lives outside the repo, so those citations dangled. It is the repo-side statement of §2.1–2.5, §3, §4 and §5, publish-safe. |

## 4. Errors found in the register while applying it

Recorded because the register is the instruction, and an instruction
with wrong rows gets copied forward:

- **16 §5.2 maps two keys to the wrong ART ids.** It lists
  `tweedale-block` → ART-132 and `saint-james-place` → ART-133. The
  registry entries and the receipts' own H1s prove **ART-124** and
  **ART-115**. Applying the register as written would have stamped two
  wrong dossiers.
- **16 §5.2 misspells a key**: `twedale-block`. Grep returned 0 hits;
  resolved to `tweedale-block` from
  `client/assets/buildings/tweedale-block.png` and the registry entry.
  This is the failure mode §2.4 exists to prevent, caught in the
  document that preaches it — *resolve the join before reporting a gap.*
- **X-58's "711 unreproducible" framing is superseded**, and the earlier
  6,143-byte size scare in this band was git's line-ending filter, not
  drift. Details and commands in
  `receipts/A3-ZONE-COVERAGE-2026-12-06.md` (addendum).

## 5. Not done (deliberately)

Steps 4–7 of §4 are coupled edits, not paperwork: the `ashtray` →
`ashtrey` file rename, `bus_R5` → `bus-r5`, the 529 snake→kebab SVG
renames (**blocked**: the runtime filename template was never
enumerated — a rename without it breaks every character sprite), and the
3 `.v13-lanczos` orphans (operator decision). Nothing in §4 steps 4–7
was started.

## 6. Also landed in this band

- `tools/tooling_status.mjs` — the dependency ledger this repo did not
  have. 7 rows, all live-probed, exit 2 on a required absence.
  It exists because a clean `cargo build` of `tools/rust` failed with
  `no matching package named ref-https-transport`: `Cargo.toml:94`
  resolves a sibling workspace two directories above the repo root and
  nothing in-tree said so.
- `client/js/dtes-geometry.js` provenance header (G-55) and
  `tools/measure_geometry_frame.mjs`, which is what the header's
  numbers came from — see `receipts/G55-GEOMETRY-FRAME-2026-12-06.md`.
