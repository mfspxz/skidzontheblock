# SKIDZ ON THE BLOCK — Legacy PixelLab Production Prompts

These prompts are preserved for the legacy browser benchmark workflow. Godot production uses strictly orthogonal top-down pixel art under `godot/assets/`; do not use the 2.5D master prefix for new gameplay assets.

Generate original artwork only. Do not copy reference images, logos, existing characters, or asset packs. The master style below supersedes the earlier literal 16-bit direction. The eight benchmark prompts come first; gameplay prompts remain fallback-safe until approved.

## Master style prefix

Use this prefix unchanged in every prompt:

**Original SKIDZ ON THE BLOCK game asset, neo-arcade street comic, hand-painted comic-book illustration with stylized 2.5D geometry, strong deliberate deep-ink outlines, cel-shaded foundations with painted gradients, subtle brush grain and scratches, expressive graphic silhouette, cinematic directional lighting, dark violet atmosphere, palette #FF941F #E927A9 #35145D #171426 #28D6DC #F5E84A #77717B #52634B, orange points of interest, magenta identity, cyan technology, acid yellow warnings only, readable at gameplay scale, no photorealism, no stock-game look, no arbitrary style mixing.**

## Eight benchmark prompts

1. **Player:** MASTER PREFIX + Full-body base skid kid, three-quarter elevated view, front-facing south, wiry posture, oversized magenta jacket with thick fabric folds, cyan beanie, orange backpack, expressive tired eyes and eyebrows, distinctive silhouette, worn sneakers, small bag accessory, transparent background, 256x320, original character turnaround-quality production illustration.
2. **Grandma NPC:** MASTER PREFIX + Full-body sharp elderly woman, three-quarter elevated view, grey bun, angular violet shawl, cane held like a warning, expressive narrowed eyes, magenta scarf, worn practical shoes, unmistakable silhouette, transparent background, 256x320, original character production illustration.
3. **Vancouver street corner:** MASTER PREFIX + Main and Hastings Vancouver street corner, three-quarter elevated compact diorama, rain-slick asphalt, layered Chinatown storefronts, neon hotel and pharmacy signs, bus stop, fences, carts, benches, stickers, puddles, cables, lived-in environmental storytelling, readable road and sidewalk paths, 640x360, no text artifacts beyond simple invented signs.
4. **Junkyard:** MASTER PREFIX + compact urban junkyard diorama, scrap ramps, stacked containers, improvised plywood shelters, tires, barrels, fencing, shopping carts, clear traversable lanes, layered primary and secondary architecture, playful coherent proportions, cyan work light and orange practical lamps, 640x360.
5. **R5 vehicle:** MASTER PREFIX + articulated Vancouver rapid bus, side three-quarter view, longest vehicle in fleet, visible center accordion joint, R5 route label in crisp monospace, readable wheels and windows, scratched painted metal, wet reflective lower panels, cyan destination display and orange marker lights, transparent background, 384x160.
6. **Twelve street props:** MASTER PREFIX + organized production sheet containing exactly twelve isolated props: bench, dumpster, chain-link fence segment, fire hydrant, utility pole, traffic barrier, shopping cart, newspaper box, vending machine, lamp post, stacked tires, traffic cone; shared proportions and material logic, three-quarter views, transparent background, 512x384, no overlap.
7. **Title and HUD UI:** MASTER PREFIX + one complete game title screen and matching HUD, street-poster composition, underground comic display lettering, photocopied zine panels, restrained pixel motifs, neon sign accents, legible monospace numbers, clear button states, cash/product/health/sanity/sleep/battery/day/clock/rep layout, 640x360, accessible contrast, no generic sci-fi HUD.
8. **VFX sheet:** MASTER PREFIX + organized effects sheet containing layered smoke, sharp sparks, comic-book impact burst, directional dust cloud, exaggerated wet-water splash, cyan/magenta boost streak, and controlled graphic explosion; consistent ink and brush treatment, transparent background, 640x384, exactly seven effects isolated without overlap.

## Gameplay sprite prompts

Replace `MASTER PREFIX` with the complete master style prefix when copying any prompt. Names in parentheses are required export names. Four-direction characters use `up/down/left/right`; walking frames use `0/1`.

### Player — 8 prompts

- MASTER PREFIX + base skid kid walking down/south, 32x48 transparent gameplay sprite, cyan beanie and magenta jacket, frame 0 left foot forward, crisp silhouette, no literal SNES pixelation. Export `player_down_0.png`.
- Same base skid kid walking down/south, identical palette and proportions, frame 1 right foot forward, 32x48 transparent. Export `player_down_1.png`.
- Base skid kid walking up/north, rear view showing orange backpack, frame 0 left foot forward, 32x48 transparent. Export `player_up_0.png`.
- Base skid kid walking up/north, identical rear view, frame 1 right foot forward, 32x48 transparent. Export `player_up_1.png`.
- Base skid kid walking left/west, cyan beanie profile and magenta jacket, frame 0 left foot forward, 32x48 transparent. Export `player_left_0.png`.
- Base skid kid walking left/west, identical profile, frame 1 right foot forward, 32x48 transparent. Export `player_left_1.png`.
- Base skid kid walking right/east, cyan beanie profile and magenta jacket, frame 0 left foot forward, 32x48 transparent. Export `player_right_0.png`.
- Base skid kid walking right/east, identical profile, frame 1 right foot forward, 32x48 transparent. Export `player_right_1.png`.

