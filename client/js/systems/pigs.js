// Pigs — the enemy roster as data + behaviour states (WO-9 / WO-12).
// Source of truth: docs/ENEMY-ROSTER.md (Zack, 2026-11-23 — "the
// pigs are the whole enemy's list"). Concept boards:
// client/assets/enemies/official/{pig-powers,chauvinist-pigs}.png.
// The hobo warmage board is PARKED in the roster doc — not an
// enemy order — and is deliberately absent here.
//
// Two families:
//   THE PIG POWERS + base ranks — authority. Each carries a
//   JURISDICTION (where its authority runs) and POWERS (what it
//   may do there). Authority behaviour is a state machine driven
//   by events and the pair's recorded EVENT HISTORY.
//   THE CHAUVINIST PIGS — the WO-12 harasser roster. Behaviour is
//   dealt by role and place (RFC-004 satire rules): each carries
//   HAUNTS (where it shows up) and BEHAVIOURS (what it does).
//
// THE INVARIANT (RFC-004 corrective steering, governing): behaviour
// and event history drive mechanics. A resident's identity never
// enters these functions — the step functions below take
// (pig, state, event, history) and nothing else. There is no
// identity parameter to abuse, no identity-keyed field in the
// data, and escalation differences between pigs come only from
// their authored powers/behaviours/jurisdiction. Proven in
// tools/pigs_test.mjs.
//
// NOT wired into the live tree yet (integration lane's job): this
// module is data + pure functions, safe to import anywhere.

// ---------------------------------------------------------------- data
// kind: 'power' (Pig Powers) | 'base' (WO-9 rank-and-file) |
//       'harasser' (Chauvinist Pigs)
// tier: escalation weight — who arrives when a domain heats up,
//       lowest first. Authored per role, nothing else.
// cover: 'uniform' | 'plainclothes'.
export const PIGS = Object.freeze([
  // ---- The Pig Powers (WO-9) ----
  {
    id: 'skypig', name: 'Skypig', kind: 'power', tier: 3, cover: 'uniform',
    title: 'Transit Overlord of the SkyTrain',
    jurisdiction: { domains: ['skytrain', 'station'], note: 'SkyTrain lines, stations, fare zones' },
    powers: ['fare-check', 'evict', 'detain', 'summon-train-pigs'],
  },
  {
    id: 'greenpig', name: 'Greenpig', kind: 'power', tier: 4, cover: 'uniform',
    title: 'Gang-Squad Commander — the escalation',
    jurisdiction: { domains: ['streets', 'dtes'], note: 'Street-level gang-squad operations' },
    powers: ['raid', 'detain', 'search', 'disperse', 'summon-swat'],
  },
  {
    id: 'mallpig', name: 'Mallpig', kind: 'power', tier: 1, cover: 'uniform',
    title: 'Private-security mall guard',
    jurisdiction: { domains: ['mall'], note: 'Mall interiors and entrances only' },
    powers: ['trespass-warn', 'evict', 'hold-for-cop'],
  },
  {
    id: 'biipig', name: 'Biipig', kind: 'power', tier: 1, cover: 'uniform',
    title: 'Bylaw officer, "City Compliance"',
    jurisdiction: { domains: ['streets', 'sidewalk', 'park'], note: 'Bylaw infractions, city-wide' },
    powers: ['fine', 'confiscate', 'move-along', 'ticket-cart'],
  },
  {
    id: 'rcmpig', name: 'RCMPig', kind: 'power', tier: 3, cover: 'uniform',
    title: 'Port enforcer, coastal operations',
    jurisdiction: { domains: ['port', 'waterfront'], note: 'Port lands and the coastal strip (pairs with WO-5)' },
    powers: ['inspect-cargo', 'detain', 'seal-zone', 'search'],
  },
  {
    id: 'swatpig', name: 'SWATPig', kind: 'power', tier: 5, cover: 'uniform',
    title: 'Heavy-response special unit',
    jurisdiction: { domains: ['citywide'], note: 'On call only — never patrols, arrives when summoned' },
    powers: ['raid', 'breach', 'detain'],
    onCallOnly: true,
  },
  {
    id: 'undercoverpig', name: 'Undercoverpig', kind: 'power', tier: 2, cover: 'plainclothes',
    title: 'Infiltration & surveillance, plainclothes',
    jurisdiction: { domains: ['citywide'], note: 'Anywhere, unmarked — surveillance is the tell, not a uniform' },
    powers: ['surveil', 'infiltrate', 'mark-target', 'summon-arrest'],
  },
  {
    id: 'inbro', name: 'Inbro Society Pig', kind: 'power', tier: 2, cover: 'plainclothes',
    title: 'The Inbro Society, Vancouver daywalker',
    jurisdiction: { domains: ['bar', 'society-room', 'downtown'], note: 'Social territory: rooms where names matter' },
    powers: ['work-the-room', 'name-drop', 'freeze-out', 'blacklist'],
  },
  // ---- WO-9 base ranks ----
  {
    id: 'street-cop', name: 'Street Cop', kind: 'base', tier: 2, cover: 'uniform',
    title: 'Rank-and-file of the Pig Powers',
    jurisdiction: { domains: ['streets', 'sidewalk', 'dtes'], note: 'Beat patrol; the cop shop is a giant muddy pig pen' },
    powers: ['stop', 'move-along', 'detain', 'summon-backup'],
  },
  {
    id: 'train-pig', name: 'Train Pig', kind: 'base', tier: 2, cover: 'uniform',
    title: 'Yard and train patrol (WO-6)',
    jurisdiction: { domains: ['rail-yard', 'skytrain', 'station'], note: 'Rides the yards and the trains' },
    powers: ['fare-check', 'evict', 'patrol-yard'],
  },
  // ---- The Chauvinist Pigs (WO-12 harasser roster) ----
  {
    id: 'skid', name: 'Skid', kind: 'harasser', tier: 1, cover: 'plainclothes',
    title: 'Streetwise slob',
    haunts: ['streets', 'alley', 'dtes'],
    behaviours: ['catcall', 'hit-on', 'follow'],
  },
  {
    id: 'construction-worker', name: 'Construction Worker', kind: 'harasser', tier: 1, cover: 'uniform',
    title: 'Old-school creep',
    haunts: ['construction-site', 'streets', 'sidewalk'],
    behaviours: ['catcall', 'hit-on'],
  },
  {
    id: 'suit-guy', name: 'Suit Guy', kind: 'harasser', tier: 2, cover: 'plainclothes',
    title: 'Polished "merit" professional',
    haunts: ['downtown', 'office', 'bar'],
    behaviours: ['hit-on', 'follow', 'escalate'],
  },
  {
    id: 'canucks-fan', name: 'Canucks Fan', kind: 'harasser', tier: 2, cover: 'plainclothes',
    title: "Boys'-club die-hard",
    haunts: ['stadium', 'bar', 'skytrain'],
    behaviours: ['catcall', 'hit-on', 'escalate'],
  },
  {
    id: 'lounge-lizard', name: 'Lounge Lizard', kind: 'harasser', tier: 2, cover: 'plainclothes',
    title: "Self-proclaimed ladies' man",
    haunts: ['bar', 'lounge', 'downtown'],
    behaviours: ['hit-on', 'follow', 'escalate'],
  },
  {
    id: 'old-man', name: 'Old Man', kind: 'harasser', tier: 1, cover: 'plainclothes',
    title: 'Cranky traditionalist',
    haunts: ['park', 'bench', 'cafe'],
    behaviours: ['catcall', 'lecture'],
  },
]);

