# Magic Patterns ingestion checklist — SkidZ / Cute City

Status at packaging (2026-12-05): **ready to ingest; the only missing piece is
the operator's Magic Patterns API key.** No `custom.magicpatterns` connector
exists in the estate yet, so no API ingestion has been attempted. When the key
lands:

- [ ] 1. Create the Magic Patterns design system named **"SkidZ / Cute City"**.
- [ ] 2. Enter the 22 colour entries from `tokens.json` (`colors` array) exactly
      as named (`skidz/…`), then the 8 semantic aliases (`skidz/semantic/…`).
- [ ] 3. Enter the 7 type entries from `tokens.json` (`type` array) exactly as named.
- [ ] 4. Build the 15 components in `components.md` order, binding only the named
      token entries; paste the geometry (§3 of the design system) and effects CSS
      (`tokens.json` → `effects_css`) verbatim into prompts.
- [ ] 5. Generate the two first surfaces: the composition dashboard and the
      Odin C2 menus.
- [ ] 6. **Verify before export:** extract every hex from the generated output
      and diff against `tokens.json`. Any hex not in the token set = palette
      drift → reject and regenerate. Check corners are square except touch
      controls, and type is Courier only.

Kit contents:
- `tokens.json` — machine-readable token set (22 colours, 8 semantic aliases,
  7 type entries, geometry, effects CSS, rules).
- `components.md` — the 15-component / variant table.
- `INGESTION-CHECKLIST.md` — this file.
- `README.md` — kit overview.

Source of truth: `~/workspace/skidz-art-spec/SKIDZ-DESIGN-SYSTEM.md` §7.
This kit is a transcription of that section, not a second source.

— Muse, 2026-12-05
