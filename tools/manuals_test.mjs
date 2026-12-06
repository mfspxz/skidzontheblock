// Headless acceptance test — WO-108 MANUALS IN-WORLD
// (Lane D, Wave 8, Unit 1).
//
// Proves the in-world manual snapshot is a faithful,
// deterministic projection of the single source
// (docs/manual/SKIDZ-MANUAL.md, v3.2 incl. Part V):
//
//  - regenerating the snapshot from the unchanged manual
//    yields a byte-identical file — twice via the CLI and
//    once in-process — and the committed snapshot is that
//    file;
//  - every entry in the manual's own Contents of Part V
//    resolves to a snapshot section;
//  - every section that carries the Law of Root layers in
//    the source — bold-marker form ('root') or inline prose
//    form ('inline') — carries all three layers in the
//    snapshot, with text drawn from the source block;
//  - §DIALS is recorded as the pointer it is by design
//    (pointerTo docs/DIAL-SHEET.md, no duplicated layers);
//  - §ZONE UI, whose v1.7 draft carried no layers, was
//    re-cut in v1.8 and carries all three (shape 'root');
//  - the v1.9 re-cut list (§THE PEOPLE, §MERCH ZONES,
//    §THE TWO MAPS, §PAPERS) closed in v2.0, and the
//    v2.0 sections (§TINA'S ROUND, §WALLS, §COGNITION,
//    §RAIN ON THE BLOCK) carry the shape — the only
//    draft left standing is §DIALS, the pointer;
//  - the v2.1 sections (§FRIDAY NIGHT KIDS, §THE BOOKS
//    OF THE BLOCK re-cut at fold-in; §SPEND inline as
//    drafted) carry the shape, and the §DIALS addendum
//    stands at its receipt's final state;
//  - the v2.2 section (§THE ASK, re-cut at fold-in)
//    carries the shape;
//  - the v2.3 sections (§RESOLUTION re-cut at fold-in
//    and §MAP RENDER carry the root shape; §THE LEDGER
//    OF THINGS YOU OWN and §DRESSED FOR THE HAUNTING
//    carry their layers inline, as drafted) carry the
//    shape;
//  - the v2.4 sections (§THE REST OF THE BLOCK and
//    §THE CENSUS, consolidation sections written in
//    the root shape at fold-in; §THE BRIDGE FARE
//    carries its layers inline, as drafted) carry the
//    shape;
//  - the v2.5 sections (§THE DOOR and §MERCH DIALS,
//    re-cut at fold-in from drafts carrying no
//    markers) carry the shape;
//  - the v2.6 sections (§THE ZONE, OCCUPIED and
//    §THE TRAIN VENDOR carry their layers inline, as
//    drafted; §THE TAX and §TWO FEEDERS, re-cut at
//    fold-in from drafts carrying no markers, carry
//    the root shape) carry the shape;
//  - the v2.7 sections (§DUG WHILE YOU WERE GONE,
//    transcribed verbatim in the bold-marker form as
//    drafted; §BLOCK PARTY NIGHTS and §GIVING THINGS
//    AWAY, re-cut at fold-in from drafts carrying no
//    markers) carry the root shape;
//  - the v2.8 sections (§INTEGRATION and its
//    INTEGRATION-S2 addendum, §TALKING ON THE BLOCK
//    and §REGISTERS, transcribed verbatim, carry
//    their layers inline as drafted; §THE OPERATOR,
//    re-cut at fold-in from a draft carrying no Root
//    markers, and §INTEGRATION VERIFICATION, a
//    consolidation section written in the shape at
//    fold-in, carry the root shape) carry the shape;
//  - the v2.9 sections (§THE WORD ON YOU, §WHERE
//    YOU'RE STANDING and §THE BOX, transcribed
//    verbatim, carry their layers inline as drafted;
//    §TRAVELLING and the INTEGRATION-S3 addendum,
//    re-cut at fold-in, carry the root shape;
//    §INTEGRATION VERIFICATION stands at its final
//    shape — 8/10, the f3/f4 FAILs named as open
//    items owned by S4) carry the shape;
//  - the v3.0 sections (§SYNDICATION, re-cut at
//    fold-in from a draft carrying no markers,
//    carries the root shape; the U-043-HOOKUP
//    addendum under §THE WORD ON YOU carries its
//    layers inline, as drafted; the DIALS6 addendum
//    under §DIALS is a marked consolidation addendum
//    in the root shape; §INTEGRATION VERIFICATION
//    gains a rider only — its final shape is NOT
//    taken, the S4 receipt it must be taken from
//    having not landed, and its standing 8/10 shape
//    is unchanged) carry the shape;
//  - the v3.1 sections (§THE ROSTER carries its
//    layers inline, as drafted; §THE DEPLOY PATH
//    carries the root shape, as drafted; the
//    INTEGRATION-S4 addendum under §INTEGRATION,
//    re-cut at fold-in, and the DIALS7 addendum
//    under §DIALS, a marked consolidation addendum,
//    carry the root shape; the INTEGRATION-S5
//    addendum under §THE BOX carries its layers
//    inline, as drafted; §INTEGRATION VERIFICATION
//    takes its FINAL shape — S4's pack table
//    verbatim at 10/10, f3/f4 closed with their
//    mechanisms, three runs cited) carry the shape;
//  - the v3.2 sections (the closure fold-in: §DEALING,
//    §THE BAG CHECK, §FOOD, §POWERUPS, §HOW YOU DIE,
//    §WITNESSES, §RIDES, §FARE, §THE FRONT DOOR,
//    §THE WAVES, §THE STORY, the FULL BOARD and LADDER
//    MOVES addenda under §JOBS, and the S6b addendum
//    under §INTEGRATION VERIFICATION) carry the root
//    shape — Lane C/G sections verbatim as drafted,
//    the rest re-cut or written in the shape at
//    fold-in (receipts/S6B-FIXES.md);
//  - the reader surface (client/js/systems/manuals.js)
//    serves parts/sections/section/search over the
//    snapshot and refuses unknown ids with null.
//
// manuals.js, manual_snapshot.mjs and the manual are
// consumed read-only here. Run: node tools/manuals_test.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSnapshot, renderSnapshot } from './manual_snapshot.mjs';
import * as Manuals from '../client/js/systems/manuals.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const squash = (text) => String(text || '').replace(/\s+/g, ' ').trim();

