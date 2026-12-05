// Headless acceptance test — WO-105 PAPERS + BOXES
// (Lane B, Wave 6, Unit 2). Harness: node driving the
// Worker's real fetch handler against FakeD1, with the
// REAL client modules — the papers client, the governor +
// WO-102 sync client (for the T3 promotion), rag.js's
// foldBooks, and the real RAG issue file.
//
// Proves (dev plan WO-105 acceptance):
//  - a test publisher (NOT the estate) publishes a paper
//    that appears in their home zone's boxes and is
//    readable by a second account — signature-verified
//    before display, taken into the notebook;
//  - distribution reach is the T3+ perk, computed from
//    the SERVER's fold: at T0 the requested zones are
//    refused (home only); after a real promotion to T3
//    the next issue stocks the requested zone;
//  - the print-cost sink: charged from dials, identical
//    for every publisher, recorded on the ledger, paid
//    exactly once per issue through the pay hook;
//  - forgery fails closed: a tampered issue is withheld
//    from the box row; a manifest naming another key is
//    rejected; an issue number cannot be rewritten;
//  - the RAG ships in the same flow with no special-casing
//    in code: the REAL issue-001 data, filed by a test
//    identity through fromRagIssue + publish, stocks and
//    verifies identically; THE BOOKS file the same way;
//  - offline: publishing queues labelled, boxes degrade
//    to the notebook, labelled local-only.
// Run: node tools/wo105_papers_test.mjs
import { readFileSync } from 'node:fs';
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { PRESS_DEFAULTS } from '../backend/src/press.js';
import { createMemoryStorage } from '../client/js/replay.js';
import { createGovernor } from '../client/js/systems/governor.js';
import {
  generateIdentity, createNoterSigner, createSyncClient,
} from '../client/js/systems/sync.js';
import { foldBooks } from '../client/js/rag.js';
import {
  PRESS_DIALS, printQuote, buildManifest, fromRagIssue, fromBooksFold,
  verifyPaperRecord, createPapersClient,
} from '../client/js/systems/papers.js';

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
async function makePublisher(env, link) {
  const made = await generateIdentity();
  const identity = made.identity;
  await register(env, identity);
  const transport = transportFor(env, link);
  const papers = createPapersClient({
    identity, transport, storage: createMemoryStorage(), now: () => 1700000000000,
  });
  return { identity, papers, transport };
}

console.log('WO-105 dials:');
ok(PRESS_DIALS.pageCap === PRESS_DEFAULTS.pageCap, 'client/server page-cap dials agree (spec 5.1: 8)');
ok(PRESS_DIALS.printBase === PRESS_DEFAULTS.printBase
  && PRESS_DIALS.printPerPage === PRESS_DEFAULTS.printPerPage, 'client/server print-cost dials agree');
ok(PRESS_DIALS.mastheadMax === PRESS_DEFAULTS.mastheadMax
  && PRESS_DIALS.headingMax === PRESS_DEFAULTS.headingMax
  && PRESS_DIALS.bodyMaxChars === PRESS_DEFAULTS.bodyMaxChars, 'client/server manifest-cap dials agree');

console.log('WO-105 publish + boxes:');
const env = makeEnv();
const pub = await makePublisher(env, { up: true });
const reader = await makePublisher(env, { up: true });

const gazettePages = [
  { heading: 'CORNER NOTES', body: 'The benches were full by six. Nobody agrees why.' },
  { heading: 'LOST AND FOUND', body: 'One left boot. Claim it at the blanket with the blue tarp.' },
];
const manifest1 = buildManifest(pub.identity, {
  masthead: 'BLOCK GAZETTE', issueNo: 1, pages: gazettePages,
  zoneDistribution: ['gastown', 'chinatown'], publishedAt: '2026-11-23T00:00:00.000Z',
});
ok(printQuote(manifest1) === 5 + 2 * 2, 'the quote is the dial math (base + per-page)');

