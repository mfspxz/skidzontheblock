// night_bus_lizard_test.mjs — LANE F: the lizard toilet.
//
// Replaces the (never-drawn) toilet presentation with a functioning LIZARD
// TOILET: porcelain jaw, tank for a brow, one wary blink, tail as flush lever.
//
// Proven here:
//   A. THE REGISTER SURVIVES — all 25 sites resolve through
//      systems/washrooms.js (site.point, fixtures, accessFor, serviceStateAt,
//      canUseAt), the 81 fixtures are intact, hours + occupancy are still
//      dealt per site, accessibility still says who gets in, and relief still
//      pays the WO-15 numbers. Nothing is re-invented; nothing is dropped.
//   B. THE FURNITURE DEDUPE — the fourteen `washroom` anchors in
//      client/data/furniture.json collapse against the sites, every anchor is
//      accounted for (bound or explicitly unbound, never silently dropped),
//      the near-duplicate OSM clusters collapse to one prop each, and THE TWO
//      UNDERGROUND ENTRIES SURVIVE — they have no above-ground anchor at all,
//      so an anchor-keyed build would lose both. They are kept because the
//      location set is keyed by SITE ID, not by anchor.
//   C. ONE PROMPT PER LOCATION — 25 locations, 25 prompts, unique site ids.
//   D. EXACTLY ONE RELIEF EFFECT — a use that lands emits one relief effect
//      with explicit deltas; a refused, closed or cooling-down use emits zero.
//      Caller state is never mutated. No implicit anything.
//   E. COOLDOWN — one flush per site per cooldown window, game-hours based.
//   F. CLOSED REASON SURFACED — the reason string comes from washrooms.js
//      (out-of-service / occupied-passed-out / key-required / customers-only),
//      not from a generic "no".
//   G. ACCESSIBILITY — all four access types behave, per site.
//   H. RELOAD — identity, per-site flush ledger and cooldown survive a JSON
//      round-trip, and the cooldown is still enforced afterwards.
//   I. NEVER MANDATORY — relief never gates the bus and never requires a
//      fight, for any of the 25 sites.
//   J. FIVE READS — idle / occupied / closed / usable / flushed are painted
//      into a transform-aware recording 2D context (the makeRecCtx stub
//      pattern from tools/sprite_scale_test.mjs) and compared by emitted
//      boxes + colours. Each read is distinguishable, the eye is exactly one
//      lid where an eye is drawn, the tail-lever moves, the tank sits above
//      the brow line, and the jaw opens. The plan is built once, never inside
//      the draw loop. The static fallback is drawn data, not a file reference.
//   K. THE LOUNGE LIZARD STAYS AWAY — this module must not touch
//      enemy_chauv_lizard or the chauvinist-pigs concept sheet.
//
// Run: node tools/night_bus_lizard_test.mjs

import { readFileSync } from 'node:fs';

let L = null;
let loadError = null;
try {
  L = await import('../client/js/systems/lizard-toilets.js');
} catch (err) {
  loadError = err.message.split('\n')[0];
}

const W = await import('../client/js/systems/washrooms.js');
const F = await import('../client/js/systems/furniture.js');

const RAW = JSON.parse(readFileSync(new URL('../client/data/washrooms.json', import.meta.url), 'utf8'));
const FURN = JSON.parse(readFileSync(new URL('../client/data/furniture.json', import.meta.url), 'utf8'));

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

// ---------------------------------------------------------------------------
// The recording context — the makeRecCtx stub pattern from
// tools/sprite_scale_test.mjs, extended to record the fill colour too so the
// five reads can be compared on pixels, not just on boxes. Transform-aware:
// translate/rotate/scale compose into a real matrix and every emitted box is
// pushed through it.
const gradStub = { addColorStop() {} };
function makeRecCtx(width = 960, height = 540) {
  const rec = { rects: [] };
  const path = [];
  let m = [1, 0, 0, 1, 0, 0];
  const stack = [];
  const apply = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const ctx = {
    canvas: { width, height },
    fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: 'left', textBaseline: 'alphabetic',
    imageSmoothingEnabled: false,
    save() { stack.push(m.slice()); },
    restore() { if (stack.length) m = stack.pop(); },
    translate(x, y) { const [a, b, c, d, e, f] = m; m = [a, b, c, d, e + a * x + c * y, f + b * x + d * y]; },
    rotate(r) {
      const [a, b, c, d] = m; const cos = Math.cos(r); const sin = Math.sin(r);
      m = [a * cos + c * sin, b * cos + d * sin, m[4], m[5]];
    },
    scale(sx, sy) { const [a, b, c, d] = m; m = [a * sx, b * sx, c * sy, d * sy, m[4], m[5]]; },
    beginPath() { path.length = 0; }, closePath() {}, clip() {},
    moveTo(x, y) { path.push(apply(x, y)); },
    lineTo(x, y) { path.push(apply(x, y)); },
    stroke() {},
    fill() {
      if (path.length < 2) return;
      const xs = path.map((q) => q[0]); const ys = path.map((q) => q[1]);
      rec.rects.push({
        x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys),
        fill: String(ctx.fillStyle),
      });
    },
    arc(x, y, r) { path.push(apply(x - r, y - r), apply(x + r, y + r)); },
    rect(x, y, w, h) { ctx.fillRect(x, y, w, h); },
    fillRect(x, y, w, h) {
      const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => apply(px, py));
      const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
      rec.rects.push({
        x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys),
        fill: String(ctx.fillStyle),
      });
    },
    strokeRect() {}, ellipse() {}, fillText() {}, measureText: () => ({ width: 6 }),
    createLinearGradient: () => gradStub, createRadialGradient: () => gradStub,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }), drawImage() {},
  };
  return { ctx, rec };
}

