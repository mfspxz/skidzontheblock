// SKZ-B-01 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Rotate Mr MRSA, Mr Pokey and Illuminaughty per bus arrival
// Kind: interface sketch
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-B-01.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// Rotator for deterministic per‑arrival character assignment
class Rotator {
  /**
   * @param {number} offset - Seed value (0‑2). Deterministic starting point.
   */
  constructor(offset = 0) {
    this.offset = ((offset % 3) + 3) % 3; // normalize
    this.last = null;                     // last assigned character
    this.seen = new Map();                // arrivalId → assigned character
  }

  /**
   * Assign a character to the given arrival ID.
   * @param {string} arrivalId - Unique identifier for the arrival event.
   * @returns {string} Assigned character name.
   */
  assign(arrivalId) {
    if (this.seen.has(arrivalId)) {
      return this.seen.get(arrivalId);
    }

    const chars = ['Mr MRSA', 'Mr Pokey', 'Illuminaughty'];
    let i = this.offset;
    let attempts = 0;

    while (attempts < 3) {
      const c = chars[i];
      if (c !== this.last) {
        this.last = c;
        this.offset = (i + 1) % 3;
        this.seen.set(arrivalId, c);
        return c;
      }
      i = (i + 1) % 3;
      attempts++;
    }

    // Fallback – should never happen with three distinct names
    this.last = chars[0];
    this.seen.set(arrivalId, this.last);
    return this.last;
  }
}

/* ---------- tiny inline test (run with node file.mjs) ---------- */
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  function runTests() {
    const r = new Rotator(0); // seed = 0 → start with Mr MRSA

    // First three arrivals should cycle through the characters
    const a1 = r.assign('arrival-1');
    const a2 = r.assign('arrival-2');
    const a3 = r.assign('arrival-3');

    if (a1 !== 'Mr MRSA') throw new Error('expected Mr MRSA');
    if (a2 !== 'Mr Pokey') throw new Error('expected Mr Pokey');
    if (a3 !== 'Illuminaughty') throw new Error('expected Illuminaughty');

    // Duplicate ID must return the same character, not change state
    const a1again = r.assign('arrival-1');
    if (a1again !== a1) throw new Error('duplicate should return same');

    // Next assignment must differ from the last assigned (Illuminaughty)
    const a4 = r.assign('arrival-4');
    if (a4 === a3) throw new Error('should not repeat last character');

    console.log('PASS');
  }

  runTests();
}
