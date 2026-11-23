// WO-105 — the press registry, server side (spec 5.1/5.3,
// dev plan WO-105). The press ledger: papers are signed
// content manifests, appended on publish and never
// rewritten; boxes are a read view over the ledger — the
// latest issue of every paper distributed to the zone.
//
// The manifest is spec 5.1's shape, verbatim:
//   { masthead, publisher_key, issue_no, published_at,
//     pages: [ { heading, body } ], zone_distribution }
// publisher_key must be the author's pinned identity key
// (the envelope's signature is checked by the caller; this
// module checks the manifest names the same key).
//
// Distribution (5.3): a new paper starts in its home
// zone's boxes; wider reach is the T3+ status perk. The
// server computes effective_zones at publish from its own
// fold of the publisher's governor chain — the tier other
// players' worlds agree on — never from the manifest's
// claims. Flagship boxes stock all zones; flagship zones
// are operator config (env PRESS_FLAGSHIP_ZONES), and the
// flagship masthead ordering in the box row is the spec's
// "RAG first among equals" (5.3) — a presentation rule
// over the same ledger, not a publish-flow exception:
// the RAG publishes through this exact code path.
//
// Print cost (5.1): an economy sink, computed HERE from
// dials (base + per-page), identical for every publisher,
// and recorded on the ledger row. The debit itself is the
// client's economy act at publish time (the governor has
// no spend transition — cash on hand lives on the
// character); the registry's record of the sink is the
// authoritative figure, stated plainly so nobody mistakes
// the arrangement for a verified debit.
//
// Reads happen only while answering a request (G2): box
// opens and paper takes are player events. Nothing polls.

import { SQL, sealFor, canonical, loadAccount, hydrateGovernor } from './core.js';
import {
  checkNoterShape, contentHash, verifyNoterSignature,
} from './noter.js';
import {
  peerById, importOperatorPrivateKey, signAsBlock, operatorDocId,
} from './operator.js';
import { ENDORSEMENT_KIND } from '../../client/js/systems/federation.js';

export const PRESS_DEFAULTS = {
  pageCap: 8,               // spec 5.1 launch dial
  mastheadMax: 80,
  headingMax: 120,
  bodyMaxChars: 4000,
  printBase: 5,             // cash units, the sink (5.1)
  printPerPage: 2,
  flagshipMasthead: 'THE CUTE CITY RAG',
  flagshipZones: ['main-hastings'],
};

const TIER_ORDER = ['T0', 'T1', 'T2', 'T3', 'T4'];
export const DISTRIBUTION_TIER = 'T3'; // 5.3: reach is a T3+ perk

export function pressDials(env) {
  const int = (value, fallback) => {
    const n = Number.parseInt(value ?? '', 10);
    return Number.isSafeInteger(n) && n > 0 ? n : fallback;
  };
  const zones = typeof env.PRESS_FLAGSHIP_ZONES === 'string' && env.PRESS_FLAGSHIP_ZONES.trim()
    ? env.PRESS_FLAGSHIP_ZONES.split(',').map(z => z.trim()).filter(Boolean)
    : PRESS_DEFAULTS.flagshipZones;
  return {
    pageCap: int(env.PRESS_PAGE_CAP, PRESS_DEFAULTS.pageCap),
    mastheadMax: PRESS_DEFAULTS.mastheadMax,
    headingMax: PRESS_DEFAULTS.headingMax,
    bodyMaxChars: PRESS_DEFAULTS.bodyMaxChars,
    printBase: int(env.PRESS_PRINT_BASE, PRESS_DEFAULTS.printBase),
    printPerPage: int(env.PRESS_PRINT_PER_PAGE, PRESS_DEFAULTS.printPerPage),
    flagshipMasthead: PRESS_DEFAULTS.flagshipMasthead,
    flagshipZones: zones,
  };
}

export function printCostFor(manifest, dials) {
  return dials.printBase + dials.printPerPage * manifest.pages.length;
}