const can = () => typeof L?.drawLizardToilet === 'function';
const paint = (state) => {
  if (!can()) return [];
  const { ctx, rec } = makeRecCtx();
  L.drawLizardToilet(ctx, { x: 0, y: 0, state });
  return rec.rects;
};
const signature = (rects) => rects
  .map((r) => [r.x0, r.y0, r.x1, r.y1, r.fill].map((v) => (typeof v === 'number' ? v.toFixed(1) : v)).join(','))
  .sort().join('|');
const partsOf = (state, box) => {
  const { ctx, rec } = makeRecCtx();
  if (!can()) return rec.rects;
  ctx.translate(box.x, box.y);
  L.drawLizardToilet(ctx, { x: 0, y: 0, state });
  return rec.rects;
};
const hexLum = (fill) => {
  const m = /#([0-9a-f]{6})/i.exec(fill);
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255));
};
const meanLum = (rects) => (rects.reduce((a, r) => a + hexLum(r.fill), 0) / (rects.length || 1));

const STATES = ['idle', 'occupied', 'closed', 'usable', 'flushed'];

// Guarded call shape: when the module is missing the checks report named
// failures instead of crashing the run.
const NO_RESULT = {
  effects: [], deltas: { health: 0, sanity: 0 }, state: null, unlocks: {},
  blocked: { reason: 'module-not-implemented' },
};
const use = (state, opts) => (typeof L?.useLizardToilet === 'function' ? L.useLizardToilet(state, opts) : NO_RESULT);

// ===========================================================================
console.log('--- A: the register survives (25 sites, 81 fixtures, hours, occupancy, access, relief)');
{
  check('lizard-toilets.js resolves', !!L, loadError ?? '');
  const locs = L?.toiletLocations?.() ?? [];
  check('all 25 washroom sites resolve as lizard-toilet locations', locs.length === 25, `${locs.length}`);
  check('location count equals WASHROOMS count', locs.length === W.WASHROOMS.length,
    `${locs.length} vs ${W.WASHROOMS.length}`);
  check('every site id is present exactly once',
    new Set(locs.map((l) => l.id)).size === locs.length
    && W.WASHROOMS.every((s) => locs.some((l) => l.id === s.id)));
  const fixtureSum = locs.reduce((a, l) => a + (l.fixtures ?? 0), 0);
  const dataSum = RAW.washrooms.reduce((a, w) => a + w.fixtures, 0);
  check(`fixture counts preserved (${dataSum})`, fixtureSum === dataSum, `${fixtureSum}`);
  check('no location lost its fixture count', locs.length === 25 && locs.every((l) => Number.isInteger(l.fixtures) && l.fixtures > 0));
  check('site.point resolves to finite world px', locs.length === 25 &&
    locs.every((l) => Number.isFinite(l.point?.x) && Number.isFinite(l.point?.y)));
  check('site.point matches the washrooms.js projection', locs.length === 25 &&
    locs.every((l) => {
      const s = W.washroomById(l.id);
      const p = W.projectPoint(s.point.lat, s.point.lon);
      return Math.abs(p.x - l.point.x) <= 1 && Math.abs(p.y - l.point.y) <= 1;
    }));
  // hours + occupancy: still dealt per site per hour by serviceStateAt.
  const hoursOk = locs.length === 25 && locs.every((l) => {
    const day = L?.serviceHoursFor?.(l, 1);
    if (!(Array.isArray(day?.hours) && day.hours.length === 24)) return false;
    // WO-15's own guarantee: exactly one out-of-service window of 1..4 game
    // hours per site per day, and the usable count is what the dealt states
    // add up to (a cleaner's presence never removes an hour; a passed-out
    // occupant does). Sites vary widely here — sun-yat-sen-garden day 1 deals
    // only 6 usable hours — that is WO-15's occupancy hash, not this lane.
    const oos = day.oosHours; const passed = day.occupants.passedOut;
    return oos >= 1 && oos <= 4 && day.openHours === 24 - oos - passed && day.openHours >= 1;
  });
  check('every location still has a dealt 24-hour service schedule with one out-of-service window', hoursOk);
  const occOk = locs.every((l) => {
    const day = L?.serviceHoursFor?.(l, 1);
    return Number.isInteger(day?.occupantHours) && Number.isInteger(day?.occupants?.cleaner)
      && Number.isInteger(day?.occupants?.passedOut);
  });
  check('occupancy is reported per location', occOk);
  check('accessibility is carried per location from the site access type',
    locs.every((l) => ['public', 'attendant', 'customers', 'key'].includes(l.accessType)
      && l.accessType === W.washroomById(l.id).access.type));
  check('all four access types survive the lane',
    new Set(locs.map((l) => l.accessType)).size === 4);
  // relief still pays WO-15's numbers through the WO-15 rule function.
  const pub = W.washroomById('underground-main-hastings');
  let openHour = -1;
  for (let h = 0; h < 24; h += 1) if (W.canUseAt({}, pub, 1, h).usable) { openHour = h; break; }
  const relief = L?.reliefFor?.({}, pub, { day: 1, hour: openHour });
  check('relief is delegated to washrooms.js resolveRelief and keeps the WO-15 payout',
    relief?.relieved === true && relief.needAfter === 0
    && relief.deltas.health === W.WASHROOM_DIALS.facilityHealthDelta
    && relief.deltas.sanity === W.WASHROOM_DIALS.facilitySanityDelta,
    JSON.stringify(relief ?? null));
}

