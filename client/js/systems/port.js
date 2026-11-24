// The Port of Vancouver (WO-5) — the set piece north of the
// block: Crab Park, the little dock at the foot of Main, and
// the container yard in all its glory, compressed by the twin
// into the band between Powell and the water (the same crop
// the map already makes at its south edge; WO-2 owns any true
// extension). Geography follows the real shore west → east:
// Crab Park, the dock, then the port. The rail strip runs
// along the yard's south edge where the tracks really run.
//
// THE CANS ARE THE JOKE. There are no sea cans. The yard holds
// day-seeded piles of smuggled nightmare — seacan-shaped piles
// of generally rectangular nope — dealt fresh every in-game
// day from a finite bag (CHANCE DOCTRINE: composition public,
// draw without replacement, same date = same field), and the
// gantry cranes rearrange them on their cycles, receipted.
//
// SLEEPING AT THE PORT: the yard spot deals its hazard from
// the same doctrine — a finite bag, face-up composition, one
// card per night from the night's own seed. Some cards are
// quiet. Some are the port pigs. Some are a drug box with a
// ship waiting. Outcomes land in stain.js's death-cause
// vocabulary ('shipped', 'crushed') with ui.js epitaphs.
//
// Dials live in PORT_DIALS (config, not constants).

import { DTES_DATA } from '../dtes-places.js';
import { createSeededRng } from '../sleep.js';

// --- projection (map.js's own math, from the same meta) -----------------
const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

function projectLon(lon) { return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER; }
function projectLat(lat) { return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER; }

// Metres → world px at the compiled frame (v13 integration:
// every px offset below was authored at the old 8 px/m frame
// and read ¼-size in metres after the life-size migration —
// docs/WORLD-SCALE.md flags this file by name. The dial names
// keep their Px suffix; the VALUES are now stated in metres
// and resolved here, so the next rescale cannot shrink them
// silently again.)
const M = (metres) => Math.round(metres * PIXELS_PER_METER);

export const PORT_DIALS = {
  // The shore, as latitudes the projection turns into ground.
  shoreLat: 49.28430,        // the waterline: north of it, the inlet
  promenadeLat: 49.28408,    // the shore path's south edge
  parkSouthLat: 49.28388,    // Crab Park's south edge
  yardSouthLat: 49.28362,    // the yard's south edge (rail strip below)
  precinctSouthLat: 49.28357, // the rail strip's south edge
  // The pile field inside the yard fence.
  fieldMarginPx: M(11.25),   // fence-to-first-pile breathing room
  fieldMarginYPx: M(5),
  slotWidthPx: M(40),        // one pile's footprint — a pile, not a can
  slotHeightPx: M(16.25),
  slotGapPx: M(5.5),
  slotGapYPx: M(2.75),
  emptySlotCards: 14,        // 'bare asphalt' cards in the field bag
  // Cranes.
  craneCount: 2,
  craneSpeedPxPerSec: M(6.875), // a gantry crane is not in a hurry
  craneLiftSec: 2.5,         // hook down, hook up
  craneDropSec: 2.0,
  // Sleeping in the yard: the hazard bag (20 cards). The
  // composition is public — the port is priced before you
  // lie down in it. 5 of 20 cards kill.
  sleepHazardBag: [
    { id: 'quiet', count: 12 },
    { id: 'roust', count: 3 },
    { id: 'drug-box', count: 2 },
    { id: 'sealed', count: 1 },
    { id: 'crane-load', count: 1 },
    { id: 'stowaway', count: 1 },
  ],
};

// --- the piles -------------------------------------------------------------
// Zack's four, verbatim in substance, then the lane's twenty-plus
// more in the same spirit. `mark` is what the pile says on its
// side; the renderer keeps it short and loud.

