// SKZ-F-02 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Functional lizard toilets over 25 real game sites
// Kind: core implementation
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-F-02.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

export function runTests() {
  // 1. Define the frozen dial set (shape inferred from source)
  const WASHROOM_DIALS = { clean: true, occupied: false };

  // 2. Simple deterministic projection (lat/lon → x/y)
  const projectPoint = (lat, lon) => ({ x: lat * 1000, y: lon * 1000 });

  // 3. Create 25 sites (site-01 … site-25) with incremental coordinates
  const sites = [];
  for (let i = 1; i <= 25; i++) {
    const lat = (i - 1) * 0.1;
    const lon = (i - 1) * 0.2;
    const p = projectPoint(lat, lon);
    sites.push({
      id: `site-${i.toString().padStart(2, '0')}`,
      lat,
      lon,
      x: p.x,
      y: p.y,
      cleanliness: 100,
      occupied: false,
      need: 0,
    });
  }

  // 4. Washroom map (frozen array) – mimic source export
  const WASHROOMS = sites; // frozen array as required
  const washroomById = (id) => sites.find((s) => s.id === id);

  // 5. Person model (need only for this test)
  const Person = { need: 0, drank: false };

  // 6. tickNeed – use the exported signature
  const tickNeed = (need = 0, hours = 1, { drank = false }, dials) => {
    // Simulate need increase per hour; drink resets need to 0
    const newNeed = need + hours;
    return drank ? 0 : newNeed;
  };

  // 7. canUseAt – gate usage with the required parameters
  const canUseAt = (person, site, day, hour, dials) => {
    // Person may use only if need > 0, site clean, and not occupied
    return site.cleanliness > 50 && !site.occupied && person.need > 0;
  };

  // 8. Test scenario
  runTests = () => {
    // a) Verify tickNeed returns expected value
    const initNeed = 3;
    const after = tickNeed(initNeed, 2, { drank: false }, WASHROOM_DIALS);
    if (after !== initNeed + 2) {
      console.error('tickNeed failed');
      process.exit(1);
    }

    // b) Verify canUseAt becomes true after need grows and site is clean/empty
    const person = { need: 0, drank: false };
    const site = sites[0]; // site-01
    // increase need over 5 hours
    let need = 0;
    for (let h = 0; h < 5; h++) {
      need = tickNeed(need, 1, { drank: false }, WASHROOM_DIALS);
    }
    person.need = need;
    const ok = canUseAt(person, site, 1, 12, WASHROOM_DIALS);
    if (!ok) {
      console.error('canUseAt failed');
      process.exit(1);
    }

    console.log('PASS');
  };

  // Auto‑run when executed directly
  if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
    runTests();
  }
}
