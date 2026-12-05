// Character generator — deterministic residents on the Percyphon
// seed/trait layer (WO-11 consumption path, docs/FIND-PERCYPHON-PARKSEND.md).
//
// Percyphon generates IDENTITIES, not sprites. A resident is a
// 128-slot trait vector derived from (seed, env, index) by pure
// sha256/xxh3 arithmetic — the same resident on every machine,
// every load, forever. This module maps that vector onto the MCP
// art lane's layered appearance tables (client/assets/layers/)
// and a personality readout. It does NOT draw anything and it is
// NOT wired into the live tree yet (integration lane's job).
//
// WHICH ENGINE: the Rust percy-mcp binary is not built on this
// machine, so this is a JS port of the engine derivation, copied
// from ~/workspace/longtail/rust/percyphon/src/engine.rs +
// wordlist.rs and PROVEN byte-identical against golden vectors
// produced by a harness running the engine's own code with the
// real sha2 + xxhash-rust crates (768/768 slot coords, vuuids and
// anchors across 6 personas — tools/charactergen_test.mjs, golden
// fixture tools/fixtures-percyphon-golden.jsonl). If percy-mcp is
// ever stood up beside the game, its generate() output and this
// module's agree slot for slot; the port can be swapped without a
// single resident changing.
//
// Derivation (engine.rs, verbatim semantics):
//   seed        = sha256(seedPhrase)
//   salt        = sha256(seed || index_be32)[..16]
//   digest      = sha256(hex(salt) | "|" | env | "|" | index_be32)
//   vuuid       = "0x" + hex(digest)[..16]
//   anchor      = permute(wordlist[be32(digest[0..4]) % 51], index % 25)
//   slotData(i) = sha256(anchor | "|" | i | "|" | env)
//   slot.coord  = xxh3_128(slotData) as 32 hex chars
//   slot.valence= be64(slotData[0..8]) % 3 - 1        (-1 / 0 / +1)
//   slot.role   = PERSONA_ROLES[be32(slotData[0..4]) % 18]
//   slot 0 carries the anchor word; slots 0..27 are the identity trunk.

// ---------------------------------------------------------------- sha256
// Pure-JS synchronous SHA-256 (the engine's hash; WebCrypto is
// async, this module is not). ASCII/UTF-8 string or byte input.
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const rotr = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0;

function utf8Bytes(str) {
  const out = [];
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      const cp = 0x10000 + ((c - 0xd800) << 10) + (str.charCodeAt(++i) - 0xdc00);
      out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  return new Uint8Array(out);
}

export function sha256Bytes(input) {
  const msg = typeof input === 'string' ? utf8Bytes(input) : input;
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = msg.length * 8;
  const padded = new Uint8Array((((msg.length + 8) >> 6) + 1) << 6);
  padded.set(msg);
  padded[msg.length] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 4, bitLen >>> 0);
  dv.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000));
  const w = new Uint32Array(64);
  for (let block = 0; block < padded.length; block += 64) {
    for (let t = 0; t < 16; t++) w[t] = dv.getUint32(block + t * 4);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[t] + w[t]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  const out = new Uint8Array(32);
  const odv = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) odv.setUint32(i * 4, H[i]);
  return out;
}

