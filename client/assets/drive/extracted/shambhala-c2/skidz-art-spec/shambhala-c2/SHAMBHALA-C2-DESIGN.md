# SHAMBHALA C2 — Design

A C2 (command-and-control) surface for the Shambhala festival site, in the
Odin pattern: a layered map with palette-bound chrome, per-layer colour
dots, provenance-carrying popups, and treated basemap tiles. One design
language across all C2 surfaces — Shambhala C2 binds the **same tokens** as
SkidZ and Odin (`../magic-patterns-kit/tokens.json`); nothing here introduces
a new colour.

**Deliverable name: Shambhala C2.** (Named 2026-12-05 by operator order.)

— Muse, 2026-12-05

---

## 0. Evidence discipline — read first

What the estate actually holds about Shambhala is thin, and this document
does not pretend otherwise:

- **Estate-evidenced:** a **Sanctuary** (harm-reduction outreach) function
  exists at the festival — the estate's people records list a Shambhala
  Music Festival Sanctuary Outreach Attendant. The Sanctuary layer below is
  therefore a real service class, not an invention.
- **Operator-supplied:** the site is the **Salmo River Ranch** festival
  site (the operator's framing in the order for this work).
- **Everything else in §2 is DESIGN PROPOSAL** — a layer taxonomy and slot
  structure proposed for the surface, not a surveyed site plan. No stage
  positions, zone boundaries, or counts are asserted as fact. When a real
  site plan or survey is supplied, the proposal slots are replaced by it
  and this section is updated.

## 1. Chrome (shared C2 language)

Identical to Odin C2 (`../odin-c2-kit/COMPONENTS.md`):

- **Panel** (`ShambhalaPanel`, same spec as `OdinPanel`): ground
  `rgba(18,16,28,α)`, paper text `#f3ecd9`, pink borders/headings `#ff2e9a`,
  neon links `#28d6dc`, Courier monospace, square corners.
- **Layer rows** (`ShambhalaLayerRow`): toggle + colour dot in the layer's
  assigned token + name. One row per layer in §2.
- **Inspector card:** click a feature → popup in panel chrome carrying the
  feature's data and its provenance (source + date), as in Odin.
- **Basemap treatment:** street-class tiles get the Odin street filter
  (`invert(.94) hue-rotate(185deg) brightness(.9) contrast(1.06)
  saturate(.72)`); satellite gets the dim-warm treatment
  (`saturate(.82) brightness(.93) sepia(.22)`). For a rural ranch site the
  satellite treatment is the expected default view; street tiles are the
  fallback. Treatment applies to tiles only, never to vectors.
- **Palette law:** the 20 canonical hexes + the one derived colour only.
  Any other hex in generated output = drift → reject and regenerate.

## 2. Layer taxonomy (PROPOSAL — see §0)

Layers in Odin C2 shape: grouped, toggleable, colour-dotted. Colours are
assigned from the existing token set by the Odin assignment logic (identity
colour per layer family; services in the warm/bright rack; safety in danger;
water in neon).

| # | Layer | Colour | Token | Contents (proposal slots) |
|---|---|---|---|---|
| 1 | Site boundary | `#f3ecd9` dashed | paper | ranch/site perimeter line |
| 2 | Stages | `#ff2e9a` | pink | stage footprints + names as supplied; main-stage slot, forest-stage slot, beach-stage slot, grove slot — positions PROPOSAL until a site plan lands |
| 3 | Camping zones | `#46ff7d` | green | zone polygons: general, quiet, crew, accessible, RV — slot classes, boundaries PROPOSAL |
| 4 | River & beach | `#28d6dc` | neon | Salmo River reach along the site, beach/swim areas, river access points |
| 5 | Water points | `#28d6dc` | neon | potable water stations (point layer, distinct glyph from river) |
| 6 | Medical | `#ef1e50` | danger | medical posts / first-aid points |
| 7 | Sanctuary | `#46ff7d` | green | the harm-reduction Sanctuary — **estate-evidenced service class (§0)**; location PROPOSAL |
| 8 | Services | `#f5e84a` | yellow | food vendors, info booth, merch, charging, lost & found |
| 9 | Washrooms & showers | `#cfc5a5` | paper-dim | facilities points |
| 10 | Gates & box office | `#f3ecd9` | paper | entry gates, box office, wristband exchange |
| 11 | Parking & shuttle | `#77717b` | grey | lots, shuttle stops, load-in routes |
| 12 | Art installations | `#e927a9` | magenta | installation points with artist/title in the popup |
| 13 | Paths & roads | `#77717b` | grey | pedestrian paths, service roads, emergency lanes (kept visually subordinate) |
| 14 | Power & infrastructure | `#ff941f` | orange | generators, lighting towers, comms — ops-facing, off by default |
| 15 | Contours / terrain | `#a8965c` | contours-derived | the shared derived colour, as in Odin |

Default-on proposal: boundary, stages, camping, river & beach, medical,
sanctuary, gates (7). Off by default: power & infrastructure, paths & roads.

## 3. Starter asset set (generated 2026-12-05)

Generated through the same Figma pipeline as the SkidZ art (file
"SkidZ — Generated Art (Dec 5)", sheet `sheet/shambhala_c2`), palette-checked,
and shipped in the Drive art folder under the Shambhala C2 section:

- **17 service icons** (64×64): stage, tent/camping, medical, water,
  parking, gate, art, river, info, washroom, food, sanctuary, security,
  shuttle, power, fire, recycle.
- **8 zone markers** (pins, layer-coloured): stage (pink), camping (green),
  water (neon), services (yellow), medical (danger), art (magenta),
  gate (paper), parking (grey).
- **2 chrome elements**: layer-row toggle on/off states in the C2 chrome
  language.

The icon set is deliberately generic-festival: it asserts nothing about the
real site's layout. The marker colours bind the §2 layer tokens, so when a
real site plan replaces the proposal slots, the assets carry over unchanged.

## 4. What would make this real (named, not faked)

1. A site plan / survey of the Salmo River Ranch festival grounds (stage
   positions, zone boundaries, service points) — replaces §2's PROPOSAL
   labels with sourced geometry, each feature carrying its provenance.
2. The festival's own published map, georeferenced — same treatment as
   Odin's sourced layers.
3. Until then, Shambhala C2 is a **design + asset deliverable**, not a map
   of the real site, and it is labelled that way everywhere it ships.

— Muse, 2026-12-05
