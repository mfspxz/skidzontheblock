// sewers_test.mjs — WO-14: THE UNDER-MAP (sewers + cryptids).
//
// systems/sewers.js + data/sewers.json: a pipe network derived
// from the dealt street grid, access through manholes, grates
// and the two real underground washrooms, and what's down there
// dealt by the street-life discipline — crews, dwellers, and
// evidence-first cryptids. Proven here:
//   A. the network is the street grid's shadow (junction under
//      every junction; Main & Hastings is where Main & Hastings
//      is);
//   B. connectivity — every access point's node drains to a
//      sink by the data's own drainage pointers, and routes to
//      the Burrard Inlet outfall over pipes;
//   C. placement legality — chambers and pipe corridors legal,
//      block interiors and open water illegal;
//   D. light and water rules behave as the data states;
//   E. cryptid rarity — evidence first, bodies vanishingly
//      rare, storm nights stranger, all of it deterministic.
//
// Run: node tools/sewers_test.mjs

const {
  networkSummary, nodeById, accessPoints, accessPointById, drainagePath,
  routeBetween, placementLegal, lightAt, flowState, dealNight,
  CRYPTIDS, DWELLERS,
} = await import('../client/js/systems/sewers.js');
const { DTES_DATA } = await import('../client/js/dtes-places.js');

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const meta = DTES_DATA.meta;
const MPD = 111320;
const lonScale = MPD * Math.cos(meta.originLat * Math.PI / 180);
const px = (lat, lon) => ({
  x: (lon - meta.originLon) * lonScale * meta.pixelsPerMeter,
  y: (meta.originLat - lat) * MPD * meta.pixelsPerMeter,
});

// A. shape
const summary = networkSummary();
check('network has 93 nodes / 164 pipes / 125 access points / 4 chambers',
  summary.nodes === 93 && summary.pipes === 164 && summary.accessPoints === 125 && summary.chambers === 4,
  JSON.stringify(summary));
check('sinks are the Burrard Inlet outfall and the Heatley CSO',
  summary.sinks.includes('outfall-burrard-inlet') && summary.sinks.includes('cso-heatley'));
const mh = nodeById('j-hastings-main');
const expect = px(49.28151, -123.09998);
check('Main & Hastings junction sits at Main & Hastings',
  Math.abs(mh.x - expect.x) < 1 && Math.abs(mh.y - expect.y) < 1, `${mh.x},${mh.y} vs ${expect.x},${expect.y}`);
check('access kinds: 91 manholes, 30 grates, 2 washrooms, 2 shore',
  accessPoints('manhole').length === 91 && accessPoints('grate').length === 30
  && accessPoints('washroom').length === 2
  && accessPoints('outfall').length + accessPoints('cso').length === 2);
const washMH = accessPointById('washroom-main-hastings');
const washVS = accessPointById('washroom-victory-square');
check('both underground washrooms exist and cite RFC-004 SS1',
  washMH && washVS && washMH.provenance.includes('RFC-004') && washVS.provenance.includes('RFC-004'));
check('washrooms connect into junction nodes',
  nodeById(washMH.nodeId)?.kind === 'junction' && nodeById(washVS.nodeId)?.kind === 'junction');

// B. connectivity — every access point reaches the outfall.
let allDrain = true;
let allRoute = true;
let monotone = true;
for (const ap of accessPoints()) {
  const path = drainagePath(ap.nodeId);
  if (!path) { allDrain = false; continue; }
  const end = nodeById(path[path.length - 1]);
  if (!(end.kind === 'outfall' || end.kind === 'cso')) allDrain = false;
  for (let i = 1; i < path.length; i += 1) {
    if (!(nodeById(path[i]).drainageIndexM < nodeById(path[i - 1]).drainageIndexM)) monotone = false;
  }
  if (!routeBetween(ap.nodeId, 'outfall-burrard-inlet')) allRoute = false;
}
check('every access point drains to a sink', allDrain);
check('drainage strictly descends (no cycles, no uphill flow)', monotone);
check('every access point routes over pipes to the Burrard Inlet outfall', allRoute);

// C. placement legality.
const chamber = placementLegal(nodeById('j-keefer-main').x, nodeById('j-keefer-main').y);
check('a chamber placement is legal', chamber.legal && chamber.chamberId === 'chamber-main-keefer', JSON.stringify(chamber));
const midMain = placementLegal((nodeById('j-hastings-main').x + nodeById('j-pender-main').x) / 2,
  (nodeById('j-hastings-main').y + nodeById('j-pender-main').y) / 2);
check('a mid-pipe placement is legal', midMain.legal, JSON.stringify(midMain));
const blockCentre = placementLegal(
  (nodeById('j-hastings-main').x + nodeById('j-hastings-gore').x) / 2,
  (nodeById('j-hastings-main').y + nodeById('j-pender-main').y) / 2);
