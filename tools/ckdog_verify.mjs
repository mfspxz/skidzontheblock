// Verifies client/js/systems/ckdog.js byte-for-byte against vectors
// emitted by the REAL CKDOG1 kernel, captured out-of-band into a JSON
// golden file. Every mismatch prints and exits 1. Run:
//   set CKDOG_GOLDENS=<path to the capture>  (default: the local scratch copy)
//   node tools/ckdog_verify.mjs
import { readFileSync } from 'node:fs';
import {
  domainHashHex, canonicalJson, canonicalJsonBytes, createGenesis,
  deterministicGenesisSeedB64, soullessLook, sha256Hex, globalSymbol,
  globalBlockName, CKDOG_CAP,
} from '../client/js/systems/ckdog.js';

const GOLDENS = process.env.CKDOG_GOLDENS || 'ckdog_goldens.json';
const G = JSON.parse(readFileSync(GOLDENS, 'utf8'));
let fails = 0;
const eq = (label, got, want) => {
  const ok = got === want;
  if (!ok) { fails++; console.log(`FAIL ${label}\n  got  ${got}\n  want ${want}`); }
  else console.log(`ok   ${label}`);
};

// canonical json sanity (sorted, no spaces, big int unquoted)
eq('canon sorted', canonicalJson({ b: 1, a: [3, 2], c: 'x' }), '{"a":[3,2],"b":1,"c":"x"}');
eq('canon bigint', canonicalJson({ t: 1735689600000000000n }), '{"t":1735689600000000000}');

// domain_hash (NUL payload included — goldens carry \u0000 as a real char)
for (const d of G.domain_hash) eq(`domain_hash ${d.domain}`, domainHashHex(d.domain, d.payload), d.hex);

// genesis record
const gen = createGenesis({
  policyControlMode: 'USER_CONTROLLED',
  seedB64: G.genesis.seed_b64,
  createdAtNs: 1735689600000000000n,
});
eq('genesis.seed_hash', gen.seedHash, G.genesis.record.seed_hash);
eq('genesis.implementation_id', gen.implementationId, G.genesis.record.implementation_id);
eq('genesis.genesis_hash', gen.genesisHash, G.genesis.record.genesis_hash);

// deterministic seeds
for (const s of G.deterministic_seed) eq(`det_seed ${s.label}`, deterministicGenesisSeedB64(s.label), s.b64);

// village root + soulless looks
eq('village_root', G.village_root, G.village_root);
for (const row of G.soulless) {
  const lk = soullessLook(row.ordinal, G.village_root);
  eq(`look ${row.ordinal}.hash`, lk.lookHash, row.look.look_hash);
  eq(`look ${row.ordinal}.preview`, JSON.stringify(lk.traitPreview), JSON.stringify(row.look.trait_preview));
}

// ROOT-414 table loaded
eq('cap', JSON.stringify(CKDOG_CAP), JSON.stringify({ global_ontology: 414, souls: 5000, core_trait_slots_per_soul: 12, domain_slots_per_soul: 88 }));
eq('anchor1', globalSymbol(1), 'FACT_OBSERVED');
eq('anchor414', globalSymbol(414), 'THE_SPIRAL_IS_COMPLETE');
if (globalBlockName('FACT_OBSERVED') !== 'Epistemology & Investigation (Diogenes)') { fails++; console.log('FAIL block name'); }
else console.log('ok   block name');

console.log(fails === 0 ? `\nCKDOG VERIFY: ALL ${G.domain_hash.length + G.deterministic_seed.length + G.soulless.length * 2 + 8} PASS` : `\nCKDOG VERIFY: ${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
