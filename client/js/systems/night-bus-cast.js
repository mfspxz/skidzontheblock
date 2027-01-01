// night-bus-cast.js — LANE E: the three distinct street encounters.
//
// WHO THEY ARE (fit to local lore first, not to a genre default)
//
//  1. THE ILLUMINAUGHTY — the tinfoil-wearing lizard-suit illuminati.
//     Read from client/assets/enemies/official/pig-powers.png, the panel
//     captioned "INBRO SOCIETY PIG / The Inbro Society (Vancouver
//     Daywalker)": swept white hair, red eyes, pointed ears, white
//     three-piece suit with a gold watch chain, crimson-lined dark cape.
//     The cult grammar comes from hobo-warmage-concept.png: the spoke
//     halo, the cloak hung with moons, stars, bells and dreamcatchers,
//     and the magenta eye sigil tattooed on the forearm. NO tinfoil art
//     exists anywhere in the corpus (the nearest greys are the plain bars
//     of shambhala_chrome_toggle_* and the pale wrapped
//     outfit_body_night_set), so the foil is authored vector detail:
//     hard facets, specular grey, alternating lit and shaded planes so it
//     reads against wet night asphalt. The lizard suit is built from the
//     only literal lizard silhouette in the corpus — the green gecko
//     misfiled as shambhala_icon_recycle: a hood crown with four splayed
//     limb flaps and a tail. He is NOT enemy_chauv_lizard_* (that art is a
//     tan/orange humanoid) and he is NOT the Lounge Lizard, who stays an
//     enemy in systems/pigs.js.
//
//  2. MR POKEY — the giant slime ball virus man. The world's slime image
//     is the cage of glowing purple orbs on the warmage's cart
//     (hobo-warmage-concept.png), and the shipped blob sprites carry the
//     rest: fx_splatter (magenta ball, two drip legs), ui_icon_rep /
//     ui_icon_wanted (two black eyes on a two-lobed body). Silhouette
//     first and clearly larger than the 32 x 48 standard body: a
//     translucent magenta ball, a crown of virus nubs, exactly two drip
//     legs, and a slime trail he leaves behind him.
//
//  3. MR MRSA — infection, as a person. The ambient MRSA mutants near
//     Oppenheimer Park and Piss Alley are a dealt street-life crowd
//     (role/type 'mutant', the sick green #8bd450) and this cast is
//     independent of them: this module never reads or re-deals street
//     life, no persona takes the 'mutant' role, and none of them wears
//     that green. His read is a gaunt, tall figure in a grey rain shell,
//     hood up, masked, a crimson welt map climbing the neck and forearm,
//     one absurdly long grabber arm, and a bucket of drain water at his
//     feet.
//
// WHAT THEY DO — one wet transfer, one shortcut, one rumour of a glowing
// drain, all three on the same block on the same wet hour, and every clue
// grounded in a stop, a service or a sewer link that actually ships:
// the published timetable (the last westbound 19 off Pender at Carrall is
// 01:35, the first eastbound N19 back is 01:46 — eleven real minutes of
// rain), Piss Alley's dealt band behind the Main Street / Hastings
// shelter, and the Hastings storm grate between Abbott and Carrall, which
// drains to the brick side chamber off Carrall & Cordova on the Cordova
// main — the same main the sewers' cryptid evidence puts freshly-drawn
// chalk eye sigils on ("The Robed Ones").
//
// CONTRACT — lane B hands over the encounter record
//   { id, visitId, kind, personaId, createdAt, exitsAt, state, point }
// and this module owns the body, the four facings, the dialogue and the
// state machine (approach, cue, talk, leave, timeout). Everything that
// changes the world comes back as an EXPLICIT DELTA; nothing is mutated
// behind the host's back. There is no generator in here: no random, no
// clock read, no fetch. paintPlan() is pure data — the draw loop is an
// interpreter of it.
//
// Proof suite: tools/night_bus_cast_test.mjs

export const CAST_SCHEMA_VERSION = 1;

/** The five states the work order names, in the order the machine walks them. */
export const NIGHT_BUS_STATES = Object.freeze(['approach', 'cue', 'talk', 'timeout', 'leave']);
export const FACING_ROWS = Object.freeze(['down', 'up', 'left', 'right']);

/** The three encounter kinds lane B deals. */
export const NIGHT_BUS_KINDS = Object.freeze({
  transfer: 'night-bus-transfer',
  shortcut: 'alley-shortcut',
  rumour: 'glowing-drain',
});

/** Surfaces that are allowed to end a conversation. No silent success. */
export const DISMISS_SURFACES = Object.freeze(['keyboard', 'touch', 'controller']);

/**
 * The shipped input.js hands actions with device-specific source strings
 * ('keyboard:Escape', 'canvas:interact', 'pointer:7'), not surface names.
 * This is the one mapping the host needs to feed pressAction/dismiss.
 */
export function surfaceOf(source) {
  const s = String(source || '');
  if (DISMISS_SURFACES.includes(s)) return s;
  if (/^keyboard:/i.test(s)) return 'keyboard';
  if (/^(pointer|canvas|touch|mouse):/i.test(s)) return 'touch';
  if (/^(pad|gamepad|controller|xinput):/i.test(s)) return 'controller';
  return null;
}

/**
 * The action names each surface's dismissal arrives under. These are the
 * shipped input.js action names ('pause' for Escape, 'choice2' for the
 * box's second row, 'finish' for Enter) — a controller binding feeds the
 * SAME contract, so one seam covers three devices.
 */
export const DISMISS_ACTIONS = Object.freeze({
  keyboard: Object.freeze(['pause', 'choice2', 'finish']),
  touch: Object.freeze(['choice2', 'dismiss', 'interact']),
  controller: Object.freeze(['finish', 'choice2', 'cancel', 'b']),
});

/** Dials this lane owns. The host may override any of them. */
export const CAST_DIALS = Object.freeze({
  interactRangePx: 78,        // v1.js INTERACT_RANGE — the loop's own reach
  cueRangePx: 96,             // the earshot the cue fires inside
  dropTalkRangePx: 180,       // walking this far out of a live talk abandons it
  talkTimeoutS: 45,           // an unanswered conversation closes itself
  exitWalkS: 4,               // the departure beat before the body leaves
  tilePx: 32,                 // map.js CONFIG.TILE
  feetOffset: 10,             // RENDERER-SPEC 4.3: population feet at body.y + 10
});

/**
 * The grounding table. Every entry is a fact that already ships, and
 * tools/night_bus_cast_test.mjs re-derives each one from
 * client/data/bus-timetables.json, client/data/sewers.json,
 * client/data/corners.json and map.js NAMED_ALLEYS — so a clue cannot
 * drift into fiction without failing the build.
 */
