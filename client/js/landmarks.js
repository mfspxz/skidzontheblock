// WO-3 (World Expansion work order, docs/WORK-ORDER-WORLD-
// EXPANSION.md): the Chinatown Millennium Gate. A 2.5D paifang
// standing over Pender St at Taylor (real: 26 W Pender) — drawn
// in two passes around the bodies, the split the renderer's
// depth-cap registry (map.js, spec §5) names for exactly this
// structure:
//
//   base pass   — the pillar feet and the guardian lions, drawn
//                 in the ground pass (map.js draw), so bodies
//                 walk OVER the feet line.
//   canopy pass — the whole gate, registered as a 'full' depth
//                 cap, drawn after every body: a body north of
//                 the gate reads BEHIND it, a body under the beam
//                 reads UNDER it, a body south of the ground line
//                 is past the sprite entirely and reads IN FRONT.
//
// No collision: the player walks under and through it, as the
// work order demands. The gate's ground line sits on the south
// sidewalk edge of Pender; the road band (y 3263..3327 in the
// shipped geometry) passes through the sprite's open span.
import { Sprites } from './assets.js';

export const MILLENNIUM_GATE = {
  id: 'millennium-gate',
  // LIFE-SIZE (docs/WORLD-SCALE.md): the exact transform of the
  // shipped constants (tools/rescale_world.mjs) — the same real
  // gate (33 m wide, 37.5 m tall) at the 32 px/m frame.
  cx: 148653, // Pender at Taylor St, projected into the shipped grid
  groundY: 139820, // the south sidewalk edge of Pender
  width: 1056,
  height: 1200,
  basePx: 136, // the feet + lions strip, in drawn px
};

export function gateRect(gate = MILLENNIUM_GATE) {
  return {
    x: gate.cx - gate.width / 2,
    y: gate.groundY - gate.height,
    width: gate.width,
    height: gate.height,
  };
}

function gateVisible(rect, view) {
  if (!view) return true;
  return rect.x + rect.width >= view.x && rect.x <= view.x + view.width
    && rect.y + rect.height >= view.y && rect.y <= view.y + view.height;
}

// Ground pass: feet and lions only — the bottom strip of the
// sprite, at the ground line. ctx is in world coordinates.
export function drawGateBase(ctx, view) {
  const img = Sprites.get('landmark:millennium-gate');
  if (!img) return;
  const gate = MILLENNIUM_GATE;
  const rect = gateRect(gate);
  if (!gateVisible(rect, view)) return;
  const srcH = Math.round(img.height * (gate.basePx / gate.height));
  Sprites.drawImage(ctx, img,
    0, img.height - srcH, img.width, srcH,
    rect.x, gate.groundY - gate.basePx, gate.width, gate.basePx,
  );
}

// Canopy pass: the whole gate over the bodies. ctx is in world
// coordinates (the depth-cap pass translates before calling).
export function drawGateCanopy(ctx, view) {
  const img = Sprites.get('landmark:millennium-gate');
  if (!img) return;
  const rect = gateRect();
  if (!gateVisible(rect, view)) return;
  Sprites.drawImage(ctx, img, rect.x, rect.y, rect.width, rect.height);
  // Rooftop detail pass: the gate's own lantern / medallion / panel /
  // roof-strip art, sized against the gate rect. Null-guarded so a
  // headless or unloaded frame adds no draw op.
  const strip = Sprites.get('gate:gate-roof-strip');
  if (strip) Sprites.drawImage(ctx, strip, rect.x, rect.y, rect.width, rect.height * 0.16);
  const med = Sprites.get('gate:gate-medallion');
  if (med) { const w = rect.width * 0.16; Sprites.drawImage(ctx, med, rect.x + rect.width / 2 - w / 2, rect.y + rect.height * 0.2, w, w); }
  const panel = Sprites.get('gate:gate-panel');
  if (panel) { const w = rect.width * 0.6; Sprites.drawImage(ctx, panel, rect.x + rect.width / 2 - w / 2, rect.y + rect.height * 0.4, w, w * 0.4); }
  const lan = Sprites.get('gate:gate-lantern');
  if (lan) {
    const w = rect.width * 0.1;
    Sprites.drawImage(ctx, lan, rect.x + rect.width * 0.2 - w / 2, rect.y + rect.height * 0.3, w, w);
    Sprites.drawImage(ctx, lan, rect.x + rect.width * 0.8 - w / 2, rect.y + rect.height * 0.3, w, w);
  }
}

// The registry entry (map.js addDepthCap): 'full' — unclipped,
// over bodies passing under the structure.
export const gateDepthCap = {
  id: MILLENNIUM_GATE.id,
  clip: 'full',
  draw(ctx, view) {
    drawGateCanopy(ctx, view);
  },
};