const cashbox = { cash: 100 };
const paid = [];
const payHook = (cost, paper) => { cashbox.cash -= cost; paid.push({ cost, id: paper.id }); };
const filed1 = await pub.papers.publish(manifest1, { homeZone: 'pigeon-park', pay: payHook });
ok(filed1.ok && filed1.published, 'a test publisher (not the estate) publishes issue 1');
ok(filed1.printCost === 9 && paid.length === 1 && paid[0].cost === 9 && cashbox.cash === 91,
  'the print-cost sink charged once, from dials, through the pay hook');
ok(JSON.stringify(filed1.effectiveZones) === JSON.stringify(['pigeon-park']),
  'at T0 the requested distribution is refused: home zone only (server fold, 5.3)');

const homeBox = await reader.papers.openBox('pigeon-park');
ok(homeBox.ok && homeBox.row.some(p => p.id === filed1.paper.id),
  "the paper appears in its home zone's boxes for a second account");
const stocked = homeBox.row.find(p => p.id === filed1.paper.id);
ok(stocked && stocked.masthead === 'BLOCK GAZETTE' && stocked.pages[0].body === gazettePages[0].body,
  'the stocked issue reads back whole');
ok((await verifyPaperRecord(stocked)).ok, 'the stocked issue verifies against the pinned key');
const taken = await reader.papers.takePaper(filed1.paper.id);
ok(taken.ok && reader.papers.notebook().length === 1, 'the reader takes it into the notebook (5.5)');

const gastownBox = await reader.papers.openBox('gastown');
ok(gastownBox.ok && !gastownBox.row.some(p => p.masthead === 'BLOCK GAZETTE'),
  'a non-flagship, non-home zone does NOT stock the T0 paper');
const flagshipBox = await reader.papers.openBox('main-hastings');
ok(flagshipBox.ok && flagshipBox.flagship && flagshipBox.row.some(p => p.id === filed1.paper.id),
  'the flagship box stocks all zones (5.3)');

// Idempotent re-publish; issue numbers are append-only.
const refiled = await pub.papers.publish(manifest1, { homeZone: 'pigeon-park', pay: payHook });
ok(refiled.ok && paid.length === 1 && cashbox.cash === 91,
  'identical re-publish is idempotent and never charges twice');
{
  const rewritten = buildManifest(pub.identity, {
    masthead: 'BLOCK GAZETTE', issueNo: 1,
    pages: [{ heading: 'CORNER NOTES', body: 'Rewritten history, quietly.' }],
    zoneDistribution: [], publishedAt: '2026-11-23T00:00:00.000Z',
  });
  const res = await pub.papers.publish(rewritten, { homeZone: 'pigeon-park', pay: payHook });
  ok(!res.ok && res.code === 'paper-issue-conflict' && paid.length === 1,
    'issue 1 cannot be rewritten under its own number (409)');
  ok(pub.papers.status().pending === 0,
    'a terminally rejected entry leaves the queue reported, never head-blocking later issues');
}