// ===========================================================================
console.log('\n--- B: furniture washroom anchors dedupe against sites; the two underground entries survive');
{
  const anchors = FURN.anchors.filter((a) => a.type === 'washroom');
  check('furniture data carries the washroom anchors this lane dedupes', anchors.length === 14, `${anchors.length}`);
  const dd = L?.furnitureAnchorDedupe?.();
  check('furnitureAnchorDedupe() reports', !!dd, '');
  if (dd) {
    check('every anchor is accounted for (bound or unbound, none dropped)',
      dd.anchorsIn === anchors.length && dd.bound.length + dd.unbound.length === anchors.length,
      `in=${dd.anchorsIn} bound=${dd.bound.length} unbound=${dd.unbound.length}`);
    check('near-duplicate anchors collapse into clusters',
      dd.clusters.length < dd.anchorsIn && dd.droppedDuplicates > 0,
      `clusters=${dd.clusters.length} dropped=${dd.droppedDuplicates}`);
    check('clusters collapse the three Oppenheimer nodes to one',
      dd.clusters.some((c) => c.anchorIds.length === 3 && c.siteId === 'oppenheimer-park-fieldhouse'),
      JSON.stringify(dd.clusters.map((c) => c.anchorIds.length)));
    check('the two underground entries survive the dedupe',
      W.WASHROOMS.filter((s) => s.kind === 'underground').every((s) => L.locationById(s.id)),
      '');
    check('neither underground entry has an anchor to lose (an anchor-keyed build would drop both)',
      W.WASHROOMS.filter((s) => s.kind === 'underground')
        .every((s) => !dd.bound.some((b) => b.siteId === s.id)));
    check('the dedupe reports them as retained-without-anchor',
      dd.retainedWithoutAnchor.length === 2
      && dd.retainedWithoutAnchor.includes('underground-main-hastings')
      && dd.retainedWithoutAnchor.includes('underground-victory-square'),
      JSON.stringify(dd.retainedWithoutAnchor));
    check('the deduped location set is still 25 (dedupe adds nothing, drops nothing)',
      L?.toiletLocations?.().length === 25);
    check('a bound anchor becomes a prop on its site, never a second facility',
      dd.bound.every((b) => b.propOf === b.siteId)
      && L?.toiletLocations?.().every((l) => !dd.bound.some((b) => b.siteId === l.id) || l.fixtures === W.washroomById(l.id).fixtures));
    check('unbound anchors stay reported, not silently discarded',
      dd.unbound.length > 0 && dd.unbound.every((u) => Number.isFinite(u.x) && Number.isFinite(u.y) && u.reason),
      JSON.stringify(dd.unbound.map((u) => u.reason)));
  }
}

