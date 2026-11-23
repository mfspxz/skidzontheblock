// Owns the account + character model (spec 3.1) and the
// status ladder view over it (spec 3.2).
//
// An ACCOUNT holds what persists: cosmetics, papers
// published, paint history — and, through the governor's
// account chain, reputation and burn knowledge. A CHARACTER
// is mortal: tier, faction respect, and cash-handled live on
// the governor's life chain and end at death. The locker is
// account property the character carries (spec 3.7).
//
// This module stores no value-bearing numbers of its own.
// Tier, rep, and progress are read from the governor's
// receipt-folded totals every time — set them here and
// nothing happens, which is the point (spec 6.3).

import { Dials } from './dials.js';
import { TIER_ORDER } from './governor.js';

export function createAccount(id) {
  if (id === undefined || id === null || String(id) === '') {
    throw new TypeError('createAccount needs an account id.');
  }
  return {
    id: String(id),
    cosmetics: [],
    papersPublished: [],
    paintHistory: [],
  };
}

export function createCharacter(account) {
  if (!account || typeof account.id !== 'string') {
    throw new TypeError('createCharacter expects an account from createAccount().');
  }
  return {
    accountId: account.id,
    alive: true,
    // Spec 3.7: contents survive death; the slot count is a
    // dial (character.lockerSlots), read at creation.
    locker: new Array(Dials.get().character.lockerSlots).fill(null),
  };
}

function nextTierOf(tier) {
  const index = TIER_ORDER.indexOf(tier);
  return index >= 0 && index < TIER_ORDER.length - 1 ? TIER_ORDER[index + 1] : null;
}

function unlocksThrough(tier) {
  const unlocks = Dials.get().status.unlocks;
  const result = [];
  for (const step of TIER_ORDER) {
    for (const feature of unlocks[step] || []) {
      if (!result.includes(feature)) result.push(feature);
    }
    if (step === tier) break;
  }
  return result;
}

// The verified status view: everything here is folded from
// governor receipts at call time.
export function statusOf(governor) {
  const totals = governor.totals();
  const nextTier = nextTierOf(totals.tier);
  let next = null;
  if (nextTier) {
    const dial = Dials.get().status.tiers[nextTier];
    const topMeter = Math.max(...Object.values(totals.meters));
    next = {
      tier: nextTier,
      needs: {
        rep: { have: totals.rep, need: dial.rep, met: totals.rep >= dial.rep },
        cashHandled: { have: totals.cashHandled, need: dial.cashHandled, met: totals.cashHandled >= dial.cashHandled },
        faction: dial.factionMin === null || dial.factionMin === undefined
          ? null
          : { have: topMeter, need: dial.factionMin, met: topMeter >= dial.factionMin },
      },
    };
  }
  return {
    tier: totals.tier,
    rep: totals.rep,
    cashHandled: totals.cashHandled,
    meters: totals.meters,
    unlocks: unlocksThrough(totals.tier),
    next,
  };
}

// Ask the governor to promote. The governor re-checks all
// three spec 3.2 conditions from receipts; this function
// only names the next step.
export function requestPromotion(governor) {
  const { tier } = governor.totals();
  const nextTier = nextTierOf(tier);
  if (!nextTier) return { ok: false, code: 'top-of-ladder', reason: 'top-of-ladder', message: `${tier} is the top of the ladder.` };
  return governor.propose({ type: 'promotion', toTier: nextTier });
}

// The loop's promotion door (Closure Lane A, Unit 1 — the
// keystone wire the gap audit named: requestPromotion had
// zero call sites and the ladder was frozen at T0). The
// host calls this once per step with anything that answers
// totals() + propose() — the real governor, or the sync
// facade whose propose() applies locally and queues for
// the wire. It proposes ONLY when statusOf() shows every
// condition for the next tier already met in the fold, so
// a refusal is never written and the governor's own
// re-check remains the verdict. On success it names what
// opened: the unlocks the new tier adds, diffed against
// the tier below, so the host can surface exactly those.
export function tryPromote(governor) {
  const before = statusOf(governor);
  if (!before.next) return { promoted: false, code: 'top-of-ladder', status: before };
  const needs = before.next.needs;
  const met = needs.rep.met && needs.cashHandled.met && (!needs.faction || needs.faction.met);
  if (!met) return { promoted: false, code: 'threshold-not-met', status: before };
  const result = requestPromotion(governor);
  if (!result.ok) return { promoted: false, code: result.code, status: before, result };
  const after = statusOf(governor);
  const opened = after.unlocks.filter((feature) => !before.unlocks.includes(feature));
  return { promoted: true, from: before.tier, to: after.tier, opened, status: after, result };
}

export function isUnlocked(governor, feature) {
  return statusOf(governor).unlocks.includes(feature);
}

export const Character = {
  createAccount,
  createCharacter,
  statusOf,
  requestPromotion,
  tryPromote,
  isUnlocked,
  TIER_ORDER,
};

export default Character;