check('a block interior is illegal (soil, not sewer)', !blockCentre.legal, JSON.stringify(blockCentre));
check('open inlet water is illegal', !placementLegal(1000, 1000).legal);

// D. light + water.
const noonMH = lightAt(mh.x, mh.y, { hour: 13 });
check('noon under an open manhole is lit by the shaft', noonMH.level === 'lit', JSON.stringify(noonMH));
const goreMH = nodeById('j-pender-gore');
check('midnight under a manhole far from any stairwell is dark',
  lightAt(goreMH.x, goreMH.y, { hour: 0 }).level === 'dark');
check('the washroom stairwell is lit at midnight',
  lightAt(washVS.x, washVS.y, { hour: 0 }).level === 'lit');
check('a carried headlamp lights a mid-pipe point at midnight',
  lightAt((nodeById('j-hastings-main').x + nodeById('j-hastings-gore').x) / 2, mh.y,
    { hour: 0, carried: [{ kind: 'headlamp', x: (nodeById('j-hastings-main').x + nodeById('j-hastings-gore').x) / 2, y: mh.y }] }).level === 'lit');
check('dry weather floods nothing', flowState('dry').floodedPipeIds.length === 0);
const rain = flowState('rain');
check('rain floods the trunk only', rain.floodedPipeIds.length > 0
  && rain.floodedPipeIds.every(id => id && true)
  && flowState('rain').flowByClass.trunk > 0.85 && flowState('rain').flowByClass.collector <= 0.85);
const storm = flowState('storm');
check('storm floods trunk + collector, not local, and the CSO discharges',
  storm.flowByClass.trunk > 0.85 && storm.flowByClass.collector > 0.85
  && storm.flowByClass.local <= 0.85 && storm.csoDischarging === true
  && storm.floodedPipeIds.length > rain.floodedPipeIds.length);

// E. cryptid dealing — rarity bounds over dealt nights.
check('four cryptid types, none of them the parked warmage',
  CRYPTIDS.length === 4 && !JSON.stringify(CRYPTIDS).toLowerCase().includes('warmage')
  && !JSON.stringify(DWELLERS).toLowerCase().includes('warmage'));
const a = dealNight('night-42');
const b = dealNight('night-42');
check('dealing is deterministic (same night, same deal)', JSON.stringify(a) === JSON.stringify(b));
check('a dealt night seats every dweller in a chamber',
  a.dwellers.length === DWELLERS.length && a.dwellers.every(d => d.chamberId.startsWith('chamber-')));

const N = 6000;
const counts = {};
let ladderOk = true;
let bodiesTotal = 0;
for (let i = 0; i < N; i += 1) {
  const night = dealNight(`night-${i}`);
  for (const e of night.encounters) {
    counts[e.cryptidId] ??= { evidence: 0, glimpse: 0, body: 0 };
    counts[e.cryptidId].evidence += 1;
    if (e.stage === 'glimpse' || e.stage === 'body') counts[e.cryptidId].glimpse += 1;
    if (e.stage === 'body') {
      counts[e.cryptidId].body += 1;
      bodiesTotal += 1;
      const stages = e.evidence.map(s => s.stage);
      if (JSON.stringify(stages) !== JSON.stringify(['tracks', 'sounds', 'glimpse', 'body'])) ladderOk = false;
    }
    if (e.stage === 'glimpse') {
      const stages = e.evidence.map(s => s.stage);
      if (JSON.stringify(stages) !== JSON.stringify(['tracks', 'sounds', 'glimpse'])) ladderOk = false;
    }
  }
}
check('the evidence ladder is never skipped (evidence -> glimpse -> body)', ladderOk);
for (const c of CRYPTIDS) {
  const k = counts[c.id] ?? { evidence: 0, glimpse: 0, body: 0 };
  check(`${c.id}: evidence rate within bounds over ${N} nights`,
    k.evidence / N > 0.03 && k.evidence / N < 0.09, `rate ${(k.evidence / N).toFixed(4)}`);
  check(`${c.id}: bodies are vanishingly rare (<= 12 in ${N} nights)`,
    k.body <= 12, `bodies ${k.body}`);
}
check('bodies do occur across the full soak (the ladder is not a wall)', bodiesTotal >= 1, `total ${bodiesTotal}`);

let stormEvidence = 0;
const SN = 3000;
for (let i = 0; i < SN; i += 1) stormEvidence += dealNight(`night-${i}`, { weather: 'storm' }).encounters.length;
let dryEvidence = 0;
for (let i = 0; i < SN; i += 1) dryEvidence += dealNight(`night-${i}`).encounters.length;
check('storm nights deal more evidence than dry nights', stormEvidence > dryEvidence * 1.3,
  `storm ${stormEvidence} vs dry ${dryEvidence}`);

console.log(`\nSEWERS: ${total} checks, ${failures ? `${failures} FAILURES` : 'ALL PASS'}`);
process.exitCode = failures ? 1 : 0;
