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

// --- street tax (U-039) --------------------------------------
// The package's street tax: sales on taxed ground accrue a
// tax debt; when the debt passes the trigger, the City white
// trucks come ten minutes later; the next sale settled under
// the trucks is confiscated — a cut to the City, the rest to
// the dealer, none of it to the player — and a tax notice
// lands in the economy ledger.
//
// Like rep above, the tax state is never a number this
// module stores: it is folded from the economy ledger's
// sealed tax records (v1-economy.js entries carrying `tax`),
// so the only way to owe, trigger, or confiscate is to
// commit a receipt. The accrual RATE is not here — it is
// registry data (merch-block.json registry.streetTax.byZone,
// U-036), handed in by the caller who read the registry.
// The figures below are the package's own, locked by its
// test text: trigger $15 owed, 20% confiscated, trucks in
// 10 minutes (the ledger's millisecond time base).
export const TAX_TRIGGER_OWED = 15;
export const TAX_CONFISCATION_RATE = 0.20;
export const TAX_TRUCK_DELAY_MS = 600000;

// The accrual record for one sale, or null when the ground
// is untaxed (no rate for the zone) or nothing was sold.
// Sealed into the sale's ledger entry by the caller via
// Economy.sell's tax option.
function accrualFor(streetTax, sale) {
  const rate = streetTax?.byZone?.[sale?.zoneId];
  if (!Number.isFinite(rate) || rate <= 0) return null;
  if (!Number.isFinite(sale?.gross) || sale.gross <= 0) return null;
  return {
    kind: 'accrual',
    zoneId: sale.zoneId,
    rate,
    gross: sale.gross,
    amount: sale.gross * rate,
  };
}

// The confiscation split for a sale settled under the
// trucks, in whole dollars (the economy's cash unit):
// 20% to the City, the remainder to the dealer, none to
// the player.
function confiscationFor(gross) {
  const confiscated = Math.round(gross * TAX_CONFISCATION_RATE);
  return { rate: TAX_CONFISCATION_RATE, confiscated, dealerKept: gross - confiscated };
}

// Fold the ledger's tax records into the standing state.
// A confiscation discharges what the City took from the
// debt and sends the trucks away; a later accrual that
// leaves the debt over the trigger calls them again.
function taxState(history, nowMs) {
  let owed = 0;
  let trucksDueAt = null;
  let triggeredAt = null;
  let confiscations = 0;
  let notices = 0;
  for (const entry of history || []) {
    const tax = entry?.tax;
    if (!tax) continue;
    if (tax.kind === 'accrual') {
      owed += tax.amount;
      if (trucksDueAt === null && owed > TAX_TRIGGER_OWED) {
        triggeredAt = entry.at;
        trucksDueAt = entry.at + TAX_TRUCK_DELAY_MS;
      }
    } else if (tax.kind === 'confiscation') {
      owed = Math.max(0, owed - (Number.isFinite(tax.discharged) ? tax.discharged : 0));
      trucksDueAt = null;
      triggeredAt = null;
      confiscations += 1;
    } else if (tax.kind === 'notice') {
      notices += 1;
    }
  }
  return {
    owed,
    trucksDueAt,
    triggeredAt,
    trucksPresent: trucksDueAt !== null && Number.isFinite(nowMs) && nowMs >= trucksDueAt,
    confiscations,
    notices,
  };
}

// The ledger's tax notices (the ':e' view's tax page):
// the confiscation entries the book speaks for itself.
function taxNotices(history) {
  return (history || []).filter((entry) => entry?.tax?.kind === 'notice');
}

// --- heat: exposure, not dice (closure wave, spec §5.4) -------
// Suspicion in the shipped loop had exactly one source (a bar
// fight). The heat system's input side is exposure algebra,
// the estate's risk shape (CHANCE-DOCTRINE rule 2): a base
// rate per activity, scaled by how much law is already on the
// ground, how long the act takes, and whether it is concealed
// — accumulated, capped, and every point traceable to a named
// factor in the returned `because`. No rolls: same act, same
// ground, same duration in → same suspicion out. The host
// adds `delta` to its moment-to-moment suspicion (v1.js
// state.suspicion), where it composes with the LAW-meter
// patrol pressure exactly as the rival's +35 already does.
export const HEAT_DIALS = {
  // Base suspicion per act, before exposure scaling.
  base: { dealing: 6, selling: 4, buying: 2, painting: 5, digging: 8 },
  // LAW presence on the ground multiplies the base: the same
  // act in front of more law is more exposure. Levels are
  // Factions.patrolPressure levels / zone presence bands.
  lawFactor: { 0: 0.5, 1: 1.0, 2: 1.5, 3: 2.0 },
  presenceFactor: { absent: 0.5, light: 0.75, present: 1.0, heavy: 1.5 },
  concealedFactor: 0.5,   // working a doorway/alley, not the open sidewalk
  minutesCap: 30,         // exposure time stops accumulating here
  maxDelta: 25,           // one act never pegs the meter alone
};

function exposureFor(activity, ctx = {}) {
  const base = HEAT_DIALS.base[activity];
  if (!Number.isFinite(base)) {
    return { delta: 0, because: [`no heat rate named for '${activity}' — the act is not exposure`] };
  }
  const because = [`${activity}: base ${base}`];
  let factor = 1;
  if (Number.isFinite(ctx.lawLevel)) {
    const f = HEAT_DIALS.lawFactor[Math.max(0, Math.min(3, Math.floor(ctx.lawLevel)))] ?? 1;
    factor *= f;
    because.push(`law pressure level ${ctx.lawLevel} ×${f}`);
  } else if (typeof ctx.lawPresence === 'string') {
    const f = HEAT_DIALS.presenceFactor[ctx.lawPresence] ?? 1;
    factor *= f;
    because.push(`LAW ${ctx.lawPresence} on the ground ×${f}`);
  }
  const minutes = Number.isFinite(ctx.minutes) ? Math.max(0, Math.min(HEAT_DIALS.minutesCap, ctx.minutes)) : 1;
  if (minutes !== 1) because.push(`exposure time ${minutes} min (capped at ${HEAT_DIALS.minutesCap})`);
  if (ctx.concealed) {
    factor *= HEAT_DIALS.concealedFactor;
    because.push(`concealed ×${HEAT_DIALS.concealedFactor}`);
  }
  const raw = base * factor * (minutes > 1 ? 1 + (minutes - 1) / 10 : 1);
  const delta = Math.max(0, Math.min(HEAT_DIALS.maxDelta, Math.round(raw)));
  because.push(`→ suspicion +${delta} (cap ${HEAT_DIALS.maxDelta})`);
  return { delta, because };
}

export const Trust = {
  rep, grant, burn, burnedFactions, knowsBurn,
  accrualFor, confiscationFor, taxState, taxNotices,
  exposureFor, HEAT_DIALS,
  TAX_TRIGGER_OWED, TAX_CONFISCATION_RATE, TAX_TRUCK_DELAY_MS,
};

export default Trust;
