// SKZ-C-03 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Percyphon crowd identity and shelter
// Kind: negative control
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-C-03.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

function makeResident(seedPhrase, index) {
  // compute vuuid via FNV-1a (simple)
  let v = 14695981039346656037;
  const phrase = seedPhrase + index;
  for (let i = 0; i < phrase.length; ++i) {
    v ^= phrase.charCodeAt(i);
    v = (v << 13) + v;
  }
  return { vuuid: v, anchor: true }; // anchor true means anchored shelter
}