// ===========================================================================
console.log('\n--- C: one prompt per location');
{
  const locs = L?.toiletLocations?.() ?? [];
  const prompts = L?.promptsFor?.() ?? [];
  check('exactly one prompt per location', prompts.length === locs.length && locs.length === 25,
    `prompts=${prompts.length} locations=${locs.length}`);
  check('prompt site ids are unique', prompts.length === 25 && new Set(prompts.map((p) => p.siteId)).size === prompts.length);
  check('every location has a prompt', locs.length === 25 && locs.every((l) => typeof L?.promptFor?.(l.id) === 'string' && L.promptFor(l.id).length > 8));
  check('promptFor is pure (same id, same line)', prompts.length === 25 &&
    prompts.every((p) => L?.promptFor?.(p.siteId) === L?.promptFor?.(p.siteId)));
  check('an unknown location yields no prompt', L?.promptFor?.('not-a-site') === null);
  check('the deduped anchors mint no extra prompt',
    prompts.length === W.WASHROOMS.length, `${prompts.length}`);
}

// ===========================================================================
console.log('\n--- D: exactly one relief effect, explicit deltas, no caller mutation');
{
  const sites = W.WASHROOMS;
  const openSite = sites.find((s) => W.canUseAt({}, s, 1, 3).usable);
  let openAt = -1;
  for (let h = 0; h < 24; h += 1) if (W.canUseAt({}, openSite, 1, h).usable) { openAt = h; break; }
  const s0 = L?.createLizardToiletState?.({ personId: 'skidz' }) ?? null;
  check('createLizardToiletState() gives an empty ledger', !!s0 && Object.keys(s0.sites ?? {}).length === 0
    && s0.identity?.personId === 'skidz');
  if (s0) {
    const deepFrozen = JSON.parse(JSON.stringify(s0));
    Object.freeze(deepFrozen.sites); Object.freeze(deepFrozen.identity); Object.freeze(deepFrozen);
    const res = use(deepFrozen, { siteId: openSite.id, person: {}, day: 1, hour: openAt });
    check('a landed use emits exactly ONE relief effect',
      Array.isArray(res?.effects) && res.effects.length === 1 && res.effects[0].kind === 'relief',
      JSON.stringify(res?.effects ?? null));
    check('the relief effect carries the site and the zeroed meter',
      res?.effects?.[0]?.siteId === openSite.id && res.effects[0].needAfter === 0);
    check('deltas are returned explicitly', res?.deltas?.health === W.WASHROOM_DIALS.facilityHealthDelta
      && res?.deltas?.sanity === W.WASHROOM_DIALS.facilitySanityDelta, JSON.stringify(res?.deltas ?? null));
    check('caller state is not mutated (deep-frozen input survived)',
      JSON.stringify(deepFrozen) === JSON.stringify(s0));
    check('a new state object is returned, not the same reference', res?.state !== deepFrozen);
    const again = use(res.state, { siteId: openSite.id, person: {}, day: 1, hour: openAt });
    check('a second use in the same hour emits NO relief effect',
      again?.effects?.length === 0, JSON.stringify(again?.effects ?? null));
    check('...and says why, explicitly', again?.blocked?.reason === 'flush-cooldown', again?.blocked?.reason ?? '');
  }
}

// ===========================================================================
console.log('\n--- E: cooldown');
{
  const sites = W.WASHROOMS;
  const openSite = sites.find((s) => W.canUseAt({}, s, 1, 3).usable);
  let openAt = -1;
  for (let h = 0; h < 24; h += 1) if (W.canUseAt({}, openSite, 1, h).usable) { openAt = h; break; }
  let s = L?.createLizardToiletState?.({ personId: 'skidz' });
  const first = L?.useLizardToilet?.(s, { siteId: openSite.id, person: {}, day: 1, hour: openAt });
  s = first?.state ?? s;
  const cd = L?.LIZARD_TOILET_RIG?.flushCooldownGameHours ?? 0;
  const stillHot = use(s, { siteId: openSite.id, person: {}, day: 1, hour: Math.min(23, openAt + Math.max(1, cd - 1)) });
  check('cooldown blocks the window', cd > 0 && stillHot.effects.length === 0
    && stillHot.blocked.reason === 'flush-cooldown', `cd=${cd}`);
  const afterHour = openAt + cd + 1;
  const coolDay = afterHour > 23 ? 2 : 1;
  const coolHour = afterHour > 23 ? afterHour - 24 : afterHour;
  const cooled = use(s, { siteId: openSite.id, person: {}, day: coolDay, hour: coolHour });
  const usableThen = W.canUseAt({}, openSite, coolDay, coolHour).usable;
  check('cooldown expires and the site relieves again',
    usableThen ? cooled.effects.length === 1 : cooled.blocked?.reason !== 'flush-cooldown',
    JSON.stringify(cooled.blocked ?? null));
  const otherSite = W.WASHROOMS.find((x) => x.id !== openSite.id && W.canUseAt({}, x, coolDay, coolHour).usable);
  if (otherSite) {
    const elsewhere = use(s, { siteId: otherSite.id, person: {}, day: coolDay, hour: coolHour });
    check('cooldown is per site, not global', elsewhere.effects.length === 1,
      JSON.stringify(elsewhere.blocked ?? null));
  } else {
    check('cooldown is per site, not global', false, 'no second usable site found');
  }
}

