// depot.js — U-016 DEPOT SIM: the depot accounting core.
//
// This is the real accounting core the WO-007 jobs placeholder
// (jobs.js `depotPayoutPlaceholder`) was bound against. The
// placeholder was one pure split function with one call site;
// this module is the ledger behind it: every run is counted,
// split, and written as a hash-chained receipt in the exact
// governor receipt shape (systems/governor.js), so the depot
// book verifies with the governor's own `auditChain`.
//
// The split math is LOCKED (dev-plan WO-007, brainstorm U-014):
//   1000¢ → 690/210/100 · 333¢ → 229/69/35
//   600¢ → 414/126/60 · 10000¢ → 6900/2100/1000
// Customer and driver shares floor; the house takes the
// remainder, so the split always sums to the gross to the
// cent. Shares are computed in basis points (integer math):
// 0.69 has no exact float form (600 × 0.69 = 413.999…), and
// the locked vectors are decimal-exact — float math fails
// 600¢ and 10000¢.
//
// Rules of the house (from WO-007, unchanged):
//   - Rejects come off the count first; gross = accepted ×
//     the container rate dial.
//   - Rejects over the review dial (>20%) put the run under
//     review: the driver share is HELD, nothing is paid and
//     nothing is cash-handled until the review resolves.
//   - The character who ran the route is credited the DRIVER
//     share (the earning-side decision Lane C's placeholder
//     flagged for this core; the full split is on every
//     receipt, so re-deciding costs no archaeology).
//   - is_simulated is ALWAYS true. This is the VanCan
//     simulation (spec §3.2), never a real payout.
//
// Deterministic throughout: no dice, no chances. A run's
// outcome is arithmetic on its counted inputs, and every
// total in this module folds from receipts — receipts are
// the only truth (governor doctrine, spec §6.3).

import { auditChain } from './systems/governor.js';

export const DEPOT_DIALS = {
  containerRateCents: 10,   // dial: BC deposit per accepted container
  rejectReviewFrac: 0.20,   // dial: rejects over this share → review, held
  splitCustomerBp: 6900,    // LOCKED split, basis points (69%)
  splitDriverBp: 2100,      // LOCKED split, basis points (21%)
                            // house share is the remainder (10%)
};

const GENESIS = 'GENESIS';

// The seal idiom is the governor's (cyrb53 chain hash — the
// documented swap point for the ref-hash-seal organelle,
// spec §6.2). Identical construction on purpose: a depot
// receipt must verify under the governor's auditChain.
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

// ------------------------------------------------------------ split

// The locked split. Pure; same call shape as the placeholder
// it replaces (gross in, shares out, is_simulated always on).
export function depotPayout(grossCents, dials = DEPOT_DIALS) {
  const gross = Math.max(0, Math.floor(grossCents));
  const customer = Math.floor((gross * dials.splitCustomerBp) / 10000);
  const driver = Math.floor((gross * dials.splitDriverBp) / 10000);
  return { customer, driver, house: gross - customer - driver, is_simulated: true };
}

// The depot count: rejects come off first, gross is the
// accepted count at the rate dial, and the review rule reads
// the counted reject share — arithmetic, never a roll.
export function countHaul({ containers, rejects }, dials = DEPOT_DIALS) {
  const hauled = Math.max(0, Math.floor(containers));
  const rej = Math.max(0, Math.floor(rejects));
  const accepted = Math.max(0, hauled - rej);
  const grossCents = accepted * dials.containerRateCents;
  const review = hauled > 0 && rej / hauled > dials.rejectReviewFrac;
  return { containers: hauled, rejects: rej, accepted, grossCents, review };
}

// ------------------------------------------------------------ ledger

