// WO-105 — the papers client (spec 5.1/5.3/5.5, dev plan
// WO-105). The press's local half:
//
//   - publish: anyone may publish (RFC-001 D4). A paper is
//     a signed content manifest; publishing wraps it in a
//     Noter envelope on the author's '<account>:papers'
//     stream and queues offline like every other service.
//     Stocking is automatic on publish — a new paper starts
//     in its home zone's boxes; wider distribution is the
//     T3+ perk and the SERVER computes the effective zones
//     from its own fold, so this client never claims reach
//     it doesn't have. Publishing costs print costs (the
//     5.1 sink): the registry computes the charge from
//     dials and records it; the debit is this client's
//     economy act — publish() hands the charged cost to
//     the caller's pay() hook exactly once per issue.
//     WAVE 8: when the client is built with a syncClient
//     (and no pay hook is passed), the charge stops being
//     a hook into the caller's honesty and becomes a real
//     governor 'spend' transition (purpose 'print')
//     proposed through the sync client — closing the
//     WO-105 trust gap. The desk pre-flights the local
//     fold: a publish the governor would refuse for
//     'insufficient-cash' is refused locally and never
//     queues. Offline, the spend proposes against the
//     provisional local fold and queues like any other
//     transition (spec 6.7); it settles when the queue
//     drains. An explicit pay hook still wins over the
//     spend path (the WO-105 call shape is unchanged).
//   - boxes: openBox(zone) fetches the box row and VERIFIES
//     every paper before returning it for display (5.1:
//     issues are signed before any client displays them).
//     A paper whose signature or content hash fails is
//     withheld and counted, never shown.
//   - the notebook (5.5): takePaper files a verified copy
//     into the local notebook; taken papers read offline
//     forever — they are the player's own copies.
//   - filing from the local surfaces: fromRagIssue turns
//     the RAG desk's issue data (rag.js's shape) into a
//     manifest, and fromBooksFold turns THE BOOKS (rag.js
//     foldBooks output) into one. Same publish flow for
//     everything — the RAG ships with no special-casing;
//     its issues enter the registry when its publisher
//     files them, under its publisher's key.
//
// RFC-001 C3 governs throughout: offline, publishing
// queues (labelled), boxes degrade to the notebook's
// taken papers (labelled local-only), reading a taken
// paper never needs the network.

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner, contentHash } from './sync.js';
import { verifyOperatorDocument, ENDORSEMENT_KIND } from './federation.js';

const PAPERS_STATE_KEY = 'skidz.papers-state.v1';

export const PRESS_DIALS = {
  pageCap: 8,          // spec 5.1 launch dial (== server default, suite-asserted)
  printBase: 5,        // cash units (== server default, suite-asserted)
  printPerPage: 2,
  mastheadMax: 80,
  headingMax: 120,
  bodyMaxChars: 4000,
  flagshipMasthead: 'THE CUTE CITY RAG',
};

// The manifest shape check, mirrored from the registry so
// a malformed paper is refused at the desk with the same
// code the server would give — it never enters the queue.
export function checkManifestLocal(manifest, dials = PRESS_DIALS) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return { ok: false, code: 'invalid-paper' };
  }
  if (typeof manifest.masthead !== 'string' || !manifest.masthead
    || manifest.masthead.length > dials.mastheadMax) return { ok: false, code: 'invalid-paper' };
  if (typeof manifest.publisher_key !== 'string' || !manifest.publisher_key) {
    return { ok: false, code: 'invalid-paper' };
  }
  if (!Number.isSafeInteger(manifest.issue_no) || manifest.issue_no < 1) {
    return { ok: false, code: 'invalid-paper' };
  }
  if (!Array.isArray(manifest.pages) || manifest.pages.length < 1) {
    return { ok: false, code: 'invalid-paper' };
  }
  if (manifest.pages.length > dials.pageCap) return { ok: false, code: 'paper-too-many-pages' };
  for (const page of manifest.pages) {
    if (!page || typeof page !== 'object') return { ok: false, code: 'invalid-paper' };
    if (typeof page.heading !== 'string' || page.heading.length > dials.headingMax) {
      return { ok: false, code: 'invalid-paper' };
    }
    if (typeof page.body !== 'string' || !page.body || page.body.length > dials.bodyMaxChars) {
      return { ok: false, code: 'invalid-paper' };
    }
  }
  if (!Array.isArray(manifest.zone_distribution)
    || manifest.zone_distribution.some(z => typeof z !== 'string' || !z)) {
    return { ok: false, code: 'invalid-paper' };
  }
  return { ok: true };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// canonical(): byte-identical copy of the sync/governor
