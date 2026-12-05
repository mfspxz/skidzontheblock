# Pixel-Art MCP Survey — candidates, pick, setup state

*2026-11-24. Zack's order: find 5 MCP servers that do good pixel art,
wire the best one, prove it with a real SkidZ-scale asset. Sizes judged
against RFC-004 §2 (character body 64×96, detailed 96×128, bicycle
128×128, car 256×128, bus 512×256, façades 512–2048, parks 2048–4096,
Chinatown gate 1024×1024, cranes 1024–2048).*

## The five candidates

### 1. pixelart-mcp (light-vp) — LOCAL, drawing-tool server ★ THE PICK

- **Evidence:** github.com/light-vp/pixelart-mcp (created 2026-07-28,
  v0.7.0); vendored at
  `~/workspace/custom-connectors/custom.pixelart-local/server/`;
  **verified live here**: handshake OK, 39 tools over stdio MCP.
- **Kind:** not prompt-to-image. The server gives the calling model a
  craft toolset (palettes, hue-shifted ramps, auto-shading, dithering,
  symmetry, text-grid drawing, technique guide) and the model draws
  with Pillow primitives onto PNG canvases. Deterministic: the same
  calls redraw the same sprite, byte-identical.
- **Sheets/animation:** yes — `pixel_export_spritesheet`,
  `pixel_slice_spritesheet`, GIF export, and a rigging system
  (`pixel_define_rig` → `pixel_render_motion`: walk/run/idle/bob with
  jointed limbs and ground lock) that turns one drawing into a cycle.
- **Sizes:** any exact canvas up to 1024×1024 — covers the character
  frames, bicycle, car, bus and the 1024×1024 gate natively. Façades
  and parks above 1024 need multi-canvas compositing
  (`pixel_copy_region`), a known limitation, not a blocker.
- **Transparency:** native RGBA.
- **Cost/auth:** $0, no key, no network. Runs on this box (no GPU
  needed) — proven end-to-end, see below.
- **Licence:** upstream repo ships no LICENSE file (checked
  2026-11-24). The server is a tool only — every output pixel is
  placed by our own models — so game assets carry no third-party
  generation rights issues; don't redistribute the server code until
  its licence is clarified.

### 2. PixelLab — official hosted MCP, AI generation (runner-up)

- **Evidence:** pixellab.ai/docs/ways-to-use-pixellab and
  api.pixellab.ai/mcp/docs — official remote MCP at
  `https://api.pixellab.ai/mcp`, Bearer token auth; tools include
  `create_character`, `animate_character`, tileset creators.
- **Kind:** AI generation (PixFlux / BitForge), async jobs (2–5 min).
  4- and 8-direction characters, skeleton and text animation,
  Wang/sidescroller/isometric tilesets.
- **Sizes:** capped — PixFlux ≤ 400×400, BitForge ≤ 200×200, most
  tools 128–200. **Cannot reach the bus (512×256), façades or the
  gate (1024×1024).**
- **Transparency:** yes, game-ready sprites.
- **Cost/auth:** ~$0.008–$0.013 per generation at API rates, drawn on
  account balance; commercial use of output allowed (vendor terms;
  output may not be used for model training).
- **Runs here:** not yet — needs the API token (below). Client staged
  at `~/workspace/custom-connectors/custom.pixellab/`.

### 3. Retro Diffusion — official hosted MCP, AI generation

- **Evidence:** mcpservers.org/servers/retro-diffusion/retro-diffusion-mcp
  and the MCP registry entry `ai.retrodiffusion/pixel-art` (33 tools,
  server v2.14.7, independently probed 2026-11-17 by inite.ai).
  Endpoint `https://mcp.retrodiffusion.ai/mcp`, Bearer `rdpk-` key.
- **Kind:** AI generation across 90+ pixel styles; `create_inference`
  makes images, animations (GIF/sprite sheet) and tilesets; unique
  `fix_pixel_art` tool repairs enlarged/softened pixel art back to
  its native grid ($0.002–$0.005/call).
- **Sizes:** style-bound native sizes; exact per-style grids not
  verified in this survey.
- **Cost/auth:** pay-per-generation from ~$0.01, prepaid credits that
  never expire, free starter credits on signup.
- **Runs here:** not connected; no client staged. Viable sidecar if
  AI generation is wanted later.

### 4. aseprite-mcp (MJSchut) — local, drives Aseprite

- **Evidence:** glama.ai/mcp/servers/MJSchut/aseprite-mcp; sibling
  diivi/aseprite-mcp exposes 104 tools. ASCII-grid drawing, 22
  animation presets, sprite sheet + Aseprite JSON export, Godot 4
  SpriteFrames and Bevy atlas output, optional Replicate-backed
  generation.
- **Blocker:** requires a local **Aseprite** install (paid app).
  Verified absent on this box — cannot run here today.

