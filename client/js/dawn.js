// dawn.js — U-011 DAWN SETTLEMENT: the 07:00 rite.
//
// Spec §6.7: offline cash is provisional until verified —
// stated in-fiction as "the block settles its books." This
// module is that settlement. At dawn the night is folded into
// ONE sealed settlement receipt in the dawn ledger (governor
// receipt shape, verifiable with the governor's auditChain):
//
//   stains — deaths laid overnight (ids + count, from the
//            stain store via applyDeath results)
//   digs   — sleep/dug reports (sleep.js simulateNight
//            shape): how many digs, what was taken, what
//            banked toward status untouched
//   depot  — the depot book's runs for the night (depot.js
//            ledger): gross, driver paid, driver still held
//   buffs  — the dawn crew's work (buff.js runDawnBuff
//            shape): pieces buffed, notes left, and the
//            longevity rep — which settlement alone proposes
//            to the governor, because dawn is when rep lands
//
// Settlement owns exactly one governor move: the buff
// longevity rep-grant. Everything else it verifies and
// records — depot cash was already proposed by the job
// wiring at the count, digs already moved cash in the
// sleeper's hands, stains already wrote their replays.
// Double-settling is refused: a night settles once, a depot
// run settles once, and a depot book whose chain does not
// verify settles NOTHING (the rite fails closed).
//
// Deterministic: no dice, no timers (G2). The host calls
// settleDawn when the world clock crosses the settle hour;
// every figure in the settlement folds from the receipts it
// was handed.

import { auditChain } from './systems/governor.js';

export const DAWN_DIALS = {
  settleHour: 7, // dial: the rite happens at 07:00, as the night breaks
};

const GENESIS = 'GENESIS';

// Same seal idiom as the governor and the depot book (cyrb53
// chain hash; swap point is the ref-hash-seal organelle,
// spec §6.2) — a settlement receipt verifies under the
// governor's auditChain like every other book on the block.
function sealFor(text) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
}

function sealOf(receipt) {
  const body = { seq: receipt.seq, scope: receipt.scope, type: receipt.type, data: receipt.data };
  return sealFor(`${receipt.prev}|${canonical(body)}`);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function failure(code, message) {
  return { ok: false, code, reason: code, message };
}

export function isSettlementHour(hourFloat, dials = DAWN_DIALS) {
  return hourFloat >= dials.settleHour && hourFloat < dials.settleHour + 1;
}

export function createDawnLedger() {
  const chain = [];

  function append(type, data) {
    const receipt = {
      seq: chain.length + 1,
      scope: 'dawn',
      type,
      data: clone(data),
      prev: chain.length ? chain[chain.length - 1].seal : GENESIS,
      seal: '',
    };
    receipt.seal = sealOf(receipt);
    chain.push(receipt);
    return receipt;
  }

  function settledRunIds() {
    const ids = new Set();
    for (const r of chain) {
      if (r.type !== 'dawn-settlement') continue;
      for (const id of r.data.depot.runs) ids.add(id);
    }
    return ids;
  }

  // The rite. See the header for what it owns and what it
  // only verifies. Returns the sealed settlement receipt.
  function settleDawn({
    night, at = 0,
    stains = [], digReports = [], buffResult = null,
    depotLedger = null, depotRunIds = null,
    governor = null,
  } = {}) {
    if (typeof night !== 'string' || !night) return failure('invalid-night', 'A settlement needs a night key.');
    if (chain.some(r => r.type === 'dawn-settlement' && r.data.night === night)) {
      return failure('already-settled', `Night ${night} is already settled.`);
    }

    // --- depot: verify the book before a cent of it settles.
    const depot = { runs: [], grossCents: 0, paidCents: 0, heldCents: 0, is_simulated: true };
    if (depotLedger) {
      const audit = auditChain(depotLedger.receipts());
      if (!audit.ok) return failure('depot-chain-broken', `The depot book does not verify (${audit.code}); nothing settles.`);
      const already = settledRunIds();
      const runs = depotLedger.receipts()
        .filter(r => r.type === 'depot-run')
        .filter(r => !depotRunIds || depotRunIds.includes(r.data.runId));
      for (const run of runs) {
        if (already.has(run.data.runId)) {
          return failure('run-already-settled', `Depot run ${run.data.runId} already settled on an earlier dawn.`);
        }
        depot.runs.push(run.data.runId);
        depot.grossCents += run.data.grossCents;
        depot.paidCents += run.data.paidCents;
        depot.heldCents += run.data.heldCents;
      }
    }

    // --- digs: fold the night reports as recorded.
    const digs = { count: 0, totalStolen: 0, cashBankedTowardStatus: 0, sleepers: digReports.length };
    for (const report of digReports) {
      digs.count += (report.digs || []).length;
      digs.totalStolen += report.totalStolen || 0;
      digs.cashBankedTowardStatus += report.cashBankedTowardStatus || 0;
    }

    // --- buffs: the one governor move settlement owns.
    const buffs = { pieces: 0, repAwarded: 0, notes: 0 };
    let governorRepReceipt = null;
    if (buffResult) {
      buffs.pieces = (buffResult.buffed || []).length;
      buffs.notes = (buffResult.notes || []).length;
      buffs.repAwarded = (buffResult.buffed || []).reduce((sum, b) => sum + (b.repAwarded || 0), 0);
      if (governor && buffs.repAwarded > 0) {
        const proposed = governor.propose({
          type: 'rep-grant', amount: buffs.repAwarded, source: 'buff-longevity',
        });
        if (!proposed.ok) {
          return failure('governor-rejected', `The governor refused the dawn rep-grant (${proposed.code}); nothing settles.`);
        }
        governorRepReceipt = proposed.receipts[0].seq;
      }
    }

    const receipt = append('dawn-settlement', {
      night,
      at,
      stains: { count: stains.length, ids: stains.map(s => s.id ?? null) },
      digs,
      depot,
      buffs,
      governorRepReceipt,
    });
    return { ok: true, settlement: clone(receipt) };
  }

  return {
    settleDawn,
    settlements() { return clone(chain); },
    verify() { return auditChain(chain); },
    liveChain() { return chain; },
  };
}

// The one-line dawn headline — the RAG's front page and the
// player's morning, straight from the settlement receipt.
export function settlementHeadline(settlement) {
  const d = settlement?.data || settlement || {};
  const stains = d.stains || { count: 0 };
  const digs = d.digs || { count: 0, totalStolen: 0 };
  const depot = d.depot || { paidCents: 0, heldCents: 0 };
  const buffs = d.buffs || { repAwarded: 0 };
  return 'THE BOOKS ARE SETTLED — '
    + `${stains.count} stain${stains.count === 1 ? '' : 's'} laid, `
    + `${digs.count} dig${digs.count === 1 ? '' : 's'} (${digs.totalStolen}¢ taken), `
    + `depot paid ${depot.paidCents}¢ / held ${depot.heldCents}¢, `
    + `buff crew earned the block ${buffs.repAwarded} rep.`;
}