export const CAST_GROUNDING = Object.freeze({
  night: Object.freeze({
    hour: 1, minute: 35,
    note: 'One wet hour on Hastings, Carrall to Main: the day buses have '
      + 'stopped, the NightBus series has not started, and all three of '
      + 'these stand within two blocks of the same shelter.',
  }),
  stops: Object.freeze([
    Object.freeze({ id: 'hastings-1', simStop: 'Carrall Street / Hastings', name: 'Carrall', route: '20 / 16' }),
    Object.freeze({ id: 'hastings-2', simStop: 'Main Street / Hastings', name: 'Main Street', route: '14 / R5' }),
    Object.freeze({ id: 'hastings-0', simStop: 'Cambie Street / Hastings', name: 'Cambie', route: '14 / R5' }),
  ]),
  // routeId / dir / gtfsStop / minute are read straight out of the
  // imported TransLink feed (client/data/bus-timetables.json).
  services: Object.freeze([
    Object.freeze({ routeId: '19', dir: 'b', gtfsStop: 'Westbound W Pender St @ Carrall St', minute: 95, name: 'Carrall', label: 'last westbound 19, 01:35' }),
    Object.freeze({ routeId: 'N19', dir: 'a', gtfsStop: 'Eastbound E Pender St @ Carrall St', minute: 106, name: 'Nineteen', label: 'first eastbound N19, 01:46' }),
    Object.freeze({ routeId: 'N20', dir: 'a', gtfsStop: 'Eastbound W Hastings St @ Carrall St', minute: 135, name: 'Twenty', label: 'first eastbound N20, 02:15' }),
    Object.freeze({ routeId: 'N8', dir: 'a', gtfsStop: 'Eastbound W Cordova St @ Carrall St', minute: 136, name: 'Cordova', label: 'first eastbound N8 off Cordova, 02:16' }),
  ]),
  sewers: Object.freeze([
    Object.freeze({ id: 'grate-hastings-abbott-carrall', name: 'Abbott', label: 'Storm grate — hastings mid-block Abbott Street–Carrall Street' }),
    Object.freeze({ id: 'chamber-carrall-cordova', name: 'Cordova', label: 'Brick side chamber off Carrall & Cordova' }),
    Object.freeze({ id: 'mh-cordova-carrall', name: 'Carrall', label: 'Manhole — Cordova Street & Carrall Street' }),
  ]),
  alleys: Object.freeze([
    Object.freeze({ id: 'piss-alley', name: 'Piss Alley' }),
  ]),
  zones: Object.freeze([
    Object.freeze({ id: 'benches_south' }),
    Object.freeze({ id: 'carnegie_sw' }),
    Object.freeze({ id: 'merch_block_main_east' }),
  ]),
  // client/data/sewers.json cryptid canon: evidence first, always.
  cryptids: Object.freeze([
    Object.freeze({ id: 'illuminati-cultist', name: 'Robed Ones', evidence: 'Chalk eye sigils on the Cordova main, freshly drawn, still dusty.' }),
    Object.freeze({ id: 'reptilian', name: 'Reptilian', evidence: 'Three-toed prints in the silt, pressed deep, widely spaced.' }),
  ]),
});

// --- palette (the shipped street's own colours, reused where they fit) ---
const INK = '#17151f';
const SHADOW = 'rgba(0,0,0,0.3)';
const PALE_SUIT = '#e8e3d9';      // POPULATION_COLORS.connection — the pale suit
const WAISTCOAT = '#e0dbd1';
const GOLD = '#c9a227';           // POPULATION_COLORS.grandmother — the gold
const CAPE_DARK = '#1d1822';     // near-black: the cape reads as a night hole
const CAPE_CRIMSON = '#8f1d35';
const CAPE_DAMASK = '#b0334f';
const EYE_RED = '#d9273a';
const SKIN = '#e6c9a8';
const FOIL_LIT = ['#f2f6fa', '#d7dde4', '#c8cfd6'];
const FOIL_SHADE = ['#a8b0b8', '#8f96a0', '#707880', '#5a6068'];
const SIGIL_MAGENTA = ['#e927a9', '#ff5fd0', '#b0197f'];   // the warmage's magenta
const SLIME = '#e927a9';          // fx_splatter's magenta
const SLIME_CORE = '#ff6ad5';
const SLIME_DEEP = '#b0197f';
const ORB = '#c98cff';            // the warmage cart's glowing purple orbs
const VIRUS_GREEN = '#a8e05f';    // NOT the ambient mutant green
const SHELL_GREY = ['#98a0a8', '#7d838b', '#5f656d', '#474c54', '#aeb4ba'];
const WELT = ['#c0392b', '#8f1d35', '#d1495b'];
const MASK_WHITE = '#e6e9ec';
const DRAIN_GLOW = '#28d6dc';     // POPULATION_COLORS.outreach — the cyan street mark

function rect(id, group, x, y, w, h, fill, extra = {}) {
  return { id, group, shape: 'rect', x, y, w, h, cx: x + w / 2, cy: y + h / 2, fill, alpha: 1, ...extra };
}
function disc(id, group, cx, cy, r, fill, extra = {}) {
  return { id, group, shape: 'circle', cx, cy, r, fill, alpha: 1, ...extra };
}
function poly(id, group, points, fill, extra = {}) {
  let sx = 0; let sy = 0;
  for (const [px, py] of points) { sx += px; sy += py; }
  return {
    id, group, shape: 'poly', points,
    cx: sx / points.length, cy: sy / points.length, fill, alpha: 1, ...extra,
  };
}

