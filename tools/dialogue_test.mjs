// Headless acceptance test — U-041 DIALOGUE EVENT BUS +
// U-042 STREET WRITING STYLE ENGINE (systems/dialogue.js
// over client/data/dialogue-street.json). Conversations
// are walks over authored trees reported on the real
// event bus; every line resolves through the register
// chain (exact → floor → base) at the player's tier.
// No randomness is used or tolerated. Run:
// node tools/dialogue_test.mjs
import { readFileSync } from 'node:fs';

const {
  Dialogue, DIALOGUE_EVENTS, DIALOGUE_TIERS,
  createStyleEngine, createDialogueEngine, validateTrees,
} = await import('../client/js/systems/dialogue.js');
const { createEventBus } = await import('../client/js/systems/bus.js');
const bank = JSON.parse(readFileSync(new URL('../client/data/dialogue-street.json', import.meta.url), 'utf8'));

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// ---------- the jam baseline is preserved ----------
console.log('jam baseline');
ok(Dialogue.get('grandma.shout') === 'GRANDMA SEES YOU DEALING! Everybody, look!',
  'the jam Dialogue lookup still serves its shipped lines verbatim');
ok(Dialogue.has('deal.clean') && Dialogue.has('confrontation.goof.choice'),
  'the jam table keeps its deal + confrontation keys');
ok(Dialogue.keys().length >= 25, 'the jam table is intact in size');

