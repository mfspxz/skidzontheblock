// SKZ-B-04 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Rotate Mr MRSA, Mr Pokey and Illuminaughty per bus arrival
// Kind: collision or interaction edge
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-B-04.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

class ArrivalRotator {
  constructor(seed = 0) {
    this.seed = seed & 3;
    this.lastIdx = null;
    this.order = [(this.seed)%3, (this.seed+1)%3, (this.seed+2)%3];
    this.cache = new Map();
  }

  assign(arrivalId) {
    if (this.cache.has(arrivalId)) return this.cache.get(arrivalId);
    if (this.lastIdx === null) {
      this.lastIdx = this.order[0];
    } else {
      // find next index in order that differs from lastIdx
      let i = 0;
      while (this.order[i] === this.lastIdx) i = (i + 1) % 3;
      this.lastIdx = this.order[i];
    }
    const char = ['Mr MRSA','Mr Pokey','Illuminaughty'][this.lastIdx];
    this.cache.set(arrivalId, char);
    return char;
  }
}
