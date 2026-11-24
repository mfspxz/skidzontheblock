# Receipt — MCP ART PRODUCTION (RFC-004 orders 061–100 / 161–180 stock)

Finisher receipt, 2026-11-23. The original lane died in a daemon
restart with its work on disk unreceipted; this receipt covers the
survey, verification, and commit of that work. Producer:
`tools/mcp_art_produce.py`, drawn end-to-end through the wired
pixelart-mcp server (`custom.pixelart-local`, see
docs/PIXEL-ART-MCP-SURVEY.md). The producer is deterministic and
overwrite-safe: re-running any section redraws the same sprites.

## Inventory — produced vs missing

Everything the game registry (`client/js/assets.js`) expects from
this lane now exists on disk, plus production stock for consumer
lanes. Nothing in this lane's scope is still missing.

| Set | Files | Size class (RFC-004 §2) |
|---|---|---|
| Player frames (walk, 4 dirs × 2) | 8 | 96×128 detailed |
| NPC bodies (grandma, cop, rock, down, side — 4 dirs) | 20 | 64×96 body |
| Buses (R5, 16, 20) | 3 | 512×256 |
| CPS van, sedan, taxi | 3 | 256×128 car |
| Bicycle | 1 | 128×128 |
| Item icons (bag, phone, acid, weed, spray_paint) | 5 | 64×64 |
| Ground tiles (asphalt, sidewalk, pigeon_grass, shop_hotel/bar/pharmacy/bodega, alley) | 8 | 64×64 |
| PercyphonAI clothing layers | 43 | 64×96 |
| Street furniture (bench, dumpster, fence, hydrant, pole, barricade, cart, newsbox, vending, lamp, tires, cone) | 12 | per-piece |
| Millennium Gate detail pieces (medallion, lantern, roof-strip, panel) | 4 | per-piece |
| **Total** | **107** | |

Out of scope and untouched: WO-3/4 buildings + gate portrait,
WO-8 parks, WO-10 street life, renderer-lane work, the committed
`client/assets/mcp-proof/` set, and `client/assets/benchmark/`
(reference art, already tracked).

Stock with no registry slot yet (consumer lanes' to wire):
car_sedan, car_taxi, bike, all of layers/, furniture/, and the
gate detail pieces.

## Verification — what was actually checked

- **All 107 PNGs verified programmatically** (Pillow): exact
  dimensions against their RFC-004 size class, mode RGBA, real
  transparency on every sprite/layer/furniture/landmark piece,
  and non-trivial pixel coverage on all of them (no blank or
  near-empty canvases). **107/107 passed — zero regenerations
  were needed.** The dead lane's output was sound; only its
  receipt was missing.
- **Registry cross-check**: every sprite/tile name in
  `client/js/assets.js` (WALKING_CHARACTERS, DIRECTIONAL_CHARACTERS,
  STATIC_SPRITES, TILES) has a verified file on disk.
- **Boot**: `node tools/boot_test.mjs` → BOOT OK (180 frames, no
  throws). One pre-existing unrelated Merch 404 stderr in the node
  harness, as noted in earlier receipts.

## PercyphonAI hooks (no generator invented here)

PercyphonAI generates identities, not sprites
(docs/FIND-PERCYPHON-PARKSEND.md): `percyphon_generate("skidz",
<world seed>, <resident #>)` returns a 128-slot trait vector +
role. The `layers/` set is the composable appearance table that
vector maps onto — base bodies (4 dirs) plus per-direction
top / bottom / feet / head layers and accessories (backpacks,
shoulder bag), all aligned to the same 64×96 standard-body
geometry as the NPC sprites, composite order
base → bottom → top → feet → head → accessory. WO-11 selects
layers from the trait vector; the same resident renders
identically on every load. Layer *selection logic* is WO-11's
work, not this lane's.

## Verification boundary

**TEST-VERIFIED at the file level**: dimensions, format,
transparency, coverage, registry completeness, and boot are
proven. **Not** proven here: in-browser visual appearance of the
new sprites (owed by the playtest pipeline / wave integration,
same as WO-3/4's gate screenshot), and nothing in this receipt is
deployed — the art lands in a bundle at wave integration.
