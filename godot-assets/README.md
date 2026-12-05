# SKIDZ asset library

- `references/`: three preserved user-supplied JPEGs for style analysis only; never use them as gameplay art.
- `benchmark/`: eight original approved SVG illustrations and their PNG review exports. Edit only through a new manifest version; never silently replace them.
- `sprites/`: transparent gameplay PNGs from the approved PixelLab pipeline.
- `tiles/`: terrain and storefront PNGs.
- `manifest.json`: unique IDs, categories, versions, source references, prompts, compliance, approvals, exports, and gameplay uses for every produced or planned asset.

Animated filenames are `{name}_{dir}_{frame}.png`, for example `player_down_0.png`, with `up/down/left/right` and frames `0/1`. Static sprites use `{name}.png`; terrain uses the manifest names. Character gameplay exports are 32x48, CPS van 96x48, buses 128x48, items 16x16, and tiles 32x32. Benchmark sheets retain their documented larger dimensions and are not drop-in gameplay sprites.

`js/assets.js` uses the expected-name registry because browsers cannot list directories. `Sprites.load()` resolves after all attempts or its timeout; `Sprites.get()` returns null for anything missing. Existing code-drawn art is always the final fallback, including when every gameplay PNG is absent. Keep each generation tied to its manifest ID and increment `version` rather than overwriting an approved asset without review.