For all remaining prompts, prepend the complete **Master style prefix** above; do not substitute another style.

### Grandma — 4 prompts

- Grandma facing down/south, grey bun, violet shawl, cane, sharp eyes, 32x48 transparent. Export `grandma_down_0.png`.
- Grandma facing up/north, grey bun and shawl rear silhouette, cane visible, 32x48 transparent. Export `grandma_up_0.png`.
- Grandma facing left/west, profile cane and grey bun, 32x48 transparent. Export `grandma_left_0.png`.
- Grandma facing right/east, profile cane and grey bun, 32x48 transparent. Export `grandma_right_0.png`.

### Cop — 4 prompts

- Cop facing down/south, navy uniform and hat, orange reflective vest accent, authoritative stance, 32x48 transparent. Export `cop_down_0.png`.
- Cop facing up/north, navy uniform rear and hat, radio silhouette, 32x48 transparent. Export `cop_up_0.png`.
- Cop facing left/west, navy profile, hat brim and utility belt, 32x48 transparent. Export `cop_left_0.png`.
- Cop facing right/east, navy profile, hat brim and utility belt, 32x48 transparent. Export `cop_right_0.png`.

### Buyers — 12 prompts

- Rock buyer facing down/south, rust-orange layered coat and gaunt expressive face, 32x48 transparent. Export `rock_down_0.png`.
- Rock buyer facing up/north, rust-orange layered coat rear silhouette, 32x48 transparent. Export `rock_up_0.png`.
- Rock buyer facing left/west, rust-orange coat profile and distinctive posture, 32x48 transparent. Export `rock_left_0.png`.
- Rock buyer facing right/east, rust-orange coat profile and distinctive posture, 32x48 transparent. Export `rock_right_0.png`.
- Down buyer facing down/south, heavy night-violet hoodie and slow slumped posture, 32x48 transparent. Export `down_down_0.png`.
- Down buyer facing up/north, heavy night-violet hood rear silhouette, 32x48 transparent. Export `down_up_0.png`.
- Down buyer facing left/west, violet hoodie profile and slumped shoulders, 32x48 transparent. Export `down_left_0.png`.
- Down buyer facing right/east, violet hoodie profile and slumped shoulders, 32x48 transparent. Export `down_right_0.png`.
- Side buyer facing down/south, neon-cyan windbreaker and jittery wide-eyed posture, 32x48 transparent. Export `side_down_0.png`.
- Side buyer facing up/north, neon-cyan windbreaker rear silhouette, 32x48 transparent. Export `side_up_0.png`.
- Side buyer facing left/west, cyan windbreaker profile and restless gesture, 32x48 transparent. Export `side_left_0.png`.
- Side buyer facing right/east, cyan windbreaker profile and restless gesture, 32x48 transparent. Export `side_right_0.png`.

### Vehicles, tiles, and items — 17 prompts

- CPS van, side view, white concrete body with violet searchlight housing and cyan glass, 96x48 transparent. Export `cps_van.png`.
- R5 articulated bus, longest fleet silhouette, visible accordion joint and crisp R5 label, 128x48 transparent. Export `bus_R5.png`.
- Route 16 trolleybus, medium body, roof poles and crisp 16 label, 128x48 transparent. Export `bus_16.png`.
- Route 20 local bus, medium body, orange marker lights and crisp 20 label, 128x48 transparent. Export `bus_20.png`.
- Street asphalt tile, dark grainy wet surface, restrained reflected magenta/cyan highlights, seamless edges, 32x32. Export `asphalt.png`.
- Sidewalk tile, chipped concrete with subtle cracks and worn edge, seamless, 32x32. Export `sidewalk.png`.
- Pigeon Park grass tile, weathered street moss, flattened patches and small paper scraps, seamless, 32x32. Export `pigeon_grass.png`.
- Hotel storefront tile, warm orange sign, battered door and stickers, straight-on gameplay view, 32x32 transparent. Export `shop_hotel.png`.
- Bar storefront tile, controlled magenta neon, dark window and scratched metal frame, 32x32 transparent. Export `shop_bar.png`.
- Pharmacy storefront tile, cyan sign accent and readable cross silhouette, 32x32 transparent. Export `shop_pharmacy.png`.
- Bodega storefront tile, orange awning, crowded shelving silhouettes, hand-painted sign texture, 32x32 transparent. Export `shop_bodega.png`.
- Alley tile, dark asphalt, loading stains, small graffiti edge and wet debris, traversable center, seamless, 32x32. Export `alley.png`.
- Bag/product item, tiny sealed bag with acid-yellow weight-check highlight, 16x16 transparent. Export `bag.png`.
- Phone item, cracked cyan screen, magenta case, recognizable silhouette, 16x16 transparent. Export `phone.png`.
- Acid item, tiny cyan star-tab shape with controlled glow, 16x16 transparent. Export `acid.png`.
- Weed item, green-moss leaf bundle with orange thread, 16x16 transparent. Export `weed.png`.
- Spray paint item, magenta can, cyan cap, scratched metal and nozzle silhouette, 16x16 transparent. Export `spray_paint.png`.

## Budget and acceptance

There are 53 prompts: 8 benchmark plus 45 gameplay assets. Do not spend generations on variants before the eight benchmarks are approved. A 40-generation trial cannot cover the full list; generate benchmarks first, then core player/grandma/cop/buyers, and leave every ungenerated asset code-drawn. Reject any result that fails the twelve-point checklist in `ART-DIRECTION.md`.
