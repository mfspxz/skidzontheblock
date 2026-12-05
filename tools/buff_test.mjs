// Headless acceptance test — U-013 BUFF CREW PASS (queue
// numbering; brainstorm U-011, #7 + #41), rebuilt under the
// CHANCE DOCTRINE (docs/CHANCE-DOCTRINE.md): secretPaintChance
// is DELETED. Who works a dawn is dealt input (dealDawnRoster:
// finite bag, without replacement); Mik answers the best piece
// on his route iff he is rostered — a rule, not a roll.
// Acceptance carried over: a buffed piece leaves the crew's note
// in the author's notebook; drip rendering differs rain vs dry
// on the same stroke fixture. Run: node tools/buff_test.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import { createAccount } from '../client/js/stain.js';
import {
  BUFF_DIALS, BUFF_CREW, FOREMAN, SECRET_PAINTER, NOTE_GRAMMAR,
  composeBuffNote, dripStrokes, createPieceStore, pieceLongevityRep,
  createBuffCrewStore, deliverNote, dawnRoute, runDawnBuff, drawPiece,
  dealDawnRoster,
} from '../client/js/buff.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
const HOUR = 3600000;
const FIXTURE = [{
  color: '#e927a9',
  points: [[10, 10], [30, 12], [50, 10], [70, 14], [90, 10], [110, 12]],
}];

// ---------- the offence is gone ----------
console.log('U-013 chance doctrine: the secret-painter roll is deleted');
ok(BUFF_DIALS.secretPaintChance === undefined, 'secretPaintChance is DELETED');

// ---------- rain-drip pass (#41): same fixture, rain vs dry ----------
console.log('U-013 drip pass: rain vs dry on the same stroke fixture');
ok(dripStrokes(FIXTURE, 0).length === 0, 'dry paint (0 mm) does not drip');
const rainyDrips = dripStrokes(FIXTURE, 30);
ok(rainyDrips.length > 0, 'storm paint (30 mm) streaks');
ok(rainyDrips.every((d) => d.points[1][1] > d.points[0][1] && d.points[1][0] === d.points[0][0]),
  'every drip runs straight down from its stroke point');
ok(JSON.stringify(dripStrokes(FIXTURE, 30)) === JSON.stringify(rainyDrips),
  'drip pass is deterministic — the streaked version is reproducible, so it can be signed');

function recordingCtx() {
  const calls = [];
  return {
    calls,
    save() { calls.push(['save']); }, restore() { calls.push(['restore']); },
    translate(...a) { calls.push(['translate', ...a]); },
    beginPath() { calls.push(['beginPath']); },
    moveTo(...a) { calls.push(['moveTo', ...a]); },
    lineTo(...a) { calls.push(['lineTo', ...a]); },
    stroke() { calls.push(['stroke']); },
    set strokeStyle(v) {}, get strokeStyle() { return ''; },
    set lineWidth(v) {}, get lineWidth() { return 0; },
    set lineJoin(v) {}, get lineJoin() { return ''; },
    set lineCap(v) {}, get lineCap() { return ''; },
  };
}
{
  const store = createPieceStore(createMemoryStorage());
  const dry = store.register({ surfaceId: 'wall-1', strokes: FIXTURE, authorId: 'a', at: 0, precipMm: 0 });
  const wet = store.register({ surfaceId: 'wall-1', strokes: FIXTURE, authorId: 'a', at: HOUR, precipMm: 30 });
  ok(dry.drips.length === 0 && wet.drips.length > 0, 'registered pieces carry their signed weather: dry has no drips, storm piece does');
  const dryCtx = recordingCtx(); drawPiece(dryCtx, dry);
  const wetCtx = recordingCtx(); drawPiece(wetCtx, wet);
  ok(JSON.stringify(dryCtx.calls) !== JSON.stringify(wetCtx.calls),
    'ACCEPTANCE: drip rendering differs rain vs dry on the same stroke fixture');
  const wetLineTos = wetCtx.calls.filter((c) => c[0] === 'lineTo').length;
  const dryLineTos = dryCtx.calls.filter((c) => c[0] === 'lineTo').length;
  ok(wetLineTos > dryLineTos, 'the storm piece draws its drip tails; the dry piece draws none');
}

// ---------- template-note grammar closure (§4.3) ----------
console.log('U-013 template notes: the grammar cannot carry anything else');
{
  const rng = lcg(99);
  let closed = true;
  for (let i = 0; i < 50; i += 1) {
    const note = composeBuffNote(rng);
    if (!NOTE_GRAMMAR.opener.includes(note.phrases[0])) closed = false;
    if (!NOTE_GRAMMAR.verdict.includes(note.phrases[1])) closed = false;
    if (!NOTE_GRAMMAR.closer.includes(note.phrases[2])) closed = false;
    if (note.text !== note.phrases.join(' / ')) closed = false;
  }
  ok(closed, '50 composed notes: every phrase is a grammar part, text is parts joined');
  ok(FOREMAN.leavesNotes && FOREMAN.name === 'Doreen', 'the foreman is named and leaves the notes (#7)');
  ok(SECRET_PAINTER && SECRET_PAINTER.secretPainter, 'one of the crew secretly paints (#7)');
  ok(BUFF_CREW.length === 4, 'the dawn crew is a named roster, not a system');
}

