// Owns the local governor: every value-bearing change is a
// proposed transition, verified against receipts before it
// commits (spec 6.3). Phase 0 runs the governor in-process
// with the same interface the Phase 1 Worker governor will
// expose: propose -> verify -> commit + receipt, or reject.
//
// Two receipt chains, matching spec 3.1:
//   account chain — reputation and burn knowledge. Persists
//                   across characters (deaths).
//   life chain    — cash-handled, faction meters, tier. One
//                   chain per character life; startLife()
//                   archives it and opens a fresh one.
//
// The governor's totals are folded from receipts on every
// read. Client claims are evidence, never truth: propose()
// reads only the whitelisted fields of a transition and
// ignores any claimed totals riding along in the payload.
//
// Seals are a cyrb53 chain hash: enough to make tampering
// detectable in-process and in tests. The production seal
// is the ref-hash-seal organelle (spec 6.2); the chain
// format does not change when the seal function swaps.

import { Dials } from './dials.js';

export const FACTION_IDS = Object.freeze(['DEALERS', 'OUTREACH', 'SECURITY', 'LAW']);
export const TIER_ORDER = Object.freeze(['T0', 'T1', 'T2', 'T3', 'T4']);

const GENESIS = 'GENESIS';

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

function isPositiveInt(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isNonZeroInt(value) {
  return Number.isSafeInteger(value) && value !== 0;
}

function clampMeter(value) {
  const { meterMin, meterMax } = Dials.get().factions;
  return Math.max(meterMin, Math.min(meterMax, value));
}

// Verify a receipt chain array (live or a copy): sequence
// continuity plus every seal recomputed. Pure; exported so
// sync/audit code and tests can check chains they are handed.
export function auditChain(chain) {
  if (!Array.isArray(chain)) return { ok: false, code: 'not-a-chain', message: 'Chain must be an array of receipts.' };
  let prev = GENESIS;
  for (let i = 0; i < chain.length; i += 1) {
    const receipt = chain[i];
    if (!receipt || receipt.seq !== i + 1) {
      return { ok: false, code: 'seq-break', message: `Receipt at index ${i} has seq ${receipt?.seq}, expected ${i + 1}.` };
    }
    if (receipt.prev !== prev) {
      return { ok: false, code: 'prev-break', message: `Receipt ${receipt.seq} does not link to its predecessor.` };
    }
    if (receipt.seal !== sealOf(receipt)) {
      return { ok: false, code: 'seal-mismatch', message: `Receipt ${receipt.seq} fails its seal.` };
    }
    prev = receipt.seal;
  }
  return { ok: true, length: chain.length };
}

export function createGovernor() {
  const accountChain = [];
  const lifeChain = [];
  const archivedLives = [];

  function append(chain, scope, type, data) {
    const receipt = {
      seq: chain.length + 1,
      scope,
      type,
      data: clone(data),
      prev: chain.length ? chain[chain.length - 1].seal : GENESIS,
      seal: '',
    };
    receipt.seal = sealOf(receipt);
    chain.push(receipt);
    return receipt;
  }

  function foldMeters() {
    const meters = Object.fromEntries(FACTION_IDS.map(id => [id, 0]));
    for (const receipt of lifeChain) {
      if (receipt.type !== 'faction-action' && receipt.type !== 'faction-adjust' && receipt.type !== 'burn') continue;
      for (const effect of receipt.data.effects || []) {
        meters[effect.faction] = clampMeter(meters[effect.faction] + effect.delta);
      }
    }
    return meters;
  }

  function totals() {
    let rep = 0;
    for (const receipt of accountChain) {
      if (receipt.type === 'rep-grant') rep += receipt.data.amount;
    }
    let cashHandled = 0;
    let tier = 'T0';
    for (const receipt of lifeChain) {
      if (receipt.type === 'cash-handled') cashHandled += receipt.data.amount;
      // A spend is a debit against the same life-chain cash
      // fold (Wave 8): the fold is what the character's
      // handling history nets to, and it can never go
      // negative — propose() refuses a spend the fold
      // cannot cover before it ever becomes a receipt.
      if (receipt.type === 'spend') cashHandled -= receipt.data.amount;
      if (receipt.type === 'promotion') tier = receipt.data.toTier;
    }
    const burnedFactions = [];
    for (const receipt of accountChain) {
      if (receipt.type === 'burn-note' && !burnedFactions.includes(receipt.data.faction)) {
        burnedFactions.push(receipt.data.faction);
      }
    }
    return {
      rep: Math.max(0, rep),
      cashHandled,
      tier,
      meters: foldMeters(),
      burnedFactions,
    };
  }

  function verifyChain() {
    const account = auditChain(accountChain);
    if (!account.ok) return { ok: false, scope: 'account', ...account };
    const life = auditChain(lifeChain);
    if (!life.ok) return { ok: false, scope: 'life', ...life };
    return { ok: true, accountReceipts: accountChain.length, lifeReceipts: lifeChain.length };
  }

  function resolveActionEffects(actionId) {
    const action = Dials.get().factions.actions[actionId];
    if (!action) return null;
    return [
      { faction: action.plus.faction, delta: action.plus.amount },
      { faction: action.minus.faction, delta: -action.minus.amount },
    ];
  }

  function proposePromotion(data) {
    const toTier = data?.toTier;
    if (!TIER_ORDER.includes(toTier)) return failure('unknown-tier', `Unknown tier: ${toTier}.`);
    const chainCheck = verifyChain();
    if (!chainCheck.ok) return failure('chain-broken', `Receipt chain fails verification (${chainCheck.code} in ${chainCheck.scope} chain).`);
    const now = totals();
    const expected = TIER_ORDER[TIER_ORDER.indexOf(now.tier) + 1];
    if (toTier !== expected) {
      return failure('not-next-tier', `Current verified tier is ${now.tier}; the only promotable step is ${expected || 'none (top of ladder)'}, not ${toTier}.`);
    }
    const dial = Dials.get().status.tiers[toTier];
    if (!dial) return failure('no-dial', `No threshold dial configured for ${toTier}.`);
    const topMeter = Math.max(...Object.values(now.meters));
    const unmet = [];
    if (now.rep < dial.rep) unmet.push(`rep ${now.rep} < ${dial.rep}`);
    if (now.cashHandled < dial.cashHandled) unmet.push(`cashHandled ${now.cashHandled} < ${dial.cashHandled}`);
    if (dial.factionMin !== null && dial.factionMin !== undefined && topMeter < dial.factionMin) {
      unmet.push(`best faction meter ${topMeter} < ${dial.factionMin}`);
    }
    if (unmet.length) return failure('threshold-not-met', `Promotion to ${toTier} unverified: ${unmet.join('; ')}.`);
    const receipt = append(lifeChain, 'life', 'promotion', {
      toTier,
      fromTier: now.tier,
      checkedAgainst: { rep: dial.rep, cashHandled: dial.cashHandled, factionMin: dial.factionMin ?? null },
      evidence: { rep: now.rep, cashHandled: now.cashHandled, topMeter },
    });
    return { ok: true, receipts: [clone(receipt)], totals: totals() };
  }

  // The one door for value-bearing change. Only whitelisted
  // fields are read from a proposal; claimed totals (rep,
  // tier, meters, cashHandled in the payload) are ignored.
  function propose(transition) {
    if (!transition || typeof transition !== 'object' || typeof transition.type !== 'string') {
      return failure('invalid-transition', 'A transition must be an object with a type.');
    }
    switch (transition.type) {
      case 'rep-grant': {
        if (!isNonZeroInt(transition.amount)) return failure('invalid-amount', 'rep-grant amount must be a non-zero safe integer.');
        const receipt = append(accountChain, 'account', 'rep-grant', {
          amount: transition.amount,
          source: transition.source === undefined ? null : String(transition.source),
        });
        return { ok: true, receipts: [clone(receipt)], totals: totals() };
      }
      case 'cash-handled': {
        if (!isPositiveInt(transition.amount)) return failure('invalid-amount', 'cash-handled amount must be a positive safe integer.');
        const receipt = append(lifeChain, 'life', 'cash-handled', {
          amount: transition.amount,
          source: transition.source === undefined ? null : String(transition.source),
        });
        return { ok: true, receipts: [clone(receipt)], totals: totals() };
      }
      case 'spend': {
        // The debit door (Wave 8, closing the WO-105 trust
        // gap): cash already handled flows back out against
        // a NAMED purpose — the press's print cost is the
        // first consumer ('print'). A spend is not earnings:
        // rep and tier are untouched, and the life fold can
        // never go negative — a spend the fold cannot cover
        // is refused with 'insufficient-cash' and leaves no
        // receipt, locally or on the server (one semantics).
        if (!isPositiveInt(transition.amount)) return failure('invalid-amount', 'spend amount must be a positive safe integer.');
        if (typeof transition.purpose !== 'string' || !transition.purpose) {
          return failure('invalid-purpose', 'spend purpose must be a non-empty string naming what the cash bought.');
        }
        const now = totals();
        if (transition.amount > now.cashHandled) {
          return failure('insufficient-cash', `Spend of ${transition.amount} exceeds the folded cash-handled ${now.cashHandled}; the fold never goes negative.`);
        }
        const receipt = append(lifeChain, 'life', 'spend', {
          amount: transition.amount,
          purpose: transition.purpose,
        });
        return { ok: true, receipts: [clone(receipt)], totals: totals() };
      }
      case 'faction-action': {
        const effects = resolveActionEffects(transition.action);
        if (!effects) return failure('unknown-action', `Unknown faction action: ${transition.action}.`);
        const receipt = append(lifeChain, 'life', 'faction-action', { action: transition.action, effects });
        return { ok: true, receipts: [clone(receipt)], totals: totals() };
      }
      case 'faction-adjust': {
        if (!FACTION_IDS.includes(transition.faction)) return failure('unknown-faction', `Unknown faction: ${transition.faction}.`);
        if (!isNonZeroInt(transition.delta)) return failure('invalid-delta', 'faction-adjust delta must be a non-zero safe integer.');
        const receipt = append(lifeChain, 'life', 'faction-adjust', {
          faction: transition.faction,
          effects: [{ faction: transition.faction, delta: transition.delta }],
          source: transition.source === undefined ? null : String(transition.source),
        });
        return { ok: true, receipts: [clone(receipt)], totals: totals() };
      }
      case 'burn': {
        if (!FACTION_IDS.includes(transition.faction)) return failure('unknown-faction', `Unknown faction: ${transition.faction}.`);
        const burn = Dials.get().factions.burn;
        const committed = [];
        committed.push(append(lifeChain, 'life', 'burn', {
          faction: transition.faction,
          effects: [{ faction: transition.faction, delta: burn.factionDelta }],
        }));
        committed.push(append(accountChain, 'account', 'burn-note', { faction: transition.faction }));
        if (burn.repDelta) {
          committed.push(append(accountChain, 'account', 'rep-grant', { amount: burn.repDelta, source: 'burn' }));
        }
        return { ok: true, receipts: clone(committed), totals: totals() };
      }
      case 'promotion': {
        return proposePromotion(transition);
      }
      default:
        return failure('unknown-transition', `Unknown transition type: ${transition.type}.`);
    }
  }

  // Death of a character (spec 3.1/3.7): the life chain is
  // archived whole, a fresh life opens at T0 with zeroed
  // meters and cash-handled. The account chain — rep and
  // burn knowledge — carries over untouched.
  function startLife() {
    archivedLives.push(lifeChain.splice(0, lifeChain.length));
    return { ok: true, archivedLives: archivedLives.length, totals: totals() };
  }

  // Divergence resolution (Wave 8): replace this
  // governor's chains wholesale with a canonical set —
  // the server's, pulled by the sync client after the
  // queue has drained. Every incoming chain is audited
  // first (sequence + seals); a broken chain refuses the
  // restore whole and nothing is swapped. This is the
  // ONLY wholesale write to the chains: ordinary play
  // goes through propose(), one verified transition at
  // a time. The sync layer's rule stands — resolution
  // never happens silently; the caller reports it.
  function restoreChains({ account, life, archived } = {}) {
    if (!Array.isArray(account) || !Array.isArray(life) || !Array.isArray(archived)) {
      return failure('invalid-chains', 'restoreChains needs { account, life, archived } arrays.');
    }
    const accountAudit = auditChain(account);
    if (!accountAudit.ok) return { ok: false, scope: 'account', ...accountAudit };
    const lifeAudit = auditChain(life);
    if (!lifeAudit.ok) return { ok: false, scope: 'life', ...lifeAudit };
    for (let i = 0; i < archived.length; i += 1) {
      if (!Array.isArray(archived[i])) {
        return failure('invalid-chains', `Archived life ${i} is not a chain array.`);
      }
      const audit = auditChain(archived[i]);
      if (!audit.ok) return { ok: false, scope: `archived:${i}`, ...audit };
    }
    accountChain.splice(0, accountChain.length, ...clone(account));
    lifeChain.splice(0, lifeChain.length, ...clone(life));
    archivedLives.splice(0, archivedLives.length, ...clone(archived));
    return { ok: true, totals: totals(), archivedLives: archivedLives.length };
  }

  return {
    propose,
    totals,
    verifyChain,
    startLife,
    restoreChains,
    receipts(scope) {
      if (scope === 'account') return clone(accountChain);
      if (scope === 'life') return clone(lifeChain);
      return { account: clone(accountChain), life: clone(lifeChain) };
    },
    archivedLife(index) {
      return clone(archivedLives[index] || []);
    },
    // GAP-5 (WO-011 harness): the archived-lives count and a
    // bulk read, so callers no longer have to keep the count
    // from startLife()'s return value to walk the archive.
    archivedLivesCount() {
      return archivedLives.length;
    },
    archivedLives() {
      return clone(archivedLives);
    },
    // Internal: the live arrays, exposed so tests can prove
    // tamper detection. Game code must use receipts().
    liveChain(scope) {
      return scope === 'account' ? accountChain : lifeChain;
    },
  };
}

export default createGovernor;