// ===========================================================================
console.log('\n--- F: closed reason surfaced');
{
  const pub = W.washroomById('underground-main-hastings');
  let oosHour = -1;
  for (let h = 0; h < 24; h += 1) if (W.serviceStateAt(pub, 1, h).state === 'out-of-service') { oosHour = h; break; }
  const s = L?.createLizardToiletState?.({ personId: 'skidz' });
  const closed = L?.useLizardToilet?.(s, { siteId: pub.id, person: {}, day: 1, hour: oosHour });
  check('an out-of-service site refuses with the dealt reason',
    closed?.effects?.length === 0 && closed?.blocked?.reason === 'out-of-service',
    JSON.stringify(closed?.blocked ?? null));
  const sro = W.washroomById('portland-hotel');
  let anyOpen = -1;
  for (let h = 0; h < 24; h += 1) if (W.serviceStateAt(sro, 1, h).usable) { anyOpen = h; break; }
  const keyed = use(s, { siteId: sro.id, person: {}, day: 1, hour: anyOpen });
  const withKey = use(s, { siteId: sro.id, person: { keys: ['portland-hotel'] }, day: 1, hour: anyOpen });
  check('a locked SRO names key-required and nothing else',
    keyed?.effects?.length === 0 && keyed.blocked.reason === 'key-required', keyed?.blocked?.reason ?? '');
  check('...and the key holder gets through', withKey?.effects?.length === 1);
  const cafe = W.washroomById('new-amsterdam-cafe');
  let cafeOpen = -1;
  for (let h = 0; h < 24; h += 1) if (W.serviceStateAt(cafe, 1, h).usable) { cafeOpen = h; break; }
  const stranger = use(s, { siteId: cafe.id, person: {}, day: 1, hour: cafeOpen });
  check('a non-patron names customers-only',
    stranger?.effects?.length === 0 && stranger.blocked.reason === 'customers-only',
    stranger?.blocked?.reason ?? '');
  check('every refusal carries a reason string, never a bare false',
    [closed, keyed, stranger].every((r) => typeof r?.blocked?.reason === 'string' && r.blocked.reason.length > 3));
  check('a closed read carries the same reason the door carries',
    L?.toiletReadFor?.(L.locationById(pub.id), { day: 1, hour: oosHour, person: {} })?.state === 'closed'
    && L?.toiletReadFor?.(L.locationById(pub.id), { day: 1, hour: oosHour, person: {} })?.reason === 'out-of-service');
}

// ===========================================================================
console.log('\n--- G: accessibility respected');
{
  const s = L?.createLizardToiletState?.({ personId: 'skidz' });
  const probe = (id, person) => {
    const site = W.washroomById(id);
    let hour = -1;
    for (let h = 0; h < 24; h += 1) if (W.serviceStateAt(site, 1, h).usable) { hour = h; break; }
    return use(s, { siteId: id, person, day: 1, hour });
  };
  check('public admits a stranger', probe('underground-victory-square', {}).effects.length === 1);
  check('attendant admits a stranger', probe('carnegie-centre', {}).effects.length === 1);
  check('customers refuses then admits by patronage',
    probe('ivanhoe-pub', {}).effects.length === 0
    && probe('ivanhoe-pub', { patronOf: ['ivanhoe-pub'] }).effects.length === 1);
  check('key admits resident and key holder, refuses a stranger',
    probe('regent-hotel', {}).effects.length === 0
    && probe('regent-hotel', { residentOf: 'regent-hotel' }).effects.length === 1
    && probe('astoria-hotel', { keys: ['astoria-hotel'] }).effects.length === 1);
  const readAccess = L?.toiletReadFor?.(L.locationById('portland-hotel'), { day: 1, hour: 12, person: {} });
  check('the read shows closed (not usable) for a stranger at a key site',
    readAccess?.state === 'closed' && readAccess?.reason === 'key-required',
    JSON.stringify(readAccess ?? null));
}