export const PIG_POWERS = Object.freeze(PIGS.filter((p) => p.kind === 'power'));
export const BASE_PIGS = Object.freeze(PIGS.filter((p) => p.kind === 'base'));
export const CHAUVINIST_PIGS = Object.freeze(PIGS.filter((p) => p.kind === 'harasser'));
export const pigById = (id) => PIGS.find((p) => p.id === id) || null;

// Who can be met in a domain: authority by jurisdiction,
// harassers by haunts. On-call-only pigs (SWAT) never ambient-spawn.
export function pigsInDomain(domain) {
  return PIGS.filter((p) => !p.onCallOnly &&
    (p.kind === 'harasser' ? p.haunts.includes(domain) : p.jurisdiction.domains.includes(domain)));
}

// The escalation ladder for a domain: base ranks and powers who
// hold jurisdiction there, lightest first — this is the order
// heat arrives in. Greenpig is "the escalation" by roster: in his
// domains he stands above the beat, below only SWAT (citywide,
// summoned, appended last when a summon power exists in-domain).
export function escalationChain(domain) {
  const holders = PIGS.filter((p) => p.kind !== 'harasser' &&
    (p.jurisdiction.domains.includes(domain) || p.jurisdiction.domains.includes('citywide')));
  const ambient = holders.filter((p) => !p.onCallOnly).sort((a, b) => a.tier - b.tier);
  const onCall = holders.filter((p) => p.onCallOnly);
  const canSummon = ambient.some((p) => p.powers.some((x) => x.startsWith('summon-')));
  return canSummon ? [...ambient, ...onCall] : ambient;
}

// May this pig use this power (or run this behaviour) in this
// domain? Role data only: powers/behaviours list + jurisdiction.
export function canAct(pig, action, domain) {
  if (pig.kind === 'harasser') {
    return pig.behaviours.includes(action) && pig.haunts.includes(domain);
  }
  return pig.powers.includes(action) && pig.jurisdiction.domains.includes(domain);
}

// ---------------------------------------------------------------- behaviour
// Authority state machine. States rise with confrontation and
// fall on resolution; history is the pair's recorded event list
// (strings) — a pig who has already recorded two infractions
// against this subject skips OBSERVE on the third: the record,
// not the person, drives it.
export const AUTHORITY_STATES = Object.freeze(
  ['PATROL', 'OBSERVE', 'CHALLENGE', 'PURSUE', 'DETAIN', 'DISENGAGE']);
