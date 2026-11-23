// WO-107 — NPC cognition, server side (spec 6.5, dev
// plan WO-107, RFC-002). Named NPCs think through
// ref-model-call -> the exchange, exact-model bound,
// with a per-NPC token budget dial and scripted fallback
// behaviour when the exchange is unreachable: cognition
// must degrade, never halt the world.
//
// THE MODEL-CALL INTERFACE. A cognition call names an
// NPC, a kind, and an hour. The service folds the
// CALLER's governor chain itself (core.js hydrates the
// real client governor from D1) and the provider
// generates against THAT state — any state the client
// claims in its envelope is ignored, never read: a
// forged claim cannot buy a better line. The provider
// answers { text, lineId, cost, reasons }; the service
// records a cognition receipt (cognition_calls) binding
// the EXACT model, provider, and tokenizer that served,
// and charges the per-(account, NPC) budget — spend is
// folded from the receipt log, never a mutable counter.
//
// PROVIDERS + THE SWAP POINT. cognitionConfig(env)
// selects the provider:
//   - 'local-deterministic' (the default): the provider
//     shipped in this module. It performs exchange-style
//     selection over the NPCs' authored line banks (the
//     real npc-exchange.js eligibility machinery, driven
//     by the server's fold) and prices lines with its
//     own tokenizer. It is deterministic: same fold,
//     same line, every time. Its model id says what it
//     is — skidz-local-deterministic-1 — because a
//     simulated brain must say it's simulated (RFC-002
//     D2), even a server-side one.
//   - 'exchange': COGNITION_EXCHANGE_URL names the
//     exchange endpoint (the estate's ai-router,
//     RFC-002: 656 capabilities, exact-model binding).
//     The service POSTs the model call there; the
//     response contract is { text, lineId?, usage?:
//     { output_tokens } }. COGNITION_MODEL names the
//     exact model the exchange must bind. Any failure —
//     no URL, network, bad shape — is
//     'exchange-unreachable' and the client degrades to
//     scripted behaviour. Wiring a live exchange is
//     configuration at this swap point; nothing else in
//     the service changes.
//
// BUDGET EXHAUSTION is a settled outcome, not an
// error: the call returns mode 'fallback' with its
// reason and a zero-cost receipt, and the client serves
// its scripted lines, labelled. Reads/writes happen
// only while answering a request (G2).

import { SQL, sealFor, canonical, loadAccount, hydrateGovernor } from './core.js';
import {
  SHIPPED_NPCS, createNpcExchange, NPC_EXCHANGE_DIALS,
} from '../../client/js/npc-exchange.js';

export const COGNITION_DEFAULTS = {
  model: 'skidz-local-deterministic-1',
  provider: 'local-deterministic',
  tokenizer: 'word-plus-punct-1',
  budget: NPC_EXCHANGE_DIALS.defaultTokenBudget, // the per-NPC token budget dial (6.5)
};

export function cognitionConfig(env) {
  const budget = Number.parseInt(env.COGNITION_TOKEN_BUDGET ?? '', 10);
  return {
    model: typeof env.COGNITION_MODEL === 'string' && env.COGNITION_MODEL
      ? env.COGNITION_MODEL : COGNITION_DEFAULTS.model,
    provider: typeof env.COGNITION_PROVIDER === 'string' && env.COGNITION_PROVIDER
      ? env.COGNITION_PROVIDER : COGNITION_DEFAULTS.provider,
    exchangeUrl: typeof env.COGNITION_EXCHANGE_URL === 'string' && env.COGNITION_EXCHANGE_URL
      ? env.COGNITION_EXCHANGE_URL : null,
    tokenizer: COGNITION_DEFAULTS.tokenizer,
    budget: Number.isSafeInteger(budget) && budget > 0 ? budget : COGNITION_DEFAULTS.budget,
  };
}

// The serving provider's tokenizer (WO-107 replaces
// npc-exchange's Phase 0 word count at exactly this
// swap point): word runs (apostrophes stay inside a
// word) plus every punctuation mark as its own token.
// Deterministic and auditable; its id rides every
// cognition receipt.
export function providerTokenCount(text) {
  const matches = String(text).match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*|[^\s\p{L}\p{N}]/gu);
  return matches ? matches.length : 0;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// The local deterministic provider: exchange-style
// selection over the authored banks, driven by the
// server's own fold through the real eligibility
// machinery, re-priced with the provider tokenizer.
// Same fold in -> same line out (chance doctrine).
export function localProvider({ governor, def, kind, hour, remaining }) {
  const exchange = createNpcExchange({ governor, npcs: [def] });
  const report = exchange.eligible(def.id, { kind, hour });
  let anyEligible = false;
  for (const cand of report) {
    if (!cand.eligible) continue;
    anyEligible = true;
    const cost = providerTokenCount(cand.line.text);
    if (cost <= remaining) {
      return {
        ok: true, text: cand.line.text, lineId: cand.line.id, cost,
        reasons: cand.reasons.length ? cand.reasons : ['base line — no conditions'],
      };
    }
  }
  return {
    ok: false,
    reason: anyEligible
      ? 'token budget exhausted — scripted fallback'
      : 'no state-driven line matched the current state — scripted fallback',
  };
}

