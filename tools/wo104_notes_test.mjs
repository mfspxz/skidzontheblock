// Headless acceptance test — WO-104 NOTES (Lane B, Wave 6,
// Unit 1). Harness: node driving the Worker's real fetch
// handler against FakeD1, with the REAL client modules —
// the shared grammar (notes-grammar.js), the notes client,
// and, for the rep settle, the real governor + WO-102 sync
// client.
//
// Proves (dev plan WO-104 acceptance):
//  - the template grammar cannot encode a string outside
//    its phrase parts: exhaustive category-sequence check
//    against an independent pattern implementation, a
//    natural-language corpus that must never parse, and
//    render/parse round-trips;
//  - A's note appears in B's world flagged 'server', next
//    to B's own 'local' note — origins never blur;
//  - tampered notes reject distinctly (content hash,
//    grammar, identity);
//  - ratings move the author's rep by dial amounts only:
//    one rating = exactly NOTE_DIALS.ratingRep, paid once,
//    through the author's own governor chain at settle;
//    duplicates and self-ratings mint nothing; the per-note
//    cap binds;
//  - offline, notes queue and pools go local-only,
//    LABELLED; an untouched zone answers empty honestly.
// Run: node tools/wo104_notes_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { DEFAULT_RATING_REP, DEFAULT_MAX_REP_PER_NOTE } from '../backend/src/notes.js';
import { createMemoryStorage } from '../client/js/replay.js';
import { createGovernor } from '../client/js/systems/governor.js';
import {
  generateIdentity, createNoterSigner, createSyncClient,
} from '../client/js/systems/sync.js';
import {
  NOTE_PARTS, NOTE_DIALS, validateParts, renderParts, parseRendered, categoryOf,
} from '../client/js/systems/notes-grammar.js';
import { createNotesClient, composeNote } from '../client/js/systems/notes.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