export const PILE_KINDS = [
  // Zack's list (WO-5, his words).
  { id: 'literal-pills', label: 'Literal Pills', base: '#e8e4f2', accent: '#d94f70', mark: 'PILLS' },
  { id: 'coke-lego', label: 'Lego Bricks That Say Coke', base: '#c0272d', accent: '#ffffff', mark: 'Coke' },
  { id: 'breaking-bad-ads', label: 'Giant Breaking Bad Advertisements', base: '#1d3b1d', accent: '#7ac74f', mark: 'HEISENBERG' },
  { id: 'mattress-king', label: 'Mattress King Billboards', base: '#5b2a86', accent: '#ffd94f', mark: 'HUMAN! TRAFFI-KING!' },
  // The lane's more, same spirit.
  { id: 'centipede-hotrods', label: 'Centipede Hot Rods (Do Not Open)', base: '#7a4a21', accent: '#e07b39', mark: 'VROOM?' },
  { id: 'ivory-rods', label: 'Elephant Ivory, Carved Into Bespoke Giant Sounding Rods', base: '#efe9dc', accent: '#b8a888', mark: 'BESPOKE' },
  { id: 'monkey-brains', label: 'Monkey Brains (Chilled)', base: '#8a8f6a', accent: '#c9d1a5', mark: 'KEEP COLD' },
  { id: 'fake-stanley-cups', label: 'Counterfeit Stanley Cups', base: '#c0c6cc', accent: '#8a929a', mark: 'STANLEE' },
  { id: 'catalytic-converters', label: 'Stolen Catalytic Converters', base: '#6a6f75', accent: '#d9a441', mark: 'NO VIN' },
  { id: 'baby-formula', label: 'Black-Market Baby Formula', base: '#f2e3c9', accent: '#7a9cc4', mark: 'FORMULA' },
  { id: 'vape-juice', label: 'Unlabelled Vape Juice, 55 Gallon Drums', base: '#3f7a6a', accent: '#a5d1c4', mark: 'MYSTERY' },
  { id: 'tube-men', label: 'Wacky Waving Inflatable Tube Men (Flat-Pack)', base: '#d94f4f', accent: '#ffd94f', mark: 'WAVY' },
  { id: 'live-eels', label: 'Live Eels (Leaking)', base: '#2e4a3a', accent: '#7ac74f', mark: 'EELS' },
  { id: 'taxidermy-unicorns', label: 'Taxidermy Unicorns', base: '#e5c9e8', accent: '#ffffff', mark: '1 OF 1' },
  { id: 'lawn-darts', label: 'Banned Lawn Darts', base: '#b8452e', accent: '#ffd94f', mark: 'JARTS' },
  { id: 'cane-sugar', label: 'Pure Cane Sugar (Wink)', base: '#f5f0e6', accent: '#c9b896', mark: 'SUGAR ;)' },
  { id: 'knockoff-labubus', label: 'Knockoff Labubus', base: '#c98aa6', accent: '#7a4a5e', mark: 'LABUBU?' },
  { id: 'roomba-parts', label: 'Feral Roomba Parts', base: '#4a4f55', accent: '#9aa2ab', mark: 'IT BITES' },
  { id: 'used-coffins', label: 'Discount Coffins (Slightly Used)', base: '#4a3626', accent: '#8a6a4a', mark: 'AS IS' },
  { id: 'ghost-guns', label: 'Ghost Guns (Assembly Required)', base: '#33373c', accent: '#c94f4f', mark: 'NO SERIAL' },
  { id: 'sasquatch-costumes', label: 'Romantic Sasquatch Costumes', base: '#6a4a2e', accent: '#d98ab0', mark: 'XXXL FUR' },
  { id: 'expired-epipens', label: 'Expired EpiPens', base: '#e8b13c', accent: '#c0272d', mark: 'EXPIRED' },
  { id: 'beanie-babies', label: 'Beanie Babies (Tag Protected, Do Not Remove)', base: '#7a6ac9', accent: '#ffd94f', mark: 'TY 4EVER' },
  { id: 'church-bells', label: 'Stolen Church Bells', base: '#8a7a3a', accent: '#e8d98a', mark: 'DING' },
  { id: 'raccoon-pelts', label: 'Raccoon Pelts (Still Warm)', base: '#6e625a', accent: '#a89a8e', mark: 'FRESH' },
  { id: 'hot-tubs', label: 'Hot Tubs (Some Questions Asked)', base: '#3a6a8a', accent: '#a5c9d1', mark: 'HOT TUB' },
];

export function pileKind(id) { return PILE_KINDS.find((k) => k.id === id) || null; }

// --- geography -------------------------------------------------------------
// Rects in world px, derived from the real shore: cross-street
// centrelines from the same longitudes map.js projects, bands
// from the latitudes in PORT_DIALS.