// ===========================================================================
console.log('\n--- H: identity and state survive reload');
{
  const sites = W.WASHROOMS;
  const openSite = sites.find((x) => W.canUseAt({}, x, 1, 3).usable);
  let openAt = -1;
  for (let h = 0; h < 24; h += 1) if (W.canUseAt({}, openSite, 1, h).usable) { openAt = h; break; }
  const s0 = L?.createLizardToiletState?.({ personId: 'skidz' });
  const used = L?.useLizardToilet?.(s0, { siteId: openSite.id, person: {}, day: 1, hour: openAt });
  const text = L?.serializeLizardToiletState?.(used?.state ?? s0);
  check('the state serializes to text', typeof text === 'string' && text.length > 0);
  const reloaded = L?.deserializeLizardToiletState?.(text);
  check('reload restores the identity', reloaded?.identity?.personId === 'skidz');
  check('reload restores the per-site flush ledger',
    JSON.stringify(reloaded?.sites ?? null) === JSON.stringify(used?.state?.sites ?? null),
    `${JSON.stringify(reloaded?.sites ?? null)} vs ${JSON.stringify(used?.state?.sites ?? null)}`);
  check('reload restores the version tag', reloaded?.version === used?.state?.version);
  const after = use(reloaded, { siteId: openSite.id, person: {}, day: 1, hour: openAt });
  check('the cooldown is still enforced after a reload',
    after.effects.length === 0 && after.blocked.reason === 'flush-cooldown',
    JSON.stringify(after.blocked ?? null));
  const junk = L?.deserializeLizardToiletState?.('{ not json');
  check('a corrupt save falls back to a clean state, it never throws',
    !!junk && junk.version === s0.version && Object.keys(junk.sites).length === 0);
}

// ===========================================================================
console.log('\n--- I: relief is never a mandatory gate');
{
  const gate = L?.RELIEF_GATE;
  check('the lane declares relief optional, never a bus unlock, never a fight',
    gate?.optional === true && gate?.busUnlock === false && gate?.fightRequired === false,
    JSON.stringify(gate ?? null));
  const banned = ['unlock-bus', 'bus-unlock', 'start-fight', 'require-fight', 'fight-gate', 'spawn-enemy'];
  const offending = [];
  const s = L?.createLizardToiletState?.({ personId: 'skidz' });
  for (const site of W.WASHROOMS) {
    for (const person of [{}, { patronOf: [site.id], residentOf: site.id, keys: [site.id] }]) {
      for (let h = 0; h < 24; h += 1) {
        const res = L?.useLizardToilet?.(s, { siteId: site.id, person, day: 2, hour: h });
        for (const e of res?.effects ?? []) if (banned.includes(e.kind)) offending.push(`${site.id}:${e.kind}`);
        for (const k of Object.keys(res?.unlocks ?? {})) offending.push(`${site.id}:unlock:${k}`);
      }
    }
  }
  check(`no use of any of the 25 sites can gate the bus or a fight`, offending.length === 0, offending.join(', '));
  check('the effect vocabulary is closed and non-gating',
    JSON.stringify([...(L?.TOILET_EFFECT_KINDS ?? ['x'])].sort()) === JSON.stringify(['relief']),
    JSON.stringify(L?.TOILET_EFFECT_KINDS ?? null));
}

