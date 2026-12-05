# SKIDZ ON THE BLOCK — Art Direction Bible

## Godot production override

EAST VAN: CASH MONEY & CHAOS uses **strictly orthogonal top-down pixel art** in `godot/`. The logical viewport is 480x270 with nearest-neighbor filtering; terrain is 32x32 and character frames are 32x48. No isometric or three-quarter projection is permitted in Godot gameplay. The legacy palette remains a starting point, but A01 owns the production palette and silhouettes.

The benchmark files below are preserved unchanged as legacy concept art. Their 2.5D presentation and the PixelLab prompts in `ART-PROMPTS.md` do not authorize a matching camera or asset style in the Godot game. Reference JPEGs remain style-analysis material only and never ship as gameplay assets. See `docs/ARCHITECTURE.md` and `docs/AGENT_OWNERSHIP.md` for production requirements.

## Legacy browser authority

**Neo-arcade street comic** is the only generated-asset style: hand-painted comic illustration, stylized 2.5D geometry, expressive underground-comic characters, and neon-soaked Vancouver street life. References supply shared DNA, never imagery to copy. Code-drawn gameplay fallbacks remain valid and use the same palette and silhouette hierarchy.

## Visual grammar

- Deliberate deep-ink contours; cel-shaded foundations with painted gradients and subtle grain.
- Exaggerated, coherent proportions and clean silhouettes at gameplay scale.
- Three-quarter elevated asset presentation; top-down collision geometry stays unchanged.
- Atmospheric darks dominate. Saturated accents identify gameplay meaning.
- Dense environments use primary, secondary, and micro-detail layers without hiding traversal.
- Pixel influence belongs to selected UI and retro effects, not a different asset rendering style.
- No photorealism, stock-game props, arbitrary cameras, random palettes, or style mixing.

## Palette tokens

| Token | Hex | Use |
|---|---|---|
| Arcade Orange | `#FF941F` | Warmth, energy, points of interest |
| Electric Magenta | `#E927A9` | Identity, attitude, major accents |
| Night Violet | `#35145D` | Atmospheric architecture and shadow |
| Deep Ink | `#171426` | Outlines, background, silhouettes |
| Neon Cyan | `#28D6DC` | Technology, effects, cool light |
| Acid Yellow | `#F5E84A` | Warnings and interactive highlights only |
| Concrete | `#77717B` | Neutral breathing room |
| Street Moss | `#52634B` | Weathered urban vegetation |

## Asset construction

Characters use expressive eyes and brows, distinctive hair, signature clothing shapes, stylized hands/footwear, and a recognizable colour grouping. Major characters require front/side/rear, three-quarter, expression, colour, equipment, animation-pose, and scale sheets before full production.

Environments layer architecture, surface treatment, furniture, interactive props, decoration, signage, lighting, storytelling, and background depth. Recurring props share proportions, materials, outlines, and wear patterns. Rain, improvised repairs, stickers, scratches, and graffiti are structural detail—not random noise.

Materials: chipped rough concrete; grainy asphalt with wet reflections; scratched oxidized metal; exposed wood grain; glossy saturated plastic; matte folded fabric; coloured glass reflections; bright-core neon with controlled halos.

UI combines street posters, underground comics, arcade cabinets, graffiti, photocopied zines, and neon signage. Body text and numbers remain legible with accessible contrast. Effects use graphic smoke layers, sharp sparks, comic impacts, directional dust, reflective splashes, and cyan/magenta boosts.

## Mandatory benchmark pack

The eight SVG originals in `assets/benchmark/` are the first production benchmarks:

1. `player.svg` — base skid three-quarter character.
2. `npc-grandma.svg` — grey bun, shawl, cane, sharp expression.
3. `street-corner.svg` — rainy Main & Hastings visual benchmark.
4. `junkyard.svg` — improvised architecture and readable geometry.
5. `bus.svg` — articulated R5 vehicle.
6. `street-props.svg` — twelve-prop family sheet.
7. `ui-screen.svg` — title/HUD graphic language.
8. `vfx-sheet.svg` — smoke, sparks, impact, dust, water, boost, explosion.

Generated replacements must be compared against these eight before full sprite production. Gameplay never requires the benchmark files.

## Production workflow

Reference extraction → design specification → concept variations → style review → production asset → gameplay-scale integration → acceptance. Every deliverable receives a tier (Hero/Premium/Standard/Background/Micro); tiers change detail budget, never consistency.

## Universal acceptance checklist

1. Master visual style.
2. Palette and hierarchy.
3. Outline and shading.
4. Perspective and camera.
5. Gameplay-scale silhouette.
6. Material treatment.
7. Surface detail and texture.
8. Lighting direction.
9. Asset-family relationship.
10. Clean edges/transparency.
11. Naming, dimensions, export format.
12. Direct comparison with the benchmark pack.

## Naming and exports

Benchmark originals are SVG. PixelLab production drops transparent PNGs into `assets/sprites/` and terrain PNGs into `assets/tiles/`. Animated characters use `{name}_{dir}_{frame}.png` with `up/down/left/right` and frames `0/1`; static assets use `{name}.png`. The loader accepts the SVG benchmark names for preview only and otherwise returns null so existing code art remains the fallback.
