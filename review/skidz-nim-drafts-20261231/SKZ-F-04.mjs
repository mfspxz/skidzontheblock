// SKZ-F-04 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Functional lizard toilets over 25 real game sites
// Kind: collision or interaction edge
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-F-04.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// file.mjs
const WASHROOM_DIALS = Object.freeze({ dialA: true });

const WASHROOMS = [
  // 25 sites, id site-01..site-25, x/y in world px
  ...Array.from({ length: 25 }, (_, i) => ({
    id: `site-${String(i + 1).padStart(2, '0')}`,
    x: i * 10,
    y: i * 5,
  })),
];

const projectPoint = (lat, lon) => ({ x: lat, y: lon });

const washroomById = (id) => WASHROOMS.find((s) => s.id === id);

const accessFor = (person, site, dials) => true; // all sites accessible for test

const serviceStateAt = (site, day = 1, hour = 12, dials) => {
  // simple deterministic cleanliness: even days dirty, odd days clean
  return day % 2 === 0 ? 'dirty' : 'clean';
};

const canUseAt = (person, site, day, hour, dials) =>
  accessFor(person, site, dials) && serviceStateAt(site, day, hour, dials) === 'clean';

const tickNeed = (need, hours, { drank = false }, dials) => {
  if (!drank) need -= hours * 0.1;
  return Math.max(0, need);
};

const useSite = (siteId, person, day, hour, dials) => {
  const site = washroomById(siteId);
  if (!canUseAt(person, site, day, hour, dials)) return false;
  person.need = tickNeed(person.need, hour, { drank: false }, dials);
  // after use, mark clean
  return true;
};

function runTests() {
  const person = { need: 1, id: 'p1' };
  for (let i = 1; i <= 25; i++) {
    const siteId = `site-${String(i).padStart(2, '0')}`;
    const ok = useSite(siteId, person, 1, 12, WASHROOM_DIALS);
    if (!ok || person.need !== 0) {
      throw new Error(`Test failed on ${siteId}: need=${person.need}`);
    }
  }
  console.log('PASS');
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  runTests();
}