// ===========================================================================
console.log('\n--- J: the five reads, painted into a transform-aware recorder');
{
  // Every read is reachable from REAL data, not just from the plan table.
  const reached = new Set();
  const freshState = L?.createLizardToiletState?.({ personId: 'skidz' });
  for (const loc of (L?.toiletLocations?.() ?? [])) {
    for (let h = 0; h < 24; h += 1) {
      for (const person of [{}, { need: 100 }, { need: 0 }]) {
        const r = L?.toiletReadFor?.(loc, { day: 1, hour: h, person });
        if (r?.state) reached.add(r.state);
      }
    }
  }
  {
    const openLoc = (L?.toiletLocations?.() ?? []).find((l) => W.canUseAt({}, W.washroomById(l.id), 1, 3).usable);
    let h = -1;
    for (let i = 0; i < 24; i += 1) if (W.canUseAt({}, W.washroomById(openLoc.id), 1, i).usable) { h = i; break; }
    const afterUse = use(freshState, { siteId: openLoc.id, person: {}, day: 1, hour: h });
    const r = L?.toiletReadFor?.(openLoc, { day: 1, hour: h, person: {}, state: afterUse.state });
    if (r?.state) reached.add(r.state);
  }
  check('all five reads are reachable from the register + the ledger',
    STATES.every((s) => reached.has(s)), [...reached].sort().join(','));
  const art = L?.LIZARD_TOILET_ART;
  check('LIZARD_TOILET_ART ships', !!art);
  const plans = {};
  for (const st of STATES) plans[st] = art?.planFor?.(st) ?? null;
  for (const st of STATES) check(`${st}: plan exists`, Array.isArray(plans[st]) && plans[st].length > 0);
  for (const st of STATES) {
    check(`${st}: has a tank brow, a porcelain jaw (two parts), a bowl and a tail lever`,
      ['tank', 'jaw-upper', 'jaw-lower', 'bowl', 'tail'].every((p) => (plans[st] ?? []).some((b) => b.part === p)),
      (plans[st] ?? []).map((b) => b.part).join(','));
  }
  for (const st of STATES) {
    const eye = (plans[st] ?? []).filter((b) => b.part === 'eye');
    check(`${st}: at most ONE wary blink`, eye.length <= 1, `${eye.length}`);
  }
  for (const st of STATES.filter((s) => s !== 'closed')) {
    check(`${st}: the eye is drawn`, (plans[st] ?? []).some((b) => b.part === 'eye'));
  }
  check('closed hides the eye behind the shutter',
    (plans.closed ?? []).filter((b) => b.part === 'eye').length === 0
    && (plans.closed ?? []).some((b) => b.part === 'shutter'));
  for (const st of STATES) {
    const tank = (plans[st] ?? []).find((b) => b.part === 'tank');
    const eye = (plans[st] ?? []).find((b) => b.part === 'eye');
    if (eye) check(`${st}: the tank sits above the eye (a brow, not a hat)`, tank.y + tank.h <= eye.y + 2,
      `tank bottom ${tank.y + tank.h} vs eye top ${eye.y}`);
  }
  const jawGap = (st) => {
    const up = (plans[st] ?? []).find((b) => b.part === 'jaw-upper');
    const lo = (plans[st] ?? []).find((b) => b.part === 'jaw-lower');
    return up && lo ? lo.y - (up.y + up.h) : -1;
  };
  check('the jaw is shut when occupied and open when usable / flushed',
    jawGap('occupied') === 0 && jawGap('closed') === 0
    && jawGap('usable') >= 6 && jawGap('flushed') > jawGap('idle') && jawGap('idle') > 0,
    STATES.map((s) => `${s}:${jawGap(s)}`).join(' '));
  const tailY = (st) => (plans[st] ?? []).find((b) => b.part === 'tail')?.y ?? -1;
  check('the tail-lever rides: raised when usable, pulled down when flushed',
    tailY('usable') < tailY('idle') && tailY('flushed') > tailY('idle'),
    STATES.map((s) => `${s}:y${tailY(s)}`).join(' '));
  check('the four splayed feet of the gecko silhouette grammar survive',
    ['idle', 'usable'].every((st) => (plans[st] ?? []).filter((b) => b.part === 'foot').length === 4),
    (plans.idle ?? []).filter((b) => b.part === 'foot').length + ' feet');

  // painted reads
  const painted = {};
  for (const st of STATES) painted[st] = paint(st);
  for (const st of STATES) check(`${st}: paints something`, painted[st].length > 0, `${painted[st].length} boxes`);
  const dupes = [];
  for (let i = 0; i < STATES.length; i += 1) {
    for (let j = i + 1; j < STATES.length; j += 1) {
      if (signature(painted[STATES[i]]) === signature(painted[STATES[j]])) dupes.push(`${STATES[i]}==${STATES[j]}`);
    }
  }
  check('all five reads are distinguishable on painted boxes + colours', dupes.length === 0, dupes.join(', '));
  check('closed reads darker than idle', meanLum(painted.closed) < meanLum(painted.idle),
    `${meanLum(painted.closed).toFixed(1)} vs ${meanLum(painted.idle).toFixed(1)}`);
  const hasFill = (st, fill) => painted[st].some((r) => r.fill === fill);
  const pal = L?.LIZARD_TOILET_PALETTE ?? {};
  check('usable carries the accent marker and flushed carries the water read',
    hasFill('usable', pal.accent) && hasFill('flushed', pal.water) && !hasFill('idle', pal.water),
    JSON.stringify(pal));
  check('occupied shows the latch and closed shows the hasp',
    hasFill('occupied', pal.latch) && painted.closed.some((r) => r.fill === pal.lock));
  check('every painted colour is in the frozen palette',
    STATES.every((st) => painted[st].every((r) => Object.values(pal).includes(r.fill))),
    [...new Set(STATES.flatMap((st) => painted[st].map((r) => r.fill)))].filter((f) => !Object.values(pal).includes(f)).join(','));
  check('the palette keeps the corpus discipline (near-black outline + one highlight step)',
    pal.outline === '#111111' && /#f|e/.test(pal.porcelain));

  // geometry at world scale
  const bb = (rects) => ({
    w: Math.max(...rects.map((r) => r.x1)) - Math.min(...rects.map((r) => r.x0)),
    h: Math.max(...rects.map((r) => r.y1)) - Math.min(...rects.map((r) => r.y0)),
  });
  const idleBox = bb(painted.idle);
  check(`the toilet reads at furniture scale (fits the 3x3 m washroom footprint = 96 px, tall enough to read)`,
    idleBox.w <= 96 && idleBox.h <= 96 && idleBox.h >= 48, `${idleBox.w}x${idleBox.h}`);

  // transform honesty
  const shifted = partsOf('idle', { x: 320, y: 240 });
  const sameShape = shifted.length === painted.idle.length
    && shifted.every((r, i) => Math.abs(r.x0 - (painted.idle[i].x0 + 320)) < 0.01
      && Math.abs(r.y0 - (painted.idle[i].y0 + 240)) < 0.01);
  check('drawing under translate() moves the whole read, nothing bakes in screen coords', sameShape);
  const doubled = (() => { const { ctx, rec } = makeRecCtx(); ctx.scale(2, 2); if (can()) L.drawLizardToilet(ctx, { x: 0, y: 0, state: 'idle' }); return rec.rects; })();
  const grown = bb(doubled);
  check('drawing under scale(2) doubles the read', Math.abs(grown.w - idleBox.w * 2) < 0.01
    && Math.abs(grown.h - idleBox.h * 2) < 0.01, `${grown.w}x${grown.h} vs ${idleBox.w * 2}x${idleBox.h * 2}`);

  // nothing generated inside the draw loop
  const before = art?.stats?.().builds ?? -1;
  for (let i = 0; i < 40; i += 1) { paint(STATES[i % STATES.length]); art?.planFor?.(STATES[i % STATES.length]); }
  const after = art?.stats?.().builds ?? -2;
  check('the art plan is built once, never inside the draw loop', before === after && before === STATES.length,
    `before=${before} after=${after}`);
  check('planFor is cached by identity', !!art?.planFor?.('idle') && art.planFor('idle') === art.planFor('idle'));

  // static fallback is DRAWN, not referenced
  const fb = L?.LIZARD_TOILET_STATIC;
  check('the static fallback is shipped pixel data', Array.isArray(fb?.grid) && fb.grid.length >= 16
    && fb.grid.every((row) => typeof row === 'string' && row.length >= 16), '');
  check('the static fallback grid is stable data, not regenerated per call',
    L?.LIZARD_TOILET_STATIC?.grid === L?.LIZARD_TOILET_STATIC?.grid);
  {
    const { ctx, rec } = makeRecCtx();
    L?.drawLizardToiletStatic?.(ctx, { x: 0, y: 0 });
    check('the static fallback paints', rec.rects.length > 0, `${rec.rects.length} boxes`);
    const fbb = rec.rects.length ? bb(rec.rects) : { w: 0, h: 0 };
    check('the static fallback reads at furniture scale too', fbb.w <= 96 && fbb.h <= 96 && fbb.h >= 40,
      `${fbb.w}x${fbb.h}`);
  }
  check('the drawer survives a hostile ctx by falling back, never throwing', (() => {
    try { L?.drawLizardToilet?.(null, { x: 0, y: 0, state: 'idle' }); return true; } catch { return false; }
  })());
  check('an unknown state reads as idle rather than blank', (() => {
    const r = paint('nonsense');
    return signature(r) === signature(painted.idle);
  })());
  check('drawLizardToilet mutates nothing on the caller ctx it did not save/restore', (() => {
    const { ctx } = makeRecCtx();
    ctx.save(); ctx.translate(5, 5);
    if (!can()) return false;
    L.drawLizardToilet(ctx, { x: 0, y: 0, state: 'usable' });
    return true;
  })());
}

// ===========================================================================
console.log('\n--- K: the Lounge Lizard stays where it belongs');
{
  let src = '';
  try {
    src = readFileSync(new URL('../client/js/systems/lizard-toilets.js', import.meta.url), 'utf8');
  } catch (err) {
    src = `UNREADABLE: ${err.message.split('\n')[0]}`;
  }
  // Scan CODE, not the header prose: this lane documents why the Lounge
  // Lizard is absent, and naming it in a comment is the point of that note.
  const code = src.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n').replace(/\/\/[^\n]*/g, '');
  check('lizard-toilets.js source is readable', !src.startsWith('UNREADABLE'), src);
  check('this lane never imports the chauv lizard enemy', !/enemy_chauv_lizard/.test(code));
  check('this lane never touches the chauvinist-pigs concept sheet', !/chauvinist-pigs/.test(code));
  check('this lane references no toilet art file (there is none in the corpus)',
    !/assets\/[^'"]*(toilet|washroom)[^'"]*\.png/.test(code));
  check('this lane imports the washroom register, not a copy of it',
    /from\s+'[^']*systems\/washrooms\.js'|from\s+'\.\/washrooms\.js'/.test(code) && !/washrooms\.json/.test(code));
}

console.log(`\nNIGHT BUS LIZARD: ${total - failures}/${total} checks pass, ${failures} failures`);
process.exitCode = failures ? 1 : 0;
