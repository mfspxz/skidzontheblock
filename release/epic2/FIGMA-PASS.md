# SkidZ — EPIC2 Figma Graphics Pass (hand-off manifest)

Operator order, Dec 4 2026: "Definitely connect to figma get some more fucking sick
graphics made up. Keep the jank I do love it but add some extra bits of flair."

## Figma location

- **File:** "SkidZ — EPIC2 graphics pass"
- **File key:** `oUZd1MNLTLItD4JmBys3lO`
- **URL:** https://www.figma.com/design/oUZd1MNLTLItD4JmBys3lO
- **Page:** "EPIC2 Graphics Pass" (page id `0:1`)
- **Account:** maroonedpilot@gmail.com ("Hector Gonsalvez's team", starter plan)
- Every asset below is a **Figma component** built from chunky rectangle "pixels"
  (editable vector rects, no raster), so any piece can be re-coloured or re-janked
  in Figma before export. Labels on the page are cream text — view the page on a
  dark background / zoom in; the art itself is on transparent frames.
- **Preview render of the whole page:** `figma-epic2-page.png` in this folder.

## Existing-inventory check (no duplicates)

- The Figma MCP exposes **no file-listing/search tool**, so the account's existing
  files could not be enumerated. `search_design_system` for SkidZ / Cute City /
  neon returned **nothing** — no published SkidZ design system exists in Figma.
  Conclusion: no discoverable existing SkidZ Figma file, so a new file was created.
  If the operator has an older SkidZ Figma file under a different name, these
  components can be copy-pasted into it.
- Style was matched to the shipping game (`client/`): palette hot pink `#ff2e9a`,
  neon green `#46ff7d`, near-black `#0b0a10`/`#14101c`, cream `#f3ecd9`, red
  `#ef1e50`, amber `#ffd23f`, window blue `#9fdcff`. A palette swatch board is at
  the top of the Figma page.
- Note: the game repo already contains *raster* sprites for a sedan/taxi/bus/cop
  character (`client/assets/sprites/`), but traffic renders invisible in-game and
  there were **no Figma masters**. These components are the editable source of
  truth; sizes deliberately match the existing sprite footprints so exports are
  drop-in.

## Assets created (11 components)

### Vehicles — export PNG, transparent, side view facing right
| Component | Node id | Size | Export | Game use |
|---|---|---|---|---|
| `vehicle/car_rustbucket` | `1:45` | 256×128 | PNG @1x (matches `car_sedan.png` footprint); @4x = 1024×512 if a hi-res master is wanted | Traffic car variant: beat-up pink hatchback, roof rack, green tag on door |
| `vehicle/cop_car_vpd` | `1:79` | 256×128 | PNG @1x | Police cruiser (black door band, red/blue light bar) — pairs with existing cop character sprites; use for traffic + heat/wanted moments |
| `vehicle/bus_translink_night` | `1:112` | 512×256 | PNG @1x (matches `bus_16.png`/`bus_20.png`/`bus_R5.png` footprint) | Night bus: lit windows, pink route blob, blue stripe, green tag, front bike rack. Swap per-route by recolouring the pink route blob |

### Weapon pickups — export PNG 64×64 @1x, transparent (matches item sprites e.g. `spray_paint.png`)
| Component | Node id | Game use |
|---|---|---|
| `weapon/crowbar` | `1:131` | Stealable weapon pickup |
| `weapon/lead_pipe` | `1:174` | Stealable weapon pickup |
| `weapon/bottle` | `1:215` | Stealable weapon pickup |
| `fx/pickup_glow` | `1:227` | 64×64 hot-pink corner brackets + 12% pink wash. Draw **under** any pickup/stealable sprite so interactables read on a phone screen |

### Graffiti & walls
| Component | Node id | Size | Game use |
|---|---|---|---|
| `graffiti/tag_skidz` | `1:317` | ~150×64 | "SKIDZ" block-letter tag, pink on green drop shadow, drips + underline. Export PNG transparent @2x; stamp on tagged walls |
| `graffiti/piece_pigeon_eye` | `1:380` | 100×60 | The watching-eye piece ("even the pigeons are watching") — hero wall piece / menu flair |
| `wall/sprayable_marker` | `1:459` | 160×160 | **The sprayable-wall language:** dark brick panel + dashed hot-pink outline + spray-can glyph + "SPRAYABLE" label. Use as overlay/tile treatment on walls the player can tag, so sprayable surfaces are defined instead of ambiguous |

### Props, critters, flair
| Component | Node id | Size | Game use |
|---|---|---|---|
| `prop/streetlight_neon` | `1:472` | 96×224 | Streetlight with warm lamp + soft glow disc — replaces floating mid-road lights; place on sidewalks |
| `critter/pigeon` | `1:510` | 64×48 | DTES pigeon (green neck, orange eye, pink feet). Ambient critter; animate by flip + 2-frame bob |
| `flair/neon_arrow` | `1:535` | 100×55 | Neon arrow sign for doorways/objectives |
| `flair/sparkle` | `1:546` | 32×32 | Cream 4-point sparkle — juice overlay for pickups, tags, UI pops |

## How the integration lane consumes this

1. In Figma, select a component → Export → PNG, transparency on, scale per table
   above (@1x matches the game's current sprite grid: vehicles 256×128 / buses
   512×256 / items 64×64).
2. Drop PNGs into `client/assets/sprites/` using the component's leaf name
   (e.g. `car_rustbucket.png`, `cop_car_vpd.png`, `bus_translink_night.png`,
   `crowbar.png`, `lead_pipe.png`, `bottle.png`, `pickup_glow.png`,
   `tag_skidz.png`, `piece_pigeon_eye.png`, `sprayable_marker.png`,
   `streetlight_neon.png`, `pigeon.png`, `neon_arrow.png`, `sparkle.png`).
3. No game code was changed by this pass — wiring (traffic spawner, weapon
   pickup table, sprayable-wall flags, prop placement) belongs to the
   integration lane.

## Limitations / notes

- Figma seat is "View" on a starter plan, but file creation and all writes
  succeeded; MCP usage on starter plans is allowance-limited, so this pass was
  kept to 5 batched edit calls + 1 screenshot.
- First-pass pixel maps are intentionally janky (operator's stated preference);
  the arrow reads more pennant than arrow at small sizes and the pigeon's feet
  are minimal — both are 30-second fixes in Figma since every pixel is a rect.
- Not done (future passes if wanted): directional variants (left/up/down) for
  vehicles, 2-frame wheel/pigeon animation variants, roof-fade tiles, NPC
  crowd extras.