const hexOf = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
const be32 = (bytes, off) => ((bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0;

// ---------------------------------------------------------------- xxh3-128
// XXH3-128 with the default secret, the 17..128-byte path at
// exactly 32 bytes of input (the only input size this engine ever
// hashes: a sha256 digest). Ported from xxhash-rust 0.8's
// xxh3_128_7to128 + mix16_b/mix32_b; proven against the crate's
// own output in the golden fixture.
const XXH3_SECRET = new Uint8Array([
  0xb8, 0xfe, 0x6c, 0x39, 0x23, 0xa4, 0x4b, 0xbe, 0x7c, 0x01, 0x81, 0x2c, 0xf7, 0x21, 0xad, 0x1c,
  0xde, 0xd4, 0x6d, 0xe9, 0x83, 0x90, 0x97, 0xdb, 0x72, 0x40, 0xa4, 0xa4, 0xb7, 0xb3, 0x67, 0x1f,
  0xcb, 0x79, 0xe6, 0x4e, 0xcc, 0xc0, 0xe5, 0x78, 0x82, 0x5a, 0xd0, 0x7d, 0xcc, 0xff, 0x72, 0x21,
  0xb8, 0x08, 0x46, 0x74, 0xf7, 0x43, 0x24, 0x8e, 0xe0, 0x35, 0x90, 0xe6, 0x81, 0x3a, 0x26, 0x4c,
  0x3c, 0x28, 0x52, 0xbb, 0x91, 0xc3, 0x00, 0xcb, 0x88, 0xd0, 0x65, 0x8b, 0x1b, 0x53, 0x2e, 0xa3,
  0x71, 0x64, 0x48, 0x97, 0xa2, 0x0d, 0xf9, 0x4e, 0x38, 0x19, 0xef, 0x46, 0xa9, 0xde, 0xac, 0xd8,
  0xa8, 0xfa, 0x76, 0x3f, 0xe3, 0x9c, 0x34, 0x3f, 0xf9, 0xdc, 0xbb, 0xc7, 0xc7, 0x0b, 0x4f, 0x1d,
  0x8a, 0x51, 0xe0, 0x4b, 0xcd, 0xb4, 0x59, 0x31, 0xc8, 0x9f, 0x7e, 0xc9, 0xd9, 0x78, 0x73, 0x64,
  0xea, 0xc5, 0xac, 0x83, 0x34, 0xd3, 0xeb, 0xc3, 0xc5, 0x81, 0xa0, 0xff, 0xfa, 0x13, 0x63, 0xeb,
  0x17, 0x0d, 0xdd, 0x51, 0xb7, 0xf0, 0xda, 0x49, 0xd3, 0x16, 0x55, 0x26, 0x29, 0xd4, 0x68, 0x9e,
  0x2b, 0x16, 0xbe, 0x58, 0x7d, 0x47, 0xa1, 0xfc, 0x8f, 0xf8, 0xb8, 0xd1, 0x7a, 0xd0, 0x31, 0xce,
  0x45, 0xcb, 0x3a, 0x8f, 0x95, 0x16, 0x04, 0x28, 0xaf, 0xd7, 0xfb, 0xca, 0xbb, 0x4b, 0x40, 0x7e,
]);
const U64 = (1n << 64n) - 1n;
const PRIME64_1 = 0x9e3779b185ebca87n;
const PRIME64_2 = 0xc2b2ae3d27d4eb4fn;
const PRIME64_4 = 0x85ebca77c2b2ae63n;
const PRIME_MX1 = 0x165667919e3779f9n;
const rd64le = (b, o) => {
  let v = 0n;
  for (let i = 7; i >= 0; i--) v = (v << 8n) | BigInt(b[o + i]);
  return v;
};
const mul128Fold64 = (a, b) => {
  const p = a * b;
  return ((p >> 64n) & U64) ^ (p & U64);
};
const mix16B = (inp, io, secOff) =>
  mul128Fold64(rd64le(inp, io) ^ rd64le(XXH3_SECRET, secOff),
               rd64le(inp, io + 8) ^ rd64le(XXH3_SECRET, secOff + 8));
const xxh64Avalanche = (x) => {
  x ^= x >> 37n;
  x = (x * PRIME_MX1) & U64;
  x ^= x >> 32n;
  return x;
};

export function xxh3_128_32(buf) {
  if (buf.length !== 32) throw new Error(`xxh3_128_32: need exactly 32 bytes, got ${buf.length}`);
  let lo = (32n * PRIME64_1) & U64;
  let hi = 0n;
  lo = (lo + mix16B(buf, 0, 0)) & U64;
  lo ^= (rd64le(buf, 16) + rd64le(buf, 24)) & U64;
  hi = (hi + mix16B(buf, 16, 16)) & U64;
  hi ^= (rd64le(buf, 0) + rd64le(buf, 8)) & U64;
  const lowOut = xxh64Avalanche((lo + hi) & U64);
  const highOut = (0n - xxh64Avalanche(
    (lo * PRIME64_1 + hi * PRIME64_4 + 32n * PRIME64_2) & U64)) & U64;
  return highOut.toString(16).padStart(16, '0') + lowOut.toString(16).padStart(16, '0');
}

// ---------------------------------------------------------------- engine
export const SLOT_COUNT = 128;
export const IDENTITY_TRUNK_END = 28;
export const PERSONA_ROLES = Object.freeze([
  'ledger', 'runner', 'scout', 'ghost', 'forge', 'cipher', 'herald', 'warden',
  'broker', 'mirror', 'anchor', 'drift', 'sentinel', 'weaver', 'probe', 'relay',
  'vault', 'oracle',
]);
// wordlist.rs builtin(), verbatim.
export const WORDLIST = Object.freeze([
  'anchor', 'beacon', 'cipher', 'drift', 'ember', 'forge', 'glimmer',
  'helix', 'iris', 'jade', 'knell', 'lumen', 'mirage', 'nexus', 'onyx',
  'prism', 'quill', 'rune', 'sigil', 'thorn', 'umber', 'vector', 'willow',
  'xenon', 'yarrow', 'zephyr', 'aether', 'basalt', 'cobalt', 'delta',
  'echo', 'flux', 'granite', 'harbor', 'ion', 'juniper', 'kelvin', 'larch',
  'meridian', 'nimbus', 'obsidian', 'pyre', 'quartz', 'ridge', 'slate',
  'talon', 'ursa', 'verge', 'warden', 'yield',
]);
// wordlist.rs permute(), verbatim (25 stable variants).
export function permuteAnchor(word, v) {
  const p = [
    word, `${word}light`, `neo${word}`, `${word}x`, `${word}_prime`,
    `${word}er`, `${word}ion`, `de${word}`, `${word}core`, `${word}wave`,
    `${word}byte`, `${word}node`, `${word}link`, `un${word}`, `${word}ate`,
    `re${word}`, `${word}ify`, `${word}sec`, `${word} line`, `${word}form`,
    `${word}gate`, `${word}shift`, `${word}mark`, `${word}drift`, `${word}zero`,
  ];
  return p[v % 25];
}

const concatBytes = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
};
const be32Bytes = (n) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);