const cambieX = projectLon(-123.10984);
const carrallX = projectLon(-123.10415);
const mainX = projectLon(-123.09998);
const clarkX = projectLon(-123.07850);
const WORLD_W = Math.ceil(projectLon(-123.075));

const shoreY = Math.round(projectLat(PORT_DIALS.shoreLat));
const promenadeY = Math.round(projectLat(PORT_DIALS.promenadeLat));
const parkSouthY = Math.round(projectLat(PORT_DIALS.parkSouthLat));
const yardSouthY = Math.round(projectLat(PORT_DIALS.yardSouthLat));
const precinctSouthY = Math.round(projectLat(PORT_DIALS.precinctSouthLat));

export const PORT_GEO = {
  // The inlet: the whole north edge of the twin is water.
  water: { x: 0, y: 0, width: WORLD_W, height: shoreY },
  // The shore path, Cambie to Clark.
  promenade: { x: Math.round(cambieX) - M(25), y: shoreY, width: Math.round(clarkX - cambieX) + M(50), height: promenadeY - shoreY },
  // Crab Park: west of Main, the real park's twin.
  crabPark: { x: Math.round(carrallX) - M(20), y: promenadeY, width: Math.round(mainX - carrallX) + M(8.75), height: parkSouthY - promenadeY },
  // The cute little dock: at the foot of Main, over the water,
  // between Crab Park (west) and the port (east).
  dock: { x: Math.round(mainX) - M(8.75), y: 0, width: M(17.5), height: shoreY + M(16.25) },
  // The yard: east of Main to Clark, fence to rail strip.
  yard: { x: Math.round(mainX) + M(13.75), y: promenadeY, width: Math.round(clarkX - mainX) - M(26.25), height: yardSouthY - promenadeY },
  // The rail strip along the yard's south edge.
  railStrip: { x: Math.round(cambieX) - M(25), y: yardSouthY, width: Math.round(clarkX - cambieX) + M(50), height: precinctSouthY - yardSouthY },
  // The shore corridor: Main Street's roadway from the rail
  // strip to the shore path. One real footprint (Mission
  // House) swallows the whole roadway here in the twin's
  // data — an arterial is not a building, so on this strip
  // the street wins (map.js carves it after the re-fill).
  shoreCorridor: { x: Math.round(mainX) - M(5), y: promenadeY, width: M(10), height: (Math.round(projectLat(49.28333)) - M(4)) - promenadeY },
  mainX: Math.round(mainX),
  powellNorthY: Math.round(projectLat(49.28333)) - M(4), // Powell's north kerb
};

// The yard sleep spot stands among the piles, west end.
export const PORT_SPOT = {
  id: 'spot-port-yard',
  x: PORT_GEO.yard.x + M(87.5),
  y: PORT_GEO.yard.y + PORT_GEO.yard.height - M(26.25),
  label: 'Behind the piles at the port',
};

// --- the dealt field ---------------------------------------------------------
// Slots are the yard's grid. The field is dealt from a finite
// bag — one card per pile kind, plus the empty-asphalt cards —
// shuffled with the date's seed and drawn without replacement,
// so a day's yard is a hand the composition dealt, face-up.

export function portSlots(dials = PORT_DIALS) {
  const { yard } = PORT_GEO;
  const stepX = dials.slotWidthPx + dials.slotGapPx;
  const stepY = dials.slotHeightPx + dials.slotGapYPx;
  const cols = Math.max(1, Math.floor((yard.width - dials.fieldMarginPx * 2 + dials.slotGapPx) / stepX));
  const rows = Math.max(1, Math.floor((yard.height - dials.fieldMarginYPx * 2 + dials.slotGapYPx) / stepY));
  const slots = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      slots.push({
        index: slots.length, col, row,
        x: yard.x + dials.fieldMarginPx + col * stepX,
        y: yard.y + dials.fieldMarginYPx + row * stepY,
        width: dials.slotWidthPx, height: dials.slotHeightPx,
      });
    }
  }
  return slots;
}