// =========================================================================
// 1. THE ILLUMINAUGHTY
// =========================================================================
// Body-local frame: (0,0) is the body point, feet at +10, crown at -46.
function paintIlluminaughty(facing, t, st) {
  const back = facing === 'up';
  const side = facing === 'left' ? -1 : 1;          // 'down'/'up' read square-on
  const swing = Math.sin(t * 2.4) * 2.2;            // the charms' idle tell
  const parts = [];

  parts.push(rect('shadow', 'ground', -13, 8, 26, 4, SHADOW));

  // the white suit, legs first (the Inbro Society three-piece)
  parts.push(rect('leg-near', 'suit', -8, -8, 7, 18, PALE_SUIT));
  parts.push(rect('leg-far', 'suit', 1, -8, 7, 18, WAISTCOAT));
  parts.push(rect('shoe-near', 'suit', -9, 6, 9, 5, INK));
  parts.push(rect('shoe-far', 'suit', 1, 6, 9, 5, INK));

  // the cape: dark outside, crimson lining, damask ticks on the lining
  parts.push(poly('cape-body', 'cape', [
    [-19, -30], [19, -30], [16, 6], [-16, 6],
  ], CAPE_DARK));
  parts.push(poly('cape-lining-near', 'cape', [
    [-19, -30], [-11, -28], [-13, 5], [-19, 6],
  ], CAPE_CRIMSON));
  parts.push(poly('cape-lining-far', 'cape', [
    [19, -30], [11, -28], [13, 5], [19, 6],
  ], CAPE_CRIMSON));
  parts.push(rect('damask-1', 'cape', -16, -18, 3, 3, CAPE_DAMASK));
  parts.push(rect('damask-2', 'cape', 13, -12, 3, 3, CAPE_DAMASK));
  parts.push(rect('damask-3', 'cape', -15, -4, 3, 3, CAPE_DAMASK));

  // torso: waistcoat, three gold buttons, the watch chain
  parts.push(rect('torso', 'suit', -10, -28, 20, 21, back ? WAISTCOAT : PALE_SUIT));
  if (!back) {
    parts.push(rect('button-1', 'suit', -1, -24, 2, 2, GOLD));
    parts.push(rect('button-2', 'suit', -1, -19, 2, 2, GOLD));
    parts.push(rect('button-3', 'suit', -1, -14, 2, 2, GOLD));
    parts.push(poly('watch-chain', 'suit', [[-6, -16], [-2, -12], [3, -13], [6, -17]], GOLD));
  }

  // arms: the sigil arm is the asymmetric one, so it flips with the facing
  parts.push(poly('arm-far', 'arm', [
    [side * -13, -26], [side * -10, -26], [side * -11, -10], [side * -14, -10],
  ], WAISTCOAT));
  parts.push(poly('arm-near', 'arm', [
    [side * 10, -26], [side * 13, -26], [side * 14, -10], [side * 11, -10],
  ], PALE_SUIT, { asymmetric: true }));
  parts.push(poly('glove', 'suit', [[side * 11, -11], [side * 15, -11], [side * 15, -7], [side * 11, -7]], PALE_SUIT, { asymmetric: true }));
  // the magenta eye sigil, tattooed on the forearm (hobo-warmage board)
  parts.push(poly('sigil-eye', 'sigil', [
    [side * 11, -22], [side * 14, -20], [side * 11, -18], [side * 12, -20],
  ], SIGIL_MAGENTA[0], { asymmetric: true }));
  parts.push(rect('sigil-ray', 'sigil', side * 11 - 1, -24, 2, 2, SIGIL_MAGENTA[1], { asymmetric: true }));
  parts.push(rect('sigil-ray-2', 'sigil', side * 12 - 1, -16, 2, 2, SIGIL_MAGENTA[2], { asymmetric: true }));

  // head: pointed ears, swept white hair, red eyes
  parts.push(rect('neck', 'head', -3, -31, 6, 4, SKIN));
  parts.push(rect('head', 'head', -7, -43, 14, 13, SKIN));
  parts.push(poly('ear-near', 'head', [[7, -43], [11, -47], [8, -39]], SKIN, { asymmetric: true }));
  parts.push(poly('ear-far', 'head', [[-7, -43], [-11, -47], [-8, -39]], SKIN, { asymmetric: true }));
  parts.push(poly('hair-sweep', 'head', [[-8, -43], [0, -49], [9, -44], [6, -40], [-6, -40]], PALE_SUIT));
  if (!back) {
    parts.push(rect('eye-left', 'face', -5, -39, 3, 2, EYE_RED));
    parts.push(rect('eye-right', 'face', 2, -39, 3, 2, EYE_RED));
    parts.push(rect('mouth', 'face', -3, -34, 6, 1, CAPE_DAMASK));
  }

  // THE TINFOIL — authored: a crinkled collar of hard facets around the
  // neck, alternating lit and shaded planes so it catches the streetlight.
  const facets = [
    [[-14, -33], [-9, -37], [-8, -31], [-13, -29], FOIL_LIT[0]],
    [[-9, -37], [-3, -39], [-3, -32], [-8, -31], FOIL_SHADE[0]],
    [[-3, -39], [3, -39], [3, -32], [-3, -32], FOIL_LIT[1]],
    [[3, -39], [9, -37], [8, -31], [3, -32], FOIL_SHADE[1]],
    [[9, -37], [14, -33], [13, -29], [8, -31], FOIL_LIT[2]],
    [[-13, -29], [-8, -31], [-9, -26], [-14, -26], FOIL_SHADE[2]],
    [[8, -31], [13, -29], [14, -26], [9, -26], FOIL_SHADE[3]],
    [[-8, -31], [8, -31], [6, -28], [-6, -28], FOIL_LIT[0]],
    [[-6, -46], [0, -50], [5, -46], [2, -44], [-3, -44], FOIL_SHADE[1]],
  ];
  // each entry is its own quad/pentagon of foil followed by its fill
  facets.forEach((f, i) => parts.push(poly(`foil-${i}`, 'tinfoil', f.slice(0, f.length - 1), f[f.length - 1])));

  // THE LIZARD SUIT — the gecko silhouette of shambhala_icon_recycle cut
  // into foil: a hood crown with four splayed limb flaps and a tail.
  parts.push(poly('lizard-hood-crown', 'lizard-suit', [[-8, -46], [0, -52], [8, -46], [4, -44], [-4, -44]], FOIL_LIT[1]));
  parts.push(poly('lizard-flap-nw', 'lizard-suit', [[-8, -46], [-15, -50], [-12, -44], [-7, -43]], FOIL_SHADE[0]));
  parts.push(poly('lizard-flap-ne', 'lizard-suit', [[8, -46], [15, -50], [12, -44], [7, -43]], FOIL_SHADE[1]));
  parts.push(poly('lizard-flap-sw', 'lizard-suit', [[-12, -33], [-18, -30], [-13, -27]], FOIL_LIT[2]));
  parts.push(poly('lizard-flap-se', 'lizard-suit', [[12, -33], [18, -30], [13, -27]], FOIL_LIT[0]));
  parts.push(poly('lizard-tail', 'lizard-suit', [
    back ? [4, 4] : [side * 5, 2], back ? [16, 10] : [side * 17, 9],
    back ? [20, 4] : [side * 21, 3], back ? [10, 0] : [side * 11, -1],
  ], FOIL_SHADE[2], { asymmetric: true }));

  // the spoke halo (hobo-warmage board): the ring sits in shade, the spokes
  // catch the streetlight, which is what makes it read at night.
  parts.push(poly('halo-ring', 'halo', [[-11, -50], [0, -56], [11, -50], [0, -46]], FOIL_SHADE[3]));
  for (let i = 0; i < 6; i += 1) {
    const a = (-Math.PI / 2) + (i - 2.5) * 0.42;
    parts.push(rect(`halo-spoke-${i}`, 'halo',
      Math.round(Math.cos(a) * 13) - 1, Math.round(Math.sin(a) * 13) - 46, 2, 5, FOIL_LIT[1]));
  }

  // the cloak charms: moon, star, bell, dreamcatcher. These are the tell.
  parts.push(poly('charm-moon', 'charm', [[-18 + swing, -2], [-15 + swing, 1], [-18 + swing, 4], [-20 + swing, 1]], GOLD, { tell: true }));
  parts.push(poly('charm-star', 'charm', [[17 + swing * 0.7, -6], [19 + swing * 0.7, -2], [22 + swing * 0.7, -1], [19 + swing * 0.7, 1], [18 + swing * 0.7, 5], [16 + swing * 0.7, 1], [13 + swing * 0.7, -1], [16 + swing * 0.7, -2]], FOIL_LIT[1], { tell: true }));
  parts.push(poly('charm-bell', 'charm', [[-2 + swing * 0.5, 2], [2 + swing * 0.5, 2], [3 + swing * 0.5, 7], [-3 + swing * 0.5, 7]], FOIL_SHADE[1], { tell: true }));
  parts.push(disc('charm-dreamcatcher', 'charm', 12 + swing * 0.9, 3, 3, SIGIL_MAGENTA[2], { tell: true }));

  // the visible consequence: he has given you the pin and the scrap
  if (st.granted) {
    parts.push(rect('transfer-stamp', 'tinfoil', -6, -22, 12, 8, FOIL_LIT[0], { alpha: 0.95 }));
    parts.push(poly('point-arm', 'arm', [[10, -26], [19, -30], [20, -27], [11, -22]], PALE_SUIT));
    parts.push(rect('timetable-scrap', 'suit', 16, -32, 8, 6, WAISTCOAT));
  }
  return parts;
}

