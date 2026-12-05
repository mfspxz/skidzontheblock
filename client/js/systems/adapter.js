// Owns the governor-transition shape adapter (GAP-2, found
// by the WO-011 full-life harness).
//
// Two emitter shapes exist in the estate:
//   jobs.js  — NESTED: { type, data: { amount, source, jobId } }
//              rides on the job receipt as .governorTransition
//   depot.js — FLAT:   { type, amount, source, jobId }
//              returned by governorTransitionFor(), and nested
//              under .data on the depot ledger's own receipts
// governor.propose() consumes the FLAT shape only — it reads
// whitelisted fields at the top level, so a nested transition
// is rejected (cash-handled with no top-level amount reads as
// invalid-amount). This module is the one bridge: hand it
// either shape, get the flat shape back. Emitters are NOT
// edited; the adapter is the shared seam (harness GAP-2 fix).

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Normalize one governor transition to the flat shape
// governor.propose() consumes. Fields already flat at the top
// level win over nested copies under .data (the flat position
// is canonical). Returns null for anything that is not a
// transition object with a string type — depot emits a null
// transition for unpaid runs, and null stays null.
export function normalizeTransition(transition) {
  if (!isPlainObject(transition)) return null;
  if (typeof transition.type !== 'string') return null;
  const { type, data, ...rest } = transition;
  const nested = isPlainObject(data) ? data : {};
  const merged = { ...clone(nested), ...clone(rest) };
  delete merged.type;
  // Canonical field order: type first, matching the emitters'
  // own literals, so a flat input passes through byte-stable.
  return { type, ...merged };
}

// Find and normalize the governor transition carried by a
// receipt from either emitter: jobs receipts carry it at
// .governorTransition; depot ledger receipts carry it at
// .data.governorTransition. Returns null when the receipt
// carries none (or carries an explicit null).
export function transitionFromReceipt(receipt) {
  if (!isPlainObject(receipt)) return null;
  const direct = receipt.governorTransition;
  if (direct !== undefined) return normalizeTransition(direct);
  if (isPlainObject(receipt.data) && receipt.data.governorTransition !== undefined) {
    return normalizeTransition(receipt.data.governorTransition);
  }
  return null;
}

export default normalizeTransition;
