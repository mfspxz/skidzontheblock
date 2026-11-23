// WO-101 — skidz-governor: the governor, online (spec 6.3).
//
// Routes (reads/writes happen only while answering a request
// — G2, no polling anywhere):
//   GET  /health            liveness
//   POST /v1/propose        one signed envelope: a governor
//                           transition, or the control
//                           transition {type:'start-life'}
//   GET  /v1/totals?account=<id>
//                           totals folded server-side from the
//                           stored receipt chains
//
// The client is not wired to this yet (WO-102 sync does
// that); the local governor remains the Phase 0 authority
// until then. Both run the same module.

import {
  GENESIS, verifyEnvelope, loadAccount, hydrateGovernor,
  persistCommit, persistStartLife, rateConfig, checkRateLimit,
} from './core.js';

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    },
  });
}

async function propose(request, env) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  if (!envelope || typeof envelope.accountId !== 'string' || !envelope.accountId) {
    return json(400, { ok: false, code: 'invalid-envelope' });
  }
  const accountId = envelope.accountId;
  const nowS = Math.floor(Date.now() / 1000);

  const rate = await checkRateLimit(env.DB, accountId, rateConfig(env), nowS);
  if (rate.limited) {
    return json(429, { ok: false, code: 'rate-limited', count: rate.count, windowStart: rate.windowStart });
  }

  const stored = await loadAccount(env.DB, accountId);
  const expectedHead = stored ? stored.envelopeHead : GENESIS;
  const verdict = verifyEnvelope(envelope, expectedHead);
  if (!verdict.ok) return json(401, { ok: false, code: verdict.code });

  const base = stored || { envelopeHead: GENESIS, accountReceipts: [], lifeReceipts: [], archivedLives: 0 };
  const gov = hydrateGovernor(base);
  const chainCheck = gov.verifyChain();
  if (!chainCheck.ok) {
    return json(500, { ok: false, code: 'stored-chain-broken', detail: chainCheck.code });
  }

  if (envelope.transition.type === 'start-life') {
    const { archivedLives } = await persistStartLife(env.DB, accountId, base, envelope, nowS);
    const fresh = hydrateGovernor({ accountReceipts: base.accountReceipts, lifeReceipts: [] });
    return json(200, {
      ok: true, control: 'start-life', archivedLives, totals: fresh.totals(),
    });
  }

  const before = {
    account: base.accountReceipts.length,
    life: base.lifeReceipts.length,
  };
  const result = gov.propose(envelope.transition);
  if (!result.ok) {
    return json(422, { ok: false, code: result.code, message: result.message });
  }
  await persistCommit(env.DB, accountId, gov, before, envelope, nowS);
  return json(200, {
    ok: true,
    receipts: result.receipts,
    totals: result.totals,
    archivedLives: base.archivedLives,
  });
}

async function totals(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const stored = await loadAccount(env.DB, accountId);
  if (!stored) return json(404, { ok: false, code: 'unknown-account' });
  const gov = hydrateGovernor(stored);
  const chainCheck = gov.verifyChain();
  if (!chainCheck.ok) {
    return json(500, { ok: false, code: 'stored-chain-broken', detail: chainCheck.code });
  }
  return json(200, {
    ok: true,
    accountId,
    totals: gov.totals(),
    archivedLives: stored.archivedLives,
    receipts: { account: stored.accountReceipts.length, life: stored.lifeReceipts.length },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (request.method === 'GET' && url.pathname === '/health') {
        return json(200, { ok: true, service: 'skidz-governor' });
      }
      if (request.method === 'POST' && url.pathname === '/v1/propose') {
        return await propose(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/totals') {
        return await totals(url, env);
      }
      return json(404, { ok: false, code: 'no-route' });
    } catch (err) {
      return json(500, { ok: false, code: 'internal', message: String(err && err.message || err) });
    }
  },
};