// ---------- source discipline ----------
console.log('source discipline');
{
  const src = readFileSync(new URL('../client/js/systems/dialogue.js', import.meta.url), 'utf8');
  ok(!/Math\.random/.test(src), 'no Math.random anywhere in dialogue.js — nothing is rolled');
  ok(!/fetch\(|XMLHttpRequest|setInterval|setTimeout/.test(src),
    'no network, no timers — the engine is call-driven (G2)');
}

// ---------- tree data validates ----------
console.log('tree validation');
{
  const v = validateTrees(bank);
  ok(v.ok && v.problems.length === 0, `every shipped tree validates (${v.problems.join('; ')})`);
  ok(v.treeCount === 1 && bank.trees['dealer-approach'], 'the dealer-approach tree ships in the bank');
  const broken = JSON.parse(JSON.stringify(bank));
  broken.trees['dealer-approach'].nodes.approach.options[0].next = 'nowhere';
  ok(!validateTrees(broken).ok, 'a tree pointing at a missing node fails validation by name');
}

// ---------- U-042: the style engine ----------
console.log('style engine');
{
  const style = createStyleEngine(bank);
  const audit = style.audit();
  ok(audit.ok && audit.rows.length === audit.lineCount * 5,
    `every bank line resolves at every tier (${audit.lineCount} lines × 5 tiers)`);
  ok(audit.lineCount === 42, 'the bank carries 42 lines (38 street + 4 tree lines)');

  const root0 = style.styled('dlg-039', 'T0');
  ok(root0.text === 'Hey, you need a fix?' && root0.via === 'exact',
    'the package line itself: a T0 stranger hears "Hey, you need a fix?"');
  const root3 = style.styled('dlg-039', 'T3');
  ok(root3.via === 'exact' && /Boss/.test(root3.text),
    'the same line at T3 is the authored boss register — status changes the sentence');
  const wares1 = style.styled('dlg-040', 'T1');
  ok(wares1.via === 'base' && wares1.text === bank.lines.find((l) => l.id === 'dlg-040').line,
    'a tier with no authored variant at or below it falls to the base line, named');
  const wares4 = style.styled('dlg-040', 'T4');
  ok(wares4.via === 'floor:T3' && /good stuff/i.test(wares4.text),
    'T4 floors to the nearest lower authored variant (T3) — never spoken down past it');
  const word2 = style.styled('dlg-042', 'T2');
  ok(word2.via === 'floor:T0' && /Earn the word/.test(word2.text),
    'the vouch reply at T2 floors to T0: the dealer still makes you earn it');
  const street = style.styled('dlg-001', 'T4');
  ok(street.via === 'base' && street.text === bank.lines[0].line,
    'the 38 authored street lines resolve at base at every tier — their text is untouched');
  ok(style.styled('dlg-999', 'T0') === null, 'an unknown line id resolves to null, not an invention');
  ok(style.styled('dlg-039', 'T9').text === root0.text,
    'an unrecognized tier reads as T0 — status is never granted by a typo');

  const a1 = style.addressFor('T2', 'dusty_2023');
  const a2 = createStyleEngine(bank).addressFor('T2', 'dusty_2023');
  ok(a1 === a2 && bank.registers.T2.address.includes(a1),
    'addressFor deals the same form for the same NPC + tier, across engines — dealt, not rolled');
  ok(bank.registers.T0.address.includes(style.addressFor('T0', 'anyone')),
    'a T0 address comes from the T0 forms');
  ok(style.patternFor('T4') === bank.registers.T4.pattern, 'the tier pattern reads from data');
  ok(DIALOGUE_TIERS.join(',') === 'T0,T1,T2,T3,T4', 'the tier ladder is T0–T4');
}

// ---------- U-041: the dialogue engine on the real bus ----------
console.log('dialogue engine');
{
  const bus = createEventBus();
  const records = [];
  bus.on('*', (r) => records.push(r));
  const engine = createDialogueEngine({ bus });

  const started = engine.start('dealer-approach', {
    npcId: 'dusty_2023', zoneId: 'merch_block_south', tier: 'T0',
  });
  ok(started.ok, 'approach: the conversation starts');
  ok(started.session.text === 'Hey, you need a fix?' && started.session.speaker === 'dealer',
    'the root node renders the package line, spoken by a dealer');
  ok(started.session.options.length === 3
    && started.session.options.map((o) => o.id).join(',') === 'holding,good,word',
    'the root offers exactly 3 response options, in authored order');
  ok(records.map((r) => r.type).join(',') === 'dialogue-started,dialogue-node',
    'the bus carries started → node, in order');
  ok(records[0].payload.npcId === 'dusty_2023' && records[0].payload.zoneId === 'merch_block_south',
    'the started payload names the NPC and the zone');

  const again = engine.start('dealer-approach', {});
  ok(!again.ok && again.reason === 'session-active',
    'a second start during an open conversation is refused by name — nothing is silently discarded');
  const bogus = engine.choose('bogus');
  ok(!bogus.ok && bogus.reason === 'unknown-option' && engine.activeSession.nodeId === 'approach',
    'an unknown option is refused by name and the session does not move');

  const wares = engine.choose('holding');
  ok(wares.ok && wares.session.nodeId === 'wares' && wares.session.options.length === 2,
    'the holding path walks to the wares node with its 2 options');
  ok(wares.session.text === bank.lines.find((l) => l.id === 'dlg-040').line,
    'at T0 the wares line resolves at base register');

  const bought = engine.choose('buy');
  ok(bought.ok && bought.ended && bought.ended.reason === 'option-end',
    'the buy option ends the conversation');
  ok(bought.ended.effect && bought.ended.effect.kind === 'encounter' && bought.ended.effect.verb === 'buy',
    'the effect surfaces as DATA on the ended record — the engine executes nothing');
  ok(engine.activeSession === null && engine.current() === null, 'the session is closed');
  ok(records.map((r) => r.type).join(',')
    === 'dialogue-started,dialogue-node,dialogue-chose,dialogue-node,dialogue-chose,dialogue-ended',
    'the whole walk is on the bus, in order, nothing skipped');
  const choseBuy = records.filter((r) => r.type === DIALOGUE_EVENTS.CHOSE).at(-1);
  ok(choseBuy.payload.effect && choseBuy.payload.effect.verb === 'buy',
    'the chose event carries the effect for its consumer (the encounter runner)');

  // Path 2 — the brush-off, at T3: registers shift the same walk.
  const bus2 = createEventBus();
  const rec2 = [];
  bus2.on('*', (r) => rec2.push(r));
  const e2 = createDialogueEngine({ bus: bus2 });
  const s2 = e2.start('dealer-approach', { npcId: 'dusty_2023', tier: 'T3' });
  ok(/Boss/.test(s2.session.text), 'at T3 the same tree opens in the boss register');
  const off = e2.choose('good');
  ok(off.ok && off.session && off.session.nodeId === 'brush-off' && off.ended && off.ended.reason === 'node-end',
    'the brush-off line is SHOWN (a node event) before the session ends on the terminal node');
  ok(off.session.text === 'Any time, boss. You know where the corner is.',
    'the brush-off at T3 is its authored T3 variant');
  ok(off.ended.effect === null, 'the brush-off carries no effect');

  // Path 3 — the vouch: the effect rides the choice, the reply floors by tier.
  const e3 = createDialogueEngine({ bus: createEventBus() });
  e3.start('dealer-approach', { npcId: 'dusty_2023', tier: 'T0' });
  const word = e3.choose('word');
  ok(word.ok && word.session.nodeId === 'word' && /Earn the word/.test(word.session.text),
    'the vouch reply at T0 is the refusal the tier earns');
  ok(word.ended && word.ended.reason === 'node-end', 'the reply node ends the conversation after showing');

  // Refusals with nothing open.
  const e4 = createDialogueEngine({});
  ok(e4.choose('buy').reason === 'no-session' && e4.end().reason === 'no-session',
    'choose/end with no open session refuse by name');
  ok(e4.start('no-such-tree', {}).reason === 'unknown-tree', 'an unknown tree refuses by name');
  const host = e4.start('dealer-approach', {});
  ok(host.ok && e4.end('host').ok && e4.activeSession === null,
    'the host can end a conversation, and the close is clean');

  // Replay determinism: the same script on two engines emits identical records.
  const run = () => {
    const b = createEventBus();
    const rs = [];
    b.on('*', (r) => rs.push(r));
    const e = createDialogueEngine({ bus: b });
    e.start('dealer-approach', { npcId: 'dusty_2023', zoneId: 'merch_block_south', tier: 'T2' });
    e.choose('holding');
    e.choose('pass');
    return JSON.stringify(rs);
  };
  ok(run() === run(), 'the same tree + tier + choices replay byte-identically — no dice anywhere');
}

console.log(`\ndialogue_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