// =========================================================================
// 2. MR POKEY — the giant slime ball virus man
// =========================================================================
function paintMrPokey(facing, t, st) {
  const back = facing === 'up';
  const side = facing === 'left' ? -1 : 1;
  const drift = Math.sin(t * 1.7) * 1.6;            // the inner orb's idle tell
  const parts = [];

  parts.push(rect('shadow', 'ground', -30, 6, 60, 6, SHADOW));

  // two drip legs (fx_splatter), landing on the feet line
  parts.push(poly('drip-leg-near', 'legs', [
    [side * 12, -14], [side * 20, -14], [side * 22, 8], [side * 14, 10],
  ], SLIME, { asymmetric: true }));
  parts.push(poly('drip-leg-far', 'legs', [
    [side * -18, -12], [side * -10, -14], [side * -12, 9], [side * -20, 7],
  ], SLIME_DEEP, { asymmetric: true }));

  // the ball: translucent, silhouette-first, clearly bigger than a person
  parts.push(disc('ball-main', 'body', 0, -44, 34, SLIME, { alpha: 0.7 }));
  parts.push(disc('ball-core', 'body', -7, -52, 16, SLIME_CORE, { alpha: 0.5 }));
  parts.push(poly('ball-rim', 'body', [[-34, -46], [-20, -18], [20, -18], [34, -46]], SLIME_DEEP, { alpha: 0.55 }));
  // the cage of glowing orbs, straight off the warmage's cart
  parts.push(disc('orb-a', 'body', -14, -38, 6, ORB, { alpha: 0.85 }));
  parts.push(disc('orb-b', 'body', 12, -34, 5, ORB, { alpha: 0.8 }));
  parts.push(disc('orb-c', 'body', 4, -50, 4, ORB, { alpha: 0.8 }));
  parts.push(disc('orb-drift', 'body', side * -4, -30 + drift, 5, ORB, { alpha: 0.75, tell: true, asymmetric: true }));

  // the virus crown: nine nubs on the top arc, green against the magenta
  const nubs = 9;
  for (let i = 0; i < nubs; i += 1) {
    const a = Math.PI + (i + 0.5) * (Math.PI / nubs);
    parts.push(disc(`nub-${i}`, 'crown',
      Math.round(Math.cos(a) * 30), -74 + Math.round(Math.abs(Math.sin(a)) * -2) + Math.round(Math.sin(a) * 4),
      5, i % 2 ? VIRUS_GREEN : '#8fd14a'));
  }

  if (!back) {
    parts.push(rect('eye-left', 'face', -13, -52, 7, 7, INK));
    parts.push(rect('eye-right', 'face', 6, -52, 7, 7, INK));
    parts.push(poly('grin', 'face', [[-10, -38], [0, -34], [10, -38], [0, -36]], INK));
  }
  parts.push(poly('arm-nub', 'arm', [[side * 30, -46], [side * 42, -40], [side * 41, -35], [side * 29, -40]], SLIME, { asymmetric: true }));

  // the visible consequence: the slime trail toward the alley mouth
  if (st.granted) {
    parts.push(poly('trail-1', 'trail', [[side * 20, 12], [side * 40, 10], [side * 44, 16], [side * 22, 17]], SLIME, { alpha: 0.6 }));
    parts.push(poly('trail-2', 'trail', [[side * 44, 10], [side * 62, 8], [side * 66, 14], [side * 46, 16]], SLIME_CORE, { alpha: 0.5 }));
    parts.push(disc('trail-bobble', 'trail', side * 68, 10, 4, ORB, { alpha: 0.7 }));
  }
  return parts;
}

// =========================================================================
// 3. MR MRSA — infection as a person, not the ambient swarm
// =========================================================================
function paintMrMrsa(facing, t, st) {
  const back = facing === 'up';
  const side = facing === 'left' ? -1 : 1;
  const sway = Math.sin(t * 2.1) * 1.8;             // the grabber's idle tell
  const steam = Math.sin(t * 1.3) * 1.2;            // the bucket's idle tell
  const parts = [];

  parts.push(rect('shadow', 'ground', -14, 8, 28, 5, SHADOW));

  // tall and gaunt: 1.9 m of person, nothing like the shambling crowd
  parts.push(rect('leg-near', 'clothes', -7, -14, 6, 22, SHELL_GREY[3]));
  parts.push(rect('leg-far', 'clothes', 1, -14, 6, 22, SHELL_GREY[2]));
  parts.push(rect('boot-near', 'clothes', -9, 5, 9, 5, INK));
  parts.push(rect('boot-far', 'clothes', 1, 5, 9, 5, INK));

  parts.push(poly('shell', 'clothes', [[-11, -40], [11, -40], [13, -12], [-13, -12]], SHELL_GREY[1]));
  parts.push(rect('shell-seam', 'clothes', -1, -40, 2, 28, SHELL_GREY[3]));
  parts.push(poly('hem-tape', 'clothes', [[-13, -14], [13, -14], [13, -12], [-13, -12]], SHELL_GREY[4]));
  parts.push(rect('reflective-band', 'clothes', -12, -22, 24, 2, SHELL_GREY[4]));

  // the welt map: inflamed crimson patches, pale-centred, climbing the neck
  parts.push(poly('welt-neck', 'welt', [[-6, -44], [-1, -42], [-3, -38], [-7, -40]], WELT[0]));
  parts.push(poly('welt-collar', 'welt', [[2, -41], [7, -43], [8, -38], [3, -37]], WELT[1]));
  parts.push(poly('welt-arm', 'welt', [[side * 12, -30], [side * 15, -28], [side * 14, -22], [side * 11, -24]], WELT[2], { asymmetric: true }));
  parts.push(rect('welt-pale', 'welt', -4, -42, 2, 2, MASK_WHITE));

  // hood + mask: the face is a mask, not a monster
  parts.push(poly('hood', 'head', [[-10, -56], [10, -56], [12, -42], [-12, -42]], SHELL_GREY[0]));
  parts.push(rect('hood-brim', 'head', -11, -44, 22, 3, SHELL_GREY[3]));
  if (!back) {
    parts.push(rect('mask', 'face', -7, -50, 14, 8, MASK_WHITE));
    parts.push(rect('mask-strap-near', 'face', 7, -48, 4, 2, SHELL_GREY[3], { asymmetric: true }));
    parts.push(rect('mask-strap-far', 'face', -11, -48, 4, 2, SHELL_GREY[3], { asymmetric: true }));
    parts.push(rect('lens-left', 'face', -5, -54, 4, 2, INK));
    parts.push(rect('lens-right', 'face', 1, -54, 4, 2, INK));
  }

  // the long grabber arm — his outline signature, and it never stops
  // swaying, which is the idle tell
  parts.push(poly('hook-arm', 'arm', [
    [side * 11, -38], [side * 26, -34 + sway], [side * 26, -30 + sway], [side * 11, -34],
  ], SHELL_GREY[1], { asymmetric: true, tell: true }));
  parts.push(poly('hook', 'tool', [
    [side * 25, -34 + sway], [side * 33, -32 + sway], [side * 35, -26 + sway],
    [side * 31, -25 + sway], [side * 30, -29 + sway], [side * 25, -30 + sway],
  ], SHELL_GREY[4], { asymmetric: true, tell: true }));

  // the bucket of drain water at his feet, and its glow
  parts.push(poly('bucket', 'tool', [[side * -20, 2], [side * -10, 2], [side * -11, 12], [side * -19, 12]], SHELL_GREY[2], { asymmetric: true }));
  parts.push(disc('bucket-water', 'tool', side * -15, 4, 4, DRAIN_GLOW, { alpha: 0.8, asymmetric: true }));
  parts.push(poly('bucket-steam', 'tool', [
    [side * -17, -2 + steam], [side * -13, -6 + steam], [side * -15, -1 + steam], [side * -19, 1 + steam],
  ], DRAIN_GLOW, { alpha: 0.45, asymmetric: true, tell: true }));

  // the visible consequence: he has marked the grate for you
  if (st.granted) {
    parts.push(poly('grate-mark', 'tool', [[side * 6, 12], [side * 22, 12], [side * 24, 18], [side * 8, 18]], DRAIN_GLOW, { alpha: 0.75 }));
    parts.push(rect('grate-bar-1', 'tool', side * 8, 13, 1, 4, INK));
    parts.push(rect('grate-bar-2', 'tool', side * 13, 13, 1, 4, INK));
    parts.push(rect('grate-bar-3', 'tool', side * 18, 13, 1, 4, INK));
  }
  return parts;
}

