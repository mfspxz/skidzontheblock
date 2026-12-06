// Headless acceptance test — CLOSURE LANE A, Units 2+3: THE
// QUEST LOG + THE DATA-DRIVEN MISSION ENGINE. The audit found
// the quest log ABSENT and v1-missions.json never loaded. Here
// the real data file drives both authored missions end-to-end:
// the soup courier (grant → context-gated consume → reward)
// and the FAIRY PHONE's three calls in authored order, with
// every refusal the engine owes. The quest log half proves
// offers / accept / progress / completion records for jobs.
// Run: node tools/quests_test.mjs
import {
  createQuestLog, createMissionBook, validateMissionData,
  MISSION_DEFS, QUEST_DIALS,
} from '../client/js/systems/quests.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// ------------------------------------------------ the data itself
ok(Array.isArray(MISSION_DEFS) && MISSION_DEFS.length === 3
  && MISSION_DEFS.map((m) => m.id).join(',') === 'fairy_phone,soup_courier,rickshaw_robbery',
  'the mission data file is LOADED: all three authored missions are in the book');
ok(MISSION_DEFS.some((m) => m.id === 'soup_courier') && MISSION_DEFS.some((m) => m.id === 'fairy_phone'),
  'soup_courier + fairy_phone, by their authored ids');
ok(validateMissionData({ missions: MISSION_DEFS }).ok, 'the shipped data passes the book\'s own validation');
ok(!validateMissionData({ missions: [{ id: 'x', objectives: [] }] }).ok,
  'validation refuses an empty-objectives mission');
ok(QUEST_DIALS.rewardCentsPerDollar === 100, 'the dollar→cent conversion is a dial, valued 100');

// ------------------------------------------------ the soup courier
const rewards = [];
const book = createMissionBook({ onReward: (r) => rewards.push(r) });
const inventory = { soup: 0 };

ok(!book.advance('soup_courier', 'collect_soup', { inventory }).ok,
  'advancing a mission that never started refuses (not-active)');
const started = book.start('soup_courier');
ok(started.ok && started.events[0].type === 'briefing'
  && started.events[0].text.includes('Do not eat the merchandise'),
  'starting the soup courier surfaces the DATA\'s briefing');
ok(!book.start('soup_courier').ok, 'starting it twice refuses (already-active)');
const wrongOrder = book.advance('soup_courier', 'deliver_soup', { inventory, recipient: 'eileen' });
ok(!wrongOrder.ok && wrongOrder.code === 'wrong-objective' && wrongOrder.expected === 'collect_soup',
  'delivering before collecting refuses, naming the expected objective');
const collect = book.advance('soup_courier', 'collect_soup', { inventory, npc: 'mira' });
ok(collect.ok && inventory.soup === 1, 'collect grants the soup from the data (inventory 0 → 1)');
ok(collect.events.some((e) => e.type === 'dialogue'
  && e.text.includes('Take this soup to Eileen near Hastings and Main')),
  'the collect dialogue is the data file\'s line, verbatim');
ok(collect.next && collect.next.id === 'deliver_soup', 'the book advances to the authored next objective');
const wrongRecipient = book.advance('soup_courier', 'deliver_soup', { inventory, recipient: 'mira' });
ok(!wrongRecipient.ok && wrongRecipient.code === 'context-mismatch' && wrongRecipient.key === 'recipient',
  'delivering to the wrong recipient refuses on requires_context');
const delivered = book.advance('soup_courier', 'deliver_soup', { inventory, recipient: 'eileen' });
ok(delivered.ok && inventory.soup === 0, 'deliver consumes the soup (inventory 1 → 0)');
ok(delivered.completed && delivered.completed.reward.cash === 20 && delivered.completed.paidBy === 'quest-engine',
  'completion carries the data\'s $20 reward, paid by the engine');
ok(rewards.length === 1 && rewards[0].missionId === 'soup_courier'
  && rewards[0].reward.cash * QUEST_DIALS.rewardCentsPerDollar === 2000,
  'onReward fired once; the host converts $20 → 2000¢ at the dial');
ok(book.completions().length === 1 && !book.start('soup_courier').ok,
  'the completion is recorded; a completed mission cannot restart');

// --------------------------------------- observed-layer completion
const book2 = createMissionBook({ onReward: (r) => rewards.push(r) });
const jamInventory = { soup: 0 };
book2.start('soup_courier');
book2.advance('soup_courier', 'collect_soup', { inventory: jamInventory });
const observed = book2.advance('soup_courier', 'deliver_soup',
  { inventory: jamInventory, recipient: 'eileen' }, { observed: true });
ok(observed.ok && observed.completed.paidBy === 'observed-layer' && rewards.length === 1,
  'an observed (jam-paid) completion records from the data but never double-pays');

// ------------------------------------------------ the FAIRY PHONE
const phone = createMissionBook({});
phone.start('fairy_phone');
const callOrder = ['answer_fairy_phone', 'return_the_call', 'deliver_the_message'];
const skip = phone.advance('fairy_phone', 'deliver_the_message', {});
ok(!skip.ok && skip.code === 'wrong-objective' && skip.expected === 'answer_fairy_phone',
  'the phone chain refuses to skip: call one is expected first');
let last = null;
for (const objectiveId of callOrder) {
  last = phone.advance('fairy_phone', objectiveId, {});
  ok(last.ok, `call advances in authored order: ${objectiveId}`);
}
ok(last.completed && last.completed.reward.cash === 25
  && last.completed.reward.relationships && last.completed.reward.relationships.mira === 1,
  'the third call completes the chain: $25 + the mira relationship, from the data');
ok(last.events.some((e) => e.type === 'dialogue' && e.text.includes('FINAL CALL')),
  'the final call\'s dialogue surfaces from the data');
ok(phone.completions()[0].text.includes('The fairy phone finally reaches its owner'),
  'the completion text is the data\'s, not a literal in the engine');

// ------------------------------------------------ the quest log
const log = createQuestLog();
ok(log.offer({ id: 'errand-post-1', kind: 'errand', title: 'Carry a parcel' }).ok, 'an offer registers');
ok(!log.offer({ title: 'no id' }).ok, 'an offer without an id refuses');
log.offer({ id: 'commission-1', kind: 'commission', title: 'Move a package for the dealers' });
ok(log.offers().length === 2, 'the board shows both offers');
ok(!log.accept('nope').ok, 'accepting a phantom offer refuses');
const accepted = log.accept('errand-post-1', { jobId: 'errand-1' });
ok(accepted.ok && accepted.entry.ref.jobId === 'errand-1', 'accept binds the offer to its job');
ok(log.offers().length === 1 && log.active().length === 1, 'an accepted offer leaves the board, joins the active list');
ok(!log.accept('errand-post-1').ok, 'double-accept refuses');
log.progress('errand-post-1', { phase: 'carrying', distanceM: 120 });
ok(log.activeById('errand-post-1').progress.distanceM === 120, 'progress tracking lands on the active entry');
ok(!log.complete('commission-1').ok, 'completing an unaccepted offer refuses');
const done = log.complete('errand-post-1', { paidCents: 325 });
ok(done.ok && done.record.paidCents === 325 && done.record.kind === 'errand'
  && log.records().length === 1 && log.active().length === 0,
  'completion moves the entry to the records with its pay');

console.log(`\nQUESTS TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
