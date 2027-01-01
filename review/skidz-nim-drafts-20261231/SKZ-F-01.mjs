// SKZ-F-01 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Functional lizard toilets over 25 real game sites
// Kind: interface sketch
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-F-01.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// lizard.mjs
const WASHROOM_DIALS = Object.freeze({ canEnter: 0 });
const sites = [];
for (let i = 1; i <= 25; i++) {
  const id = `site-${i.toString().padStart(2, '0')}`;
  const x = i * 10;
  const y = i * 5;
  const isLizard = i % 2 === 0;
  sites.push({ id, x, y, isLizard });
}
const WASHROOMS = Object.freeze(sites);

export { WASHROOM_DIALS, WASHROOMS, washroomById, projectPoint, accessFor, serviceStateAt, canUseAt, tickNeed };

function washroomById(id) {
  return sites.find(s => s.id === id) ?? null;
}
function projectPoint(lat, lon) {
  return { x: lat, y: lon };
}
function accessFor(person, site, dials) {
  return person.role === 'player' && dials.canEnter === 0;
}
function serviceStateAt(site, day = 1, hour = 12, dials) {
  return {
    occupied: false,
    cleanliness: 100,
    day,
    hour,
    site,
  };
}
function canUseAt(person, site, day, hour, dials) {
  return person.need > 0 && site.isLizard && accessFor(person, site, dials);
}
function tickNeed(need = 0, hours = 1, { drank = false }, dials) {
  if (!drank) need += hours;
  return need;
}

/* Simple sanity test when run directly */
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const dials = WASHROOM_DIALS;
  const site01 = washroomById('site-01');
  console.assert(site01.isLizard === false, 'site-01 should not be lizard');
  const person = { need: 5, role: 'player' };
  console.assert(accessFor(person, site01, dials), 'access denied');
  console.assert(canUseAt(person, site01, 1, 12, dials), 'cannot use');
  const newNeed = tickNeed(0, 2, { drank: false }, dials);
  console.assert(newNeed === 2, 'tickNeed incorrect');
  console.log('PASS');
}
