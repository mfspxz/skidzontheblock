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
  // RFC-004 041–054 INTEGRATION (receipts/INTEGRATION-PARKS-
  // 041-054.md): the fourteen surveyed parks, merged from
  // client/data/park-survey.json (reader: systems/parksurvey.js)
  // in survey order. Bounds are each surveyed polygon's own
  // bbox; the two-parcel parks (Morton, Creekside) carry their
  // parcels' union bbox as ONE entry — the shape the survey
  // ships. Art: assets.js registers park:<id> per PARKS entry
  // by construction; no bespoke dioramas exist for these yet,
  // so they draw the labelled fallback (soft park green + the
  // name, map.js's drawParkArt) until the diorama passes land.
  // Washrooms: the dealt layer is carried exactly as measured
  // — Harbour Green and Coal Harbour hold theirs (#24, #25);
  // the census parks hold none, and the entries whose sources
  // disagree say so in their notes instead of adjudicating.
  {
    id: 'harbour-green',
    name: 'Harbour Green Park',
    lonW: -123.1238371, lonE: -123.1187192, latS: 49.2891511, latN: 49.291232,
    note: 'Coal Harbour\'s waterfront park at the foot of Bute — grand staircase, splash pad, seawall lawn.',
  },
  {
    id: 'coal-harbour',
    name: 'Coal Harbour Park',
    lonW: -123.1258903, lonE: -123.1238565, latS: 49.2895299, latN: 49.2904688,
    note: 'The smaller seawall park at the foot of Jervis St, west of Harbour Green along the Coal Harbour shore.',
  },
  {
    id: 'cathedral-square',
    name: 'Cathedral Square',
    lonW: -123.1142932, lonE: -123.1131424, latS: 49.282114, latN: 49.2828703,
    note: 'The small downtown square at Richards & Dunsmuir, named for Holy Rosary Cathedral across Richards St.',
  },
  // Devonian Harbour's surveyed bbox intersects stanley-park's
  // register bbox (measured share 0.904 of the surveyed bbox,
  // receipts/RFC004-044.md): it merges as its own entry exactly
  // as surveyed — neither boundary moves.
  {
    id: 'devonian-harbour',
    name: 'Devonian Harbour Park',
    lonW: -123.136572, lonE: -123.1323407, latS: 49.2927516, latN: 49.295333,
    note: 'The harbour-front park at W Georgia & Denman, at the Stanley Park entrance — lawns on the shore where Coal Harbour opens out.',
  },
  {
    id: 'nelson-park',
    name: 'Nelson Park',
    lonW: -123.1311708, lonE: -123.128137, latS: 49.2818516, latN: 49.2838359,
    note: 'The West End park at Bute & Nelson — a full city block of lawns. Area is on record as a divergence: the surveyed polygon measures 21,663 m² against the City\'s 11,600 m² (ratio 1.87) — carried as measured, not adjudicated (receipts/RFC004-045.md).',
  },
  {
    id: 'barclay-heritage-square',
    name: 'Barclay Heritage Square',
    lonW: -123.1331401, lonE: -123.1310819, latS: 49.2865969, latN: 49.2879155,
    note: 'The West End heritage square at Barclay & Nicola — a lawn block among the old houses. Area is on record as a divergence: surveyed polygon 9,207 m² against the City\'s 5,600 m² (ratio 1.64). Washrooms are on record as a disagreement: the City flags "Y" while the dealt washroom layer names the park zero times. Both carried as measured, not adjudicated (receipts/RFC004-046.md).',
  },
  {
    id: 'sunset-beach',
    name: 'Sunset Beach Park',
    lonW: -123.1384217, lonE: -123.1345431, latS: 49.276026, latN: 49.2793398,
    note: 'The West End beach park on English Bay — sand, seawall lawn and the concession along Beach Ave at Bute. Washrooms are on record as a three-half disagreement: the City flags "Y", the dealt layer names the park zero times, and the City\'s own washroom dataset carries a "Concession" site (match: null) inside the surveyed polygon — carried as measured, not adjudicated (receipts/RFC004-047.md).',
  },
  {
    id: 'alexandra-park',
    name: 'Alexandra Park',
    lonW: -123.1427214, lonE: -123.1414321, latS: 49.2847227, latN: 49.2861397,
    note: 'The West End park on Beach Ave at Bidwell, across the street from English Bay — lawn and big trees above the seawall.',
  },
  {
    id: 'morton-park',
    name: 'Morton Park',
    lonW: -123.1423831, lonE: -123.1414808, latS: 49.287106, latN: 49.2881199,
    note: 'The English Bay park at Davie and Denman — the A-maze-ing Laughter laughing-men statues on the lawn, in two parcels either side of Morton Ave.',
  },
  {
    id: 'david-lam-park',
    name: 'David Lam Park',
    lonW: -123.1268642, lonE: -123.1221358, latS: 49.2706334, latN: 49.2733044,
    note: 'The Yaletown waterfront park on False Creek at the foot of Drake — seawall, big lawn and the dragon-boat shore. Washrooms are on record as a disagreement: the City flags "Y" and its own washroom dataset carries a "West side" site (match: null) inside the surveyed polygon, while the dealt layer names the park zero times — carried as measured, not adjudicated (receipts/RFC004-050.md).',
  },
  {
    id: 'george-wainborn-park',
    name: 'George Wainborn Park',
    lonW: -123.1306987, lonE: -123.1279982, latS: 49.2716995, latN: 49.2733283,
    note: 'The False Creek waterfront park on Beach Crescent at the foot of Richards — lawn, waterfall and seawall, west of David Lam Park along the shore.',
  },
  {
    id: 'emery-barnes-park',
    name: 'Emery Barnes Park',
    lonW: -123.125079, lonE: -123.123215, latS: 49.2759796, latN: 49.2773531,
    note: 'The Downtown park at Richards and Davie — a full city block of lawn and trees at 1170 Richards, inland from both shores.',
  },
  {
    id: 'coopers-park',
    name: 'Coopers\' Park',
    lonW: -123.1167518, lonE: -123.1120359, latS: 49.2725749, latN: 49.2740913,
    note: 'The False Creek north-shore park under the Cambie Bridge at 1020 Marinaside Crescent — courts and lawn between Marinaside Crescent and the seawall. Washrooms are on record as a disagreement between the City\'s own halves: its parks flag is "N" and the dealt layer agrees (no washroom), while its washroom dataset carries a Portland Loo site (match: null) inside the surveyed polygon — carried as measured, not adjudicated (receipts/RFC004-053.md).',
  },
  {
    id: 'creekside-park',
    name: 'Creekside Park',
    lonW: -123.1043834, lonE: -123.1021586, latS: 49.2720069, latN: 49.2755749,
    note: 'The park at the east end of False Creek at 1455 Quebec Street, beside Science World — lawns, a playground and the seawall at the head of the creek, in two parcels.',
  },
  // RFC-004 055 FOLLOW-ON (receipts/INTEGRATION-PARKS-055.md):
  // Vanier Park, surveyed after the 041–054 merge set was
  // fixed (commit 5b353e6), merged by the identical step —
  // ONE entry spanning both rings (the union bbox), the
  // shape the survey ships. Its washroom record is 050's
  // combination, so its note carries the same clause and
  // its id stands on washrooms_test's measured-no-washroom
  // list; the dealt washroom layer is untouched.
  {
    id: 'vanier-park',
    name: 'Vanier Park',
    lonW: -123.146225, lonE: -123.1384733, latS: 49.2740135, latN: 49.2788843,
    note: 'The Kitsilano shore park at 1000 Chestnut Street, beside the Maritime Museum — lawns and seawall at the mouth of False Creek, in two parcels. The two parcels are the outer rings of OSM relation 17511676. Area agrees on the combined figure: the surveyed rings measure 210,903 m² against the City\'s 169,500 m² (ratio 1.24). The primary ring touches the true shore — 12 coastline points fall inside it, spanning two coastline ways — while the second ring stands clear. Washrooms are on record as a disagreement: the City flags "Y" and its own washroom dataset carries a "Burrard Civic Marina" site (match: null) inside the surveyed primary ring, while the dealt layer names the park zero times — carried as measured, not adjudicated (receipts/RFC004-055.md). The name\'s only other bearer is a Mobi bike-share docking station (ref 0077) — a namesake, not the park.',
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
