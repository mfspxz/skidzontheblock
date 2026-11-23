// Owns reputation and persistent burn knowledge.
//
// Reputation is account property (spec 3.1): it survives
// character death, reduced only by receipted events (the
// death tithe lands with WO-010). It is never a number this
// module stores — it is folded from the governor's account
// chain, so the only way to move it is to commit a receipt.
//
// Burn knowledge is the jam rule kept: who you burned is
// remembered across deaths. A burn commits a burn-note to
// the account chain (see governor 'burn'), so the knowledge
// outlives every character who earned it.

import { FACTION_IDS } from './governor.js';

function rep(governor) {
  return governor.totals().rep;
}

function grant(governor, amount, source = null) {
  return governor.propose({ type: 'rep-grant', amount, source });
}

// Record a burn against a faction: meter hit + rep hit at
// dial values, and the account remembers it permanently.
function burn(governor, faction) {
  if (!FACTION_IDS.includes(faction)) {
    return { ok: false, code: 'unknown-faction', reason: 'unknown-faction', message: `Unknown faction: ${faction}.` };
  }
  return governor.propose({ type: 'burn', faction });
}

function burnedFactions(governor) {
  return governor.totals().burnedFactions;
}

function knowsBurn(governor, faction) {
  return burnedFactions(governor).includes(faction);
}

export const Trust = { rep, grant, burn, burnedFactions, knowsBurn };

export default Trust;