export function paperIdFor(accountId, masthead, issueNo) {
  return `p_${sealFor(canonical({ accountId, masthead, issueNo }))}`;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// The spec 5.1 manifest, validated field by field. Bodies
// are markdown-lite text; caps are dials, not constants.
export function checkPaperManifest(manifest, dials) {
  if (!isPlainObject(manifest)) return { ok: false, code: 'invalid-paper' };
  if (typeof manifest.masthead !== 'string' || !manifest.masthead
    || manifest.masthead.length > dials.mastheadMax) {
    return { ok: false, code: 'invalid-paper' };
  }
  if (typeof manifest.publisher_key !== 'string' || !manifest.publisher_key) {
    return { ok: false, code: 'invalid-paper' };
  }
  if (!Number.isSafeInteger(manifest.issue_no) || manifest.issue_no < 1) {
    return { ok: false, code: 'invalid-paper' };
  }
  const publishedOk = (typeof manifest.published_at === 'string' && manifest.published_at.length > 0)
    || (typeof manifest.published_at === 'number' && Number.isFinite(manifest.published_at));
  if (!publishedOk) return { ok: false, code: 'invalid-paper' };
  if (!Array.isArray(manifest.pages) || manifest.pages.length < 1) {
    return { ok: false, code: 'invalid-paper' };
  }
  if (manifest.pages.length > dials.pageCap) return { ok: false, code: 'paper-too-many-pages' };
  for (const page of manifest.pages) {
    if (!isPlainObject(page)) return { ok: false, code: 'invalid-paper' };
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

function rowToPaper(row) {
  return {
    id: row.paper_id,
    accountId: row.account_id,
    masthead: row.masthead,
    issueNo: row.issue_no,
    publishedAt: row.published_at,
    pages: JSON.parse(row.pages),
    zoneDistribution: JSON.parse(row.zone_distribution),
    homeZone: row.home_zone,
    effectiveZones: JSON.parse(row.effective_zones),
    printCost: row.print_cost,
    envelope: JSON.parse(row.envelope),
  };
}

// (Identity of an issue is its signed content: the stored
// envelope's content_hash covers the manifest exactly as
// signed, so a re-publish is identical iff the hash and
// the home zone match — see publishPaper.)

// Publish one issue. content = { manifest, homeZone } from
// the Noter envelope; the envelope itself is stored whole
// so any reader can re-verify the issue before displaying
// it (5.1: signed before any client displays them).
export async function publishPaper(db, accountId, identity, envelope, dials, nowS) {
  const content = envelope.content;
  if (!isPlainObject(content) || !isPlainObject(content.manifest)) {
    return { ok: false, status: 400, code: 'invalid-paper' };
  }
  const { manifest } = content;
  const shape = checkPaperManifest(manifest, dials);
  if (!shape.ok) {
    return { ok: false, status: shape.code === 'paper-too-many-pages' ? 422 : 400, code: shape.code };
  }
  if (manifest.publisher_key !== identity.keyId) {
    return { ok: false, status: 401, code: 'paper-publisher-mismatch' };
  }
  if (typeof content.homeZone !== 'string' || !content.homeZone) {
    return { ok: false, status: 400, code: 'invalid-paper' };
  }
  const homeZone = content.homeZone;

  // Distribution reach from the server's own fold (5.3).
  const stored = await loadAccount(db, accountId);
  const tier = stored ? hydrateGovernor(stored).totals().tier : 'T0';
  const reach = TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(DISTRIBUTION_TIER);
  const effectiveZones = reach
    ? [...new Set([homeZone, ...manifest.zone_distribution])]
    : [homeZone];
  const printCost = printCostFor(manifest, dials);
  const paperId = paperIdFor(accountId, manifest.masthead, manifest.issue_no);

  const existing = await db.prepare(SQL.paperByIssue)
    .bind(accountId, manifest.masthead, manifest.issue_no).first();
  if (existing) {
    const row = rowToPaper(existing);
    const identical = row.envelope.content_hash === envelope.content_hash
      && row.homeZone === homeZone;
    if (identical) return { ok: true, already: true, paper: row };
    return { ok: false, status: 409, code: 'paper-issue-conflict' };
  }

  await db.prepare(SQL.paperInsert).bind(
    paperId, accountId, manifest.masthead, manifest.issue_no,
    String(manifest.published_at), JSON.stringify(manifest.pages),
    JSON.stringify(manifest.zone_distribution), homeZone,
    JSON.stringify(effectiveZones), printCost, JSON.stringify(envelope), nowS,
  ).run();
  const storedRow = await db.prepare(SQL.paperGet).bind(paperId).first();
  return {
    ok: true, already: false, paper: rowToPaper(storedRow),
    tier, effectiveZones, printCost,
  };
}

export async function getPaper(db, paperId) {
  const row = await db.prepare(SQL.paperGet).bind(paperId).first();
  return row ? rowToPaper(row) : null;
}

// --- WO-403: syndication (spec 5.6) -------------------------
// A paper born on a foreign block is REPUBLISHED here
// under its author's key: the original envelope is stored
// whole, the author's key is pinned from the SOURCE
// block's own identity read, and this block's operator
// signs an endorsement (kind 'paper-endorsement') naming
// the paper, its content hash, and the carrier. The
// carrying block adds its word; it never touches the
// author's.

function rowToCarry(row) {
  return {
    carryId: row.carry_id,
    sourceBlock: row.source_block,
    paperId: row.paper_id,
    author: row.author,
    zone: row.zone,
    carriedBy: row.carried_by,
    record: JSON.parse(row.record),
    endorsement: JSON.parse(row.endorsement),
    createdAt: row.created_at,
  };
}

// The box entry for a carried paper: the foreign record's
// own fields, id = the carry id, the original id kept as
// sourcePaperId, the source pin as authorKey, and the
// carried label with the endorsement attached. Readers
// verify the original envelope against authorKey and the
// endorsement against THIS block's operator key.
export function carryBoxEntry(carry) {
  return {
    ...carry.record,
    id: carry.carryId,
    sourcePaperId: carry.paperId,
    authorKey: carry.record.authorKey || null,
    carried: {
      fromBlock: carry.sourceBlock,
      carriedBy: carry.carriedBy,
      carriedAt: carry.endorsement && carry.endorsement.content
        ? carry.endorsement.content.carriedAt : null,
      endorsement: carry.endorsement,
    },
  };
}

export async function getCarried(db, carryId) {
  const row = await db.prepare(SQL.carryGet).bind(carryId).first();
  return row ? carryBoxEntry(rowToCarry(row)) : null;
}

async function fetchJson(fetchImpl, url) {
  const res = await fetchImpl(url, { method: 'GET' });
  if (!res || typeof res.status !== 'number') return null;
  if (res.status !== 200) return null;
  try { return await res.json(); } catch { return null; }
}

export async function carryPaper(db, env, cfg, carrierId, content, fetchImpl, nowMs) {
  if (!content || typeof content !== 'object'
    || typeof content.sourceBlock !== 'string'
    || typeof content.paperId !== 'string'
    || typeof content.zone !== 'string') {
    return { ok: false, status: 400, code: 'invalid-carry' };
  }
  const { sourceBlock, paperId, zone } = content;
  if (sourceBlock === cfg.blockId) {
    return { ok: false, status: 422, code: 'carry-of-own-block' };
  }
  const peer = peerById(cfg, sourceBlock);
  if (!peer) return { ok: false, status: 403, code: 'peer-unknown' };
  if (peer.carry !== true) {
    return { ok: false, status: 403, code: 'carry-not-enabled' };
  }
  const existing = await db.prepare(SQL.carryByPaper).bind(sourceBlock, paperId).first();
  if (existing) {
    return { ok: true, already: true, carry: rowToCarry(existing) };
  }
  // Resolve the foreign record + the author's pinned key
  // from the SOURCE block's own reads. A submitted
  // envelope can substitute for the paper read, never
  // for the key pin.
  let record = null;
  const paperRead = await fetchJson(
    fetchImpl, `${peer.baseUrl}/v1/papers?paper=${encodeURIComponent(paperId)}`,
  );
  if (paperRead && paperRead.ok && paperRead.paper) record = paperRead.paper;
  if (!record && content.envelope) {
    record = {
      id: paperId, author: content.envelope.author,
      envelope: content.envelope, manifest: content.envelope.content
        ? content.envelope.content.manifest : null,
      ratingCount: 0, ratingSum: 0, ratingMean: null,
    };
  }
  if (!record || !record.envelope) {
    return { ok: false, status: 502, code: 'source-unreachable' };
  }
  const author = record.envelope.author;
  const identityRead = await fetchJson(
    fetchImpl, `${peer.baseUrl}/v1/identity?account=${encodeURIComponent(author)}`,
  );
  if (!identityRead || !identityRead.ok
    || typeof identityRead.publicKey !== 'string') {
    return { ok: false, status: 502, code: 'source-unreachable' };
  }
  const authorKey = { keyId: identityRead.keyId, publicKey: identityRead.publicKey };
  // Verify the republication before endorsing it: shape,
  // hash, the author's signature against the SOURCE pin,
  // the manifest naming that key, and the id being the
  // id its contents compute.
  const envelope = record.envelope;
  const shape = checkNoterShape(envelope);
  if (!shape.ok || envelope.kind !== 'paper-publish') {
    return { ok: false, status: 422, code: 'source-paper-invalid' };
  }
  if (envelope.content_hash !== contentHash(envelope.content)) {
    return { ok: false, status: 422, code: 'content-hash-mismatch' };
  }
  const manifest = envelope.content ? envelope.content.manifest : null;
  if (!manifest || manifest.publisher_key !== authorKey.keyId
    || envelope.author_key_id !== authorKey.keyId) {
    return { ok: false, status: 422, code: 'paper-publisher-mismatch' };
  }
  const manifestCheck = checkPaperManifest(manifest, pressDials(env));
  if (!manifestCheck.ok) {
    return { ok: false, status: 422, code: manifestCheck.code };
  }
  if (paperIdFor(author, manifest.masthead, manifest.issue_no) !== paperId) {
    return { ok: false, status: 422, code: 'paper-id-mismatch' };
  }
  const signatureOk = await verifyNoterSignature(envelope, authorKey.publicKey);
  if (!signatureOk) {
    return { ok: false, status: 422, code: 'identity-signature-mismatch' };
  }
  // Endorse: this block's operator signs the carry. A
  // block with no operator key cannot endorse, and says
  // so instead of carrying silently.
  let privateKey;
  try {
    privateKey = await importOperatorPrivateKey(env);
  } catch {
    return { ok: false, status: 503, code: 'operator-key-unavailable' };
  }
  if (!privateKey) {
    return { ok: false, status: 503, code: 'operator-key-unavailable' };
  }
  const countRow = await db.prepare(SQL.carryCount).first();
  const endorsement = await signAsBlock(cfg, privateKey, {
    kind: ENDORSEMENT_KIND,
    position: (countRow ? countRow.n : 0) + 1,
    content: {
      sourceBlock, paperId,
      contentHash: envelope.content_hash,
      author, masthead: manifest.masthead,
      issueNo: manifest.issue_no,
      carriedBy: carrierId, zone, carriedAt: nowMs,
    },
    nowMs,
  });
  const carryId = operatorDocId('car', [sourceBlock, paperId]);
  const storedRecord = { ...record, authorKey };
  await db.prepare(SQL.carryInsert).bind(
    carryId, sourceBlock, paperId, author, zone, carrierId,
    JSON.stringify(storedRecord), JSON.stringify(endorsement),
  ).run();
  const row = await db.prepare(SQL.carryGet).bind(carryId).first();
  return { ok: true, already: false, carry: rowToCarry(row) };
}

export async function listPapers(db) {
  const { results } = await db.prepare(SQL.papersAll).all();
  return (results || []).map(rowToPaper);
}

// The box view (5.3): the latest issue of every paper
// distributed to this zone — flagship boxes stock all
// zones — ordered with the flagship masthead first among
// equals, then newest first.
export async function boxFor(db, zone, dials) {
  const flagship = dials.flagshipZones.includes(zone);
  const all = await listPapers(db);
  const stocked = all.filter(p => flagship || p.effectiveZones.includes(zone));
  const latest = new Map();
  for (const paper of stocked) {
    const key = `${paper.accountId}|${paper.masthead}`;
    const current = latest.get(key);
    if (!current || paper.issueNo > current.issueNo) latest.set(key, paper);
  }
  const row = [...latest.values()].sort((x, y) => {
    const fx = x.masthead === dials.flagshipMasthead ? 0 : 1;
    const fy = y.masthead === dials.flagshipMasthead ? 0 : 1;
    if (fx !== fy) return fx - fy;
    return String(y.publishedAt).localeCompare(String(x.publishedAt));
  });
  // WO-403: carried papers stock after the natives — in
  // their carry zone, and in flagship boxes (which stock
  // everything) regardless of zone — newest carry first,
  // each labelled carried with its endorsement.
  const { results: carryRows } = flagship
    ? await db.prepare(SQL.carriesAll).all()
    : await db.prepare(SQL.carriesByZone).bind(zone).all();
  const carried = (carryRows || [])
    .map(r => carryBoxEntry(rowToCarry(r)))
    .sort((a, b) => String(b.carried.carriedAt || '')
      .localeCompare(String(a.carried.carriedAt || '')));
  return { zone, flagship, papers: [...row, ...carried] };
}