export function createDepotLedger(dials = DEPOT_DIALS) {
  const chain = [];

  function append(type, data) {
    const receipt = {
      seq: chain.length + 1,
      scope: 'depot',
      type,
      data: clone(data),
      prev: chain.length ? chain[chain.length - 1].seal : GENESIS,
      seal: '',
    };
    receipt.seal = sealOf(receipt);
    chain.push(receipt);
    return receipt;
  }

  function runReceipt(runId) {
    return chain.find(r => r.type === 'depot-run' && r.data.runId === runId) || null;
  }

  function resolutionFor(runId) {
    return chain.find(r => (r.type === 'review-release' || r.type === 'review-forfeit')
      && r.data.runId === runId) || null;
  }

  // Record one completed run at the count. Paid runs carry
  // the driver share as paidCents; review runs hold it.
  function recordRun({ runId, containers, rejects, at = 0, characterId = null }) {
    if (typeof runId !== 'string' || !runId) return failure('invalid-run', 'A run needs a runId.');
    if (runReceipt(runId)) return failure('duplicate-run', `Run ${runId} is already in the book.`);
    if (!Number.isSafeInteger(containers) || containers < 0) {
      return failure('invalid-count', 'containers must be a non-negative safe integer.');
    }
    if (!Number.isSafeInteger(rejects) || rejects < 0) {
      return failure('invalid-count', 'rejects must be a non-negative safe integer.');
    }
    if (rejects > containers) return failure('rejects-exceed-haul', 'Rejects cannot exceed the haul.');
    const count = countHaul({ containers, rejects }, dials);
    const split = depotPayout(count.grossCents, dials);
    const receipt = append('depot-run', {
      runId,
      characterId,
      at,
      containers: count.containers,
      rejects: count.rejects,
      accepted: count.accepted,
      grossCents: count.grossCents,
      split,
      status: count.review ? 'review' : 'paid',
      paidCents: count.review ? 0 : split.driver,
      heldCents: count.review ? split.driver : 0,
      is_simulated: true,
    });
    return { ok: true, receipt: clone(receipt) };
  }

  // Settle a held run. 'released' pays the held driver share
  // (and the receipt carries the governor transition that
  // makes it cash-handled); 'forfeited' moves the held share
  // to the house. Either way the run resolves exactly once.
  function resolveReview(runId, { outcome, at = 0 } = {}) {
    const run = runReceipt(runId);
    if (!run) return failure('unknown-run', `No run ${runId} in the book.`);
    if (resolutionFor(runId)) return failure('already-resolved', `Run ${runId} already resolved.`);
    if (run.data.status !== 'review') return failure('not-in-review', `Run ${runId} is not under review.`);
    if (outcome !== 'released' && outcome !== 'forfeited') {
      return failure('invalid-outcome', "Review outcome must be 'released' or 'forfeited'.");
    }
    const held = run.data.heldCents;
    const receipt = append(outcome === 'released' ? 'review-release' : 'review-forfeit', {
      runId,
      at,
      amountCents: held,
      governorTransition: outcome === 'released' && held > 0
        ? { type: 'cash-handled', amount: held, source: 'depot-payout', jobId: runId }
        : null,
      is_simulated: true,
    });
    return { ok: true, receipt: clone(receipt) };
  }

  // The governor transition a paid run's driver share earns.
  // Null when nothing was paid (review runs, zero runs) —
  // held money is not cash-handled until it is released.
  function governorTransitionFor(runId) {
    const run = runReceipt(runId);
    if (!run || run.data.paidCents <= 0) return null;
    return {
      type: 'cash-handled',
      amount: run.data.paidCents,
      source: 'depot-payout',
      jobId: runId,
    };
  }

  // Every figure folds from receipts on read. House share
  // includes forfeited held shares; held is what review
  // still owes an answer.
  function totals() {
    const t = {
      runs: 0, containers: 0, accepted: 0, rejects: 0,
      grossCents: 0, customerCents: 0, driverPaidCents: 0,
      driverHeldCents: 0, houseCents: 0, reviewsOpen: 0,
      is_simulated: true,
    };
    for (const r of chain) {
      if (r.type === 'depot-run') {
        t.runs += 1;
        t.containers += r.data.containers;
        t.accepted += r.data.accepted;
        t.rejects += r.data.rejects;
        t.grossCents += r.data.grossCents;
        t.customerCents += r.data.split.customer;
        t.driverPaidCents += r.data.paidCents;
        t.driverHeldCents += r.data.heldCents;
        t.houseCents += r.data.split.house;
        if (r.data.status === 'review' && !resolutionFor(r.data.runId)) t.reviewsOpen += 1;
      } else if (r.type === 'review-release') {
        t.driverPaidCents += r.data.amountCents;
        t.driverHeldCents -= r.data.amountCents;
      } else if (r.type === 'review-forfeit') {
        t.driverHeldCents -= r.data.amountCents;
        t.houseCents += r.data.amountCents;
      }
    }
    return t;
  }

  return {
    dials,
    recordRun,
    resolveReview,
    governorTransitionFor,
    totals,
    receipts() { return clone(chain); },
    verify() { return auditChain(chain); },
    // Internal: the live array, exposed so tests can prove
    // tamper detection (same pattern as the governor).
    liveChain() { return chain; },
  };
}
