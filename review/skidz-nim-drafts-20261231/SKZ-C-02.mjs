// SKZ-C-02 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Percyphon crowd identity and shelter
// Kind: core implementation
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-C-02.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  // FNV‑1a 32‑bit hash
  function fnv1a(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = (hash << 1) + hash;
    }
    return hash >>> 0;
  }

  // Deterministic resident generator (shape matches source expectations)
  function generateResident(seedPhrase, env, index) {
    const vuuid = `${seedPhrase}-${env}-${index}`;
    const anchor = `anchor-${index}`;
    return { vuuid, anchor };
  }

  // Retrieve resident for a stable slot ID
  function getResident(slotId, seedPhrase, env) {
    const index = fnv1a(String(slotId));
    return generateResident(seedPhrase, env, index);
  }

  // Choose shelter: raining → anchored spot, else none
  function chooseShelter(slotId, isRaining, seedPhrase, env) {
    const resident = getResident(slotId, seedPhrase, env);
    return isRaining ? resident.anchor : null;
  }

  function runTests() {
    const seed = "testSeed";
    const env = "default";
    const slots = [10, 20, 30];

    // Identity stability checks
    for (const s of slots) {
      const r1 = getResident(s, seed, env);
      const r2 = getResident(s, seed, env);
      if (r1.vuuid !== r2.vuuid) throw new Error(`VUUID mismatch slot ${s}`);
      if (r1.anchor !== r2.anchor) throw new Error(`Anchor mismatch slot ${s}`);
    }

    // Shelter rule checks
    for (const s of slots) {
      const anchored = chooseShelter(s, true, seed, env);
      const notAnchored = chooseShelter(s, false, seed, env);
      const expectedAnchor = `anchor-${fnv1a(String(s))}`;
      if (anchored !== expectedAnchor) throw new Error(`Shelter anchor mismatch slot ${s}`);
      if (notAnchored !== null) throw new Error(`Expected null when not raining slot ${s}`);
    }
    console.log("PASS all tests");
  }

  runTests();
}
