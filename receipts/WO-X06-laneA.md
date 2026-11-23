# WO-X06 ART PASS — Lane A receipt

Scope as briefed: client/js/ui.js + client/js/juice.js draw paths
only. No gameplay or logic changes. Reference identity: U-008
(style.css :root — CRT phosphor + newsprint + graffiti halftone)
and spec §9.4 (16-bit; Chinatown neon against rain-dark streets).

## What changed

**One palette discipline.** juice.js now exports PALETTE — the
canonical identity values, each commented with its style.css :root
source (ink #07060b, panel #12101c, paper #f3ecd9, paper-dim
#cfc5a5, pink #ff2e9a, pink-hot #ff5fb4, phosphor green #46ff7d,
danger #ef1e50, plus the U-008 spray neons cyan #28d6dc / orange
#ff941f / yellow #f5e84a). ui.js imports that same PALETTE; neither
module keeps a private colour set anymore.

**juice.js**
- SPLAT_COLORS rebuilt from PALETTE (pink, green, neon cyan,
  orange, yellow). The off-identity bone #f1f0d8 is out; phosphor
  green is in. Default burst/splatter colours now come from the
  identity rack only.
- Floater default colour → PALETTE.yellow; floater drop-shadow →
  PALETTE.panel (was the off-palette #171426).
- Hurt vignette annotated as PALETTE.danger (value unchanged).
- Stale header comment fixed (Juice has been wired into main.js
  since U-009; it said "nothing imports this yet").

**ui.js**
- COLORS rebuilt entirely from PALETTE: panel #12101c (was
  blue-grey #141b22), text paper #f3ecd9, muted paper-dim #cfc5a5,
  cash spray yellow, product pink-hot (was lavender #d9b8e6),
  good phosphor green, warn spray orange, bad identity danger,
  player Cute City pink, stall spray orange. Minimap road/block
  are rain-dark neutrals derived from the ink/panel family.
  Stat-bar track literal #303a40 → COLORS.track token.
- Panel/HUD treatment: panel edges, HUD bottom rule, prompt and
  minimap strokes now use the pink rule colour, with a phosphor
  hairline paired above the HUD rule (the CSS frame pairs the
  same two colours). Panels gained the graffiti-print treatment
  from the CSS #game frame: hard offset shadows, no blur — pink
  dropped low-right at 0.30, green high-left at 0.18 — behind the
  panel fill. Panel dim is ink-based. No geometry changed: every
  recorded layout box is byte-identical in position/size.
- FACTION_CODING untouched: Okabe–Ito + glyph + shape, never
  colour-only, per the brief and WO-X04.

**Reverted during the pass:** the canvas FONT_FAMILY was briefly
switched to the Courier New identity stack; the WO-X04 a11y suite
pins the exact font strings ui.js sets ('bold 13px monospace', …)
and went 2-red. The stack change was reverted the same session —
the Courier stack lives in style.css and the juice floater layer;
a comment in ui.js records why the canvas font stays bare.

## Acceptance

- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero throws),
  before and after.
- `node tools/wo_x04_a11y_test.mjs` — ALL PASS (56 checks) on the
  final tree.
- `node tools/perf_probe.mjs` — whole frame within the 16.7 ms
  budget in every run. The systems this pass touches are stable
  and far inside their lines (ui.draw 0.071–0.089 ms vs 2.00
  budget; juice.* 0.000). map.draw is map.js — outside this
  unit's files and untouched by it; its probe number swings with
  shared-box load, as the coordinator's earlier runs also showed:

  | run | whole frame | map.draw (line 6.00) | ui.draw |
  |---|---|---|---|
  | before, loaded box | 10.418 ms | 6.219 OVER | 0.024 |
  | after #1 | 4.987 ms | 3.499 ok | 0.089 |
  | after #2 | 5.964 ms | 8.027 OVER | 0.071 |

  Verdict: no regression attributable to this pass; map.draw's
  variance is the pre-existing load noise on its own line.

## Files

- client/js/juice.js (PALETTE export, splat rack, floater colours)
- client/js/ui.js (COLORS from PALETTE, edge/panel treatment)
- receipts/WO-X06-laneA.md (this file)