export const AUTHORITY_TRANSITIONS = Object.freeze({
  PATROL: Object.freeze({ 'notice-infraction': 'OBSERVE', 'call-out': 'CHALLENGE', 'all-clear': 'PATROL' }),
  OBSERVE: Object.freeze({ 'infraction-confirmed': 'CHALLENGE', 'all-clear': 'DISENGAGE', 'flee': 'PURSUE' }),
  CHALLENGE: Object.freeze({ 'comply': 'DISENGAGE', 'argue': 'CHALLENGE', 'flee': 'PURSUE', 'backup-arrives': 'DETAIN' }),
  PURSUE: Object.freeze({ 'caught': 'DETAIN', 'lost-them': 'DISENGAGE' }),
  DETAIN: Object.freeze({ 'processed': 'DISENGAGE', 'released': 'DISENGAGE' }),
  DISENGAGE: Object.freeze({ 'return-to-beat': 'PATROL' }),
});

// Harasser state machine (WO-12's dealing surface). ESCALATE is
// gated twice: the pig's authored behaviours must include
// 'escalate', and the pair's history must not already carry an
// authority consequence ('warned-by-authority' / 'arrested') —
// after that, the attempt collapses to BACK_OFF.
export const HARASSER_STATES = Object.freeze(
  ['IDLE', 'NOTICE', 'CATCALL', 'APPROACH', 'ESCALATE', 'BACK_OFF']);
export const HARASSER_TRANSITIONS = Object.freeze({
  IDLE: Object.freeze({ 'spot-target': 'NOTICE' }),
  NOTICE: Object.freeze({ 'catcall': 'CATCALL', 'approach': 'APPROACH', 'lose-interest': 'IDLE' }),
  CATCALL: Object.freeze({ 'approach': 'APPROACH', 'rebuffed': 'BACK_OFF', 'witnessed': 'BACK_OFF', 'authority-near': 'BACK_OFF' }),
  APPROACH: Object.freeze({ 'escalate': 'ESCALATE', 'rebuffed': 'BACK_OFF', 'witnessed': 'BACK_OFF', 'authority-near': 'BACK_OFF' }),
  ESCALATE: Object.freeze({ 'rebuffed': 'BACK_OFF', 'witnessed': 'BACK_OFF', 'authority-near': 'BACK_OFF' }),
  BACK_OFF: Object.freeze({ 'cool-down': 'IDLE' }),
});
const AUTHORITY_CONSEQUENCES = Object.freeze(['warned-by-authority', 'arrested']);

const countEvents = (history, kind) => history.filter((h) => h === kind).length;

/// One authority step. Returns the next state, or null when the
/// event is not legal from this state for this pig (including
/// powers the pig does not hold: a 'raid'-order event means
/// nothing to a mall guard — event names that are powers require
/// the power). Pure: same inputs, same answer, always.
export function authorityStep(pig, state, event, history = []) {
  if (pig.kind === 'harasser') return null;
  if (event === 'detain-order' && !pig.powers.includes('detain')) return null;
  if (event === 'raid-order' && !pig.powers.includes('raid')) return null;
  if (state === 'PATROL' && event === 'notice-infraction' &&
      countEvents(history, 'infraction') >= 2) {
    return 'CHALLENGE'; // the record escalates, not the person
  }
  const row = AUTHORITY_TRANSITIONS[state];
  if (!row) return null;
  if (event === 'detain-order') return state === 'CHALLENGE' || state === 'PURSUE' ? 'DETAIN' : null;
  if (event === 'raid-order') return 'CHALLENGE';
  return row[event] ?? null;
}

/// One harasser step. Returns the next state or null. ESCALATE
/// requires the authored 'escalate' behaviour and a history free
/// of authority consequences; otherwise the attempt is refused
/// (null) from NOTICE/CATCALL, and collapses to BACK_OFF from
/// APPROACH — the street remembers.
export function harasserStep(pig, state, event, history = []) {
  if (pig.kind !== 'harasser') return null;
  if (event === 'escalate') {
    if (!pig.behaviours.includes('escalate')) return null;
    if (history.some((h) => AUTHORITY_CONSEQUENCES.includes(h))) {
      return state === 'APPROACH' ? 'BACK_OFF' : null;
    }
  }
  if (event === 'catcall' && !pig.behaviours.includes('catcall')) return null;
  if (event === 'approach' && !pig.behaviours.includes('hit-on') && !pig.behaviours.includes('follow')) return null;
  const row = HARASSER_TRANSITIONS[state];
  if (!row) return null;
  return row[event] ?? null;
}

// ---------------------------------------------------------------- registry
// The dial-sheet registry (the tree scan's contract in
// tools/dial_sheet_test.mjs: an exported *DIALS const). This
// module's parameters ARE the roster and the two behaviour
// machines — there are no loose tuning numbers to gather —
// so the registry holds those very objects, by reference:
// the roster array the dealers read and the state/transition
// tables the step functions above walk. Nothing is copied,
// so nothing here can drift from the machines it names.
export const PIGS_DIALS = Object.freeze({
  roster: PIGS,
  authorityStates: AUTHORITY_STATES,
  authorityTransitions: AUTHORITY_TRANSITIONS,
  harasserStates: HARASSER_STATES,
  harasserTransitions: HARASSER_TRANSITIONS,
});
