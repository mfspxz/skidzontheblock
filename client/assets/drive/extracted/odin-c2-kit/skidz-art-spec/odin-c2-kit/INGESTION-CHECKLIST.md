# Magic Patterns ingestion checklist — Odin C2

Mirrors the SkidZ kit's shape (`../magic-patterns-kit/`). The Odin C2 kit is
a surface kit under the same "SkidZ / Cute City" design system — it does not
create a second system.

Status at packaging (2026-12-05): **ready to ingest alongside the SkidZ kit;
the only missing piece is the operator's Magic Patterns API key.**

- [ ] 1. Ingest the SkidZ kit first (it creates the "SkidZ / Cute City"
      design system and its 22 colour + 7 type entries).
- [ ] 2. Build `OdinPanel` and `OdinLayerRow` (see `COMPONENTS.md`) binding
      only the shared token entries.
- [ ] 3. Create the 17 layer-row instances from `LAYERS.md`, each with its
      colour dot bound to the layer's token (the derived contours colour is
      `skidz/contours-derived`).
- [ ] 4. Apply the basemap treatments from `BASEMAP.md` as the map surface's
      documented behaviour (CSS filters — pasted verbatim, not paraphrased).
- [ ] 5. Generate the Odin C2 menus against the system.
- [ ] 6. **Verify before export:** extract every hex from the generated
      output and diff against `tokens.json` (chrome + layers). Any unlisted
      hex = palette drift → reject and regenerate. Corners square, type
      Courier only.

Kit contents:
- `tokens.json` — chrome tokens, all 17 layer colours with coverage and
  notes, basemap treatments, rendering spec, hex audit.
- `LAYERS.md` — the full 17-layer table.
- `COMPONENTS.md` — OdinPanel / OdinLayerRow / inspector specs.
- `BASEMAP.md` — tile treatments and the HD/retina method.
- `INGESTION-CHECKLIST.md` — this file.
- `README.md` — kit overview.

— Muse, 2026-12-05