// The exchange provider (the swap point): one model
// call to the configured exchange endpoint, exact-model
// bound. Any failure is exchange-unreachable — the
// caller degrades; the world does not stall.
export async function exchangeProvider({ cfg, def, governor, kind, hour, remaining }) {
  if (!cfg.exchangeUrl) return { ok: false, code: 'exchange-unreachable' };
  let res;
  try {
    res = await fetch(cfg.exchangeUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: cfg.model,
        npc: { id: def.id, name: def.name, faction: def.faction },
        kind, hour,
        state: governor.totals(),
        budget: { remaining },
      }),
    });
  } catch {
    return { ok: false, code: 'exchange-unreachable' };
  }
  let body = null;
  try { body = await res.json(); } catch { body = null; }
  if (!res.ok || !body || typeof body.text !== 'string' || !body.text) {
    return { ok: false, code: 'exchange-unreachable' };
  }
  const usage = body.usage && Number.isSafeInteger(body.usage.output_tokens)
    && body.usage.output_tokens >= 0 ? body.usage.output_tokens : null;
  return {
    ok: true,
    text: body.text,
    lineId: typeof body.lineId === 'string' ? body.lineId : null,
    cost: usage !== null ? usage : providerTokenCount(body.text),
    reasons: ['exchange model call'],
  };
}

// Serve one cognition call. content = { npcId, kind,
// hour } from the Noter envelope — claimed state fields
// are never read (the fold is the server's). Returns
// { ok:true, settled:true, ... } for settled outcomes
// (a served line, or a fallback verdict), or
// { ok:false, status, code } for unsettled failures
// (the exchange down: nothing is recorded, no stream
// position is consumed, the client degrades at once).
export async function serveCognition(db, accountId, content, cfg, nowS, position = 0) {
  if (!isPlainObject(content) || typeof content.npcId !== 'string' || !content.npcId) {
    return { ok: false, status: 400, code: 'invalid-cognition-call' };
  }
  const def = SHIPPED_NPCS.find(n => n.id === content.npcId);
  if (!def) return { ok: false, status: 404, code: 'unknown-npc' };
  const kind = content.kind === 'bark' ? 'bark' : 'offer';
  const hour = Number.isFinite(content.hour) ? content.hour : 12;

  const stored = await loadAccount(db, accountId);
  const base = stored || { envelopeHead: 'GENESIS', accountReceipts: [], lifeReceipts: [], archivedLives: 0 };
  const governor = hydrateGovernor(base);
  const chainCheck = governor.verifyChain();
  if (!chainCheck.ok) return { ok: false, status: 500, code: 'stored-chain-broken' };

  const budget = Number.isSafeInteger(def.budget) && def.budget > 0 ? def.budget : cfg.budget;
  const spentRow = await db.prepare(SQL.cognitionSpent).bind(accountId, def.id).first();
  const spent = spentRow ? spentRow.spent : 0;
  const remaining = Math.max(0, budget - spent);
  const at = nowS * 1000;

  async function settle(mode, { text = null, lineId = null, cost = 0, reasons = [] }) {
    const callId = `c_${sealFor(canonical({ accountId, npcId: def.id, kind, mode, at, lineId, cost, position }))}`;
    const seal = sealFor(canonical({
      callId, accountId, npcId: def.id, kind, mode,
      model: cfg.model, provider: cfg.provider, tokenizer: cfg.tokenizer,
      lineId, cost, at,
    }));
    await db.prepare(SQL.cognitionInsert).bind(
      callId, accountId, def.id, kind, mode, cfg.model, cfg.provider,
      cfg.tokenizer, lineId, cost, seal, at, nowS,
    ).run();
    return {
      ok: true, settled: true, mode,
      npcId: def.id, npcName: def.name, kind,
      lineId, text, cost, reasons,
      budgetBefore: remaining, budgetAfter: remaining - cost,
      budget, spent: spent + cost,
      state: governor.totals(),
      receipt: {
        callId, seal, model: cfg.model, provider: cfg.provider, tokenizer: cfg.tokenizer,
      },
    };
  }

  if (remaining <= 0) {
    return settle('fallback', { reasons: ['token budget exhausted — scripted fallback'] });
  }

  if (cfg.provider === 'exchange') {
    const served = await exchangeProvider({ cfg, def, governor, kind, hour, remaining });
    if (!served.ok) return { ok: false, status: 503, code: served.code };
    if (served.cost > remaining) {
      return settle('fallback', { reasons: ['token budget exhausted — scripted fallback'] });
    }
    return settle('cognition', served);
  }

  const served = localProvider({ governor, def, kind, hour, remaining });
  if (!served.ok) return settle('fallback', { reasons: [served.reason] });
  return settle('cognition', served);
}