// =========================================================================
// THE CAST
// =========================================================================
export const PERSONAS = Object.freeze({
  illuminaughty: Object.freeze({
    id: 'illuminaughty',
    name: 'THE ILLUMINAUGHTY',
    role: 'night-bus-prophet',
    kind: NIGHT_BUS_KINDS.transfer,
    tie: 'the wet transfer',
    body: Object.freeze({ w: 44, h: 58, feet: CAST_DIALS.feetOffset }),
    facings: FACING_ROWS,
    idleTell: 'charm-swing',
    paint: paintIlluminaughty,
    art: Object.freeze({
      // the bases this read was taken from (all shipped, all inspected).
      // NOTE for the coordinator: v1-entities.js:772 FIGURES.connection is
      // 'people_dealer_court', which does NOT ship in
      // client/assets/drive/generated-art.json — the court dealer already
      // falls back to vector rectangles, so the pale Inbro Society suit is
      // authored here rather than borrowed from a missing sprite.
      bases: Object.freeze([
        'shambhala_icon_recycle', 'outfit_body_night_set', 'percyphon_body_c',
        'percyphon_hair_hood', 'shambhala_chrome_toggle_on',
      ]),
      authored: Object.freeze(['tinfoil', 'lizard-suit-hood', 'spoke-halo', 'eye-sigil', 'cloak-charms', 'inbro-white-suit']),
      accent: Object.freeze({ key: 'gen:shambhala_chrome_toggle_on', x: -14, y: -52, w: 28, h: 8 }),
    }),
    dialogue: Object.freeze({
      lineId: 'nbc-illuminaughty-cue',
      zone: 'benches_south',
      time: 'night',
      cue: 'Eleven minutes, friend. The westbound Nineteen dies at Carrall at a quarter past one and the night Nineteen does not come back east until forty-six. Eleven minutes of rain is the whole initiation.',
      choice: 'Hold the pin up to the light. Bent paper, no logo, and the timetable scrap behind it is the published sheet, not my prophecy. The Society does not predict the bus. The Society waits for it.',
      choiceLabel: 'Take the pin and the timetable.',
      consequence: 'The scrap says what the feed says: last westbound 19 off Carrall at 01:35, first eastbound night Nineteen back at 01:46. Eleven minutes of wet, or eleven minutes of initiation. Carrall Street / Hastings is the stop. Stand on the lit side of it.',
      decline: 'Keep your umbrella. The rain does not care who was early, and the shelter seat is not a sacrament.',
      return: 'Still dry, still unanointed. The eleven minutes are the same length for you as for the saints.',
      departure: 'Go and be late somewhere respectable. The Society meets wherever the bus is not.',
    }),
    grant: Object.freeze({ id: 'transfer:illuminaughty-pin', kind: 'transfer-pin' }),
  }),

  'mr-pokey': Object.freeze({
    id: 'mr-pokey',
    name: 'MR POKEY',
    role: 'slime-monarch',
    kind: NIGHT_BUS_KINDS.shortcut,
    tie: 'the shortcut',
    body: Object.freeze({ w: 84, h: 92, feet: CAST_DIALS.feetOffset }),
    facings: FACING_ROWS,
    idleTell: 'orb-drift',
    paint: paintMrPokey,
    art: Object.freeze({
      bases: Object.freeze(['fx_splatter', 'ui_icon_rep', 'ui_icon_wanted', 'critter_seagull', 'prop_drain_grate']),
      authored: Object.freeze(['virus-crown', 'translucent-ball', 'slime-trail', 'inner-orb-cage']),
      accent: Object.freeze({ key: 'gen:fx_splatter', x: -18, y: -62, w: 36, h: 36 }),
    }),
    dialogue: Object.freeze({
      lineId: 'nbc-mr-pokey-cue',
      zone: 'merch_block_main_east',
      time: 'night',
      cue: 'Piss Alley cuts two blocks of rain out of your night if you are soft enough to fit and wet enough not to mind. I am both. You are going to be one of them.',
      choice: 'Waddle, then. Stay on the bright side of the trail and do not follow the sound. The alley belongs to whatever left this, and tonight that is me, and I am a considerate landlord.',
      choiceLabel: 'Follow the slime under the gate.',
      consequence: 'The trail runs north-east under the gate and comes out behind the Main Street / Hastings shelter — two blocks of weather you will not stand in, and no gate to argue with. Follow the green.',
      decline: 'Suit yourself. The long way is drier and a great deal more watched, which is a trade and not a refund.',
      return: 'Back for the wet shortcut. Kings are patient with the damp and the indecisive.',
      departure: 'Squell well, friend. The alley keeps what it catches.',
    }),
    grant: Object.freeze({ id: 'shortcut:pokey-cut', kind: 'alley-cut' }),
  }),

  'mr-mrsa': Object.freeze({
    id: 'mr-mrsa',
    name: 'MR MRSA',
    role: 'drain-warden',
    kind: NIGHT_BUS_KINDS.rumour,
    tie: 'the glowing drain',
    body: Object.freeze({ w: 40, h: 64, feet: CAST_DIALS.feetOffset }),
    facings: FACING_ROWS,
    idleTell: 'hook-sway',
    paint: paintMrMrsa,
    art: Object.freeze({
      bases: Object.freeze(['prop_drain_grate', 'outfit_body_night_set', 'fx_splatter_b', 'prop_trash_recycle']),
      authored: Object.freeze(['welt-map', 'grabber-arm', 'glow-bucket', 'grate-mark']),
      accent: Object.freeze({ key: 'gen:prop_drain_grate', x: -16, y: 12, w: 32, h: 16 }),
    }),
    dialogue: Object.freeze({
      lineId: 'nbc-mr-mrsa-cue',
      zone: 'carnegie_sw',
      time: 'night',
      cue: 'You have heard the grate on Hastings between Abbott and Carrall is glowing. So have I. That is why I am standing between you and it with a bucket and a bad arm.',
      choice: 'Hold this end while I get the lid. It is not a portal. It is a storm grate with a dead phone down it, the phone is mine, and the glow is the screen trying.',
      choiceLabel: 'Lend a hand with the bucket.',
      consequence: 'The grate is real and so is where it goes: the Hastings storm grate at Abbott drains north to the brick chamber off Carrall and Cordova, and the Cordova main is where somebody has been drawing eyes in chalk. That is the whole glow. Two blocks, one ladder, no prophecy.',
      decline: 'Keep your hands in your pockets. The glow does not need a hero, it needs a lid, and I am out of heroes.',
      return: 'Still here. Most people run from the water and come back for the answer.',
      departure: 'Lid on. Walk the lit side, and if the chalk is gone by morning, somebody else already had this night.',
    }),
    grant: Object.freeze({ id: 'rumour:mrsa-grate-mark', kind: 'drain-mark' }),
  }),
});