// Both files are read as the repository stores them (LF). On a host whose
// checkout smashes text to CRLF, a byte-for-byte comparison against the
// committed cut and a sha256 of the manual would both fail on line endings
// alone — which says nothing about the manual or the snapshot.
const lf = (s) => String(s).replace(/\r\n/g, '\n');
const manualText = lf(readFileSync(join(ROOT, 'docs/manual/SKIDZ-MANUAL.md'), 'utf8'));
const committed = lf(readFileSync(join(ROOT, 'client/data/manual-index.json'), 'utf8'));
const snapshot = JSON.parse(committed);

// ----------------------------------------------------------------
// Determinism: same manual bytes -> same snapshot bytes.
console.log('determinism — byte-identical regeneration');
{
  const tmpA = join(tmpdir(), 'skidz-manual-index-a.json');
  const tmpB = join(tmpdir(), 'skidz-manual-index-b.json');
  const run = (out) => execFileSync('node', ['tools/manual_snapshot.mjs', '--out', out], { cwd: ROOT, encoding: 'utf8' });
  run(tmpA); run(tmpB);
  const bytesA = readFileSync(tmpA, 'utf8');
  const bytesB = readFileSync(tmpB, 'utf8');
  rmSync(tmpA, { force: true }); rmSync(tmpB, { force: true });
  ok(bytesA === bytesB, 'two CLI regenerations are byte-identical');
  ok(bytesA === committed, 'regeneration == the committed snapshot, byte for byte');
  ok(renderSnapshot(manualText) === committed, 'in-process render == the committed snapshot');
  ok(snapshot.sourceSha256 === createHash('sha256').update(manualText, 'utf8').digest('hex'),
    'snapshot names the sha256 of the manual it was cut from');
  const rebuilt = buildSnapshot(manualText);
  ok(rebuilt.sectionCount === snapshot.sectionCount && rebuilt.parts.length === snapshot.parts.length,
    'structure counts stable across builds');
}