// Forgery battery.
{
  const signer = createNoterSigner(pub.identity);
  const foreign = buildManifest(pub.identity, {
    masthead: 'BLOCK GAZETTE', issueNo: 7, pages: gazettePages,
    zoneDistribution: [], publishedAt: '2026-11-23T00:00:00.000Z',
  });
  foreign.publisher_key = reader.identity.keyId;
  const envelope = await signer.sign({
    kind: 'paper-publish', streamKey: `${pub.identity.accountId}:papers`,
    position: pub.papers.status().paperCount + 1,
    content: { manifest: foreign, homeZone: 'pigeon-park' }, now: 1700000000000,
  });
  const res = await transportFor(env)('/v1/papers', { method: 'POST', body: envelope });
  ok(res.status === 401 && res.body.code === 'paper-publisher-mismatch',
    'a manifest naming another publisher key is rejected');
  const edited = JSON.parse(JSON.stringify(envelope));
  edited.content.manifest = manifest1;
  const resEdited = await transportFor(env)('/v1/papers', { method: 'POST', body: edited });
  ok(resEdited.status === 401 && resEdited.body.code === 'content-hash-mismatch',
    'post-signing manifest edit -> content-hash-mismatch');

  const tooMany = buildManifest(pub.identity, {
    masthead: 'BLOCK GAZETTE', issueNo: 8,
    pages: Array.from({ length: 9 }, (_, i) => ({ heading: `P${i}`, body: 'x' })),
    zoneDistribution: [], publishedAt: '2026-11-23T00:00:00.000Z',
  });
  const resCap = await pub.papers.publish(tooMany, { homeZone: 'pigeon-park' });
  ok(!resCap.ok && resCap.code === 'paper-too-many-pages' && resCap.pending === 0,
    'the page cap binds at the desk (9 > dial 8) and never enters the queue');

  // A lying server: the box row arrives with a retouched
  // body. The client must withhold it, not display it.
  const lyingTransport = async (path, opts) => {
    const res = await transportFor(env)(path, opts);
    if (path.startsWith('/v1/boxes') && res.body && res.body.papers) {
      res.body = JSON.parse(JSON.stringify(res.body));
      const target = res.body.papers.find(p => p.id === filed1.paper.id);
      if (target) target.pages[0].body = 'RETRACTED BY NOBODY. TRUST ME.';
    }
    return res;
  };
  const wary = createPapersClient({
    identity: reader.identity, transport: lyingTransport,
    storage: createMemoryStorage(), now: () => 1700000000000,
  });
  const waryBox = await wary.openBox('pigeon-park');
  ok(waryBox.ok && waryBox.withheld >= 1 && !waryBox.row.some(p => p.id === filed1.paper.id),
    'a retouched issue is withheld from the box row, never displayed');
}

// --- the T3 perk, earned through the real governor ------------
console.log('WO-105 distribution reach:');
{
  const gov = createGovernor();
  const sync = createSyncClient({
    identity: pub.identity, governor: gov, transport: pub.transport, storage: createMemoryStorage(),
  });
  sync.propose({ type: 'rep-grant', amount: 200, source: 'test-press' });
  sync.propose({ type: 'cash-handled', amount: 3000, source: 'test-press' });
  for (let i = 0; i < 5; i += 1) sync.propose({ type: 'faction-action', action: 'dealing' });
  sync.propose({ type: 'promotion', toTier: 'T1' });
  sync.propose({ type: 'promotion', toTier: 'T2' });
  sync.propose({ type: 'promotion', toTier: 'T3' });
  const settled = await sync.sync();
  ok(settled.ok && !settled.diverged && gov.totals().tier === 'T3',
    'the publisher earns T3 through the real chain (rep 200, cash 3000, meter 50)');

  const manifest2 = buildManifest(pub.identity, {
    masthead: 'BLOCK GAZETTE', issueNo: 2,
    pages: [{ heading: 'SECOND ISSUE', body: 'The Gazette reaches Gastown. The benches send their regards.' }],
    zoneDistribution: ['gastown'], publishedAt: '2026-11-30T00:00:00.000Z',
  });
  const filed2 = await pub.papers.publish(manifest2, { homeZone: 'pigeon-park', pay: payHook });
  ok(filed2.ok && filed2.effectiveZones.includes('gastown') && filed2.effectiveZones.includes('pigeon-park'),
    'at T3 the requested distribution is honoured');
  const gastown2 = await reader.papers.openBox('gastown');
  ok(gastown2.row.some(p => p.id === filed2.paper.id), 'issue 2 stocks the requested zone');
  const home2 = await reader.papers.openBox('pigeon-park');
  const gazetteInHome = home2.row.filter(p => p.masthead === 'BLOCK GAZETTE');
  ok(gazetteInHome.length === 1 && gazetteInHome[0].issueNo === 2,
    'boxes stock the LATEST issue of each paper (issue 1 leaves the row)');
}

