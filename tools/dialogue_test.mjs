// Headless acceptance test — U-041 DIALOGUE EVENT BUS +
// U-042 STREET WRITING STYLE ENGINE + U-043 FACTION
// REPUTATION DIALOGUE TAGS + U-044 ZONE-BASED DIALOGUE
// CONTEXT (systems/dialogue.js over
// client/data/dialogue-street.json). Conversations are
// walks over authored trees reported on the real event
// bus; every line resolves through the composed chain
// (faction → zone → register → base). No randomness is
// used or tolerated. Run: node tools/dialogue_test.mjs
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
  // Superseded by CLOSURE-STORY (laneE): the bank grew
  // seven authored trees (dealer-court, outreach-shift,
  // security-gate, law-stop, grandmother-court, cps-beam,
  // night-depot) beside dealer-approach — 8 trees.
  ok(v.treeCount === 8 && bank.trees['dealer-approach'], 'the dealer-approach tree ships in the bank (8 trees total)');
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
  // Superseded by U-043 (Wave 18): dlg-043 (the faction
  // tag line) joined the bank — 43 lines.
  // Superseded by CLOSURE-STORY (laneE): the story wave
  // authored dlg-044..dlg-158 (the courts, the waves,
  // the tribes, the Night Depot, the barks) — 158 lines.
  ok(audit.lineCount === 158, 'the bank carries 158 lines (43 shipped + 115 story-wave lines)');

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
  // Superseded by U-044 (Wave 18): this session stands on
  // merch_block_south, so the root renders dlg-039's
  // merch-blanket zone variant — the package line itself
  // still renders where no zone variant applies (proven
  // in the U-044 section below).
  ok(started.session.text === bank.lines.find((l) => l.id === 'dlg-039').zones['merch-blanket']
    && started.session.speaker === 'dealer',
    'the root node renders dlg-039\'s merch-blanket variant, spoken by a dealer (U-044)');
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