function slotData(anchor, idx, env) {
  return sha256Bytes(concatBytes(utf8Bytes(anchor), utf8Bytes('|'), utf8Bytes(String(idx)), utf8Bytes('|'), utf8Bytes(env)));
}
function valenceOf(data) {
  let n = 0n;
  for (let i = 0; i < 8; i++) n = (n << 8n) | BigInt(data[i]);
  return Number(n % 3n) - 1;
}

/// The full Percyphon persona for (seedPhrase, env, index).
/// Byte-identical to the Rust engine's generate() — see header.
export function generatePersona(seedPhrase, env, index) {
  const seed = sha256Bytes(seedPhrase);
  const saltFull = sha256Bytes(concatBytes(seed, be32Bytes(index)));
  const salt = saltFull.slice(0, 16);
  const digest = sha256Bytes(concatBytes(
    utf8Bytes(hexOf(salt)), utf8Bytes('|'), utf8Bytes(env), utf8Bytes('|'), be32Bytes(index)));
  const vuuid = `0x${hexOf(digest).slice(0, 16)}`;
  const base = WORDLIST[be32(digest, 0) % WORDLIST.length];
  const anchor = permuteAnchor(base, index % 25);
  const slots = [];
  for (let idx = 0; idx < SLOT_COUNT; idx++) {
    const d = slotData(anchor, idx, env);
    slots.push({
      index: idx,
      coord: xxh3_128_32(d),
      valence: valenceOf(d),
      role: PERSONA_ROLES[be32(d, 0) % PERSONA_ROLES.length],
      ...(idx === 0 ? { anchor } : {}),
    });
  }
  return { vuuid, anchor, index, slots };
}

// ---------------------------------------------------------------- mapping
// Appearance: the MCP art lane's layer files (client/assets/layers/,
// 43 PNGs). Categories and variants are the files on disk, named
// <category>_<variant>_<dir>.png. Picks come from identity-trunk
// slots (1..5), so a resident's look lives in their trunk: the
// engine's pick style (be32 of the slot hash % table length).
export const LAYER_TABLE = Object.freeze({
  head: Object.freeze(['cap_ev', 'hair_bun_grey', 'hair_long', 'hood_grey', 'toque_red']),
  top: Object.freeze(['hoodie_rust', 'jacket_black', 'parka_green', 'slicker_yellow', 'tee_white']),
  bottom: Object.freeze(['jeans', 'pants_black', 'shorts_khaki', 'track_grey']),
  feet: Object.freeze(['boots_brown', 'runners_white', 'shoes_black']),
  acc: Object.freeze(['none', 'backpack_grey', 'backpack_red', 'bag_shoulder']),
});
const LAYER_CATEGORIES = Object.freeze(['head', 'top', 'bottom', 'feet', 'acc']);
// Disk truth: the art lane shipped acc_bag_shoulder with a down
// frame only (no _up). The generator names only files that exist;
// if the up frame is ever drawn, remove the entry and residents
// gain it automatically — their picks do not change.
export const LAYER_DOWN_ONLY = Object.freeze(new Set(['acc:bag_shoulder']));
const layerFile = (category, variant, dir) => {
  if (variant === 'none') return null;
  if (dir === 'up' && LAYER_DOWN_ONLY.has(`${category}:${variant}`)) return null;
  return `${category}_${variant}_${dir}.png`;
};

