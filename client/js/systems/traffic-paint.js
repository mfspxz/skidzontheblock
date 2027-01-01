// SKIDZ ON THE BLOCK — vehicle PAINT geometry, measured apart from physics.
//
// WHY THIS FILE EXISTS
// The world has one number per vehicle type (vehicleSize(), v1-entities.js:141)
// and it is doing two unrelated jobs. As physics it is correct: lengthPx and
// widthPx become the dealt body's hit rect (:1290 intersection pad, :1467
// run-over test), the drive layer's corner test (gta2-drive.js:70,249) and its
// exit/park reach (:158). As PAINT it was wrong by 3.75x: the shipped PNG is
// 150x56 for a car and 220x96 for a bus (client/assets/drive/generated-art.json,
// eyeballed against out/sheets/sheet-05.png and sheet-06.png), and at 32 px/m
// (docs/WORLD-SCALE.md) that is 4.7 x 1.75 m and 6.9 x 3 m — while the drawn
// 40x20 car measured 1.25 x 0.63 m beside a 1.5 m pedestrian.
//
// So: PAINT comes from here, PHYSICS keeps coming from vehicleSize(). Nothing in
// this module is a distance the player can collide with, stop at, park at or
// board at, and nothing here may be read by a collision, steering, dwell or
// boarding formula. tools/night_bus_paint_test.mjs is the thing that enforces
// that, in both directions: it pins the physics constants AND pins every paint
// box to the art's own pixel size.
//
// THREE DOMAINS, MEASURED SEPARATELY (they are not the same fleet):
//   traffic  the 240-body ambient deal (v1-entities drawTraffic/drawWorld)
//   transit  the scheduled deck (minigames-extra drawBusSimulation, rects built
//            in map.js from BUS_ROUTES length x BUS_TUNING.busHeight)
//   service  the eight responding vehicles (v1-entities drawService)
// Traffic and transit agree on the 3 m body WIDTH (96 px) and disagree on
// length: transit rects run 384-624 px (12-19.5 m, a real 40-foot and an
// articulated bus) while the shipped bus art is 220 px (6.9 m). That is a
// reporting fact this module makes visible, not a bug to hide: the traffic-pool
// bus paints at the art, the transit deck paints at its own rect.
//
// PIVOT AND HEADING
// Every box here is centred on the body's own point, which is what drawTraffic
// and drawService translate to before rotating: local rect is
// (-lengthPx/2, -widthPx/2, lengthPx, widthPx) for BOTH the art destination and
// the vector fallback, so art and fallback cannot drift apart. Traffic bodies
// carry `horizontal` + `direction` (axis facings, 0/90/180/270); service bodies
// and drive bodies carry `angle` in radians (any heading). paintAABB() takes
// either and returns the world-space box that the rotated paint actually covers.
//
// WHAT IS DELIBERATELY ABSENT
// Types with no shipped vehicle art (spray-box, creepy-van, bicycle, ebike,
// pedicab, moto) get NO entry: paintSize() returns null and the caller falls
// back to vehicleSize(), so a bicycle stays a 24x8 px bicycle instead of being
// inflated to a car on a guess. vehicle_cps_van (160x56) ships and is bound to
// nothing — it is dark with a magenta stripe, which reads as spray-box
// (#e927a9) rather than the pale creepy-van (#f1f0d8), so the mapping is left
// for the art lane to decide instead of being invented here.
//
// Dependency-free by design: no engine import, no cycle with v-entities.js.

export const PAINT_PX_PER_M = 32; // docs/WORLD-SCALE.md
export const LABEL_GAP_PX = 10;   // traffic name plate clearance above the paint
export const SERVICE_LABEL_GAP_PX = 14; // service name plate clearance
export const SHADOW_DROP_PX = 4;  // contact shadow sits this far below the pivot
export const SHADOW_FILL = 'rgba(0,0,0,0.30)';

const box = (lengthPx, widthPx, art, extra) => Object.freeze({ lengthPx, widthPx, art, ...extra });

// Traffic: the ambient deal. Sizes are the shipped PNGs, not a style choice.
export const TRAFFIC_PAINT = Object.freeze({
  car: box(150, 56, 'sedan'),
  taxi: box(150, 56, 'taxi'),
  cybertruck: box(150, 56, 'cybertruck'),
  transport: box(185, 56, 'moving_truck'),
  ups: box(160, 56, 'delivery_van'),
  fedex: box(160, 56, 'delivery_van'),
  amazon: box(160, 56, 'delivery_van'),
  'canada-post': box(160, 56, 'delivery_van'),
  bus: box(220, 96, 'bus_day', { nightArt: 'bus_night' }),
});

// Transit: the scheduled deck's own art. The renderer draws rects today; these
// are the files it would have to hit, at their shipped size.
export const TRANSIT_PAINT = Object.freeze({
  bus: box(220, 96, 'bus_day', { nightArt: 'bus_night' }),
  skytrain: box(200, 64, 'skytrain_car'),
});

// Service: the responding fleet (police/ambulance/fire/garbage/engineering/
// sweeper). Same rule as traffic — the shipped file, at its own size.
export const SERVICE_PAINT = Object.freeze({
  police: box(150, 56, 'cop_car_vpd'),
  ambulance: box(170, 56, 'ambulance'),
  fire: box(180, 56, 'fire_truck'),
  garbage: box(175, 56, 'garbage_truck'),
  engineering: box(150, 56, 'engineering_truck'),
  sweeper: box(150, 56, 'street_sweeper'),
});

