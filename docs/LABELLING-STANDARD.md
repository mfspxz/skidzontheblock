# LABELLING-STANDARD — how things get named, and what a name proves

Status: **proposed standard, partially applied.** Steps 1–3 of §4 are
done (2026-12-06, receipts in `receipts/LABEL-NORM-2026-12-06.md`).
Steps 4–7 are **not authorized** and must not be attempted without the
coupling enumeration in §4. Ratification of the rules themselves is an
operator decision; until then this file is the working standard the
code already follows, not a decree.

**Why this file exists.** Agents and people join on **strings**. Every
defect below is a place where a correct estate produces a **false
negative** for a string-joining reader — including the first pass of
the audit that produced this document, which fell into three of them
(§5). Normalizing labels is not cosmetics; it is what makes the repo
safe to hand to another worker.

---

## 1. The convention census (measured 2026-12-06)

Across the four asset trees, 1,859 files:

| class | count | example | ruling |
|---|---|---|---|
| kebab-lower | 1,078 | `albert-block.png` | **canonical** |
| snake_lower | 529 | `hustler_down_0.svg` | normalize → kebab (§4 step 6, blocked) |
| Godot `.import` sidecars | 130 | `delivery_worker_cedar.svg.import` | **leave** — Godot owns this name |
| `.png.sig` | 106 | `abbot-mansion.png.sig` | canonical double extension, not a defect |
| has UPPERCASE | 8 | `MANIFEST.json`, `bus_R5.png` | case-by-case (§2.2) |
| versioned `.vNN-` | 6 | `carnegie-portico.v13-lanczos.png` | orphan intermediates, operator call (§4 step 7) |
| leading digit | 2 | `188-keefer.png.sig` | **correct** — these are street addresses |

703 identical-content hash groups exist and **all 703 span more than
one tree**. That is the deliberate `client/` ↔ `dist/` duplication —
`dist/` is the play host's copy. It is not 703 defects, and no
deduplication lane may collapse the two trees.

## 2. The rules

### 2.1 Filenames

> A shipped asset basename is lowercase kebab-case —
> `[a-z0-9]+(-[a-z0-9]+)*` — followed by its extension. Street-address
> names keep their leading digits (`188-keefer`). Signature sidecars
> append `.sig` to the full filename (`albert-block.png.sig`). No
> spaces, underscores, uppercase, or version suffixes in a shipped name.

Directory names are also snake_lower (`delivery_transit/`). This rule
governs **basenames only**; directories are a separate, larger-blast-
radius decision and are excluded from the 529.

### 2.2 The UPPERCASE files — no blanket lowercasing

`MANIFEST.json` / `MANIFEST.md` / `README.md` stay: they are
conventional uppercase names and are referenced as such. One genuine
mixed-case asset name is outstanding — `client/assets/sprites/bus_R5.png`
→ `bus-r5.png` — and it is **coupled**: the `STATIC_SPRITES` key in
`client/js/assets.js` and every `Sprites.get('bus_R5')` consumer change
with it (§4 step 5).

### 2.3 Identifiers (code keys)

> An asset key is lowercase kebab-case and matches its file's basename
> stem exactly. Namespaced keys are `namespace:kebab-name`
> (`alley:ashtrey-alley`, `building:albert-block`); the namespace prefix
> is the only colon.

Known violation: `assets.js:34` key `alley:ashtrey-alley` vs file
`ashtray-alley.png`. **Ruling: the file moves to the key**, because
`ashtrey` is what `map.js` and two tests already use.

### 2.4 Names that join to OSM — the join defect

> A street anchor's `name` must be joinable to OSM: carry the
> directional prefix (`West Hastings Street`) or record an explicit
> `osmNames` alias list. **Never a slash-composite** —
> `Prior Street / Terminal Avenue` matches no way in any dataset.
>
> And the inference rule that goes with it: **a name-keyed miss is a
> naming result, not an existence result.** "Not found under that
> string" never licenses calling the thing fictional, and never
> licenses a GAP either, until the search is re-run on an identity key
> (way/node id, address, operator statement).