### 5. mcpbytes-pixel-sprite (MCPBytes) — local diffusion, fixed format

- **Evidence:** glama.ai/mcp/servers/MCPBytes/mcpbytes-pixel-sprite —
  open-source engine behind MCPBytes' hosted `create_pixel_sprite`.
  Outputs 128×128 sheets of sixteen 32×32 cells (4 directions × walk
  poses + stills), frame PNGs, walk GIFs, QA metadata, Godot/Unity
  importers; seed + palette + reference-image control.
- **Blockers:** needs an **NVIDIA GPU** (CUDA 12.8, ~16 GB of model
  files) — this box has no GPU (verified); hosted variant needs an
  MCPBytes API key. The fixed 32×32 cell format also doesn't match
  RFC-004's 64×96 body frames.

*Also ran:* RosemyneH/pixel-art-factory — SDXL + `nerijs/pixel-art-xl`
LoRA behind a stdio MCP bridge, MIT, batch manifests and Phaser atlas
export; same no-GPU blocker as #5.

## Comparison

| Candidate | Kind | Sheets / animation | RFC-004 sizes | Transparency | Cost / auth | Runs here |
| --- | --- | --- | --- | --- | --- | --- |
| pixelart-mcp | Drawing tools, local | Sheets + rigged cycles + GIF | Exact to 1024²; >1024 via compositing | Native | Free, no key | **Yes — proven** |
| PixelLab | AI generation, hosted | Characters, animations, tilesets | Caps at 400×400 | Yes | ~1¢/gen, Bearer token | No — key missing |
| Retro Diffusion | AI generation, hosted | Images, GIF/sheets, tilesets | Style-bound, unverified | Yes | ~1¢/gen, `rdpk-` key | No — not staged |
| aseprite-mcp | Editor control, local | Sheets + JSON, presets | Exact (Aseprite canvas) | Yes | Aseprite licence | No — app absent |
| mcpbytes-pixel-sprite | Diffusion, local GPU | Fixed 128×128 sheets | Fixed 32×32 cells only | Yes | Free local / key for cloud | No — no GPU |

## The pick and why

**pixelart-mcp, wired as `custom.pixelart-local`.** It is the only
candidate that (1) runs on this box today — no key, no GPU, no
network; (2) hits every RFC-004 size up to 1024×1024 *exactly*, with
native transparency; (3) produces spritesheets and full animation
cycles, not just stills; (4) costs nothing per asset, so the factory
can iterate freely; and (5) is deterministic — an asset is a script
of tool calls that can be re-run, diffed and versioned like code,
which fits how this repo already works. Its tradeoff is real: art
quality rides on the drawing model using the craft tools, not on a
diffusion model. PixelLab (#2) is the staged upgrade path for
AI-generated ideation at small sizes if a token is ever funded.

## Setup state

- **`custom.pixelart-local` — WIRED AND PROVEN.** Connector doc +
  yaml in `~/workspace/custom-connectors/custom.pixelart-local/`,
  stdio client in `bin/client.py`, proof driver in `bin/prove.py`.
  One bug found and fixed in the inherited wiring: every tool call
  must wrap its arguments in a single `params` object (verified
  against the live `tools/list` schemas); the client docstring and
  proof script now encode that.
- **`custom.pixellab` — staged to the key step.** MCP client and
  connector doc in place, `ALLOWED_TOOLS` empty, no credential
  registered. **The exact key needed: a PixelLab API token, from
  https://api.pixellab.ai/mcp after signing in to PixelLab**
  (register via `credentials.request_api_access`, provider
  `custom.pixellab`, host `api.pixellab.ai`, bearer header).
- Retro Diffusion / aseprite-mcp / mcpbytes: surveyed only, nothing
  staged — blockers named above.

## Proof asset

Drawn end-to-end through the wired MCP path by `bin/prove.py`
(2026-11-24): a DTES street character — cap with logo, hoodie,
backpack straps, jeans — flats → auto-shade → selective outline →
detail stamps, at the RFC-004 body-frame size:

- `client/assets/mcp-proof/street-kid-frame-a.png` — 64×96 RGBA
- `client/assets/mcp-proof/street-kid-frame-b.png` — 64×96 RGBA (stride pose)
- `client/assets/mcp-proof/street-kid-sheet.png` — 128×96, 2-frame sheet
- `client/assets/mcp-proof/street-kid-preview.png` — 256×384 (4× nearest-neighbour)

Both frames report `has_transparency: true` from the server's own
`pixel_canvas_info`; dimensions confirmed independently with Pillow.
Re-run any time with:

```text
~/workspace/custom-connectors/custom.pixelart-local/.venv/bin/python \
  ~/workspace/custom-connectors/custom.pixelart-local/bin/prove.py
```