// The yard fence encloses a few real warehouse footprints (the
// Alexander row pokes into the twin's yard band): buildings
// keep their ground. The caller passes slotBlocked(slot) — the
// loop's is Map.isSolid-backed — and blocked slots are simply
// not yard: no piles dealt there, no crane drops there.
export function dealPortField(dateKey, dials = PORT_DIALS, slotBlocked = null) {
  const rng = createSeededRng(`port-field:${dateKey}`);
  const bag = [
    ...PILE_KINDS.map((k) => k.id),
    ...Array.from({ length: dials.emptySlotCards }, () => null),
  ];
  // Shuffle the bag, then deal it across the open slots in
  // order, reshuffling a fresh bag when it runs out — the
  // composition per bag is fixed and public; the day picks
  // the order.
  const slots = portSlots(dials);
  const blockedSlots = slotBlocked ? slots.filter((s) => slotBlocked(s)).map((s) => s.index) : [];
  const blocked = new Set(blockedSlots);
  const piles = [];
  let deck = shuffledCopy(bag, rng);
  for (const slot of slots) {
    if (blocked.has(slot.index)) continue;
    if (!deck.length) deck = shuffledCopy(bag, rng);
    const kindId = deck.pop();
    if (kindId) {
      piles.push({
        id: `pile-${dateKey}-${slot.index}`,
        kindId, slot: slot.index,
        liftedBy: null,
      });
    }
  }
  return { dateKey, slots, piles, blockedSlots };
}