Concretely, in `client/js/map.js` `AVENUE_SPECS`: downtown east-west
streets change name at Carrall Street (lon ≈ −123.1043), so within the
authored slice the avenues run under two prefixes. `osmNames` now
carries both, probed from `data/osm-dtes-core-raw.json` on 2026-12-06.
`Terminal Avenue` is genuinely absent from that extract and is
labelled as an alias to nothing rather than quietly dropped — see
`receipts/LABEL-NORM-2026-12-06.md`.

This rule is what the two *The 44* / *The Dugout* corrections in
`data/SRO-NIGHTLIFE-REVIEW.md` and `docs/features/F08-sros-nightlife.md`
came out of: both were flagged fictional by a name search while the
estate already held their real OSM points.

### 2.5 Receipt ↔ art key linkage

> Every `receipts/RFC004-ART-NNN.md` states the exact kebab art key it
> documents, in a machine-greppable header line. Way id and prose name
> are additional, never substitutes.

Twelve receipts failed this as of 2026-12-06; all twelve dossiers
existed and were correct, the key string was simply absent. Fixed by
adding one line per receipt — additive, no art touched.

## 3. OSM subject labelling

> An art key names the subject it dresses, and the way it keys to is
> that subject's lot. `building=roof` and `building=corridor` ways are
> not building lots and must be declared as such in the registry
> comment.

`save-on-meats` keys to a `building=corridor` way 269 m from the real
shop — a known, recorded placement item, not a silent error. The other
five non-building keys are intentional and honestly labelled.

**A canon label that contradicts a verified fact is the most dangerous
labelling defect in the set:** it tells every downstream agent to stop
checking. That is why "fictional-legacy" claims get verified, not
trusted.

## 4. Coupled surfaces — why this cannot be applied piecemeal

Labels are coupled across five surfaces. A rename that touches one
breaks the others:

```
asset filename  ←→  assets.js key/url  ←→  map.js / systems consumers
                ←→  tools/*_test.mjs   ←→  receipts/RFC004-ART-NNN.md
```

| change | also requires |
|---|---|
| `ashtray-alley.png` → `ashtrey-alley.png` | `assets.js:34` url · `map.js` comment · `tools/wo10_street_test.mjs:204` filename list · the `dist/` copy · any `.sig` |
| `bus_R5.png` → `bus-r5.png` | `assets.js` `STATIC_SPRITES` key · every `Sprites.get('bus_R5')` consumer · the `dist/` copy |
| the 529 snake→kebab SVGs | the Godot `.import` sidecars **and** the `.svg` paths inside them · `godot-assets` references · the runtime filename template |
| the 12 receipt headers | nothing — safe, additive |

⚠ The 529 SVG renames are the dangerous ones. `hustler_down_0.svg` is
almost certainly assembled at runtime from
`` `${character}_${direction}_${frame}` ``. **GAP: the template sites
have not been enumerated.** Do not authorize the bulk rename until they
are and a gate covers them.

**Order of application (cheapest and safest first):**

1. kebab key in the 12 receipt headers — **done 2026-12-06**
2. `osmNames` aliases on the bare-name avenues + slash-composite split — **done 2026-12-06**
3. false canon labels + stale `build-corners` header and PORT-NOTES — **done 2026-12-06**
4. `ashtrey` file rename — pending, coupled edit
5. `bus_R5` — pending, coupled edit
6. the 529 SVG renames — **blocked on the GAP above**
7. the 3 `.v13-lanczos` orphans — operator decision

## 5. False negatives this standard was built to prevent

Recorded because a worker agent will repeat them exactly:

| first-pass conclusion | why it was wrong |
|---|---|
| "`dist/` is stale — 293 vs 190 building files" | 293 = 190 PNG + 103 `.sig`; every PNG is present with matching hashes |
| "12 art keys have no receipt" | the receipts cited way id / prose name, not the kebab key (§2.5) |
| "5 art keys have no test" | every test repeats a shared `WO4_FOOTPRINTS` invariant; matching way ids without stripping them hit all 144 tests |
| "the 91.447 m shift affects all anchors" | 895/895 place anchors match the plain projection; the shift is one lineage |
| "49 stale 8 px/m coordinate pairs in tools" | the regex matched years, by-law numbers and master-image pixel columns; only 2 survived reading context |
| "The 44 / The Dugout are fictional" | name-keyed OSM misses; both are real and their points were already in the estate's own source files (§2.4) |

**The meta-rule: resolve the join before reporting a gap.**
