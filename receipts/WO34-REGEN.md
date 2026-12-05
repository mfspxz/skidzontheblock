# WO-3/4 REGENERATION — the three building portraits at true target resolution

**Lane:** WO-34 portrait regeneration (art lane remainder named in
receipts/WORLD-SCALE.md and receipts/V13-INTEGRATION.md item 9).
**Result: the three portraits the world-scale lane flagged —
carnegie-portico, carnegie-wide, rickshaw — are regenerated at
exactly 2× their 32 px/m draw rects from native-resolution master
pixels. No Lanczos (or any) resampling touches the shipped files.**
Verification boundary: **TEST-VERIFIED at the data level**
(`tools/wo34_art_test.mjs` 37/37, re-run by this lane) + visual
inspection of the composites and their seams by this lane.
NOT claimed: in-browser appearance — that proof belongs to the
playtest pipeline, same as every other art lane.

## Why these three

receipts/WORLD-SCALE.md: at the old 8 px/m frame the three were
rasterized at 2× the OLD draw rects (carnegie-portico 130×674 vs
rect 261×1244, carnegie-wide 504×404 vs 1009×684, rickshaw
260×614 vs 519×1151). The v13 integration resized them to the new
2× targets with Lanczos from the shipped rasters — disclosed in
V13-INTEGRATION.md item 9 as "resized, not regenerated," with the
generation masters (`~/workspace/skidz-wo34-scratch/prod/`,
1120–1920 px) themselves below several 2× targets. This lane is
the named remainder.

## Method — native-pixel compositing from the masters

The local pixelart MCP (custom.pixelart-local) was evaluated
first: its canvases cap at 1024 px per dimension and it has no
image-import tool, so it cannot hold a 522×2488 / 2018×1368 /
1038×2302 canvas. Per the lane brief's "and/or compositing from
the existing masters," the portraits were composited from the
masters at 1:1 pixel scale (Pillow paste only — zero resampling),
and the finished files were verified through the MCP itself
(`pixel_canvas_info`, below). Every pixel in the shipped files is
a master pixel at its native scale, except the one disclosed
painted panel on rickshaw.

Masters (unchanged, still at `~/workspace/skidz-wo34-scratch/prod/`):
carnegie `media-generation-carnegie-prod-0-f185cce4….png`
(1344×1792), rickshaw `media-generation-rickshaw-prod-0-907694a7….png`
(1344×1792). Build script preserved at
`~/workspace/skidz-wo34-regen-scratch/build_regen.py` +
`build_regen2.py` (every coordinate below replays from them).

### carnegie-portico.png — 522×2488 (rect 261×1244)

Native crop of the carnegie master, x[270,792] y[104,1792]
(522×1688): the entrance corner — name sign, neon door, steps,
the tower's first columns. The 800 px height the target adds over
the native crop is two inserted repeats of the building's own
arched-window floor unit (master y[685,1085): dentil cornice →
arched windows → sill course), stacked directly below the
original floor and above the sign. The portrait's lot is
261×1244 world px (8.2 m × 38.9 m) — a tall narrow tower; the
extra floors are the building the rect always described. Seams
inspected at native resolution: each inserted floor sits on the
previous floor's sill course under its own cornice — the stack
reads as structure, not as a join.

### rickshaw.png — 1038×2302 (rect 519×1151)

Native crop of the rickshaw master, x[130,1168] y[40,1792]
(1038×1752): the full facade including the vertical sign. The
550 px of added height goes inside the blank marquee board —
three repeats of the board's own lined interior (crop-local
y[790,968)) plus one 16-row board strip — so the board's bulb
borders appear exactly once each and the ruled lines run
continuous. One disclosed repair: the board slice crosses the
vertical sign's sliver at the right edge, and repeating it
duplicated a sign letter. The inserted rows' sign sliver
(x[948,1038), y[968,1518)) is instead a painted spacer panel — a
horizontal gradient matched to the sign's sampled row profile
(bright red field → shaded dark red at the edge) — so the sign
reads R-I-C-K-S-H-A, one plain panel, W, with no repeated letter.
This panel (73×550 px of a 1038×2302 file) is the only painted —
not master — region in any of the three files.

### carnegie-wide.png — 2018×1368 (rect 1009×684)

The wide library polygon is wider than the master is. Base:
native crop x[0,1344] y[60,1428] (the whole building). The
674 px of added width is a wing composited from the master's own
x[670,1344] slice at the same rows, flipped horizontally and
joined at the painted black surround — the base's right edge is
surround, the flipped slice's left edge is surround, and the join
is invisible at native resolution (inspected). The portrait
reads as the library's main block plus a matching domed wing
across a shadowed gap — the standard mirror-extension used for
wide facades, disclosed here rather than smoothed over.

## Preservation — nothing deleted

The v13 Lanczos versions remain in the repo under versioned
names, next to the portraits they were replaced from:

| File | sha256 |
| --- | --- |
| carnegie-portico.v13-lanczos.png | `6782d07c32efa27263b360e4c4462f60b2b122c6f20949c131d3712780e36a95` |
| carnegie-wide.v13-lanczos.png | `95d792485e4a2063a8412528033cad7712abf8c6c95ee5e01cebaa42b5745c70` |
| rickshaw.v13-lanczos.png | `3e5dfc90f072e9aac131a40e27e243c2aa15040f2aac49390638c198a348596b` |

The masters were never in the repo and remain untouched in the
WO-3/4 scratch. No other asset was modified; the other six
building portraits and both storefront cards already met the
contract from native-size masters and are untouched.

## Shipped files

| File | Size | sha256 |
| --- | --- | --- |
| carnegie-portico.png | 522×2488 RGB | `6c37ffb22803e1e44c35f5e0cee8509ee8a5c95e28ccbf5e3b58b17b8e6ad90a` |
| carnegie-wide.png | 2018×1368 RGB | `ed3a71e9a214ddb8e53d5e159594915b616b806e12355cad661e58cd3bf40ebf` |
| rickshaw.png | 1038×2302 RGB | `7e1d4ce241add2938b17034c1c92f27f0c11c76133b40f9ae2063b79b60fe5d6` |

Dimensions independently confirmed through the pixelart MCP
(`pixel_canvas_info` on each shipped file: 522×2488, 2018×1368,
1038×2302 — opaque RGB, painted black surround as the WO-3/4
style specifies).

## Gate

- `node tools/wo34_art_test.mjs` → **37/37 PASS, exit 0** on the
  final tree (the test file is unchanged — sizes and registry
  expectations already described these targets).
- Visual: full portraits + native-resolution seam/join crops
  inspected by this lane (scratch previews under
  `~/workspace/skidz-wo34-regen-scratch/previews/`).

## Boundaries / remainders

- TEST-VERIFIED (data) + lane visual inspection. In-browser
  appearance of the regenerated portraits is unproven — it rides
  the next playtest/bundle pass; this lane did not rebuild dist/
  or deploy, per its brief. The live bundle still serves the
  Lanczos versions until a bundle lane ships these.
- The rickshaw marquee board is taller than the real theatre's,
  and carnegie-wide's second dome is a mirror of the first: both
  are the disclosed cost of filling life-size rects from masters
  smaller than the rects, chosen over resampling. If Zack wants
  either recomposed differently, the build scripts make it a
  coordinate change, not a redo.
