// WO-107 — the cognition client (spec 6.5, dev plan
// WO-107, RFC-002 D2/D4). The local half of NPC
// cognition:
//
//   - serve(npcId, ctx) asks the cognition service
//     first: a Noter envelope (kind 'cognition-call') on
//     the author's '<account>:cognition' stream. The
//     service folds THIS account's governor chain
//     server-side — the state in the result is the
//     server's fold, and the line arrives with its
//     cognition receipt: the exact model, provider, and
//     tokenizer that served it, and the budget it was
//     charged against.
//   - ANY failure to think — the link down, the
//     exchange unreachable (503), a timeout past the
//     dial, or the service's own budget verdict —
//     degrades to the SCRIPTED exchange (npc-exchange
//     .js, the Phase 0 layer this client wraps), and the
//     result is LABELLED: servedBy 'scripted',
//     degraded true, the reason named. An NPC on
//     scripted lines is not pretending to be live
//     (RFC-002 D2); when the exchange is down the smart
//     NPCs visibly dumb down (D4) — the label is how
//     the game shows it.
//   - serve() is called on player events (talking to an
//     NPC), never from a loop (G2), and it never blocks
//     the world: the service attempt races a timeout
//     dial, and every failure path resolves immediately
//     with a scripted line.
//
// Budgets: the SERVER's per-(account, NPC) budget
// governs cognition serves (folded from its cognition
// receipts); the local exchange's own budget governs
// scripted serves, exactly as Phase 0 specified. The
// two ledgers are both shown in status().

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner } from './sync.js';

const COGNITION_STATE_KEY = 'skidz.cognition-state.v1';

export const COGNITION_DIALS = {
  model: 'skidz-local-deterministic-1', // == server default binding, suite-asserted
  provider: 'local-deterministic',
  timeoutMs: 1500,  // past this, scripted — the world does not wait on a brain
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createCognitionClient({
  identity,
  transport,
  exchange,
  storage = defaultStorage(),
  now = Date.now,
  dials = {},
}) {
  if (!exchange || typeof exchange.serve !== 'function') {
    throw new Error('createCognitionClient needs a Phase 0 npc exchange (npc-exchange.js)');
  }
  const cfg = { ...COGNITION_DIALS, ...dials };
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:cognition`;

  const freshState = () => ({ cognitionCount: 0, calls: 0, degraded: 0, lastModel: null });
  let state = (() => {
    const loaded = loadSlot(storage, COGNITION_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  function persist() {
    saveSlot(storage, COGNITION_STATE_KEY, state);
  }

  async function resyncCount() {
    let res;
    try {
      res = await transport(`/v1/totals?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.cognitionCount)) {
      state.cognitionCount = res.body.cognitionCount;
      persist();
      return { ok: true, cognitionCount: state.cognitionCount };
    }
    if (res.status === 404) {
      state.cognitionCount = 0;
      persist();
      return { ok: true, cognitionCount: 0 };
    }
    return { ok: false, code: (res.body && res.body.code) || 'totals-failed', status: res.status };
  }

  // One service attempt, raced against the timeout
  // dial. A timeout is a degrade, never a stall.
  async function attempt(content) {
    const envelope = await signer.sign({
      kind: 'cognition-call', streamKey,
      position: state.cognitionCount + 1, content, now: now(),
    });
    let timer = null;
    const timeout = new Promise(resolve => {
      timer = setTimeout(() => resolve({ timedOut: true }), cfg.timeoutMs);
    });
    const call = (async () => {
      try {
        return { res: await transport('/v1/cognition', { method: 'POST', body: envelope }) };
      } catch {
        return { res: null };
      }
    })();
    const winner = await Promise.race([call, timeout]);
    if (timer) clearTimeout(timer);
    if (winner.timedOut) return { ok: false, code: 'cognition-timeout' };
    if (!winner.res) return { ok: false, code: 'offline' };
    const { res } = winner;
    if (res.status === 200 && res.body && res.body.ok) {
      if (Number.isSafeInteger(res.body.cognitionCount)) state.cognitionCount = res.body.cognitionCount;
      persist();
      return { ok: true, body: res.body };
    }
    if (res.status === 409 && res.body && res.body.code === 'version-vector-gap') {
      const resynced = await resyncCount();
      if (resynced.ok) return attempt(content);
    }
    return {
      ok: false, code: (res.body && res.body.code) || 'cognition-failed', status: res.status,
    };
  }

  // The scripted degrade: the Phase 0 exchange serves,
  // and the result carries the label + the reason.
  function scripted(npcId, ctx, reason, extra = {}) {
    const local = exchange.serve(npcId, ctx);
    state.degraded += 1;
    persist();
    if (!local) return null;
    return {
      ...local, ...extra,
      servedBy: 'scripted', degraded: true, degradeReason: reason,
    };
  }

  // Talk to a named NPC. ctx: { kind: 'offer'|'bark',
  // hour } — the same context the scripted exchange
  // takes, so a degrade serves the line the local state
  // would have picked. claimedTotals may ride along in
  // ctx for debugging; the service ignores it (its fold
  // is the truth) and so does this client.
  async function serve(npcId, ctx = {}) {
    state.calls += 1;
    const kind = ctx.kind === 'bark' ? 'bark' : 'offer';
    const hour = ctx.hour !== undefined ? ctx.hour : 12;
    const res = await attempt({ npcId, kind, hour, claimedTotals: ctx.claimedTotals || null });
    if (res.ok && res.body.mode === 'cognition') {
      state.lastModel = res.body.receipt ? res.body.receipt.model : null;
      persist();
      return {
        ...res.body, servedBy: 'cognition', degraded: false,
        model: res.body.receipt ? res.body.receipt.model : null,
      };
    }
    if (res.ok && res.body.mode === 'fallback') {
      // The service settled the call as a fallback
      // verdict (budget / no line): scripted serves,
      // labelled with the service's own reason.
      const reason = (res.body.reasons && res.body.reasons[0]) || 'scripted fallback';
      return scripted(npcId, ctx, reason, {
        model: res.body.receipt ? res.body.receipt.model : null,
      });
    }
    return scripted(npcId, ctx, res.code || 'cognition-failed');
  }

  function status() {
    return {
      accountId,
      cognitionCount: state.cognitionCount,
      calls: state.calls,
      degraded: state.degraded,
      lastModel: state.lastModel,
      dials: { ...cfg },
    };
  }

  return { serve, resyncCount, status };
}

export default createCognitionClient;