// ----------------------------------------------------------------
// Contents of Part V: every TOC entry resolves.
console.log('contents — the manual\'s own Part V TOC resolves');
const partV = snapshot.parts.find(p => p.id === 'part-v');
ok(!!partV, 'snapshot carries Part V');
{
  const tocStart = manualText.indexOf('Contents of Part V:');
  ok(tocStart !== -1, 'manual carries its Contents of Part V');
  const tocRegion = manualText.slice(tocStart, manualText.indexOf('\n## ', tocStart));
  const entries = [...tocRegion.matchAll(/^\d+\.\s+(.+)$/gm)].map(m => m[1].trim());
  ok(entries.length >= 94, `TOC lists ${entries.length} entries (94 at v3.2)`);
  const titles = partV.sections.map(s => squash(s.title).toUpperCase());
  for (const entry of entries) {
    const name = squash(entry.replace(/\s*\(.*$/, '')).toUpperCase();
    const hit = titles.some(t => t === name || t.startsWith(`${name} — `));
    ok(hit, `TOC entry resolves: ${name}`);
  }
  // v1.7 anchors: the sections the Wave 7 census folded in.
  for (const anchor of ['§SYNC', '§HAUNTING SERVICE', '§ZONE UI', '§PRESS KIT']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v1.7 section present: ${anchor}`);
  }
  // v1.8 anchors: the sections the Wave 9 census folded in.
  for (const anchor of ['§DAY', '§STALE WEATHER', '§THE PEOPLE', '§MERCH ZONES', '§THE TWO MAPS', '§NOTES', '§MANUALS IN-WORLD', '§BUS']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v1.8 section present: ${anchor}`);
  }
  // v1.9 anchors: the sections the Wave 10 census folded in.
  for (const anchor of ['§PAPERS', '§PERSISTENT CLOCK', '§OFFLINE CHAIN']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v1.9 section present: ${anchor}`);
  }
  // v2.0 anchors: the sections the Wave 11 census folded in.
  for (const anchor of ['§TINA\'S ROUND', '§WALLS', '§COGNITION', '§RAIN ON THE BLOCK']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.0 section present: ${anchor}`);
  }
  // v2.1 anchors: the sections the Wave 12 census folded in.
  for (const anchor of ['§FRIDAY NIGHT KIDS', '§SPEND', '§THE BOOKS OF THE BLOCK']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.1 section present: ${anchor}`);
  }
  // v2.2 anchors: the sections the Wave 13 census folded in.
  for (const anchor of ['§THE ASK']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.2 section present: ${anchor}`);
  }
  // v2.3 anchors: the sections the Wave 14 census folded in.
  for (const anchor of ['§RESOLUTION', '§THE LEDGER OF THINGS YOU OWN', '§MAP RENDER', '§DRESSED FOR THE HAUNTING']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.3 section present: ${anchor}`);
  }
  // v2.4 anchors: the sections the Wave 15 census folded in.
  for (const anchor of ['§THE REST OF THE BLOCK', '§THE CENSUS', '§THE BRIDGE FARE']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.4 section present: ${anchor}`);
  }
  // v2.5 anchors: the sections the Wave 16 census folded in.
  for (const anchor of ['§THE DOOR', '§MERCH DIALS']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.5 section present: ${anchor}`);
  }
  // v2.6 anchors: the sections the Wave 17 census folded in.
  for (const anchor of ['§THE ZONE, OCCUPIED', '§THE TAX', '§THE TRAIN VENDOR', '§TWO FEEDERS']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.6 section present: ${anchor}`);
  }
  // v2.7 anchors: the sections the Wave 18 census folded in.
  for (const anchor of ['§DUG WHILE YOU WERE GONE', '§BLOCK PARTY NIGHTS', '§GIVING THINGS AWAY']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.7 section present: ${anchor}`);
  }
  // v2.8 anchors: the sections the Wave 19 census folded in.
  for (const anchor of ['§INTEGRATION', '§INTEGRATION VERIFICATION', '§TALKING ON THE BLOCK', '§REGISTERS', '§THE OPERATOR']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.8 section present: ${anchor}`);
  }
  // v2.9 anchors: the sections the Wave 20 census folded in.
  for (const anchor of ['§THE WORD ON YOU', '§WHERE YOU\'RE STANDING', '§THE BOX', '§TRAVELLING']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v2.9 section present: ${anchor}`);
  }
  // v3.0 anchors: the sections the Wave 21 census folded in.
  for (const anchor of ['§SYNDICATION']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v3.0 section present: ${anchor}`);
  }
  // v3.1 anchors: the sections the Wave 22 census folded in.
  for (const anchor of ['§THE ROSTER', '§THE DEPLOY PATH']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v3.1 section present: ${anchor}`);
  }
  // v3.2 anchors: the closure sections the S6b census folded in.
  for (const anchor of ['§DEALING', '§THE BAG CHECK', '§FOOD', '§POWERUPS', '§HOW YOU DIE', '§WITNESSES', '§RIDES', '§FARE', '§THE FRONT DOOR', '§THE WAVES', '§THE STORY']) {
    ok(titles.some(t => t === anchor || t.startsWith(`${anchor} — `)), `v3.2 section present: ${anchor}`);
  }
}

// ----------------------------------------------------------------
// Root layers: what the source carries, the snapshot carries.
console.log('root layers — bold and inline forms, pointer, draft');
{
  // Independent scan of the Part V region of the source.
  const region = manualText.slice(manualText.indexOf('# PART V'));
  const blocks = [];
  let current = null;
  for (const line of region.split('\n')) {
    const h = line.match(/^#{2,3} (.+)$/);
    if (h) { current = { title: h[1], lines: [] }; blocks.push(current); }
    else if (current) current.lines.push(line);
  }
  const byTitle = new Map(partV.sections.map(s => [s.title, s]));
  let rootCount = 0; let inlineCount = 0;
  for (const block of blocks) {
    const sec = byTitle.get(block.title);
    ok(!!sec, `source block has a snapshot section: ${block.title}`);
    if (!sec) continue;
    const body = block.lines.join('\n');
    if (body.includes('**How.**')) {
      rootCount += 1;
      ok(sec.shape === 'root' && sec.how && sec.why && sec.eli25,
        `${sec.id}: bold-marker layers all carried`);
      ok(squash(body).includes(squash(sec.eli25)), `${sec.id}: eli25 text is the source's own`);
    } else if (body.includes('ELI25:')) {
      inlineCount += 1;
      ok(sec.shape === 'inline' && sec.how && sec.why && sec.eli25,
        `${sec.id}: inline layers all carried`);
      ok(squash(body).includes(squash(sec.why)), `${sec.id}: why text is the source's own`);
    } else {
      ok(!sec.how && !sec.why && !sec.eli25 && sec.shape === 'draft',
        `${sec.id}: no layers in source -> honest nulls in snapshot`);
    }
  }
  ok(rootCount >= 72 && inlineCount === 28,
    `layer census: ${rootCount} root-form + ${inlineCount} inline-form sections (72 + 28 at v3.1)`);

  const dials = byTitle.get('§DIALS');
  ok(dials.pointer === true && dials.pointerTo === 'docs/DIAL-SHEET.md' && dials.how === null,
    '§DIALS recorded as a pointer to docs/DIAL-SHEET.md, layers not duplicated');
  const zoneUi = partV.sections.find(s => s.title.startsWith('§ZONE UI'));
  ok(zoneUi.shape === 'root' && zoneUi.how && zoneUi.why && zoneUi.eli25,
    '§ZONE UI re-cut into Law of Root shape in v1.8 (the v1.7 remainder, closed)');
  // v2.0: the re-cut list is closed and the new sections carry the shape.
  for (const name of ['§THE PEOPLE', '§MERCH ZONES', '§THE TWO MAPS', '§PAPERS',
    '§TINA\'S ROUND', '§WALLS', '§COGNITION', '§RAIN ON THE BLOCK']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.0`);
  }
  // v2.1: the fold-in re-cuts carry the shape; §SPEND is inline as drafted.
  for (const name of ['§FRIDAY NIGHT KIDS', '§THE BOOKS OF THE BLOCK']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.1`);
  }
  const spend = partV.sections.find(s => s.title === '§SPEND' || s.title.startsWith('§SPEND — '));
  ok(!!spend && spend.shape === 'inline' && spend.how && spend.why && spend.eli25,
    '§SPEND carries its layers inline at v2.1, as drafted');
  // v2.2: the fold-in re-cut carries the shape.
  for (const name of ['§THE ASK']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.2`);
  }
  // v2.3: the fold-in re-cut and the as-drafted root section carry
  // the shape; the two store sections carry their layers inline.
  for (const name of ['§RESOLUTION', '§MAP RENDER']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.3`);
  }
  for (const name of ['§THE LEDGER OF THINGS YOU OWN', '§DRESSED FOR THE HAUNTING']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'inline' && sec.how && sec.why && sec.eli25,
      `${name} carries its layers inline at v2.3, as drafted`);
  }
  // v2.4: the population pair are consolidation sections written
  // in the root shape at fold-in; the episode section carries
  // its layers inline, as drafted.
  for (const name of ['§THE REST OF THE BLOCK', '§THE CENSUS']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.4`);
  }
  for (const name of ['§THE BRIDGE FARE']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'inline' && sec.how && sec.why && sec.eli25,
      `${name} carries its layers inline at v2.4, as drafted`);
  }
  // v2.5: the fold-in re-cuts carry the shape.
  for (const name of ['§THE DOOR', '§MERCH DIALS']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.5`);
  }
  // v2.6: the fold-in re-cuts carry the root shape; the two
  // verbatim sections carry their layers inline, as drafted.
  for (const name of ['§THE TAX', '§TWO FEEDERS']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.6`);
  }
  for (const name of ['§THE ZONE, OCCUPIED', '§THE TRAIN VENDOR']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'inline' && sec.how && sec.why && sec.eli25,
      `${name} carries its layers inline at v2.6, as drafted`);
  }
  // v2.7: the verbatim bold-marker section and the two fold-in
  // re-cuts all carry the root shape.
  for (const name of ['§DUG WHILE YOU WERE GONE', '§BLOCK PARTY NIGHTS', '§GIVING THINGS AWAY']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.7`);
  }
  // v2.8: the verbatim integration/conversation sections carry
  // their layers inline, as drafted; the fold-in re-cut and the
  // consolidation section carry the root shape.
  for (const name of ['§INTEGRATION', '§TALKING ON THE BLOCK', '§REGISTERS']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'inline' && sec.how && sec.why && sec.eli25,
      `${name} carries its layers inline at v2.8, as drafted`);
  }
  for (const name of ['§INTEGRATION VERIFICATION', '§THE OPERATOR']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.8`);
  }
  // v2.9: the verbatim dialogue sections carry their layers
  // inline, as drafted; the fold-in re-cuts carry the root
  // shape; §INTEGRATION VERIFICATION's final shape names the
  // two FAILs as open items owned by S4.
  for (const name of ['§THE WORD ON YOU', '§WHERE YOU\'RE STANDING', '§THE BOX']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'inline' && sec.how && sec.why && sec.eli25,
      `${name} carries its layers inline at v2.9, as drafted`);
  }
  for (const name of ['§TRAVELLING']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v2.9`);
  }
  const s3 = partV.sections.find(s => s.title.startsWith('§INTEGRATION addendum — Stream 3'));
  ok(!!s3 && s3.shape === 'root' && s3.how && s3.why && s3.eli25,
    'INTEGRATION-S3 addendum in Law of Root shape at v2.9');
  const verif = partV.sections.find(s => s.title === '§INTEGRATION VERIFICATION' || s.title.startsWith('§INTEGRATION VERIFICATION — '));
  // SUPERSEDED at v3.1 (in place, per the factory's pattern): the
  // v2.9 assertion pinned this section at '8/10' with 'FAIL, open, S4'
  // — true of the v2.9/v3.0 shape, false of the final shape below.
  // The v3.1 block at the end of this suite carries the live pins.
  // v3.0: the fold-in re-cut carries the root shape; the hookup
  // addendum carries its layers inline, as drafted; the DIALS6
  // addendum is a marked consolidation addendum in the shape;
  // §INTEGRATION VERIFICATION's rider names S4's landed commits
  // while its standing shape stays the v2.9 8/10.
  for (const name of ['§SYNDICATION']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v3.0`);
  }
  const wordAdd = partV.sections.find(s => s.title.startsWith('§THE WORD ON YOU addendum'));
  ok(!!wordAdd && wordAdd.shape === 'inline' && wordAdd.how && wordAdd.why && wordAdd.eli25,
    'U-043-HOOKUP addendum carries its layers inline at v3.0, as drafted');
  const dials6 = partV.sections.find(s => s.title.startsWith('§DIALS addendum — the lag closes'));
  ok(!!dials6 && dials6.shape === 'root' && dials6.how && dials6.why && dials6.eli25,
    'DIALS6 addendum in Law of Root shape at v3.0');
  // SUPERSEDED at v3.1 (in place): the v3.0 rider assertion pinned
  // the rider's own text ('77aebdb', 'no INTEGRATION-S4 receipt is')
  // — the rider is gone in the final shape; the v3.1 block pins it.
  // v3.1: the fold-in re-cut and the verbatim sections carry the
  // shape; §INTEGRATION VERIFICATION takes its FINAL shape.
  for (const name of ['§THE DEPLOY PATH']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v3.1`);
  }
  for (const name of ['§THE ROSTER']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'inline' && sec.how && sec.why && sec.eli25,
      `${name} carries its layers inline at v3.1, as drafted`);
  }
  const s4 = partV.sections.find(s => s.title.startsWith('§INTEGRATION addendum — Stream 4'));
  ok(!!s4 && s4.shape === 'root' && s4.how && s4.why && s4.eli25,
    'INTEGRATION-S4 addendum in Law of Root shape at v3.1');
  const boxAdd = partV.sections.find(s => s.title.startsWith('§THE BOX addendum'));
  ok(!!boxAdd && boxAdd.shape === 'inline' && boxAdd.how && boxAdd.why && boxAdd.eli25,
    'INTEGRATION-S5 addendum carries its layers inline at v3.1, as drafted');
  const dials7 = partV.sections.find(s => s.title.startsWith('§DIALS addendum — the book closes'));
  ok(!!dials7 && dials7.shape === 'root' && dials7.how && dials7.why && dials7.eli25,
    'DIALS7 addendum in Law of Root shape at v3.1');
  ok(!!verif && squash(verif.body).includes('INTEGRATION ACCEPTANCE: 10/10 items PASS')
    && squash(verif.body).includes('unexplained 0¢') && squash(verif.body).includes('s_0c02bab9')
    && squash(verif.body).includes('HAUNT_POINTER_SECONDS = 20') && squash(verif.body).includes('2025bee')
    && squash(verif.body).includes('v1-entities.js:471') && squash(verif.body).includes('13,780'),
    '§INTEGRATION VERIFICATION FINAL shape: S4 pack table verbatim at 10/10, f3/f4 closes + three runs cited');
  // v3.2: the closure sections all carry the root shape — the
  // Lane C/G sections verbatim as drafted, the Lane B/D
  // sections and the §JOBS addenda re-cut at fold-in, the
  // shell/story sections and the S6b addendum written in the
  // shape at fold-in.
  for (const name of ['§DEALING', '§THE BAG CHECK', '§FOOD', '§POWERUPS', '§HOW YOU DIE', '§WITNESSES', '§RIDES', '§FARE', '§THE FRONT DOOR', '§THE WAVES', '§THE STORY']) {
    const sec = partV.sections.find(s => s.title === name || s.title.startsWith(`${name} — `));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v3.2`);
  }
  for (const name of ['§JOBS addendum — the full board', '§JOBS addendum — the ladder moves']) {
    const sec = partV.sections.find(s => s.title.startsWith(name));
    ok(!!sec && sec.shape === 'root' && sec.how && sec.why && sec.eli25,
      `${name} in Law of Root shape at v3.2`);
  }
  const s6b = partV.sections.find(s => s.title.startsWith('§INTEGRATION VERIFICATION addendum — S6b'));
  ok(!!s6b && s6b.shape === 'root' && s6b.how && s6b.why && s6b.eli25
    && squash(s6b.body).includes('665 digs') && squash(s6b.body).includes('resetSurvival'),
    'S6b addendum in Law of Root shape at v3.2, F1/F2 fixes and their proofs named');
}

// ----------------------------------------------------------------
// The reader surface.
console.log('reader surface — manuals.js');
{
  ok(Manuals.MANUAL_FORMAT === 'skidz-manual-index/1', 'reader reports the snapshot format');
  ok(Manuals.MANUAL_SOURCE_SHA256 === snapshot.sourceSha256, 'reader reports the source hash');
  const partList = Manuals.parts();
  ok(['part-i', 'part-ii', 'part-iii', 'part-iv', 'part-v'].every(id => partList.some(p => p.id === id)),
    'parts I–V all present');
  ok(Manuals.sections().length === snapshot.sectionCount, 'sections() serves every snapshot section');
  ok(Manuals.sections('part-v').length === partV.sections.length, 'sections(part-v) scopes to Part V');
  const status = Manuals.section('status-how-a-nobody-becomes-block-royalty');
  ok(!!status && status.how.includes('Your account is forever') && !!status.why && !!status.eli25,
    'section(id) returns the full §STATUS record with its layers');
  const dials = Manuals.section('dials');
  ok(dials.pointer === true && dials.pointerTo === 'docs/DIAL-SHEET.md',
    'section(dials) is the pointer, honestly');
  ok(Manuals.section('no-such-section') === null, 'unknown id -> null, never a guess');
  const transit = Manuals.search('transit');
  ok(transit.length >= 3 && transit.every(s => s.title.toLowerCase().includes('transit')),
    `search('transit') finds the §TRANSIT family (${transit.length} hits)`);
  ok(Manuals.search('').length === 0 && Manuals.search('zzz-no-match').length === 0,
    'empty / unmatched searches return empty');
  const summaries = Manuals.sections();
  ok(summaries.every(s => s.body === undefined && s.how === undefined),
    'sections() summaries carry no bodies (the lookup shape stays light)');
  const mutated = Manuals.section('dials');
  mutated.title = 'tampered';
  ok(Manuals.section('dials').title === '§DIALS', 'returned records are clones — the index cannot be mutated');
}

console.log(`MANUALS TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES PRESENT' : 'ALL PASS'}`);
