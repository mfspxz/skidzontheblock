// Explorer route planning for X1 (F-13 fix, receipts/F13-EXPLORER.md).
//
// The defect this answers: X1 aimed the pilot at the dealt place
// points raw. Those points are lat/lon centroids — 46% of them sit
// more than the goto arrival radius (60px) from any ground the body
// can occupy, and 34% sit more than the visit radius (160px) from
// it, so neither check could ever fire for them no matter how the
// pilot steered; and the global rng shuffle made the median leg
// 17,417px (68s of the 100s leg budget before any obstacle), so a
// 12-minute session attempted ~10 cross-band legs. Other personas
// already know the centroid lesson (eatSomewhere / sleepAtSpot:
// "the centroid is unreachable (footprints) — try the verbs from
// the edge"); X1 was the one consumer that never dealt with it.
//
// The plan, per waypoint: find the stand-point — the nearest
// position the body can actually occupy to the dealt point — and
// split the set into the visit-reachable and the rest. The route
// returned is the greedy nearest-neighbour tour from `start`;
// the session consumes the same set nearest-first, re-picked
// after every leg from where the body actually ended it (a
// static tour strands the walker after the first wedged leg —
// measured in the F-13 receipt). A waypoint whose stand-point is >= the visit radius
// from its dealt point can never register under the shipped visit
// check (<160px from the dealt point): it is reported in
// `unreachable`, named, and not routed — burning session time on
// it could only ever produce another zero.
import { Map } from '../../dist/js/map.js';

// The body box, from client/js/player.js canOccupy():
// HALF_WIDTH 6, HALF_HEIGHT 8 over CONFIG.TILE (Map.tileSize).
const HALF_WIDTH = 6;
const HALF_HEIGHT = 8;
const EDGE_EPSILON = 0.0001;

export function bodyFits(x, y) {
  const TILE = Map.tileSize;
  const left = Math.floor((x - HALF_WIDTH) / TILE);
  const right = Math.floor((x + HALF_WIDTH - EDGE_EPSILON) / TILE);
  const top = Math.floor((y - HALF_HEIGHT) / TILE);
  const bottom = Math.floor((y + HALF_HEIGHT - EDGE_EPSILON) / TILE);
  for (let ty = top; ty <= bottom; ty += 1) {
    for (let tx = left; tx <= right; tx += 1) {
      if (Map.isSolid(tx, ty)) return false;
    }
  }
  return true;
}

// Nearest bodyFits position to (x, y): expanding square rings on a
// 16px lattice, first hit wins (±16px). Returns {x, y, d} or null
// when nothing fits within `cap` px.
export function standPointFor(x, y, cap = 3200) {
  if (bodyFits(x, y)) return { x, y, d: 0 };
  for (let r = 16; r <= cap; r += 16) {
    for (let dx = -r; dx <= r; dx += 16) {
      if (bodyFits(x + dx, y - r)) return { x: x + dx, y: y - r, d: Math.hypot(dx, r) };
      if (bodyFits(x + dx, y + r)) return { x: x + dx, y: y + r, d: Math.hypot(dx, r) };
    }
    for (let dy = -r + 16; dy <= r - 16; dy += 16) {
      if (bodyFits(x - r, y + dy)) return { x: x - r, y: y + dy, d: Math.hypot(r, dy) };
      if (bodyFits(x + r, y + dy)) return { x: x + r, y: y + dy, d: Math.hypot(r, dy) };
    }
  }
  return null;
}

// waypoints: [{name, kind, x, y}] as X1 builds them (dealt points).
// start: {x, y} the body stands at when the session opens.
// visitRadius: the session's shipped visit check distance (160).
// The tour is greedy nearest-neighbour over stand-points from the
// body's actual start — deterministic, so runs stay comparable
// (the property the rng shuffle claimed to protect). An earlier
// draft drew the tour's first waypoint from the rng: the body
// then spent the whole session travelling to a deep start and
// visited ~0 (measured, receipts/F13-EXPLORER.md). Per-seed
// rotational starts are a named remainder, not built here.
export function planExplorerRoute(waypoints, start, visitRadius = 160) {
  const route = [];
  const unreachable = [];
  for (const wp of waypoints) {
    const stand = standPointFor(wp.x, wp.y);
    const entry = { ...wp, stand };
    if (stand && stand.d < visitRadius) route.push(entry);
    else unreachable.push(entry);
  }
  const ordered = [];
  let cur = start;
  const pool = [...route];
  while (pool.length) {
    let bi = 0, bd = Infinity;
    pool.forEach((w, i) => {
      const d = Math.hypot(w.stand.x - cur.x, w.stand.y - cur.y);
      if (d < bd) { bd = d; bi = i; }
    });
    const next = pool.splice(bi, 1)[0];
    ordered.push(next);
    cur = next.stand;
  }
  return { route: ordered, unreachable };
}