export function personaOf(id) {
  return PERSONAS[id] || null;
}

/**
 * The whole point of this module: the body is DATA, not a drawing routine.
 * paintPlan returns the parts in body-local pixels (0,0 at the body point,
 * feet at +10, up is negative). Deterministic in (personaId, facing, t,
 * state) — no random, no clock, no generator.
 */
export function paintPlan(personaId, facing, t = 0, state = {}) {
  const persona = personaOf(personaId);
  if (!persona) return [];
  const dir = FACING_ROWS.includes(facing) ? facing : 'down';
  const time = Number.isFinite(t) ? t : 0;
  return persona.paint(dir, time, state || {});
}

// =========================================================================
// THE CAST RUNTIME
// =========================================================================
export function createNightBusCast(options = {}) {
  const dials = { ...CAST_DIALS, ...(options.dials || {}) };
  if (Number.isFinite(options.tile)) dials.tilePx = options.tile;
  const isSolid = typeof options.isSolid === 'function' ? options.isSolid : () => false;
  const bus = options.bus || null;
  const sprites = options.sprites || null;
  const notify = typeof options.notify === 'function' ? options.notify : () => {};
  const showDialogue = typeof options.showDialogue === 'function' ? options.showDialogue : (speaker, text) => notify(`${speaker}: ${text}`);
  const talkTimeoutS = Number.isFinite(options.talkTimeoutS) ? options.talkTimeoutS : dials.talkTimeoutS;

  const byId = new Map();
  const list = [];
  let now = 0;
  let active = null;          // the body currently in talk
  let sessionSeq = 0;

  function emit(type, payload) { if (bus) bus.emit(type, payload); }
  function say(body, text) {
    notify(text);
    showDialogue(body.name, text, null, 1);
    return text;
  }

  // --- lane B's records -> census bodies -------------------------------
  function sync(records, world = {}) {
    const seen = new Set();
    const out = [];
    for (const rec of records || []) {
      if (!rec || !rec.id || !personaOf(rec.personaId)) continue;
      const persona = personaOf(rec.personaId);
      let body = byId.get(rec.id);
      if (!body) {
        body = { id: rec.id, personaId: rec.personaId };
        byId.set(rec.id, body);
        list.push(body);
      }
      body.visitId = rec.visitId ?? null;
      body.kind = rec.kind || persona.kind;
      body.persona = persona;
      body.name = persona.name;
      body.role = persona.role;
      body.type = persona.role;
      body.createdAt = Number.isFinite(rec.createdAt) ? rec.createdAt : now;
      body.exitsAt = Number.isFinite(rec.exitsAt) ? rec.exitsAt : null;
      body.point = rec.point ? { x: rec.point.x, y: rec.point.y } : body.point || { x: 0, y: 0 };
      body.x = body.point.x;
      body.y = body.point.y;
      if (!FACING_ROWS.includes(body.facing)) body.facing = 'down';
      if (!NIGHT_BUS_STATES.includes(body.state) && body.state !== 'gone') body.state = 'approach';
      if (body.granted === undefined) body.granted = false;
      if (body.talkElapsed === undefined) body.talkElapsed = 0;
      if (body.leaveAt === undefined) body.leaveAt = null;
      body.dialogueTag = persona.dialogue.lineId;
      body.zoneId = world.zoneId ?? persona.dialogue.zone;
      seen.add(rec.id);
      out.push(body);
    }
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (!seen.has(list[i].id)) { byId.delete(list[i].id); list.splice(i, 1); }
    }
    return { bodies: out.slice(), deltas: { added: out.length } };
  }

  function bodies() { return list.filter((b) => b.state !== 'gone'); }
  function bodyOf(ref) {
    if (!ref) return null;
    return byId.get(ref.id) || (ref.id && list.find((b) => b.id === ref.id)) || null;
  }
  function stateOf(ref) { const b = bodyOf(ref); return b ? b.state : null; }

  // --- the wall rule ---------------------------------------------------
  // Sampled along the segment at half a tile. The source tile is exempt
  // (the player is standing in it); every tile after it must be open,
  // including the body's own — a body inside a wall is not talkable to.
  function reach(body, player) {
    if (!body) return { open: false, reason: 'no-body' };
    if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y)) {
      return { open: true, reason: 'unverified', distance: null };
    }
    const dx = body.x - player.x;
    const dy = body.y - player.y;
    const distance = Math.hypot(dx, dy);
    if (distance > dials.interactRangePx) return { open: false, reason: 'out-of-range', distance };
    const tile = dials.tilePx;
    const steps = Math.max(1, Math.ceil(distance / (tile / 2)));
    for (let i = 1; i <= steps; i += 1) {
      const px = player.x + dx * (i / steps);
      const py = player.y + dy * (i / steps);
      const tx = Math.floor(px / tile);
      const ty = Math.floor(py / tile);
      if (isSolid(tx, ty)) return { open: false, reason: 'wall', distance, tile: { tx, ty } };
    }
    return { open: true, distance };
  }

  // --- the fare flow owns its own key ----------------------------------
  function fareFlowLive(world = {}) {
    const boarding = world.boarding;
    return !!boarding && (boarding.phase === 'waiting' || boarding.phase === 'riding');
  }

  // --- the conversation ------------------------------------------------
  function talkNode(body) {
    const p = body.persona;
    const d = p.dialogue;
    return {
      take: { id: 'take', label: d.choiceLabel, line: d.choice, effect: { kind: 'night-bus', verb: p.kind } },
      walk: { id: 'walk', label: 'Walk on. The rain is the same either way.', line: d.decline },
    };
  }
  function viewFor(body, nodeId, world = {}) {
    const p = body.persona;
    const d = p.dialogue;
    const node = talkNode(body);
    sessionSeq += 1;
    const text = nodeId === 'cue' ? d.cue
      : nodeId === 'talk' ? d.cue
        : nodeId === 'take' ? d.choice
          : nodeId === 'walk' ? d.decline
            : nodeId === 'return' ? d.return
              : nodeId === 'departure' ? d.departure : d.cue;
    const live = nodeId === 'cue' || nodeId === 'talk';
    return {
      sessionId: `nbc-session-${body.id}-${sessionSeq}`,
      treeId: `night-bus-${p.id}`,
      nodeId,
      lineId: nodeId === 'cue' || nodeId === 'talk' ? d.lineId : `${d.lineId}-${nodeId}`,
      speaker: p.role,
      name: body.name,
      text,
      via: 'authored',
      registerVia: 'authored',
      faction: null,
      factionBand: null,
      zoneId: world.zoneId ?? d.zone,
      zoneKind: d.zone,
      options: live ? [
        { id: node.take.id, label: node.take.label },
        { id: node.walk.id, label: node.walk.label },
      ] : [],
      end: !live,
      personaId: p.id,
      encounterId: body.id,
    };
  }
  function openView(body, nodeId, world) {
    const view = viewFor(body, nodeId, world);
    body.view = view;
    emit('dialogue-node', view);
    say(body, view.text);
    return view;
  }
  function closeView(body, reason) {
    const live = body.view || body.cued;
    const ended = {
      sessionId: live ? live.sessionId : null,
      treeId: live ? live.treeId : `night-bus-${body.personaId}`,
      reason, choices: body.choices ? [...body.choices] : [],
    };
    body.view = null;
    body.cued = null;
    emit('dialogue-ended', ended);
    return ended;
  }
  function promptView(body, world = {}) {
    const b = bodyOf(body);
    if (!b) return null;
    if (b.view) return b.view;
    const nodeId = b.granted ? 'return' : 'cue';
    // The host asks for the prompt every frame; a cue already on the bus is
    // not re-issued.
    if (b.cued && b.cued.nodeId === nodeId) return b.cued;
    const view = viewFor(b, nodeId, world);
    // The cue is overheard: it rides the bus so main.js renders the U-045
    // box, exactly as a dialogue node would. No engine session is opened —
    // the shipped engine allows one active session and this is not one.
    // It is remembered as `cued` so leaving earshot closes the box again.
    b.cued = view;
    emit('dialogue-node', view);
    return view;
  }

  // --- the prompt (the shipped wording, the shipped field names) --------
  function prompt(body, opts = {}) {
    const b = bodyOf(body);
    if (!b) return null;
    if (fareFlowLive(opts)) return null;
    if (b.state === 'approach' || b.state === 'leave' || b.state === 'timeout' || b.state === 'gone') return null;
    if (opts.player && !reach(b, opts.player).open) return null;
    const verb = opts.touch ? 'USE' : 'E';
    if (b.state === 'talk') return `${verb} answer ${b.name}`;
    return `${verb} talk to ${b.name}`;
  }

  // --- interact --------------------------------------------------------
  function interact(body, opts = {}) {
    const b = bodyOf(body);
    if (!b) return { ok: false, reason: 'no-such-encounter', deltas: {} };
    if (fareFlowLive(opts)) {
      return { ok: false, reason: 'fare-flow', kind: 'night-bus', personaId: b.personaId, deltas: {} };
    }
    const way = reach(b, opts.player);
    if (!way.open) {
      return { ok: false, reason: way.reason === 'wall' ? 'blocked' : way.reason, kind: 'night-bus', personaId: b.personaId, deltas: {} };
    }
    if (b.granted) {
      const view = openView(b, 'return', opts);
      return { ok: true, kind: 'night-bus', outcome: 'return', personaId: b.personaId, view, deltas: { notices: [view.text], grants: [] } };
    }
    b.state = 'talk';
    b.talkElapsed = 0;
    b.choices = [];
    active = b;
    const view = openView(b, 'cue', opts);
    return {
      ok: true, kind: 'night-bus', outcome: 'talk', personaId: b.personaId, view,
      deltas: { notices: [view.text], grants: [], state: { from: 'cue', to: 'talk' } },
    };
  }

  // --- choose ----------------------------------------------------------
  function choose(body, optionId, world = {}) {
    const b = bodyOf(body);
    if (!b) return { ok: false, reason: 'no-such-encounter', deltas: {} };
    const node = talkNode(b);
    const pick = optionId === node.take.id ? node.take : optionId === node.walk.id ? node.walk : null;
    if (!pick) return { ok: false, reason: 'unknown-option', optionId, deltas: {} };
    if (b.granted) return { ok: false, reason: 'spent', personaId: b.personaId, deltas: { grants: [] } };
    if (!b.choices) b.choices = [];
    b.choices.push({ nodeId: b.view ? b.view.nodeId : 'talk', optionId });
    emit('dialogue-chose', {
      sessionId: b.view ? b.view.sessionId : null, treeId: `night-bus-${b.personaId}`,
      nodeId: 'talk', optionId, effect: pick.effect || null,
    });

    if (pick.id === 'walk') {
      const view = openView(b, 'walk', world);
      closeView(b, 'option-end');
      b.state = 'leave';
      b.leaveAt = now;
      if (active === b) active = null;
      return {
        ok: true, kind: 'night-bus', outcome: 'declined', personaId: b.personaId, view,
        deltas: { notices: [view.text], grants: [], state: { from: 'talk', to: 'leave' } },
      };
    }

    const view = openView(b, 'take', world);
    const grant = { ...b.persona.grant, personaId: b.personaId, encounterId: b.id, visitId: b.visitId };
    b.granted = true;
    b.grant = grant;
    b.state = 'leave';
    b.leaveAt = now;
    if (active === b) active = null;
    const consequence = b.persona.dialogue.consequence;
    closeView(b, 'option-end');
    notify(consequence);
    return {
      ok: true, kind: 'night-bus', outcome: 'granted', personaId: b.personaId, view,
      deltas: {
        journal: [{ id: grant.id, speaker: b.name, line: consequence, kind: b.persona.kind }],
        grants: [grant],
        notices: [view.text, consequence],
        markers: [markerFor(b)],
        state: { from: 'talk', to: 'leave' },
      },
    };
  }

  function markerFor(body) {
    const b = bodyOf(body);
    if (!b) return null;
    return {
      id: `nbc:${b.personaId}`, kind: b.persona.kind, x: b.x, y: b.y,
      label: b.persona.dialogue.lineId, personaId: b.personaId,
    };
  }

  /**
   * The host's single choice seam. The shipped dialogue engine owns the
   * dealer trees; this claims only its own option ids for the body that is
   * actually in talk, and declines everything else so nothing else changes.
   */
  function chooseActive(optionId, world = {}) {
    const b = active && active.state === 'talk' ? active : bodies().find((x) => x.state === 'talk');
    if (!b) return { handled: false, reason: 'no-night-bus-session' };
    const node = talkNode(b);
    if (optionId !== node.take.id && optionId !== node.walk.id) return { handled: false, reason: 'not-mine' };
    const res = choose(b, optionId, world);
    return { handled: true, ...res };
  }

  // --- dismissal: three surfaces, one contract -------------------------
  function dismiss(body, viaRaw) {
    const b = bodyOf(body);
    const via = surfaceOf(viaRaw);
    if (!b) return { ok: false, reason: 'no-such-encounter', deltas: {} };
    if (!via) {
      return { ok: false, reason: 'unknown-surface', via, deltas: {} };
    }
    if (b.state === 'gone') return { ok: false, reason: 'already-gone', via, deltas: {} };
    const from = b.state;
    closeView(b, 'dismissed');
    say(b, b.persona.dialogue.departure);
    b.state = 'leave';
    b.leaveAt = now;
    if (active === b) active = null;
    return {
      ok: true, via, personaId: b.personaId, outcome: 'dismissed',
      deltas: { notices: [b.persona.dialogue.departure], grants: [], state: { from, to: 'leave' } },
    };
  }

  /** Route a named input action from a named surface (keyboard/touch/controller). */
  function pressAction(action, source, world = {}) {
    const surface = surfaceOf(source);
    const routes = surface ? DISMISS_ACTIONS[surface] : null;
    if (!routes || !Array.isArray(routes) || !routes.includes(action)) return { handled: false, reason: 'unrouted' };
    const b = active && active.state === 'talk' ? active : bodies().find((x) => x.state === 'talk');
    if (!b) return { handled: false, reason: 'no-live-conversation' };
    const out = dismiss(b, surface);
    return out.ok ? { handled: true, ...out } : { handled: false, ...out };
  }

  // --- the state machine ------------------------------------------------
  function leave(body, reason, world = {}) {
    const b = bodyOf(body);
    if (!b) return { ok: false, reason: 'no-such-encounter', deltas: {} };
    const from = b.state;
    const line = b.persona.dialogue.departure;
    if (b.view || b.cued) closeView(b, reason || 'walked-away');
    notify(line);
    if (world.showDialogue !== false) showDialogue(b.name, line, null, 1);
    b.state = 'leave';
    b.leaveAt = now;
    if (active === b) active = null;
    return { ok: true, outcome: 'left', personaId: b.personaId, deltas: { notices: [line], grants: [], state: { from, to: 'leave' } } };
  }

  function update(dt, world = {}) {
    const step = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    now += step;
    const player = world.player;
    const changed = [];
    for (const b of list) {
      if (b.state === 'gone') continue;
      const way = reach(b, player);
      const distance = way.distance;
      const inEarshot = !player || (Number.isFinite(distance) && distance <= dials.cueRangePx) || way.reason === 'unverified';
      const far = Number.isFinite(distance) && distance > dials.dropTalkRangePx;
      const from = b.state;

      if (b.state === 'approach') {
        if (way.open && inEarshot) b.state = 'cue';
      } else if (b.state === 'cue') {
        if (!way.open || !inEarshot) {
          b.state = 'approach';
          if (b.cued && !b.view) closeView(b, 'out-of-earshot');
        }
      } else if (b.state === 'talk') {
        b.talkElapsed += step;
        if (!way.open || far) { b.state = 'approach'; b.talkElapsed = 0; closeView(b, 'walked-away'); if (active === b) active = null; }
        else if (b.talkElapsed >= talkTimeoutS) b.state = 'timeout';
      } else if (b.state === 'timeout') {
        if (b.view) closeView(b, 'timeout');
        notify(b.persona.dialogue.departure);
        b.state = 'leave';
        b.leaveAt = now;
        if (active === b) active = null;
      } else if (b.state === 'leave') {
        // the departure beat: he walks off, then he is gone (one exit only)
        const exit = b.exitPoint || { x: b.x + (b.personaId === 'mr-pokey' ? 120 : -120), y: b.y + 40 };
        b.exitPoint = exit;
        const dx = exit.x - b.x; const dy = exit.y - b.y;
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          const pace = 40 * step;
          b.x += (dx / len) * Math.min(len, pace);
          b.y += (dy / len) * Math.min(len, pace);
          b.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        }
        if (now - b.leaveAt >= dials.exitWalkS || len <= 1) b.state = 'gone';
      }

      // face the player while a conversation is live (facing, never position)
      if (player && (b.state === 'cue' || b.state === 'talk') && way.open) {
        const fx = b.x - player.x; const fy = b.y - player.y;
        b.facing = Math.abs(fx) > Math.abs(fy) ? (fx < 0 ? 'left' : 'right') : (fy < 0 ? 'up' : 'down');
      }
      if (b.state === 'gone' && b.view) closeView(b, 'left-the-block');
      if (from !== b.state) changed.push({ id: b.id, from, to: b.state });
    }
    return { deltas: { stateChanges: changed }, changed };
  }

  // --- the draw loop: an interpreter of paintPlan -----------------------
  // Draws the body it is handed, at that body's own x/y — the host's render
  // loop owns placement, so this never re-resolves the body from the cast.
  function draw(ctx, body, world = {}) {
    const b = body;
    const persona = b ? personaOf(b.personaId) : null;
    if (!persona || b.state === 'gone') return false;
    const facing = FACING_ROWS.includes(world.facing) ? world.facing
      : (FACING_ROWS.includes(b.facing) ? b.facing : 'down');
    const time = Number.isFinite(world.time) ? world.time : (Number.isFinite(b.t) ? b.t : 0);
    const plan = paintPlan(b.personaId, facing, time, { granted: !!b.granted });

    // Shipped art first where a base genuinely fits the part it reads from.
    // In this corpus no cast sprite exists, so the vector plan IS the body;
    // the accent layer only ever lands inside the plan's own box.
    const accent = persona.art.accent;
    const hasArt = sprites && typeof sprites.has === 'function' && sprites.has(accent.key);

    ctx.save();
    ctx.translate(Math.round(b.x), Math.round(b.y));
    for (const part of plan) {
      ctx.globalAlpha = Number.isFinite(part.alpha) ? part.alpha : 1;
      ctx.fillStyle = part.fill;
      if (part.shape === 'rect') {
        ctx.fillRect(part.x, part.y, part.w, part.h);
      } else if (part.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(part.cx, part.cy, part.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(part.points[0][0], part.points[0][1]);
        for (let i = 1; i < part.points.length; i += 1) ctx.lineTo(part.points[i][0], part.points[i][1]);
        ctx.closePath();
        ctx.fill();
      }
    }
    if (hasArt && sprites.draw) sprites.draw(ctx, accent.key, accent.x, accent.y, accent.w, accent.h);
    ctx.globalAlpha = 1;
    ctx.restore();
    return true;
  }

  function reset() {
    for (const b of list) { if (b.view) closeView(b, 'reset'); }
    list.length = 0;
    byId.clear();
    active = null;
    now = 0;
    return { ok: true };
  }

  return {
    dials, personaIds: Object.keys(PERSONAS),
    sync, bodies, bodyOf, stateOf, reach, prompt, promptView, interact,
    choose, chooseActive, dismiss, pressAction, leave, update, draw, reset,
    markerFor, fareFlowLive,
    NIGHT_BUS_STATES, NIGHT_BUS_KINDS, DISMISS_SURFACES, DISMISS_ACTIONS, CAST_GROUNDING,
  };
}

export const NightBusCast = {
  CAST_SCHEMA_VERSION, NIGHT_BUS_STATES, NIGHT_BUS_KINDS, DISMISS_SURFACES,
  DISMISS_ACTIONS, CAST_DIALS, CAST_GROUNDING, PERSONAS, personaOf, paintPlan, createNightBusCast,
};

export default NightBusCast;