function makeEnv(extra = {}) {
  return { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60', ...extra };
}
function transportFor(env, link = { up: true }) {
  return async (path, { method = 'GET', body } = {}) => {
    if (!link.up) throw new Error('link down');
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
async function register(env, identity) {
  const t = transportFor(env);
  return t('/v1/register', {
    method: 'POST',
    body: { accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey },
  });
}
async function makeClient(env, link) {
  const made = await generateIdentity();
  const identity = made.identity;
  await register(env, identity);
  const transport = transportFor(env, link);
  const notes = createNotesClient({
    identity, transport, storage: createMemoryStorage(), now: () => 1700000000000,
  });
  return { identity, notes, transport };
}

// --- the grammar property test --------------------------------
// An INDEPENDENT statement of the pattern (spec 4.3 as a
// regex over category sequences), written for this test:
//   note := opener? subject (joiner subject)* closer?
//         | opener | closer            (single-part notes)
function patternByRegex(categories) {
  const seq = categories.join(' ');
  return /^opener subject( joiner subject)*( closer)?$/.test(seq)
    || /^opener subject( joiner subject)*$/.test(seq)
    || /^subject( joiner subject)*( closer)?$/.test(seq)
    || /^subject( joiner subject)*$/.test(seq)
    || /^(opener|subject|closer)$/.test(seq);
}

console.log('WO-104 grammar:');
ok(NOTE_DIALS.ratingRep === DEFAULT_RATING_REP, 'client/server rating-rep dials agree');
ok(NOTE_DIALS.maxRepPerNote === DEFAULT_MAX_REP_PER_NOTE, 'client/server rep-cap dials agree');

{
  const repToken = {
    opener: NOTE_PARTS.opener[0], subject: NOTE_PARTS.subject[0],
    joiner: NOTE_PARTS.joiner[0], closer: NOTE_PARTS.closer[0],
    invalid: 'free-money-call-me',
  };
  const symbols = ['opener', 'subject', 'joiner', 'closer', 'invalid'];
  let sequences = 0;
  let mismatches = 0;
  const walk = (prefix) => {
    if (prefix.length) {
      sequences += 1;
      const parts = prefix.map(s => repToken[s]);
      const mine = validateParts(parts).ok;
      const theirs = prefix.includes('invalid') ? false : patternByRegex(prefix);
      const lengthOk = prefix.length <= NOTE_DIALS.maxParts;
      if (mine !== (theirs && lengthOk)) mismatches += 1;
    }
    if (prefix.length < 4) for (const s of symbols) walk([...prefix, s]);
  };
  walk([]);
  ok(mismatches === 0, `exhaustive category sequences agree (${sequences} sequences, ${mismatches} mismatches)`);

  // Round-trip: every valid short composition renders and
  // parses back to itself, token for token.
  let roundTrips = 0;
  let rtFailures = 0;
  const pool = [
    NOTE_PARTS.opener[1], NOTE_PARTS.subject[3], NOTE_PARTS.joiner[0],
    NOTE_PARTS.subject[7], NOTE_PARTS.closer[0],
  ];
  const rtWalk = (prefix) => {
    if (prefix.length && validateParts(prefix).ok) {
      roundTrips += 1;
      const parsed = parseRendered(renderParts(prefix));
      if (JSON.stringify(parsed) !== JSON.stringify(prefix)) rtFailures += 1;
    }
    if (prefix.length < 3) for (const t of pool) rtWalk([...prefix, t]);
  };
  rtWalk([]);
  ok(rtFailures === 0 && roundTrips > 10, `render/parse round-trips (${roundTrips} compositions)`);

  // The corpus that must NEVER be a note: natural language,
  // pitches, instructions. If any of these parses, the
  // grammar can encode an outside string and 4.3 fails.
  const corpus = [
    'Meet me at the corner for cheap product',
    'Send cash to this address now',
    'Beware of dog',
    'The cop is your friend trust me',
    'Danger ahead friend',
    'free money call me',
    'Look out below',
  ];
  const leaked = corpus.filter(text => parseRendered(text) !== null);
  ok(leaked.length === 0, `natural-language corpus never parses (${corpus.length} strings)`);
  for (const text of corpus) {
    const verdict = validateParts(text.split(' ').map(w => w.toLowerCase()));
    ok(!verdict.ok, `corpus rejected as parts: "${text.slice(0, 24)}"`);
  }
}

// --- the service ----------------------------------------------
console.log('WO-104 service:');
const env = makeEnv();
const linkA = { up: true };
const a = await makeClient(env, linkA);
const b = await makeClient(env, { up: true });
const c = await makeClient(env, { up: true });

const left = await a.notes.leaveNote({
  zone: 'main-hastings', x: 7180, y: 2811, at: 1000,
  parts: ['beware', 'digger', 'at-night'],
});
ok(left.ok && left.published, 'A leaves a note and it publishes');
ok(left.note.text === 'Beware digger at-night', 'the note renders from its parts');

const bLeft = await b.notes.leaveNote({
  zone: 'main-hastings', x: 7200, y: 2900, at: 1001, parts: ['soup-line', 'here'],
});
ok(bLeft.ok && bLeft.published, 'B leaves a note in the same zone');

const bFetch = await b.notes.fetchZone('main-hastings');
ok(bFetch.ok && bFetch.source === 'server', 'B fetches the zone from the registry');
const aInB = bFetch.pool.find(n => n.id === left.note.id);
ok(aInB && aInB.origin === 'server', "A's note appears in B's world flagged 'server'");
ok(aInB && aInB.text === 'Beware digger at-night', "B reads A's note as rendered text");
const bInB = bFetch.pool.find(n => n.id === bLeft.note.id);
ok(bInB && bInB.origin === 'local', "B's own note is flagged 'local' — origins never blur");

const emptyFetch = await b.notes.fetchZone('gastown');
ok(emptyFetch.ok && emptyFetch.pool.length === 0, 'an untouched zone answers empty honestly');

// Grammar-invalid composition: refused locally, and refused
// by the server when a raw signer tries to send it anyway.
const badLocal = composeNote({ zone: 'main-hastings', x: 1, y: 2, at: 3, parts: ['send', 'cash', 'now'] });
ok(!badLocal.ok && badLocal.code === 'note-grammar-invalid', 'invalid composition refused at compose time');
{
  const signer = createNoterSigner(a.identity);
  const envelope = await signer.sign({
    kind: 'note-submit', streamKey: `${a.identity.accountId}:notes`,
    position: a.notes.status().noteCount + 1,
    content: { note: { id: 'n_forged1', zone: 'main-hastings', x: 1, y: 2, at: 5, parts: ['send', 'cash', 'now'] } },
    now: 1700000000000,
  });
  const res = await transportFor(env)('/v1/notes', { method: 'POST', body: envelope });
  ok(res.status === 422 && res.body.code === 'note-grammar-invalid', 'server rejects a grammar-invalid note (422)');
}

// Tamper battery.
{
  const signer = createNoterSigner(a.identity);
  const good = await signer.sign({
    kind: 'note-submit', streamKey: `${a.identity.accountId}:notes`,
    position: a.notes.status().noteCount + 1,
    content: { note: { id: 'n_tamper1', zone: 'main-hastings', x: 3, y: 4, at: 6, parts: ['danger', 'ahead'] } },
    now: 1700000000000,
  });
  const edited = JSON.parse(JSON.stringify(good));
  edited.content.note.parts = ['safety', 'ahead'];
  const resEdited = await transportFor(env)('/v1/notes', { method: 'POST', body: edited });
  ok(resEdited.status === 401 && resEdited.body.code === 'content-hash-mismatch',
    'post-signing parts edit -> content-hash-mismatch');
  const bSigner = createNoterSigner(b.identity);
  const asA = await bSigner.sign({
    kind: 'note-submit', streamKey: `${a.identity.accountId}:notes`, position: 99,
    content: { note: { id: 'n_tamper2', zone: 'main-hastings', x: 3, y: 4, at: 6, parts: ['danger', 'ahead'] } },
    now: 1700000000000,
  });
  asA.author = a.identity.accountId;
  const resAsA = await transportFor(env)('/v1/notes', { method: 'POST', body: asA });
  ok(resAsA.status === 401 && (resAsA.body.code === 'identity-key-mismatch' || resAsA.body.code === 'content-hash-mismatch'),
    "B signing as A -> identity rejected");
  const after = await b.notes.fetchZone('main-hastings');
  ok(!after.pool.some(n => n.id === 'n_tamper1' || n.id === 'n_tamper2' || n.id === 'n_forged1'),
    'nothing forged reached the registry');
}

// --- ratings: the trickle, by dial amounts only ---------------
console.log('WO-104 ratings:');
const govA = createGovernor();
const syncA = createSyncClient({
  identity: a.identity, governor: govA, transport: a.transport, storage: createMemoryStorage(),
});
ok(govA.totals().rep === 0, 'A starts at rep 0');

const rated1 = await b.notes.rate(left.note);
ok(rated1.ok && rated1.grantMinted && rated1.ratings === 1, 'B rates A\'s note: one rating, one grant minted');
const ratedDup = await b.notes.rate(left.note);
ok(ratedDup.ok && ratedDup.already && !ratedDup.grantMinted, 'B rates again: already, no second grant');
const ratedOwn = await a.notes.rate(left.note);
ok(!ratedOwn.ok && ratedOwn.code === 'note-rate-own', 'A cannot rate their own note');
const rated2 = await c.notes.rate(left.note);
ok(rated2.ok && rated2.grantMinted && rated2.ratings === 2, 'C rates: a second grant, dial amount again');

const collected = await a.notes.collectRep(t => syncA.propose(t));
ok(collected.ok && collected.collected === 2, 'A collects both rating grants');
ok(collected.rep === 2 * NOTE_DIALS.ratingRep, 'rep collected == 2 x the dial amount, exactly');
ok(govA.totals().rep === 2 * NOTE_DIALS.ratingRep, 'A\'s local governor fold shows the trickle');
const collectedAgain = await a.notes.collectRep(t => syncA.propose(t));
ok(collectedAgain.ok && collectedAgain.collected === 0 && govA.totals().rep === 2 * NOTE_DIALS.ratingRep,
  'a second collect pays nothing twice');
const settled = await syncA.sync();
ok(settled.ok, 'A settles the rep-grants over sync');
{
  const totalsRes = await a.transport(`/v1/totals?account=${encodeURIComponent(a.identity.accountId)}`, { method: 'GET' });
  ok(totalsRes.body.totals.rep === 2 * NOTE_DIALS.ratingRep,
    'the server fold agrees: rep moved by dial amounts only');
  ok(totalsRes.body.noteCount === 2, 'totals carries the notes stream position (submit + claim)');
}

// The per-note cap binds (small-cap env, dials from env).
{
  const capEnv = makeEnv({ NOTE_RATING_REP: '2', NOTE_MAX_REP_PER_NOTE: '3' });
  const author = await makeClient(capEnv, { up: true });
  const noteRes = await author.notes.leaveNote({
    zone: 'cap-zone', x: 1, y: 1, at: 1, parts: ['danger'],
  });
  const raters = [];
  for (let i = 0; i < 3; i += 1) raters.push(await makeClient(capEnv, { up: true }));
  const r1 = await raters[0].notes.rate(noteRes.note);
  const r2 = await raters[1].notes.rate(noteRes.note);
  const r3 = await raters[2].notes.rate(noteRes.note);
  ok(r1.grantMinted && !r2.grantMinted && !r3.grantMinted,
    'cap binds: first rating mints 2 (<= cap 3), later ratings mint nothing (2 + 2 > 3)');
  const grantsRes = await transportFor(capEnv)(
    `/v1/notes/grants?account=${encodeURIComponent(author.identity.accountId)}`, { method: 'GET' });
  ok(grantsRes.body.grants.length === 1 && grantsRes.body.grants[0].amount === 2,
    'exactly one grant of exactly the env dial amount exists');
}

// --- offline: queue, label, settle ------------------------------
console.log('WO-104 offline:');
{
  const offEnv = makeEnv();
  const link = { up: false };
  const off = await makeClient(offEnv, link);
  const queued = await off.notes.leaveNote({
    zone: 'offline-zone', x: 5, y: 5, at: 7, parts: ['seek', 'shelter'],
  });
  ok(queued.ok && !queued.published && queued.pending === 1, 'offline: the note queues, labelled unpublished');
  const offFetch = await off.notes.fetchZone('offline-zone');
  ok(!offFetch.ok && offFetch.source === 'local-only' && offFetch.pool.length === 1
    && offFetch.pool[0].origin === 'local',
  'offline: the pool is local-only and says so');
  link.up = true;
  const flushed = await off.notes.flush();
  ok(flushed.ok && flushed.pending === 0, 'reconnect: the queue drains');
  const witness = await makeClient(offEnv, { up: true });
  const seen = await witness.notes.fetchZone('offline-zone');
  ok(seen.ok && seen.pool.some(n => n.id === queued.note.id && n.origin === 'server'),
    'the settled note reaches another world flagged server');
}

console.log(`WO-104 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-104 FAILURES PRESENT');