// ---------- the dealt roster: finite bag, without replacement ----------
console.log('U-013 dealt roster: who works a dawn is input, not output');
{
  const r1 = dealDawnRoster(7); const r2 = dealDawnRoster(7);
  ok(JSON.stringify(r1) === JSON.stringify(r2), 'same seed deals the identical dawn roster');
  ok(r1.length <= BUFF_DIALS.rosterDraws && new Set(r1).size === r1.length,
    'roster drawn without replacement, bounded by the draw count');
  ok(r1.every((id) => BUFF_CREW.some((m) => m.id === id)), 'roster cards are crew members only');
  let mikSeen = 0; let mikAbsent = 0;
  for (let s = 0; s < 60; s += 1) {
    if (dealDawnRoster(3000 + s).includes(SECRET_PAINTER.id)) mikSeen += 1; else mikAbsent += 1;
  }
  ok(mikSeen > 0 && mikAbsent > 0,
    `across 60 dealt dawns Mik is sometimes on, sometimes off (on ${mikSeen}, off ${mikAbsent})`);
}

// ---------- the dawn pass: buffs, longevity rep, the note, the answer ----------
console.log('U-013 dawn buff: the note lands in the author\'s notebook');
{
  const storage = createMemoryStorage();
  const pieces = createPieceStore(storage);
  const crew = createBuffCrewStore(storage);
  const author = createAccount(0);
  author.rep = 100;
  const accounts = { 'author-1': author };
  // Oldest piece signed 72 h before dawn: longevity rep caps at 10.
  pieces.register({ surfaceId: 'wall-old', strokes: FIXTURE, authorId: 'author-1', at: 0, precipMm: 0 });
  pieces.register({ surfaceId: 'wall-b', strokes: FIXTURE, authorId: 'author-1', at: 70 * HOUR, precipMm: 0 });
  pieces.register({ surfaceId: 'wall-c', strokes: FIXTURE, authorId: 'author-1', at: 71 * HOUR, precipMm: 0 });
  ok(pieceLongevityRep({ at: 0 }, 72 * HOUR) === BUFF_DIALS.longevityRepCap,
    'longevity rep is dial-capped (§5.4)');

  const dawn = 72 * HOUR;
  const result = runDawnBuff({
    pieceStore: pieces, crewStore: crew, accountsById: accounts, at: dawn, rng: lcg(5),
  });
  ok(result.buffed.length === BUFF_DIALS.buffsPerDawn, 'the dawn route buffs at the operator rate, no more');
  ok(result.roster.length === BUFF_CREW.length, 'no dealt roster supplied: the full crew turns out');
  ok(result.buffed[0].repAwarded === BUFF_DIALS.longevityRepCap,
    'the oldest piece pays its capped longevity rep to the author');
  ok(author.rep === 100 + result.buffed.reduce((s, b) => s + b.repAwarded, 0),
    'author rep grows by exactly the awarded longevity');
  ok(Array.isArray(author.notes) && author.notes.length > 0,
    'ACCEPTANCE: a buffed piece leaves the crew\'s note in the author\'s notebook');
  const note = author.notes[author.notes.length - 1];
  ok(note.kind === 'buff-note' && note.from === FOREMAN.id && note.pieceId === result.buffed[result.buffed.length - 1].pieceId,
    'the note is the foreman\'s, and it names the destroyed piece');
  ok(note.phrases.every((p, i) => [NOTE_GRAMMAR.opener, NOTE_GRAMMAR.verdict, NOTE_GRAMMAR.closer][i].includes(p)),
    'the delivered note is grammar-closed template text');
  ok(crew.state().notesStarted === true, 'past the grievance threshold, the notes have started (#7)');
  ok(result.route.length === 3 && dawnRoute(pieces.list()).length === 1,
    'the route was the whole live registry, in order; only the secret answer stays live');
  // Mik is on the full crew: he answers, deterministically, the
  // BEST piece on the route — wall-old, the capped-rep piece.
  ok(result.secretPiece && result.secretPiece.authorId === SECRET_PAINTER.id && !result.secretPiece.buffed,
    'Mik (rostered) answers with a tiny live piece of his own');
  ok(result.secretPiece.surfaceId === 'wall-old',
    'the answer lands on the best piece on his route (highest longevity rep buffed)');
  ok(pieces.list({ liveOnly: true }).length === 1
    && pieces.list({ liveOnly: true })[0].id === result.secretPiece.id,
  'the only live piece after dawn is the secret answer');
}

