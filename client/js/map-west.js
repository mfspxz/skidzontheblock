// West-side compiler sources: the slice extends to Granville/Seymour so
// DCTRL (328 W Hastings) stands on dealt ground. Lots are procedural —
// the real west extract is still WO-2 — but they obey the same road
// bands, setbacks and life-size metre rules as the DTES slice.
const WEST_CROSS_SPECS = [
  ['Seymour Street', -123.11884],
  ['Granville Street', -123.11684],
  ['Beatty Street', -123.11384],
  ['Homer Street', -123.11184],
];

// The DCTRL storefront card owns this rect; no lot may stand in it.
const DCTRL_CARD = { x: 132482, y: 136100, width: 672, height: 480 };

const LOT_NAMES = [
  'Hastings West Rooms', 'Granville SRO', 'Beatty Garage', 'Homer Tailor',
  'Seymour Print Shop', 'West Cordova Warehouse', 'Pender West Grocery',
  'Keefer West Hall', 'Georgia West Annex', 'Hastings Radio Repair',
];

function overlaps(a, b, pad) {
  return a.x < b.x + b.width + pad && a.x + a.width + pad > b.x
    && a.y < b.y + b.height + pad && a.y + a.height + pad > b.y;
}

export function westBuildingSources(projectLon, projectLat, streets, crossStreets) {
  const M = 32;
  const sources = [];
  const westCross = WEST_CROSS_SPECS.map(([name, lon]) => ({
    name, centerX: projectLon(lon), width: 8 * M,
  }));
  const chain = [...westCross, ...crossStreets];
  // Extended maps already include the west streets. Traverse each block
  // once for placement. Keep the old serial slots for shadow copies so a
  // removed duplicate cannot renumber later lot IDs, facades or saves.
  const placed = new Set();
  let serial = 0;
  for (let xi = 0; xi < chain.length - 1; xi += 1) {
    const west = chain[xi];
    const east = chain[xi + 1];
    if (west.centerX >= projectLon(-123.10984)) break;
    const band = west.name + '/' + east.name;
    const duplicate = placed.has(band);
    placed.add(band);
    for (let yi = 0; yi < streets.length - 1; yi += 1) {
      const north = streets[yi];
      const south = streets[yi + 1];
      const block = {
        x: west.centerX + west.width / 2 + 2 * M,
        y: north.y + north.height + 2 * M,
        width: east.centerX - east.width / 2 - 2 * M - (west.centerX + west.width / 2 + 2 * M),
        height: south.y - 2 * M - (north.y + north.height + 2 * M),
      };
      if (block.width < 12 * M || block.height < 8 * M) continue;
      const lots = 2 + ((xi + yi) % 3);
      const gap = 1 * M;
      const lotW = (block.width - gap * (lots - 1)) / lots;
      for (let li = 0; li < lots; li += 1) {
        const lot = {
          x: block.x + li * (lotW + gap),
          y: block.y + (li % 2) * 1.5 * M,
          width: lotW,
          height: block.height - (li % 2) * 1.5 * M,
        };
        if (lot.width < 6 * M) continue;
        if (overlaps(lot, DCTRL_CARD, 8)) continue;
        serial += 1;
        if (duplicate) continue;
        const name = (xi + yi + li) % 4 === 0 ? LOT_NAMES[(xi * 3 + yi * 5 + li) % LOT_NAMES.length] : undefined;
        sources.push({
          id: 900000000 + serial,
          name,
          points: [
            [lot.x, lot.y],
            [lot.x + lot.width, lot.y],
            [lot.x + lot.width, lot.y + lot.height],
            [lot.x, lot.y + lot.height],
          ],
        });
      }
    }
  }
  return sources;
}

export { WEST_CROSS_SPECS };