export const PAINT_TABLES = Object.freeze({
  traffic: TRAFFIC_PAINT,
  transit: TRANSIT_PAINT,
  service: SERVICE_PAINT,
});

// The paint box for a type, or null when nothing ships for it — null means
// "paint at the physics box", which is the caller's vehicleSize() fallback.
export function paintSize(domain, type) {
  const entry = PAINT_TABLES[domain]?.[type];
  return entry ?? null;
}

// The generated-art file name for a type (assets.js keys it `vehicle:<name>`).
export function paintArt(domain, type, { night = false } = {}) {
  const entry = paintSize(domain, type);
  if (!entry) return null;
  return night && entry.nightArt ? entry.nightArt : entry.art;
}

// The local, pivot-centred rect both the art destination and the fallback fill.
export function localRect(size) {
  const s = size ?? { lengthPx: 0, widthPx: 0 };
  return { x: -s.lengthPx / 2, y: -s.widthPx / 2, width: s.lengthPx, height: s.widthPx };
}

// Unit heading in world space. Traffic deals axis-aligned facings; service and
// drive bodies carry a radian angle. Traffic records also carry a vestigial
// `angle: 0`, so `horizontal` wins whenever it is a real boolean.
export function headingVector(body = {}) {
  if (typeof body.horizontal === 'boolean') {
    const dir = body.direction < 0 ? -1 : 1;
    return body.horizontal ? { x: dir, y: 0 } : { x: 0, y: dir };
  }
  const angle = Number.isFinite(body.angle) ? body.angle : 0;
  return { x: Math.cos(angle), y: Math.sin(angle) };
}

// The four world corners of the painted box, same maths as the drive layer's
// corner test (gta2-drive.js:70) so paint and physics agree about orientation.
export function paintCorners(body = {}, size) {
  const s = size || { lengthPx: body.lengthPx ?? 0, widthPx: body.widthPx ?? 0 };
  const h = headingVector(body);
  const px = -h.y;
  const py = h.x;
  const hl = s.lengthPx / 2;
  const hw = s.widthPx / 2;
  const ox = body.x ?? 0;
  const oy = body.y ?? 0;
  return [[hl, hw], [hl, -hw], [-hl, -hw], [-hl, hw]]
    .map(([a, b]) => [ox + h.x * a + px * b, oy + h.y * a + py * b]);
}

// World-space axis-aligned box the paint actually covers, any heading.
export function paintAABB(body = {}, size) {
  const pts = paintCorners(body, size);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

// A name plate belongs ABOVE the painted rectangle, not above the hitbox: at
// art scale the old `- widthPx / 2 - 10` anchor landed inside a vertical body.
export function labelAnchorY(body = {}, size, gap = LABEL_GAP_PX) {
  return paintAABB(body, size).y - gap;
}

// The ground shadow the painted rectangle casts: same footprint, dropped below
// the pivot so it reads as pavement contact rather than a second body.
export function shadowRect(body = {}, size, drop = SHADOW_DROP_PX) {
  const a = paintAABB(body, size);
  return { x: a.x, y: a.y + drop, width: a.width, height: a.height, fill: SHADOW_FILL };
}

// How far the paint sticks out past the box you can actually bump into.
export function overhangPx(hitbox = {}, paint) {
  const p = paint ?? { lengthPx: hitbox.lengthPx ?? 0, widthPx: hitbox.widthPx ?? 0 };
  return {
    along: ((p.lengthPx ?? 0) - (hitbox.lengthPx ?? 0)) / 2,
    across: ((p.widthPx ?? 0) - (hitbox.widthPx ?? 0)) / 2,
  };
}

export function paintExtentPx(...domains) {
  let maxLengthPx = 0;
  let maxWidthPx = 0;
  for (const domain of domains.length ? domains : ['traffic', 'service']) {
    for (const entry of Object.values(PAINT_TABLES[domain] ?? {})) {
      maxLengthPx = Math.max(maxLengthPx, entry.lengthPx);
      maxWidthPx = Math.max(maxWidthPx, entry.widthPx);
    }
  }
  return { maxLengthPx, maxWidthPx };
}

// What drawWorld's viewport margin has to be so a body is never culled while
// part of its paint, its name plate or its shadow is still on screen.
export function cullPadPx(...domains) {
  const { maxLengthPx } = paintExtentPx(...domains);
  return maxLengthPx / 2 + LABEL_GAP_PX + SHADOW_DROP_PX;
}

export const TrafficPaint = {
  PAINT_PX_PER_M,
  LABEL_GAP_PX,
  SERVICE_LABEL_GAP_PX,
  SHADOW_DROP_PX,
  SHADOW_FILL,
  tables: PAINT_TABLES,
  TRAFFIC_PAINT,
  TRANSIT_PAINT,
  SERVICE_PAINT,
  paintSize,
  paintArt,
  localRect,
  headingVector,
  paintCorners,
  paintAABB,
  labelAnchorY,
  shadowRect,
  overhangPx,
  paintExtentPx,
  cullPadPx,
};

export default TrafficPaint;