// ---------- U-043: faction reputation dialogue tags ----------
console.log('faction tags (U-043)');
{
  const style = createStyleEngine(bank);
  ok(style.factionBands.map((b) => b.band).join(',') === 'solid,known,neutral,rookie',
    'the standing bands are data, warmest first: solid, known, neutral, rookie');
  ok(style.factionBandFor(50) === 'solid' && style.factionBandFor(49) === 'known'
    && style.factionBandFor(10) === 'known' && style.factionBandFor(0) === 'neutral'
    && style.factionBandFor(-25) === 'neutral' && style.factionBandFor(-26) === 'rookie'
    && style.factionBandFor(-100) === 'rookie',
    'band edges are the dial thresholds (solid ≥ 50 = the dealers\' audience gate; known ≥ 10; neutral ≥ −25)');
  ok(style.factionBandFor(undefined) === 'neutral' && style.factionBandFor(NaN) === 'neutral',
    'an absent meter reads as neutral — warmth is never granted by omission');

  // The package's own acceptance, verbatim lines:
  const solid = style.factionStyled('dlg-043', 'DEALERS', 80);
  ok(solid.text === 'Boss says you been solid lately' && solid.via === 'faction:solid',
    'the package test: at solid DEALERS standing the dealer says "Boss says you been solid lately"');
  const rookie = style.factionStyled('dlg-043', 'DEALERS', -60);
  ok(rookie.text === 'Watch yourself, rookie' && rookie.via === 'faction:rookie',
    'the package test: at rookie DEALERS standing the dealer says "Watch yourself, rookie"');
  const neutral = style.factionStyled('dlg-043', 'DEALERS', 0);
  ok(neutral.text === bank.lines.find((l) => l.id === 'dlg-043').line && neutral.via === 'base',
    'at neutral standing the tag line falls to its base text — no variant is spoken across the pivot');
  const known = style.factionStyled('dlg-043', 'DEALERS', 25);
  ok(known.via === 'faction:known' && /word on you is good/.test(known.text),
    'at known standing the authored known variant is spoken');
  const untagged = style.factionStyled('dlg-001', 'DEALERS', 90);
  ok(untagged.via === 'base' && untagged.text === bank.lines[0].line,
    'a line with no DEALERS variants resolves at base at every standing');
  const otherFaction = style.factionStyled('dlg-043', 'LAW', 90);
  ok(otherFaction.via === 'base', 'a faction with no authored variants on the line gets the base text');
  ok(style.factionStyled('dlg-999', 'DEALERS', 90) === null, 'an unknown line id resolves to null');

  const fa = style.factionAudit();
  // Superseded by the U-043 hookup (Wave 20): dlg-039
  // (the approach line) is faction-tagged too, so the
  // audit walks two tagged lines × 4 bands = 8 rows.
  // Superseded by CLOSURE-STORY (laneE): five court
  // roots are faction-tagged (dlg-044 DEALERS, dlg-050
  // OUTREACH, dlg-056 SECURITY, dlg-062 LAW, dlg-069
  // DEALERS) — seven tagged lines × 4 bands = 28 rows.
  ok(fa.ok && fa.rows.length === 28,
    'faction audit: all tagged lines resolve non-empty at all 4 bands, and every meter −100..+100 lands in a band');

  // Engine level: a tree node declaring faction:'DEALERS'
  // renders the tag line coloured by the session's meter.
  const tagBank = JSON.parse(JSON.stringify(bank));
  tagBank.trees['dealer-word'] = {
    start: 'word',
    nodes: { word: { line: 'dlg-043', faction: 'DEALERS', end: true } },
  };
  ok(validateTrees(tagBank).ok, 'a tree whose node declares a faction validates');
  const hot = createDialogueEngine({ bus: createEventBus(), bank: tagBank })
    .start('dealer-word', { npcId: 'dusty_2023', factionMeters: { DEALERS: 80 } });
  ok(hot.session.text === 'Boss says you been solid lately'
    && hot.session.factionBand === 'solid' && hot.session.via === 'faction:solid',
    'in conversation, a solid player hears the solid tag — and the view names its cause');
  const cold = createDialogueEngine({ bus: createEventBus(), bank: tagBank })
    .start('dealer-word', { npcId: 'dusty_2023', factionMeters: { DEALERS: -60 } });
  ok(cold.session.text === 'Watch yourself, rookie' && cold.session.factionBand === 'rookie',
    'in conversation, a rookie player hears the warning');
  const none = createDialogueEngine({ bus: createEventBus(), bank: tagBank })
    .start('dealer-word', { npcId: 'dusty_2023' });
  ok(none.session.factionBand === 'neutral'
    && none.session.text === bank.lines.find((l) => l.id === 'dlg-043').line,
    'with no meters supplied the tag renders neutral base — the session grants nothing');

  // The shipped tree itself (Wave 20, the U-043 hookup):
  // the approach node declares faction:'DEALERS' and
  // dlg-039 carries the standing variants (the package's
  // test lines, mirrored from dlg-043), so a session
  // folded with real meters opens in the player's
  // standing — faction outranks the blanket variant the
  // same session renders without meters (U-041 section).
  const shipHot = createDialogueEngine({ bus: createEventBus() })
    .start('dealer-approach', {
      npcId: 'dusty_2023', zoneId: 'merch_block_south', tier: 'T0',
      factionMeters: { DEALERS: 80 },
    });
  ok(shipHot.session.text === 'Boss says you been solid lately'
    && shipHot.session.via === 'faction:solid' && shipHot.session.nodeId === 'approach',
    'the shipped dealer-approach opens with the solid line at DEALERS +80');
  const shipCold = createDialogueEngine({ bus: createEventBus() })
    .start('dealer-approach', {
      npcId: 'dusty_2023', zoneId: 'merch_block_south', tier: 'T0',
      factionMeters: { DEALERS: -60 },
    });
  ok(shipCold.session.text === 'Watch yourself, rookie'
    && shipCold.session.factionBand === 'rookie',
    'the shipped dealer-approach opens with the rookie warning at DEALERS −60');
  const shipKnown = createDialogueEngine({ bus: createEventBus() })
    .start('dealer-approach', {
      npcId: 'dusty_2023', zoneId: 'merch_block_south', tier: 'T0',
      factionMeters: { DEALERS: 25 },
    });
  ok(shipKnown.session.via === 'faction:known' && /word on you is good/.test(shipKnown.session.text),
    'at known standing the shipped tree opens with the known variant');
}

