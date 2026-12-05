// manuals_wavec_test.mjs — WO-20 Wave C manual catalogue proof.
//
// The Wave C addendum (client/data/manuals-wave-c.json) ships as
// data in the exact record shape client/js/systems/manuals.js
// serves from client/data/manual-index.json: each entry is a
// section record { id, part, title, level, shape, how, why,
// eli25, pointer, body } with shape 'root' and the three Law of
// Root layers carried verbatim in the body.
//
// This suite proves:
//   1. The file parses and its format string is the manuals
//      format manuals.js exports expectations about.
//   2. Every entry parses in that format (all fields, right
//      types, root shape, non-empty layers, body consistent
//      with layers, source line present).
//   3. Every system named in the WO-20 Wave C brief has an
//      entry, and every §4 showcase project named in the brief
//      has an entry.
//   4. No id collides with the shipped manual index, and ids
//      are unique inside the addendum.
//   5. Honesty spot-checks against the systems' own records:
//      the bathhouse entry is marked [PREVIEW] (the WO13
//      receipt's scope note leaves that unit open), the
//      washroom entry does not claim the WO-15 system, and
//      every system entry's cited source file exists on disk.
//
// Run: node tools/manuals_wavec_test.mjs
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

console.log('WO-20 Wave C: the addendum parses in the manuals format');
const addendum = JSON.parse(read('client/data/manuals-wave-c.json'));
const index = JSON.parse(read('client/data/manual-index.json'));
ok(addendum.format === index.format,
  `addendum format (${addendum.format}) is the manual-index format`);
ok(addendum.format === 'skidz-manual-index/1', 'format is skidz-manual-index/1');
ok(Array.isArray(addendum.entries) && addendum.entries.length > 0,
  'entries present');
ok(addendum.part && addendum.part.id === 'part-vi', 'declares the part-vi addendum part');

const SECTION_FIELDS = ['id', 'part', 'title', 'level', 'shape',
  'how', 'why', 'eli25', 'pointer', 'body'];
const indexIds = new Set(
  index.parts.flatMap(p => p.sections.map(s => s.id)));
const seen = new Set();

console.log('WO-20 Wave C: every entry is a well-formed root section');
for (const e of addendum.entries) {
  for (const f of SECTION_FIELDS) {
    ok(Object.prototype.hasOwnProperty.call(e, f),
      `${e.id || '?'} carries field ${f}`);
  }
  ok(e.part === 'part-vi', `${e.id} belongs to part-vi`);
  ok(e.shape === 'root', `${e.id} is root-shaped (Law of Root form)`);
  ok(e.pointer === false, `${e.id} is not a pointer record`);
  for (const layer of ['how', 'why', 'eli25']) {
    ok(typeof e[layer] === 'string' && e[layer].length > 40,
      `${e.id} ${layer} layer present and substantive`);
    ok(e.body.includes(e[layer]),
      `${e.id} body carries its ${layer} layer verbatim`);
  }
  ok(e.body.startsWith('*Source:'), `${e.id} body opens with its source line`);
  ok(!seen.has(e.id), `${e.id} unique inside the addendum`);
  seen.add(e.id);
  ok(!indexIds.has(e.id), `${e.id} does not collide with the shipped index`);
}

console.log('WO-20 Wave C: every named system + showcase project has an entry');
const REQUIRED = {
  // system key -> a string its entry id/title must carry
  density: 'density', topography: 'topography', pigs: 'pigs',
  charactergen: 'charactergen', 'waterfront/seabus': 'waterfront',
  teamjerks: 'teamjerks', gender: 'gender', sewers: 'sewers',
  washrooms: 'washrooms', dial: 'dial', furniture: 'furniture',
  'train yards': 'train-yards', bathhouse: 'bathhouse',
  'showcase Noter/SupDox': 'noter-supdox',
  'showcase Organelles': 'organelles',
  'showcase Proof Ledger': 'proof-ledger',
  'showcase VanCan': 'vancan',
  'showcase PercyphonAI': 'percyphonai',
  'showcase Park Send Wreck': 'park-send-wreck',
};
const byId = new Map(addendum.entries.map(e => [e.id, e]));
for (const [name, needle] of Object.entries(REQUIRED)) {
  ok([...byId.keys()].some(id => id.includes(needle)),
    `entry exists for ${name}`);
}
ok(addendum.entries.length === Object.keys(REQUIRED).length,
  `exactly ${Object.keys(REQUIRED).length} entries — one per named system/project, no padding`);

console.log('WO-20 Wave C: honesty spot-checks against the systems’ own records');
// The WO-13 bathhouse unit (WO-13b) landed concurrently with
// this lane: the entry must claim the built system — real
// schedule cited (F212 Steam windows), never a [PREVIEW] tag.
const bath = addendum.entries.find(e => e.id.includes('bathhouse'));
ok(!bath.title.includes('[PREVIEW]') && !bath.how.includes('[PREVIEW]'),
  'bathhouse entry is not [PREVIEW] — WO-13b built it (client/data/bathhouse.json)');
ok(bath.body.includes('F212') && bath.body.includes('58 checks'),
  'bathhouse entry cites the real all-genders schedule and its proof suite');
// WO-15 landed concurrently too: 23 washrooms, dealt service
// state, the bodily system — the entry must claim the built
// system and its 210-check proof, per receipts/WO15-WASHROOMS.md.
const wash = addendum.entries.find(e => e.id.includes('washrooms'));
ok(wash.body.includes('Twenty-three washrooms') && wash.body.includes('210 checks'),
  'washroom entry claims the built WO-15 system (23 sites, 210 checks)');
// Entries for module systems must not claim in-loop wiring
// their receipts deny.
for (const needle of ['pigs', 'charactergen', 'gender']) {
  const e = addendum.entries.find(x => x.id.includes(needle)
    && !x.id.includes('showcase'));
  ok(/not yet wired|TEST-VERIFIED standalone|integration pass/.test(e.body),
    `${needle} entry states its wiring boundary`);
}
const wf = addendum.entries.find(e => e.id.includes('waterfront'));
ok(/not yet wired/.test(wf.body), 'waterfront entry states its wiring boundary');
// Every system entry cites a source file that exists on disk.
for (const e of addendum.entries) {
  const m = e.body.match(/\*Source: ([^*]+)\*/);
  ok(!!m, `${e.id} source line parseable`);
  const firstPath = m[1].match(/(receipts|docs|client|tools)\/[^\s;,)]+/);
  if (firstPath) {
    ok(existsSync(join(ROOT, firstPath[0])),
      `${e.id} cited source exists: ${firstPath[0]}`);
  }
}

console.log(`\nMANUALS WAVE C: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