// ---------- before the threshold: silent crew ----------
{
  const storage = createMemoryStorage();
  const pieces = createPieceStore(storage);
  const crew = createBuffCrewStore(storage);
  const author = createAccount(0);
  pieces.register({ surfaceId: 'wall-x', strokes: FIXTURE, authorId: 'author-1', at: 0, precipMm: 0 });
  const result = runDawnBuff({
    pieceStore: pieces, crewStore: crew, accountsById: { 'author-1': author },
    at: HOUR, rng: lcg(3), dials: { ...BUFF_DIALS, grievanceThreshold: 99 },
  });
  ok(result.buffed.length === 1 && result.notes.length === 0 && !author.notes,
    'before the grievance threshold the crew buffs in silence — no notes yet');
}

// ---------- the painter rule: fires iff rostered ----------
console.log('U-013 secret painter: a roster rule, not a roll');
{
  // Rostered — even the rng that used to be a guaranteed "miss"
  // cannot stop him, and the rng is never consulted for this.
  const storage = createMemoryStorage();
  const pieces = createPieceStore(storage);
  const crew = createBuffCrewStore(storage);
  pieces.register({ surfaceId: 'wall-y', strokes: FIXTURE, authorId: 'author-1', at: 0, precipMm: 0 });
  const on = runDawnBuff({
    pieceStore: pieces, crewStore: crew, accountsById: {}, at: HOUR,
    rng: () => 0.99, roster: [FOREMAN.id, SECRET_PAINTER.id],
  });
  ok(on.secretPiece && on.secretPiece.authorId === SECRET_PAINTER.id,
    'rostered: Mik answers, whatever the rng stream says');
  // Not rostered — even the rng that used to be a guaranteed
  // "hit" cannot summon him.
  const storage2 = createMemoryStorage();
  const pieces2 = createPieceStore(storage2);
  const crew2 = createBuffCrewStore(storage2);
  pieces2.register({ surfaceId: 'wall-y', strokes: FIXTURE, authorId: 'author-1', at: 0, precipMm: 0 });
  const off = runDawnBuff({
    pieceStore: pieces2, crewStore: crew2, accountsById: {}, at: HOUR,
    rng: () => 0.0, roster: [FOREMAN.id, 'crew-roller', 'crew-bucket'],
  });
  ok(off.secretPiece === null && off.roster.includes(SECRET_PAINTER.id) === false,
    'not rostered: no answer, whatever the rng stream says');
  // A dealt roster drives the same rule end to end.
  const storage3 = createMemoryStorage();
  const pieces3 = createPieceStore(storage3);
  const crew3 = createBuffCrewStore(storage3);
  pieces3.register({ surfaceId: 'wall-z', strokes: FIXTURE, authorId: 'author-1', at: 0, precipMm: 0 });
  const dealt = dealDawnRoster(11);
  const viaDeal = runDawnBuff({
    pieceStore: pieces3, crewStore: crew3, accountsById: {}, at: HOUR, rng: lcg(1), roster: dealt,
  });
  ok((viaDeal.secretPiece !== null) === dealt.includes(SECRET_PAINTER.id),
    'dealt roster in → painter rule follows it exactly (fires iff rostered)');
}

// ---------- the foreman rule: no Doreen on the roster, no notes ----------
{
  const storage = createMemoryStorage();
  const pieces = createPieceStore(storage);
  const crew = createBuffCrewStore(storage);
  const author = createAccount(0);
  // Pre-load the crew past the grievance threshold.
  crew.recordBuff('crew-roller'); crew.recordBuff('crew-roller'); crew.recordBuff('crew-roller');
  pieces.register({ surfaceId: 'wall-n', strokes: FIXTURE, authorId: 'author-1', at: 0, precipMm: 0 });
  const result = runDawnBuff({
    pieceStore: pieces, crewStore: crew, accountsById: { 'author-1': author },
    at: HOUR, rng: lcg(4), roster: ['crew-roller', 'crew-bucket', SECRET_PAINTER.id],
  });
  ok(result.buffed.length === 1 && result.notes.length === 0 && !author.notes,
    'past the threshold but the foreman is not rostered: the crew buffs, nobody writes');
}

// ---------- deliverNote grows a notebook on old saves ----------
{
  const bare = { rep: 5 };
  const note = deliverNote(bare, { kind: 'buff-note', text: 'SORRY / IT WAS BEAUTIFUL / PAINT AGAIN' });
  ok(note && bare.notes.length === 1, 'deliverNote creates the notebook array on saves that predate it');
}

console.log(`\n${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
