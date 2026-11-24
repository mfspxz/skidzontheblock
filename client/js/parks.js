// WO-8 — PARKS, ILLUSTRATIVE SET (docs/WORK-ORDER-WORLD-EXPANSION.md).
//
// Every park on the map gets a bespoke illustrative render in the
// Cute City proper style — hand-painted dioramas, deliberately NOT
// the pixel style of the streets (RFC-004: "Parks: Cute City
// illustrated dioramas — bespoke miniature landscapes … deliberately
// distinct from the pixel-art streets"). Blood Alley gets the same
// treatment: park-like, cute trees, cobblestones, "sorta a park."
//
// Bounds below are the real parks' property lines (lat/lon), from
// the City of Vancouver park footprints as they sit in the world;
// map.js projects them with the world's own projection (8 px/m) and
// draws each render 1:1 at world scale, so the asset files are
// exactly the projected rect sizes — see receipts/WO8-PARKS.md for
// the per-park size table and the reference → render → in-game
// proof. Collision is unchanged: parks were open ground and stay
// open ground; the render is the ground, authored.
//
// Crab Park's real body runs north past the world's top edge
// (lat 49.2845) into the port lands (WO-5's ground); its bounds
// here are the park's southern grounds — lawn, beach edge, the
// dock side — that fall inside this map.

export const PARKS = [
  {
    id: 'oppenheimer',
    name: 'Oppenheimer Park',
    lonW: -123.09548, lonE: -123.09442, latS: 49.28226, latN: 49.28327,
    note: 'Tent city: rows of tents on the grass, the field house, big trees.',
  },
  {
    id: 'pigeon',
    name: 'Pigeon Park',
    lonW: -123.10408, lonE: -123.10335, latS: 49.28102, latN: 49.28144,
    note: 'The tiny triangle at Carrall & Hastings — trees, benches, pigeons.',
  },
  {
    id: 'crab',
    name: 'Crab Park',
    lonW: -123.10280, lonE: -123.10010, latS: 49.28399, latN: 49.28450,
    note: 'Waterfront lawn sloping to the beach at the world\'s north edge.',
  },
  {
    id: 'thornton',
    name: 'Thornton Park',
    lonW: -123.10030, lonE: -123.09880, latS: 49.27308, latN: 49.27378,
    note: 'The formal park in front of Pacific Central Station.',
  },
  {
    id: 'andy-livingstone',
    name: 'Andy Livingstone Park',
    lonW: -123.10405, lonE: -123.10155, latS: 49.27702, latN: 49.27818,
    note: 'Sports fields, playground, the hill — Chinatown\'s big backyard.',
  },
  {
    id: 'victory-square',
    name: 'Victory Square',
    lonW: -123.11055, lonE: -123.10990, latS: 49.28086, latN: 49.28146,
    note: 'The cenotaph triangle at Cambie & Hastings.',
  },
  {
    id: 'maclean',
    name: 'MacLean Park',
    lonW: -123.09315, lonE: -123.09125, latS: 49.27848, latN: 49.27930,
    note: 'Strathcona\'s neighbourhood park — field house, playground, gardens.',
  },
  {
    id: 'strathcona',
    name: 'Strathcona Park',
    lonW: -123.09115, lonE: -123.08745, latS: 49.27190, latN: 49.27296,
    note: 'The big one on Prior: oval track, fields, rows of mature trees.',
  },
  {
    id: 'sun-yat-sen',
    name: 'Sun Yat-Sen Garden',
    // Zack's placement governs (2026-11-23): the China garden
    // corner sits ON ABBOTT at Keefer — the walled garden + the
    // statue park as one spot at Chinatown's west gate, wearing
    // his official sun-yat-sen-garden art as its ground texture.
    lonW: -123.10862, lonE: -123.10786, latS: 49.27895, latN: 49.27984,
    note: 'The classical Chinese garden at Abbott & Keefer — walls, pond, pavilion, statues.',
  },
  {
    id: 'stanley-park',
    name: 'Stanley Park',
    // The whole park, one entry, one ground texture: Zack's
    // official triptych (seawall path, totem poles, Brockton
    // Point lighthouse) stretched over the park's real footprint
    // — one continuous park, not three stickers. Its projected
    // rect (x -25574, y -2424, 21249 x 1667) falls west + north
    // of the current world origin (lon -123.112, lat 49.2845):
    // the park is IN the park system at real scale now, and it
    // becomes reachable ground when the WO-2 westward expansion
    // moves the world origin. See receipts/WO8-PARKS.md.
    lonW: -123.15599, lonE: -123.11944, latS: 49.29300, latN: 49.31172,
    note: 'The seawall loop, the totems, Brockton Point — one continuous park.',
  },
  {
    id: 'trillium-north',
    name: 'Trillium North Park',
    lonW: -123.08975, lonE: -123.08765, latS: 49.27198, latN: 49.27272,
    note: 'Sports fields by the yards — pitches and a ball diamond.',
  },
];

// Blood Alley is the widened square of Trounce Alley, between
// Abbott and Carrall. The alley's own geometry in dtes-geometry.js
// (way 1319132587) runs diagonally; the render is a strip drawn
// rotated along that segment, centred on the square.
export const BLOOD_ALLEY = {
  id: 'blood-alley',
  name: 'Blood Alley',
  // LIFE-SIZE (docs/WORLD-SCALE.md): endpoints are lat/lon like
  // every park in this register — the exact inverse projection
  // of the shipped px points, so the lane lands on the same
  // real ground at any frame. Width is real metres (25 m).
  from: { lat: 49.2826798, lon: -123.1074899 },
  to: { lat: 49.2823834, lon: -123.1059613 },
  widthM: 25,
  note: 'Cobblestones, cute trees in planters, string lights — sorta a park.',
};
