# Odin C2 — chrome component specs

The map chrome, from `SKIDZ-DESIGN-SYSTEM.md` §5.15 (Odin C2 Chrome) and the
shipped file's restyle. All C2 surfaces (Odin, Shambhala C2, future) share
this chrome language and the same tokens — one design language across all
C2 surfaces.

## OdinPanel (layers panel / popup / inspector)

| Property | Value |
|---|---|
| Ground | `rgba(18,16,28,α)` — panel `#12101c` at alpha |
| Text | paper `#f3ecd9` |
| Headings / borders | pink `#ff2e9a` |
| Links | neon `#28d6dc` |
| Font | `"Courier New", monospace` |
| Corners | square (radius 0) |

Covers: the layers control panel, feature popups, attribution, zoom bar
(Leaflet's own stylesheet is overridden wherever it surfaces).

## OdinLayerRow (one per layer)

- Toggle (checkbox) + **colour dot in the layer's assigned palette colour**
  (see `LAYERS.md`) + layer name in Courier.
- 17 rows in the shipped Odin file; 17/17 colour dots verified rendered.
- Row order follows the layer table order in `LAYERS.md`.

## Inspector / info card

- Click anywhere → popup (OdinPanel chrome) with the feature's data and,
  for arbitrary points, a live Google Maps "businesses near here" search
  link at that point.
- X-Files / THUG / Port popups carry their per-point source citations —
  provenance travels with the point, not in a separate document.

## Magic Patterns mapping

`OdinPanel` and `OdinLayerRow` are components 15 in the SkidZ Magic Patterns
kit (`../magic-patterns-kit/components.md`), with the layer dot colour as a
per-instance binding from the layer table.

— Muse, 2026-12-05