// primitive (the established pattern — all copies swap
// together when ref-hash-seal lands, spec 6.2).
function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
}

function b64urlToBytes(text) {
  if (typeof text !== 'string' || !/^[A-Za-z0-9_-]+$/.test(text)) return null;
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  let bin;
  try { bin = atob(padded); } catch { return null; }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// The print-cost quote, from the same dials the registry
// charges by. The registry's figure is authoritative; the
// quote exists so the desk can show the cost before filing.
export function printQuote(manifest, dials = PRESS_DIALS) {
  const pages = manifest && Array.isArray(manifest.pages) ? manifest.pages.length : 0;
  return dials.printBase + dials.printPerPage * pages;
}

// Build a spec 5.1 manifest under this publisher's key.
export function buildManifest(identity, { masthead, issueNo, pages, zoneDistribution = [], publishedAt }) {
  return {
    masthead,
    publisher_key: identity.keyId,
    issue_no: issueNo,
    published_at: publishedAt,
    pages: clone(pages),
    zone_distribution: [...zoneDistribution],
  };
}

// File-from-the-desk converters. The RAG issue file
// (rag.js's load shape: masthead{name, motto}, issue_no,
// articles[{headline, body[]}]) becomes a manifest whose
// pages are the articles. Nothing about the RAG is
// special in the flow — this is a data conversion, and
// the resulting paper publishes under whoever files it.
export function fromRagIssue(identity, issue, { zoneDistribution = [], publishedAt } = {}) {
  const pages = (issue.articles || []).map(article => ({
    heading: article.headline || '',
    body: Array.isArray(article.body) ? article.body.join('\n\n') : String(article.body || ''),
  }));
  return buildManifest(identity, {
    masthead: (issue.masthead && issue.masthead.name) || PRESS_DIALS.flagshipMasthead,
    issueNo: issue.issue_no,
    pages,
    zoneDistribution,
    publishedAt: publishedAt || issue.published_at || null,
  });
}

// THE BOOKS as a one-page paper: the sealed receipt lines
// of a governor fold (rag.js foldBooks output) become the
// body. Filing your books is publishing your receipts.
export function fromBooksFold(identity, books, { masthead, issueNo, publishedAt, zoneDistribution = [] }) {
  return buildManifest(identity, {
    masthead,
    issueNo,
    pages: [{ heading: 'THE BOOKS', body: (books.lines || []).join('\n') }],
    zoneDistribution,
    publishedAt,
  });
}

// Verify a served paper record before display: the stored
// envelope's content hash must cover its content, and its
// Ed25519 signature must verify against the publisher's
// pinned key (served on the record as publisherKey). The
// manifest must name that same key as publisher_key.
export async function verifyPaperRecord(paper) {
  if (!paper || typeof paper !== 'object' || !paper.envelope) {
    return { ok: false, code: 'paper-unverifiable' };
  }
  const envelope = paper.envelope;
  if (envelope.content_hash !== contentHash(envelope.content)) {
    return { ok: false, code: 'paper-hash-mismatch' };
  }
  const manifest = envelope.content && envelope.content.manifest;
  if (!manifest || manifest.publisher_key !== envelope.author_key_id) {
    return { ok: false, code: 'paper-publisher-mismatch' };
  }
  // The record's displayed fields must BE the signed
  // manifest — a server that swaps the visible body while
  // serving a valid envelope is lying, and the paper is
  // withheld exactly like a forgery.
  if (paper.masthead !== manifest.masthead
    || paper.issueNo !== manifest.issue_no
    || String(paper.publishedAt) !== String(manifest.published_at)
    || canonical(paper.pages) !== canonical(manifest.pages)
    || canonical(paper.zoneDistribution) !== canonical(manifest.zone_distribution)) {
    return { ok: false, code: 'paper-record-mismatch' };
  }
  if (typeof paper.publisherKey !== 'string' || !paper.publisherKey) {
    return { ok: false, code: 'paper-unverifiable' };
  }
  const sigBytes = b64urlToBytes(envelope.signature);
  if (!sigBytes || sigBytes.length !== 64) return { ok: false, code: 'paper-signature-mismatch' };
  let key;
  try {
    key = await globalThis.crypto.subtle.importKey(
      'jwk', { kty: 'OKP', crv: 'Ed25519', x: paper.publisherKey, ext: true },
      { name: 'Ed25519' }, false, ['verify'],
    );
  } catch {
    return { ok: false, code: 'paper-unverifiable' };
  }
  const { signature, ...unsigned } = envelope;
  void signature;
  let valid = false;
  try {
    valid = await globalThis.crypto.subtle.verify(
      'Ed25519', key, sigBytes, new TextEncoder().encode(canonical(unsigned)),
    );
  } catch {
    return { ok: false, code: 'paper-signature-mismatch' };
  }
  return valid ? { ok: true } : { ok: false, code: 'paper-signature-mismatch' };
}

// WO-403: verify a CARRIED paper (spec 5.6) before
// display. Two signatures, two different trusts: the
// ORIGINAL envelope must verify against the author's key
// as pinned by the SOURCE block (served on the record as
// authorKey — the republication is under the author's
// key, untouched), and the carrying block's ENDORSEMENT
// must verify against THIS block's operator identity
// (blockInfo, from GET /v1/block) and name this paper,
// this source, and this envelope's hash. Either failure
// withholds the paper, exactly like a forgery.
export async function verifyCarriedRecord(paper, blockInfo) {
  if (!paper || !paper.carried || !paper.authorKey) {
    return { ok: false, code: 'paper-unverifiable' };
  }
  if (!blockInfo || !blockInfo.operator) {
    return { ok: false, code: 'paper-unverifiable' };
  }
  if (paper.authorKey.keyId !== paper.envelope.author_key_id) {
    return { ok: false, code: 'paper-publisher-mismatch' };
  }
  const base = await verifyPaperRecord({
    ...paper, publisherKey: paper.authorKey.publicKey,
  });
  if (!base.ok) return base;
  const endorsement = paper.carried.endorsement;
  const doc = await verifyOperatorDocument(endorsement, {
    blockId: blockInfo.blockId,
    operatorKeyId: blockInfo.operator.keyId,
    operatorPublicKey: blockInfo.operator.publicKey,
    kind: ENDORSEMENT_KIND,
  });
  if (!doc.ok) return { ok: false, code: doc.code };
  const ec = endorsement.content;
  if (ec.paperId !== paper.sourcePaperId
    || ec.sourceBlock !== paper.carried.fromBlock
    || ec.contentHash !== paper.envelope.content_hash) {
    return { ok: false, code: 'endorsement-binding-mismatch' };
  }
  return { ok: true };
}

export function createPapersClient({
  identity,
  transport,
  storage = defaultStorage(),
  now = Date.now,
  syncClient = null,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:papers`;

  const freshState = () => ({ paperCount: 0, pending: [], taken: {}, publishedIssues: [] });
  let state = (() => {
    const loaded = loadSlot(storage, PAPERS_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  function persist() {
    saveSlot(storage, PAPERS_STATE_KEY, state);
  }

  async function resyncCount() {
    let res;
    try {
      res = await transport(`/v1/totals?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.paperCount)) {
      state.paperCount = res.body.paperCount;
      persist();
      return { ok: true, paperCount: state.paperCount };
    }
    if (res.status === 404) {
      state.paperCount = 0;
      persist();
      return { ok: true, paperCount: 0 };
    }
    return { ok: false, code: (res.body && res.body.code) || 'totals-failed', status: res.status };
  }

  // A server verdict on identical signed content is
  // final: re-sending the same manifest can never change
  // a conflict, a cap refusal, or a shape refusal. Those
  // entries leave the queue REPORTED as rejected (never
  // silently dropped); everything else — offline, rate
  // limits, version gaps — holds the queue in order.
  const TERMINAL_CODES = new Set([
    'invalid-paper', 'paper-too-many-pages', 'paper-issue-conflict',
    'paper-publisher-mismatch', 'content-hash-mismatch', 'invalid-noter-envelope',
  ]);

  const issueKeyOf = manifest => `${manifest.masthead}#${manifest.issue_no}`;

  // File a paper: validate at the desk, queue it, then try
  // to publish now. The pay hook fires exactly once per
  // issue, only on a fresh publish (an idempotent
  // re-publish was already paid for when it first landed).
  async function publish(manifest, { homeZone, pay } = {}) {
    const shape = checkManifestLocal(manifest);
    if (!shape.ok) {
      return { ok: false, published: false, code: shape.code, pending: state.pending.length };
    }
    // Governor-spend pre-flight (Wave 8): with a sync
    // client attached and no pay hook, the print charge is
    // a governor spend — so a publish the local fold cannot
    // cover is refused AT THE DESK with the governor's own
    // code and never enters the queue. Two exemptions, both
    // honest: an explicit pay hook is the caller's economy
    // (the WO-105 shape), and an issue this desk already
    // published fresh once will re-publish idempotently —
    // the registry charges nothing for it, so the desk
    // demands nothing either.
    if (syncClient && typeof pay !== 'function'
      && !state.publishedIssues.includes(issueKeyOf(manifest))) {
      const quote = printQuote(manifest);
      if (syncClient.localTotals().cashHandled < quote) {
        return {
          ok: false, published: false, code: 'insufficient-cash',
          printCost: quote, pending: state.pending.length,
        };
      }
    }
    const entry = { manifest: clone(manifest), homeZone, queuedAt: now() };
    state.pending.push(entry);
    persist();
    const flushed = await flush(pay);
    const mine = flushed.results.find(r => r.manifest === entry.manifest);
    if (mine) {
      return {
        ok: true, published: true, paper: mine.paper, printCost: mine.printCost,
        effectiveZones: mine.effectiveZones, already: mine.already,
        payment: mine.payment, pending: state.pending.length,
      };
    }
    const rejected = flushed.rejected.find(r => r.manifest === entry.manifest);
    if (rejected) {
      return {
        ok: false, published: false, code: rejected.code,
        printCost: printQuote(manifest), pending: state.pending.length,
      };
    }
    return {
      ok: false, published: false, code: flushed.code || 'queued',
      printCost: printQuote(manifest), pending: state.pending.length,
    };
  }

  async function flush(pay) {
    const results = [];
    const rejected = [];
    while (state.pending.length) {
      const entry = state.pending[0];
      let sent = null;
      let refusal = null;
      for (let attempt = 0; attempt < 2 && !sent && !refusal; attempt += 1) {
        const envelope = await signer.sign({
          kind: 'paper-publish', streamKey,
          position: state.paperCount + 1,
          content: { manifest: entry.manifest, homeZone: entry.homeZone },
          now: now(),
        });
        let res;
        try {
          res = await transport('/v1/papers', { method: 'POST', body: envelope });
        } catch {
          persist();
          return { ok: false, code: 'offline', results, rejected, pending: state.pending.length };
        }
        if (res.status === 200 && res.body && res.body.ok) {
          sent = res.body;
          break;
        }
        const code = (res.body && res.body.code) || 'publish-failed';
        if (res.status === 409 && code === 'version-vector-gap' && attempt === 0) {
          const resynced = await resyncCount();
          if (resynced.ok) continue;
        }
        if (TERMINAL_CODES.has(code)) {
          refusal = { manifest: entry.manifest, code, status: res.status };
          break;
        }
        persist();
        return {
          ok: false, code, status: res.status, results, rejected,
          pending: state.pending.length,
        };
      }
      state.pending.shift();
      if (refusal) {
        rejected.push(refusal);
        persist();
        continue;
      }
      if (Number.isSafeInteger(sent.paperCount)) state.paperCount = sent.paperCount;
      // The charge, exactly once per fresh publish. An
      // explicit pay hook is the caller's economy act
      // (WO-105). Otherwise, with a sync client attached,
      // the charge is a governor 'spend' proposed through
      // it: applied to the local fold at once and queued
      // for settlement like any transition (spec 6.7). The
      // desk's pre-flight makes a refusal here a race, not
      // an expectation — if it happens anyway, the payment
      // result carries the governor's code in the open;
      // the issue stands published and the debit is owed,
      // never silently dropped.
      let payment = null;
      if (!sent.already) {
        const key = issueKeyOf(entry.manifest);
        if (!state.publishedIssues.includes(key)) state.publishedIssues.push(key);
        if (typeof pay === 'function') {
          pay(sent.printCost, sent.paper);
          payment = { ok: true, via: 'hook', amount: sent.printCost };
        } else if (syncClient) {
          const spend = syncClient.propose({
            type: 'spend', amount: sent.printCost, purpose: 'print',
          });
          payment = spend.ok
            ? { ok: true, via: 'governor-spend', amount: sent.printCost, queued: !!spend.queued }
            : { ok: false, via: 'governor-spend', amount: sent.printCost, code: spend.code };
        }
      }
      persist();
      results.push({
        manifest: entry.manifest, paper: sent.paper,
        printCost: sent.printCost, effectiveZones: sent.effectiveZones,
        already: !!sent.already, tier: sent.tier, payment,
      });
    }
    return { ok: true, results, rejected, pending: 0 };
  }

  // This block's own introduction (GET /v1/block),
  // fetched once per client: the operator identity a
  // carried paper's endorsement must verify against.
  let blockInfoCache = null;
  async function blockInfo() {
    if (blockInfoCache) return blockInfoCache;
    let res;
    try {
      res = await transport('/v1/block', { method: 'GET' });
    } catch {
      return null;
    }
    if (res.status !== 200 || !res.body || !res.body.ok) return null;
    blockInfoCache = res.body;
    return blockInfoCache;
  }

  async function verifyForDisplay(paper) {
    if (paper && paper.carried) {
      return verifyCarriedRecord(paper, await blockInfo());
    }
    return verifyPaperRecord(paper);
  }

  // WO-403: carry a foreign paper into this block's
  // boxes. A signed act on the papers stream; the server
  // fetches and verifies the source record, the operator
  // endorses, and the paper stocks labelled carried. No
  // queue: a carry names a paper that exists NOW, and a
  // stale queue entry would endorse yesterday's issue.
  async function carry({ sourceBlock, paperId, zone }) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const envelope = await signer.sign({
        kind: 'paper-carry', streamKey,
        position: state.paperCount + 1,
        content: { sourceBlock, paperId, zone }, now: now(),
      });
      let res;
      try {
        res = await transport('/v1/papers/carry', { method: 'POST', body: envelope });
      } catch {
        return { ok: false, code: 'offline' };
      }
      if (res.body && Number.isSafeInteger(res.body.paperCount)) {
        state.paperCount = res.body.paperCount;
        persist();
      }
      if (res.status === 200 && res.body && res.body.ok) {
        return { ok: true, already: !!res.body.already, carry: res.body.carry };
      }
      if (res.status === 409 && res.body && res.body.code === 'version-vector-gap' && attempt === 0) {
        const resynced = await resyncCount();
        if (resynced.ok) continue;
      }
      return {
        ok: false, code: (res.body && res.body.code) || 'request-failed',
        status: res.status, body: res.body,
      };
    }
    return { ok: false, code: 'version-vector-gap' };
  }

  // Open a box: fetch the row, verify every paper, return
  // only what verifies. Offline, the box is your notebook:
  // taken papers for the zone, labelled local-only.
  async function openBox(zone) {
    let res;
    try {
      res = await transport(`/v1/boxes?zone=${encodeURIComponent(zone)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline', source: 'local-only', zone, flagship: false, row: takenForZone(zone), withheld: 0 };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return {
        ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status,
        source: 'local-only', zone, flagship: false, row: takenForZone(zone), withheld: 0,
      };
    }
    const row = [];
    let withheld = 0;
    for (const paper of res.body.papers || []) {
      const verdict = await verifyForDisplay(paper);
      if (verdict.ok) row.push(paper);
      else withheld += 1;
    }
    return { ok: true, source: 'server', zone, flagship: !!res.body.flagship, row, withheld };
  }

  function takenForZone(zone) {
    return Object.values(state.taken).filter(p => (p.effectiveZones || []).includes(zone));
  }

  // Take a paper into the notebook (5.5): fetch it, verify
  // it, keep the verified copy. A paper already taken is
  // served from the notebook without the network.
  async function takePaper(paperId) {
    if (state.taken[paperId]) return { ok: true, source: 'notebook', paper: state.taken[paperId] };
    let res;
    try {
      res = await transport(`/v1/papers?paper=${encodeURIComponent(paperId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    const verdict = await verifyForDisplay(res.body.paper);
    if (!verdict.ok) return { ok: false, code: verdict.code };
    state.taken[paperId] = res.body.paper;
    persist();
    return { ok: true, source: 'server', paper: res.body.paper };
  }

  // The notebook: every paper this player has taken.
  function notebook() {
    return Object.values(state.taken);
  }

  function status() {
    return {
      accountId,
      paperCount: state.paperCount,
      pending: state.pending.length,
      taken: Object.keys(state.taken).length,
      published: state.publishedIssues.length,
      dials: { ...PRESS_DIALS },
    };
  }

  return { publish, flush, resyncCount, carry, blockInfo, openBox, takePaper, notebook, status };
}

export default createPapersClient;