// --- the RAG + THE BOOKS, same flow, no special-casing ---------
console.log('WO-105 the desk files:');
{
  const desk = await makePublisher(env, { up: true });
  const issue = JSON.parse(readFileSync(new URL('../client/data/rag/issue-001.json', import.meta.url), 'utf8'));
  const ragManifest = fromRagIssue(desk.identity, issue, { publishedAt: '2026-11-23T00:00:00.000Z' });
  ok(ragManifest.masthead === 'THE CUTE CITY RAG' && ragManifest.pages.length === 6,
    'the real RAG issue converts to a manifest (6 pages, under the cap)');
  const filed = await desk.papers.publish(ragManifest, { homeZone: 'main-hastings' });
  ok(filed.ok && filed.published, 'the RAG files through the identical publish flow');
  const box = await reader.papers.openBox('main-hastings');
  ok(box.row.length >= 2 && box.row[0].masthead === 'THE CUTE CITY RAG',
    'the box row: RAG first among equals (5.3)');
  const ragInBox = box.row.find(p => p.masthead === 'THE CUTE CITY RAG');
  ok(ragInBox && (await verifyPaperRecord(ragInBox)).ok
    && ragInBox.pages[0].heading === issue.articles[0].headline,
  'the RAG in the box verifies and reads as itself');

  const gov = createGovernor();
  gov.propose({ type: 'rep-grant', amount: 30, source: 'errand' });
  gov.propose({ type: 'cash-handled', amount: 488, source: 'depot' });
  const books = foldBooks(gov);
  ok(books.verified && books.lines.length === 2, 'THE BOOKS fold from a real chain');
  const booksManifest = fromBooksFold(desk.identity, books, {
    masthead: 'BLOCK GAZETTE', issueNo: 1, publishedAt: '2026-11-23T00:00:00.000Z',
  });
  const filedBooks = await desk.papers.publish(booksManifest, { homeZone: 'main-hastings' });
  ok(filedBooks.ok && filedBooks.paper.pages[0].body.includes('seal'),
    'THE BOOKS file as a paper carrying their seals');
}

// --- offline -----------------------------------------------------
console.log('WO-105 offline:');
{
  const offEnv = makeEnv();
  const link = { up: true };
  const off = await makePublisher(offEnv, link);
  const m = buildManifest(off.identity, {
    masthead: 'OFFLINE PRESS', issueNo: 1,
    pages: [{ heading: 'HELD', body: 'Filed from a dead link.' }],
    zoneDistribution: [], publishedAt: '2026-11-23T00:00:00.000Z',
  });
  const filed = await off.papers.publish(m, { homeZone: 'pigeon-park' });
  ok(filed.ok, 'setup: one paper published while online');
  const took = await off.papers.takePaper(filed.paper.id);
  ok(took.ok, 'setup: the publisher takes their own paper');
  link.up = false;
  const m2 = buildManifest(off.identity, {
    masthead: 'OFFLINE PRESS', issueNo: 2,
    pages: [{ heading: 'QUEUED', body: 'Waits for the link.' }],
    zoneDistribution: [], publishedAt: '2026-11-30T00:00:00.000Z',
  });
  const queued = await off.papers.publish(m2, { homeZone: 'pigeon-park' });
  ok(!queued.published && queued.pending === 1, 'offline: publishing queues, labelled');
  const offBox = await off.papers.openBox('pigeon-park');
  ok(!offBox.ok && offBox.source === 'local-only' && offBox.row.some(p => p.id === filed.paper.id),
    'offline: the box degrades to the notebook, labelled local-only');
  const reread = await off.papers.takePaper(filed.paper.id);
  ok(reread.ok && reread.source === 'notebook', 'offline: a taken paper reads from the notebook');
  link.up = true;
  const flushed = await off.papers.flush();
  ok(flushed.ok && flushed.pending === 0, 'reconnect: the press queue drains');
}

console.log(`WO-105 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-105 FAILURES PRESENT');