// ---------- U-044: zone-based dialogue context ----------
console.log('zone context (U-044)');
{
  const style = createStyleEngine(bank);
  ok(style.zoneKindFor('merch_block_south') === 'merch-blanket'
    && style.zoneKindFor('native_block') === 'native-block'
    && style.zoneKindFor('no_such_zone') === null,
    'zone kinds read from the compiled corners record (set pieces), unknown ids → null');
  const corners = JSON.parse(readFileSync(new URL('../client/data/corners.json', import.meta.url), 'utf8'));
  const derived = corners.derivedZones[0];
  // 73, not 74 (v13 integration, accepting the world-scale
  // lane's derived-zone merge — receipts/WORLD-SCALE.md "The
  // lost derived zone"): at the 32 px/m frame the corners
  // compiler emits the Pender-north Main→Gore face as ONE
  // zone of 8 members (3+5) where the old frame's clip path
  // split it in two; coverage, members and classification
  // are provably unchanged.
  ok(corners.derivedZones.length === 73 && style.zoneKindFor(derived.zone) === derived.kind,
    'the kind map covers the derived layer too (73 zones, first sampled by id)');

  // The package's own acceptance: the SAME NPC, the SAME
  // line, different ground.
  const onBlanket = style.resolve('dlg-039', { zoneId: 'merch_block_south' });
  const onNative = style.resolve('dlg-039', { zoneId: 'native_block' });
  ok(onBlanket.text === bank.lines.find((l) => l.id === 'dlg-039').zones['merch-blanket']
    && onBlanket.via === 'zone-kind:merch-blanket',
    'the dealer on merch ground speaks the blanket variant (kind key, from the south blanket\'s id)');
  ok(onNative.text === bank.lines.find((l) => l.id === 'dlg-039').zones.native_block
    && onNative.via === 'zone:native_block',
    'the same dealer on the Native Block speaks the Native Block variant (exact id key)');
  ok(onBlanket.text !== onNative.text, 'the two grounds produce two different lines — the package test');
  const onBenches = style.resolve('dlg-039', { zoneId: 'benches_south' });
  ok(onBenches.text === 'Hey, you need a fix?' && onBenches.via === 'register:exact',
    'on ground with no authored variant the chain falls through to the register layer (T0 exact)');
  const eastBlanket = style.resolve('dlg-039', { zoneId: 'merch_block_main_east' });
  ok(eastBlanket.text === onBlanket.text && eastBlanket.via === 'zone-kind:merch-blanket',
    'the east blanket shares the south blanket\'s context — kind, not just id');

  const za = style.zoneAudit();
  // Superseded by CLOSURE-STORY (laneE): the story wave
  // zone-tagged dlg-069 (×2), dlg-077 (×2), dlg-084 and
  // dlg-117 — nine zone-tagged variants in the bank.
  ok(za.ok && za.rows.length === 9, 'zone audit: every zone-tagged variant resolves under its own key');

  // Precedence, named: faction outranks zone; zone
  // outranks register.
  const both = style.resolve('dlg-043', { faction: 'DEALERS', meter: 80, zoneId: 'native_block', tier: 'T4' });
  ok(both.via === 'faction:solid', 'when a faction variant applies it wins over zone and register');
  const zoneOverRegister = style.resolve('dlg-039', { zoneId: 'native_block', tier: 'T3' });
  ok(zoneOverRegister.via === 'zone:native_block' && !/Boss/.test(zoneOverRegister.text),
    'a zone variant wins over the tier register — where you stand beats how warm the greeting would be');

  // Engine level: the shipped tree walked on two grounds.
  const walk = (zoneId) => {
    const e = createDialogueEngine({ bus: createEventBus() });
    const s = e.start('dealer-approach', { npcId: 'dusty_2023', zoneId, tier: 'T0' });
    const off = e.choose('good');
    return { root: s.session, off: off.session };
  };
  const nb = walk('native_block');
  const mb = walk('merch_block_south');
  ok(nb.root.text !== mb.root.text && nb.root.zoneKind === 'native-block' && mb.root.zoneKind === 'merch-blanket',
    'the shipped dealer-approach opens with different lines on the Native Block vs the Merch Blanket');
  ok(nb.off.text === bank.lines.find((l) => l.id === 'dlg-041').zones.native_block
    && mb.off.text === 'Suit yourself. Corner\'ll be here.',
    'even the brush-off is zoned: respect remembered on the Block, the corner line on the blanket');
}

console.log(`\ndialogue_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