function shuffledCopy(bag, rng) {
  const b = bag.slice();
  for (let i = b.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

// --- cranes ------------------------------------------------------------------
// Two gantry cranes work the field. A crane's cycle: seek a
// pile, lift it, carry it to a dealt empty slot, drop it, and
// the relocation lands in state.events as a receipt. Motion
// is plain dt integration at the dial speed — deterministic
// for a fixed dt sequence, rng drawn only at decision points
// from the state's own seeded stream.

export function createPortState({ dateKey, dials = PORT_DIALS, slotBlocked = null } = {}) {
  const field = dealPortField(dateKey, dials, slotBlocked);
  const rng = createSeededRng(`port-cranes:${dateKey}`);
  const midY = PORT_GEO.yard.y + PORT_GEO.yard.height / 2;
  const cranes = [];
  for (let i = 0; i < dials.craneCount; i += 1) {
    cranes.push({
      id: `crane-${i + 1}`,
      x: PORT_GEO.yard.x + PORT_GEO.yard.width * (i + 1) / (dials.craneCount + 1),
      y: midY,
      phase: 'seek',       // seek → lift → carry → drop → seek
      timer: 0,
      targetPileId: null,
      targetSlot: null,
      carrying: null,
    });
  }
  return {
    dateKey, dials, field, cranes,
    rng,
    elapsedSec: 0,
    events: [],            // receipts: {type:'relocate', ...}
  };
}

function slotByIndex(state, index) { return state.field.slots[index] || null; }
function pileById(state, id) { return state.field.piles.find((p) => p.id === id) || null; }

function pickTargetPile(state, crane) {
  const free = state.field.piles.filter((p) => !p.liftedBy && p.id !== crane.carrying);
  if (!free.length) return null;
  return free[Math.floor(state.rng() * free.length)];
}

function pickEmptySlot(state) {
  const taken = new Set(state.field.piles.map((p) => p.slot));
  const blocked = new Set(state.field.blockedSlots || []);
  const empty = state.field.slots.filter((s) => !taken.has(s.index) && !blocked.has(s.index));
  if (!empty.length) return null;
  return empty[Math.floor(state.rng() * empty.length)];
}

function moveToward(crane, tx, ty, dt, speed) {
  const dx = tx - crane.x;
  const dy = ty - crane.y;
  const dist = Math.hypot(dx, dy);
  const step = speed * dt;
  if (dist <= step || dist === 0) { crane.x = tx; crane.y = ty; return true; }
  crane.x += dx / dist * step;
  crane.y += dy / dist * step;
  return false;
}

export function updatePort(state, dtSec) {
  if (!state || !(dtSec > 0)) return state;
  state.elapsedSec += dtSec;
  const { dials } = state;
  for (const crane of state.cranes) {
    if (crane.phase === 'seek') {
      if (!crane.targetPileId) {
        const pile = pickTargetPile(state, crane);
        if (!pile) continue;
        crane.targetPileId = pile.id;
      }
      const pile = pileById(state, crane.targetPileId);
      if (!pile || pile.liftedBy) { crane.targetPileId = null; continue; }
      const slot = slotByIndex(state, pile.slot);
      if (moveToward(crane, slot.x + slot.width / 2, slot.y + slot.height / 2, dtSec, dials.craneSpeedPxPerSec)) {
        crane.phase = 'lift';
        crane.timer = dials.craneLiftSec;
      }
    } else if (crane.phase === 'lift') {
      crane.timer -= dtSec;
      if (crane.timer <= 0) {
        const pile = pileById(state, crane.targetPileId);
        if (pile) {
          pile.liftedBy = crane.id;
          crane.carrying = pile.id;
          const dest = pickEmptySlot(state);
          crane.targetSlot = dest ? dest.index : pile.slot;
        }
        crane.phase = 'carry';
      }
    } else if (crane.phase === 'carry') {
      const slot = slotByIndex(state, crane.targetSlot);
      if (!slot) { crane.phase = 'seek'; continue; }
      if (moveToward(crane, slot.x + slot.width / 2, slot.y + slot.height / 2, dtSec, dials.craneSpeedPxPerSec)) {
        crane.phase = 'drop';
        crane.timer = dials.craneDropSec;
      }
      const pile = pileById(state, crane.carrying);
      if (pile) { /* the pile rides under the trolley — drawn at the crane */ }
    } else if (crane.phase === 'drop') {
      crane.timer -= dtSec;
      if (crane.timer <= 0) {
        const pile = pileById(state, crane.carrying);
        if (pile) {
          const from = pile.slot;
          pile.slot = crane.targetSlot;
          pile.liftedBy = null;
          state.events.push({
            type: 'relocate', craneId: crane.id, pileId: pile.id,
            kindId: pile.kindId, from, to: pile.slot,
            atSec: Math.round(state.elapsedSec * 1000) / 1000,
          });
        }
        crane.carrying = null;
        crane.targetPileId = null;
        crane.targetSlot = null;
        crane.phase = 'seek';
      }
    }
  }
  return state;
}

// --- sleeping at the port ------------------------------------------------------
// One card from the hazard bag, dealt from the night's seed —
// the same seed replays the same card. The bag's composition
// (PORT_DIALS.sleepHazardBag) is the price list, public
// before anyone lies down.

export const PORT_SLEEP_OUTCOMES = {
  quiet: { card: 'quiet', death: false, movedOn: false, cause: null, text: 'The port let you sleep. The cranes worked around you.' },
  roust: { card: 'roust', death: false, movedOn: true, cause: null, text: 'Port pigs rousted you out of the yard before dawn. The piles saw nothing.' },
  'drug-box': { card: 'drug-box', death: true, movedOn: false, cause: 'shipped', text: 'They folded you into a drug box, and the box went on a ship.' },
  sealed: { card: 'sealed', death: true, movedOn: false, cause: 'shipped', text: 'Sealed in a can with the eels. The can had a number. You were the number.' },
  'crane-load': { card: 'crane-load', death: true, movedOn: false, cause: 'crushed', text: 'The night crane stacked a pile where you were sleeping.' },
  stowaway: { card: 'stowaway', death: true, movedOn: false, cause: 'shipped', text: 'You woke up as cargo, somewhere past the horizon. You did not wake up.' },
};

export function dealPortSleepCard(seed, dials = PORT_DIALS) {
  const rng = createSeededRng(`port-sleep:${seed}`);
  const bag = [];
  for (const e of dials.sleepHazardBag) for (let i = 0; i < e.count; i += 1) bag.push(e.id);
  const deck = shuffledCopy(bag, rng);
  const cardId = deck.pop();
  return { ...PORT_SLEEP_OUTCOMES[cardId], bagSize: bag.length };
}

// --- rendering -------------------------------------------------------------------
// Plain canvas, camera-offset like the rest of main.js's world
// passes. Ground pass paints the shore over the twin's blank
// north band; cranes draw after the player (they go OVER
// things); lights draw after the night overlay (the port's
// lights are on all the time).

function rect(ctx, camera, r, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(r.x - camera.x, r.y - camera.y, r.width, r.height);
}

export function drawPortGround(ctx, camera, state) {
  const g = PORT_GEO;
  // Water, with a slow second band so it reads as water.
  rect(ctx, camera, g.water, '#274b63');
  ctx.fillStyle = '#2f5a75';
  for (let x = 0; x < g.water.width; x += 260) {
    ctx.fillRect(x - camera.x + ((x / 260) % 2) * 90, g.water.height - 26 - camera.y, 130, 5);
  }
  // The shore path: a strip along the waterline only — the
  // ground behind it (terminal aprons, warehouse roofs) is
  // the twin's own and keeps its face.
  ctx.fillStyle = '#8a8578';
  ctx.fillRect(g.promenade.x - camera.x, g.promenade.y - camera.y, g.promenade.width, 26);
  ctx.fillStyle = '#c9bd93';
  ctx.fillRect(g.promenade.x - camera.x, g.promenade.y - camera.y + 26, g.promenade.width, 6);
  // Crab Park: green, a path, the beach strip at its north edge.
  rect(ctx, camera, g.crabPark, '#4a7a3f');
  ctx.fillStyle = '#c9bd93';
  ctx.fillRect(g.crabPark.x - camera.x, g.crabPark.y - camera.y, g.crabPark.width, 14);
  ctx.fillStyle = '#5d8a4c';
  ctx.fillRect(g.crabPark.x - camera.x + 30, g.crabPark.y - camera.y + 60, g.crabPark.width - 60, 8);
  // The dock: planks over the water at the foot of Main.
  rect(ctx, camera, g.dock, '#7a6248');
  ctx.fillStyle = '#66503a';
  for (let y = 8; y < g.dock.height; y += 22) ctx.fillRect(g.dock.x - camera.x, g.dock.y + y - camera.y, g.dock.width, 3);
  // The yard: a fence around it, an asphalt pad under every
  // open slot — and nothing painted over the warehouse roofs
  // that stand inside the fence (blocked slots keep the
  // twin's own face; Map.draw already drew them).
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 2;
  ctx.strokeRect(g.yard.x - camera.x, g.yard.y - camera.y, g.yard.width, g.yard.height);
  if (state) {
    const blocked = new Set(state.field.blockedSlots || []);
    for (const slot of state.field.slots) {
      if (blocked.has(slot.index)) continue;
      ctx.fillStyle = '#55565a';
      ctx.fillRect(slot.x - camera.x - 6, slot.y - camera.y - 6, slot.width + 12, slot.height + 12);
    }
  }
  // The rail strip: rails and ties, no fill — the track runs
  // past the warehouses, not over them.
  ctx.fillStyle = '#3a3835';
  for (let x = g.railStrip.x; x < g.railStrip.x + g.railStrip.width; x += 26) {
    ctx.fillRect(x - camera.x, g.railStrip.y - camera.y + 6, 12, g.railStrip.height - 12);
  }
  ctx.fillStyle = '#9aa0a4';
  ctx.fillRect(g.railStrip.x - camera.x, g.railStrip.y - camera.y + 10, g.railStrip.width, 3);
  ctx.fillRect(g.railStrip.x - camera.x, g.railStrip.y - camera.y + g.railStrip.height - 13, g.railStrip.width, 3);
  // Signs: the joke is labelled, like everything on this block.
  ctx.save();
  ctx.fillStyle = '#e8e4c8';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('CRAB PARK', g.crabPark.x + 16 - camera.x, g.crabPark.y + 34 - camera.y);
  ctx.fillText('PORT OF VANCOUVER — AUTHORIZED CARGO ONLY', g.yard.x + 18 - camera.x, g.yard.y + 26 - camera.y);
  ctx.fillStyle = '#ffd94f';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('SLEEPING IN THE YARD IS A SHIPPING DECISION', g.yard.x + 18 - camera.x, g.yard.y + 44 - camera.y);
  ctx.restore();
  // The piles themselves.
  if (state) {
    for (const pile of state.field.piles) {
      if (pile.liftedBy) continue; // airborne piles draw with their crane
      const slot = state.field.slots[pile.slot];
      if (slot) drawPile(ctx, camera, pile, slot.x, slot.y, slot.width, slot.height);
    }
  }
}

function drawPile(ctx, camera, pile, x, y, w, h) {
  const kind = pileKind(pile.kindId);
  if (!kind) return;
  const sx = x - camera.x;
  const sy = y - camera.y;
  ctx.save();
  ctx.fillStyle = kind.base;
  ctx.fillRect(sx, sy, w, h);
  ctx.fillStyle = kind.accent;
  ctx.fillRect(sx, sy, w, 12);
  ctx.fillRect(sx, sy + h - 12, w, 12);
  if (pile.kindId === 'mattress-king') {
    // The billboard: Mattress King is a pimp, and the board
    // says so. A chained figure, drawn as silhouette + links.
    ctx.fillStyle = '#2e1a47';
    ctx.fillRect(sx + 14, sy + 26, w - 28, h - 52);
    ctx.fillStyle = '#ffd94f';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MATTRESS KING', sx + w / 2, sy + 48);
    ctx.font = 'bold 12px monospace';
    ctx.fillText('HUMAN! TRAFFI-KING!', sx + w / 2, sy + h - 30);
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + 30, sy + h - 62);
    ctx.lineTo(sx + 62, sy + h - 62);
    ctx.stroke();
    ctx.fillStyle = '#0f0a1a';
    ctx.fillRect(sx + 58, sy + h - 78, 10, 22); // the chained figure
  } else if (pile.kindId === 'literal-pills') {
    ctx.fillStyle = kind.accent;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(sx + 40 + i * 52, sy + 58 + (i % 2) * 44, 22, 10, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3a3444';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(kind.mark, sx + w / 2, sy + h - 22);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(kind.mark, sx + w / 2, sy + h / 2 + 4);
    ctx.font = '9px monospace';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(kind.label.toUpperCase().slice(0, 44), sx + w / 2, sy + 28);
  }
  ctx.restore();
}

export function drawPortCranes(ctx, camera, state) {
  if (!state) return;
  for (const crane of state.cranes) {
    const { yard } = PORT_GEO;
    const sx = crane.x - camera.x;
    ctx.save();
    // Legs ride the field's north and south rails; the bridge
    // spans them OVER everything under it.
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx, yard.y + 8 - camera.y);
    ctx.lineTo(sx, yard.y + yard.height - 8 - camera.y);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(sx - 6, crane.y - camera.y);
    ctx.lineTo(sx + 6, crane.y - camera.y);
    ctx.stroke();
    // The trolley + hook.
    ctx.fillStyle = '#8a2f2a';
    ctx.fillRect(sx - 12, crane.y - camera.y - 10, 24, 14);
    ctx.strokeStyle = '#22242a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, crane.y - camera.y + 4);
    ctx.lineTo(sx, crane.y - camera.y + 22);
    ctx.stroke();
    // A carried pile rides under the hook.
    if (crane.carrying) {
      const pile = state.field.piles.find((p) => p.id === crane.carrying);
      if (pile) {
        const slot = state.field.slots[pile.slot];
        drawPile(ctx, camera, pile, crane.x - slot.width / 2, crane.y + 22, slot.width, slot.height);
      }
    }
    // Beacon: the port never sleeps, and it blinks about it.
    const on = Math.floor(state.elapsedSec * 1.4 + crane.x) % 2 === 0;
    ctx.fillStyle = on ? '#ff5a4f' : '#7a2a24';
    ctx.beginPath();
    ctx.arc(sx, yard.y + 2 - camera.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Floodlights, drawn after the night overlay in main.js: the
// port's lights are on all the time.
export function drawPortLights(ctx, camera) {
  const g = PORT_GEO;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pools = [];
  for (let x = g.yard.x + 200; x < g.yard.x + g.yard.width; x += 620) {
    pools.push([x, g.yard.y + 90], [x, g.yard.y + g.yard.height - 90]);
  }
  pools.push([g.dock.x + g.dock.width / 2, g.dock.y + 60]);
  pools.push([g.crabPark.x + 120, g.crabPark.y + 90]);
  for (const [x, y] of pools) {
    const grad = ctx.createRadialGradient(x - camera.x, y - camera.y, 4, x - camera.x, y - camera.y, 120);
    grad.addColorStop(0, 'rgba(255, 214, 130, 0.30)');
    grad.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x - camera.x, y - camera.y, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 230, 170, 0.9)';
    ctx.fillRect(x - camera.x - 2, y - camera.y - 2, 4, 4);
  }
  ctx.restore();
}

// Is a world point on port ground (yard, park, dock, shore)?
export function portRegionAt(x, y) {
  const g = PORT_GEO;
  const inRect = (r) => x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;
  if (inRect(g.dock)) return 'dock';
  if (inRect(g.crabPark)) return 'crab-park';
  if (inRect(g.yard)) return 'port-yard';
  if (inRect(g.promenade) || inRect(g.railStrip)) return 'shore';
  if (inRect(g.water)) return 'water';
  return null;
}