function pickFrom(slotHashBytes, table) {
  return table[be32(slotHashBytes, 0) % table.length];
}

// Personality readout: roles + valences folded to street terms.
// trunkRole  — most frequent role across the identity trunk
//              (ties break by PERSONA_ROLES order: authored, stable).
// traits     — the three most frequent roles across all 128 slots.
// temperament— the valence sum banded: <= -10 'sour',
//              >= +10 'sunny', between them 'steady'. Calibrated
//              on measurement, not vibes: the sum of 128 ternary
//              valences concentrates near 0 (200 residents:
//              range -22..+26), so ±10 puts ~15% in each tail and
//              all three bands are common street weather.
export function personaReadout(persona) {
  const counts = new Map(PERSONA_ROLES.map((r) => [r, 0]));
  const trunkCounts = new Map(PERSONA_ROLES.map((r) => [r, 0]));
  let valenceSum = 0;
  persona.slots.forEach((s, i) => {
    counts.set(s.role, counts.get(s.role) + 1);
    if (i < IDENTITY_TRUNK_END) trunkCounts.set(s.role, trunkCounts.get(s.role) + 1);
    valenceSum += s.valence;
  });
  const byCountThenRoleOrder = (a, b) =>
    (b[1] - a[1]) || (PERSONA_ROLES.indexOf(a[0]) - PERSONA_ROLES.indexOf(b[0]));
  const trunkRole = [...trunkCounts.entries()].sort(byCountThenRoleOrder)[0][0];
  const traits = [...counts.entries()].sort(byCountThenRoleOrder).slice(0, 3).map(([r]) => r);
  const temperament = valenceSum <= -10 ? 'sour' : valenceSum >= 10 ? 'sunny' : 'steady';
  return { trunkRole, traits, temperament, valenceSum };
}

/// One deterministic resident. Same (seedPhrase, env, index) in,
/// the identical resident out — serialise with residentKey() for
/// the byte-exact form.
export function generateResident(seedPhrase, env, index) {
  const persona = generatePersona(seedPhrase, env, index);
  const appearance = {};
  const files = { down: ['base_down.png'], up: ['base_up.png'], left: ['base_left.png'], right: ['base_right.png'] };
  LAYER_CATEGORIES.forEach((category, ci) => {
    // trunk slot bytes: re-derive the slot hash from its coord is
    // lossy — use the slot's own data via a fresh derivation.
    const d = slotData(persona.anchor, ci + 1, env);
    const variant = pickFrom(d, LAYER_TABLE[category]);
    appearance[category] = variant;
    for (const dir of ['down', 'up']) {
      const f = layerFile(category, variant, dir);
      if (f) files[dir].push(f);
    }
  });
  const readout = personaReadout(persona);
  return {
    id: persona.vuuid,
    seed: seedPhrase,
    env,
    index,
    anchor: persona.anchor,
    name: persona.anchor.charAt(0).toUpperCase() + persona.anchor.slice(1),
    persona: {
      vuuid: persona.vuuid,
      anchor: persona.anchor,
      trunkRole: readout.trunkRole,
      traits: readout.traits,
      temperament: readout.temperament,
      valenceSum: readout.valenceSum,
    },
    appearance,
    files,
  };
}

/// Canonical byte form of a resident: fixed key order, no floats.
/// Two generations of the same resident produce identical strings.
export function residentKey(resident) {
  const r = resident;
  return JSON.stringify({
    id: r.id, seed: r.seed, env: r.env, index: r.index,
    anchor: r.anchor, name: r.name,
    persona: {
      vuuid: r.persona.vuuid, anchor: r.persona.anchor,
      trunkRole: r.persona.trunkRole, traits: r.persona.traits,
      temperament: r.persona.temperament, valenceSum: r.persona.valenceSum,
    },
    appearance: {
      head: r.appearance.head, top: r.appearance.top, bottom: r.appearance.bottom,
      feet: r.appearance.feet, acc: r.appearance.acc,
    },
    files: { down: r.files.down, up: r.files.up, left: r.files.left, right: r.files.right },
  });
}

/// Canonical byte form of a full persona (the golden-fixture form).
export function personaKey(persona) {
  return JSON.stringify({
    vuuid: persona.vuuid, anchor: persona.anchor, index: persona.index,
    slots: persona.slots.map((s) => ({
      i: s.index, coord: s.coord, valence: s.valence, role: s.role,
    })),
  });
}
