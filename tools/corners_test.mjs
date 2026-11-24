// Headless acceptance test — U-026 CORNER ZONES RUNTIME.
// Package test: load at Main & Hastings, verify zone boundaries
// render with distinct visual styles for merch blanket, Native
// Block, and bench areas. Here: the compiled zones load, zone
// lookup at sample coordinates inside/outside each zone resolves
// deterministically (smallest containing zone wins an overlap),
// and a recording canvas proves each named zone draws its own
// boundary in its own style. Run: node tools/corners_test.mjs
//
// Wave 10 (ZONE-FRAME): the zones were recompiled in the
// PLAYABLE frame (the shipped client's own projection —
// Main × Hastings at px 162586,137111, not the data/world.json
// frame's 7180,2811). Every sample point below is playable
// geography, measured from client/js/map.js; the old points
// landed inside buildings and roadways. See
// receipts/ZONE-FRAME-laneC.md for the per-zone evidence.
import {
  CORNERS_META, CORNER_ZONES, pointInPolygon,
  zoneAt, zonesAt, zoneById, zonesByKind,
  createCornerTracker, drawZone, drawCorners,
} from '../client/js/v1-corners.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// ---------- the compiled zones load ----------
console.log('U-026 corner zones: compiled data');
ok(CORNER_ZONES.length === 6, 'six compiled zones load (U-004 record)');
ok(CORNERS_META.intersection_px.join(',') === '162586,137111', 'Main × Hastings anchor is px 162586,137111 (playable frame)');
ok(CORNERS_META.frame === 'playable', 'the record declares the playable frame');
ok(zonesByKind('merch-blanket').length === 2, 'the merch blanket runs both sides of the corner');
ok(zoneById('native_block')?.kind === 'native-block', 'the Native Block zone is present');
ok(zoneById('benches_south')?.kind === 'benches', 'the bench zone is present');
ok(CORNER_ZONES.every((z) => z.poly.length >= 4 && z.style && z.rules.length > 0),
  'every zone carries its polygon, style, and compiled rules');

// ---------- zone lookup at sample coordinates ----------
console.log('zone lookup: inside / outside / overlap');
const at = (x, y) => zoneAt(x, y)?.id ?? null;
ok(at(164026, 137528) === 'merch_block_south', 'merch blanket centre → merch_block_south');
ok(at(163003, 138712) === 'merch_block_main_east', 'Main east strip below the south block → merch_block_main_east');
ok(at(163295, 136696) === 'native_block', 'Native Block centre → native_block');
ok(at(161628, 137400) === 'benches_south', 'bench row centre → benches_south (smallest zone wins over carnegie_sw)');
ok(at(160257, 138860) === 'carnegie_sw', 'Carnegie quadrant interior → carnegie_sw');
ok(at(160988, 136696) === 'nw_corner', 'NW corner centre → nw_corner');
ok(at(163047, 137336) === 'merch_block_south', 'the corner square (blanket-main-01’s ground) → merch_block_south');
ok(zonesAt(163047, 137336).length === 1, 'the blanket strips share an edge, not an overlap (Wave 10 adjustment 2)');
ok(at(162586, 137111) === null, 'the intersection itself is no corner’s ground → null');
ok(at(165653, 137528) === null, 'east of the merch block → null');
ok(at(0, 0) === null, 'far outside the twin’s corners → null');
{
  const stack = zonesAt(161628, 137400).map((z) => z.id);
  ok(stack.join(',') === 'benches_south,carnegie_sw', 'zonesAt returns the full stack, most specific first');
  const merch = zoneById('merch_block_south');
  ok(pointInPolygon(164026, 137528, merch.poly) && !pointInPolygon(162586, 137111, merch.poly),
    'pointInPolygon agrees with the lookup');
}

// ---------- the tracker reports crossings ----------
console.log('corner tracker');
{
  const tracker = createCornerTracker();
  ok(tracker.current() === null, 'tracker starts on open street');
  const enter = tracker.update(163295, 136696);
  ok(enter.entered?.id === 'native_block' && enter.exited === null, 'walking in reports entered native_block');
  const stay = tracker.update(163455, 136740);
  ok(stay.entered === null && stay.exited === null && stay.zone?.id === 'native_block', 'moving inside the zone reports no crossing');
  const cross = tracker.update(161628, 137400);
  ok(cross.exited?.id === 'native_block' && cross.entered?.id === 'benches_south', 'crossing reports exited + entered');
  const leave = tracker.update(162586, 137111);
  ok(leave.zone === null && leave.exited?.id === 'benches_south', 'stepping into the intersection leaves all zones');
}

// ---------- boundaries render, distinct per zone ----------
console.log('zone boundary rendering');
function recordingCtx() {
  const ops = [];
  const ctx = {
    ops,
    fillStyle: '', strokeStyle: '', lineWidth: 0, font: '', textAlign: '',
    save() { ops.push('save'); },
    restore() { ops.push('restore'); },
    beginPath() { ops.push('beginPath'); },
    moveTo(x, y) { ops.push(`moveTo ${x},${y}`); },
    lineTo(x, y) { ops.push(`lineTo ${x},${y}`); },
    closePath() { ops.push('closePath'); },
    clip() { ops.push('clip'); },
    fill() { ops.push(`fill ${this.fillStyle}`); },
    stroke() { ops.push(`stroke ${this.strokeStyle} w${this.lineWidth}`); },
    fillRect(x, y, w, h) { ops.push(`fillRect ${x},${y},${w},${h} ${this.fillStyle}`); },
    fillText(text, x, y) { ops.push(`fillText "${text}" ${x},${y} ${this.fillStyle}`); },
  };
  return ctx;
}
const streams = {};
for (const id of ['merch_block_south', 'native_block', 'benches_south']) {
  const zone = zoneById(id);
  const ctx = recordingCtx();
  ok(drawZone(ctx, zone) === true, `${id}: boundary draws`);
  const s = ctx.ops.join('\n');
  streams[id] = s;
  ok(s.includes(`moveTo ${zone.poly[0][0]},${zone.poly[0][1]}`), `${id}: the path starts on the compiled polygon`);
  ok(s.includes(`fill ${zone.style.fill}`), `${id}: ground fills with its own style`);
  ok(s.includes(`stroke ${zone.style.edge}`), `${id}: boundary strokes with its own edge colour`);
  ok(s.includes(`fillText "${zone.label.toUpperCase()}"`), `${id}: the zone is labelled`);
}
ok(streams.merch_block_south !== streams.native_block
  && streams.native_block !== streams.benches_south
  && streams.merch_block_south !== streams.benches_south,
  'merch blanket, Native Block, and benches render as three distinct styles');
{
  const kinds = ['merch_block_south', 'native_block', 'benches_south'].map((id) => zoneById(id).style.pattern);
  ok(new Set(kinds).size === 3, `patterns differ per kind (${kinds.join(' / ')})`);
  const ctx = recordingCtx();
  ok(drawCorners(ctx) === 6, 'drawCorners paints all six zones');
  ok(ctx.ops.filter((o) => o.startsWith('fillText')).length === 12, 'every zone is labelled (shadow + face)');
  const culled = recordingCtx();
  ok(drawZone(culled, zoneById('native_block'), { x: 0, y: 0, w: 100, h: 100 }) === false,
    'a zone outside the view is culled, not drawn');
}

console.log(`\ncorners_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
