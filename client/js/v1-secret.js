import { Map } from './map.js';
import { Player } from './player.js';
import { AudioSFX } from './audio.js';

const FAVORS = Object.freeze({
  'mira-stock': { character: 'mira', clue: 'receipt-door', name: 'counted Mira’s stock' },
  'devon-phone': { character: 'devon', clue: 'platform-phrase', name: 'returned Devon’s fictional phone' },
  'eileen-basement': { character: 'eileen', clue: 'basement-chord', name: 'helped Eileen’s basement supper' },
  'rita-messages': { character: 'rita', clue: null, name: 'carried Rita’s ridiculous messages' },
});
const CLUES = Object.freeze(['receipt-door', 'platform-phrase', 'basement-chord', 'dog-tag-mark']);
const RELATIONSHIP_MIN = 2;
const CLUE_MIN = 3;
const DOG_TRUST_MIN = 1;
const INTERACT_RANGE = 78;
const PHRASE = 'If the city forgets you, knock twice.';

const ARRIVAL = [
  ['EILEEN', 'The soup arrived. The stock got counted. The phone came back. Rita’s messages even arrived comprehensible-ish.'],
  ['DEVON', 'I was wrong about the satellite soup conspiracy. The soup was a meeting. The crackers were a sign-in sheet.'],
  ['RITA', 'Welcome to the Night Depot, sweetheart. No boss, no cabal, and absolutely no adequately labelled stationery.'],
  ['BRISKET', 'Woof. Translation: the cushion is mine, the ticket is mine, and you may stay.'],
];
const HOST = [
  ['MIRA', 'We return umbrellas, remember prescriptions, and notice when somebody stops showing up. It is not glamorous. Except Piggy Patrol.'],
  ['EILEEN', 'We do not need another boss. We need somebody who remembers a name and brings back what they find.'],
  ['MIRA', 'The secrecy has become bureaucratically ridiculous. The volunteer minutes have a subcommittee on rubber stamps.'],
];
const CREDIT_LINES = [
  'SKIDZ ON THE BLOCK', 'THE NIGHT DEPOT', '',
  'A neighborhood production', 'Starring everybody who returned the thing', '',
  'Soup logistics · EILEEN', 'Receipt auditing · MIRA',
  'Accidentally accurate logistics · DEVON', 'Message procurement · RITA',
  'Ticket security · BRISKET', 'Terrifyingly organized minutes · THE BASEMENT VOLUNTEERS', '',
  'Original synthesized Night Depot cue', 'No lost objects were purchased into relevance', '',
  'If the city forgets you, knock twice.',
];

let context = {};
let state = freshState();
let office = { x: 0, y: 0 };
let cue = null;
let relationshipEvents = new Set();
let dogEvents = new Set();

function freshState() {
  return {
    favors: {}, relationships: { mira: 0, devon: 0, eileen: 0, rita: 0 }, clues: {},
    dogTrust: 0, officeDiscovered: false, phraseAsked: false, invitation: false,
    phase: 'free-roam', line: 0, elapsed: 0, creditsElapsed: 0, choice: null,
    title: null, doorPin: false, futureAccess: false, completed: false,
  };
}

function init(secretContext = {}) {
  context = secretContext;
  relationshipEvents = new Set();
  dogEvents = new Set();
  state = freshState();
  const clark = Map.crossStreets?.find(street => street.name === 'Clark Drive');
  const georgia = Map.streets?.find(street => street.name === 'Georgia Street');
  const fallback = Map.spawnPoints?.[1] || { x: 500, y: 500 };
  office = secretContext.office || {
    x: (clark?.centerX || fallback.x + 500) - 58,
    y: (georgia?.centerY || fallback.y + 250) + 128,
  };
  stopCue();
  return getState();
}

function recordFavor(id) {
  const favor = FAVORS[id];
  if (!favor || state.favors[id]) return false;
  state.favors[id] = true;
  recordRelationship(favor.character, `favor:${id}`);
  if (favor.clue) discoverClue(favor.clue);
  return true;
}

function recordRelationship(character, eventId, amount = 1) {
  if (!(character in state.relationships) || !eventId || relationshipEvents.has(eventId)) return false;
  relationshipEvents.add(eventId);
  state.relationships[character] = Math.max(0, state.relationships[character] + Math.max(0, Number(amount) || 0));
  return true;
}

function discoverClue(id) {
  if (!CLUES.includes(id)) return false;
  const isNew = !state.clues[id];
  state.clues[id] = true;
  return isNew;
}

function recordDogReturn(eventId = 'ball-return') {
  if (dogEvents.has(eventId)) return false;
  dogEvents.add(eventId);
  state.dogTrust += 1;
  if (state.dogTrust >= DOG_TRUST_MIN) discoverClue('dog-tag-mark');
  return true;
}

function syncDogTrust(value) {
  state.dogTrust = Math.max(state.dogTrust, Math.max(0, Number(value) || 0));
  if (state.dogTrust >= DOG_TRUST_MIN) discoverClue('dog-tag-mark');
  return state.dogTrust;
}

function discoverOffice() {
  const isNew = !state.officeDiscovered;
  state.officeDiscovered = true;
  return isNew;
}

function clueCount() {
  return CLUES.reduce((count, id) => count + (state.clues[id] ? 1 : 0), 0);
}

function evaluateEligibility() {
  const missing = [];
  for (const id of Object.keys(FAVORS)) if (!state.favors[id]) missing.push(`favor:${id}`);
  for (const character of Object.keys(state.relationships)) {
    if (state.relationships[character] < RELATIONSHIP_MIN) missing.push(`relationship:${character}`);
  }
  if (clueCount() < CLUE_MIN) missing.push('clues');
  if (state.dogTrust < DOG_TRUST_MIN) missing.push('dog-trust');
  if (!state.officeDiscovered) missing.push('office');
  if (!state.phraseAsked) missing.push('phrase');
  return { eligible: missing.length === 0, missing, clueCount: clueCount(), relationshipMin: RELATIONSHIP_MIN, clueMin: CLUE_MIN, dogTrustMin: DOG_TRUST_MIN };
}

function askAboutPhrase() {
  if (!state.officeDiscovered || clueCount() < CLUE_MIN) return { asked: false, text: 'The clerk slides an unclaimed umbrella claim slip across the counter.' };
  state.phraseAsked = true;
  return { asked: true, text: `The clerk stamps a blank claim slip: “${PHRASE}” Jo might know why.` };
}

function talkTo(character) {
  if (character !== 'jo') return null;
  if (state.invitation) return { type: 'ticket', text: 'Brisket has decided the ticket is safer with him. He is probably right.' };
  if (!evaluateEligibility().eligible) return { type: 'ordinary', text: 'Brisket wants his ball. Jo wants you to stop overthinking the dog.' };
  state.invitation = true;
  const result = { type: 'invitation', text: 'Jo hands you a hand-stamped cyan transfer ticket. “Venables side door. Two knocks. Brisket inspected the stamp personally.”' };
  context.notify?.(result.text, 6);
  context.showDialogue?.('JO', result.text, null, 1);
  return result;
}

function knockTwice() {
  const eligibility = evaluateEligibility();
  if (!state.invitation || !eligibility.eligible) {
    return { entered: false, reason: 'ordinary-door', missing: eligibility.missing };
  }
  enterScene();
  return { entered: true, phase: state.phase, missing: [] };
}

function enterScene() {
  state.phase = 'arrival';
  state.line = 0;
  state.elapsed = 0;
  state.creditsElapsed = 0;
  state.futureAccess = true;
  if (context.game) context.game.paused = true;
  playCue();
  context.onSecretScene?.('arrival');
}

function interact(player = Player) {
  if (Math.hypot(player.x - office.x, player.y - office.y) > INTERACT_RANGE) return { handled: false };
  discoverOffice();
  if (state.invitation) return { handled: true, ...knockTwice() };
  if (clueCount() >= CLUE_MIN) return { handled: true, ...askAboutPhrase() };
  return { handled: true, entered: false, text: 'VENABLES LOST PROPERTY OFFICE · Closed. Umbrellas, keys, handwritten notes.' };
}

function advance() {
  if (state.phase === 'arrival' || state.phase === 'host') {
    const script = state.phase === 'arrival' ? ARRIVAL : HOST;
    if (state.line < script.length - 1) state.line += 1;
    else {
      state.phase = state.phase === 'arrival' ? 'host' : 'choice';
      state.line = 0;
    }
    return true;
  }
  if (state.phase === 'credits') {
    finishCredits();
    return true;
  }
  return false;
}

function choose(choice) {
  if (state.phase !== 'choice' || !['keeper', 'light'].includes(choice)) return false;
  state.choice = choice;
  state.doorPin = choice === 'keeper';
  state.title = choice === 'keeper' ? 'Keeper of the Lost & Found' : null;
  state.completed = true;
  state.phase = 'credits';
  state.creditsElapsed = 0;
  context.onSecretChoice?.(choice, { title: state.title, doorPin: state.doorPin, futureAccess: true });
  return true;
}

function finishCredits() {
  if (state.phase !== 'credits') return false;
  state.phase = 'free-roam';
  state.elapsed = 0;
  if (context.game) context.game.paused = false;
  stopCue();
  context.notify?.(state.choice === 'keeper' ? 'Keeper of the Lost & Found · door pin earned' : 'You left the light on. The Night Depot remains open to you.', 5);
  context.onSecretScene?.('free-roam');
  return true;
}

function update(dt) {
  const delta = Math.max(0, Number(dt) || 0);
  const player = context.player || Player;
  if (Math.hypot(player.x - office.x, player.y - office.y) < 110) discoverOffice();
  if (state.phase !== 'free-roam') state.elapsed += delta;
  if (state.phase === 'credits') {
    state.creditsElapsed += delta;
    if (state.creditsElapsed >= 20) finishCredits();
  }
}

function prompt(player = Player) {
  if (Math.hypot(player.x - office.x, player.y - office.y) > INTERACT_RANGE) return null;
  if (state.invitation) return 'E knock twice at the crooked cyan door';
  if (clueCount() >= CLUE_MIN) return 'E ask the lost-property clerk about the phrase';
  return 'E inspect the closed lost-property office';
}

function currentDialogue() {
  if (state.phase === 'arrival') return ARRIVAL[state.line];
  if (state.phase === 'host') return HOST[state.line];
  return null;
}

function favorHistory() {
  return Object.entries(FAVORS).filter(([id]) => state.favors[id]).map(([, favor]) => favor.name);
}

function playCue() {
  stopCue();
  const { unlocked, muted, volume } = AudioSFX.status();
  if (typeof Audio === 'undefined' || !unlocked || muted || volume === 0) return;
  cue = new Audio('data/secret/secret_ending.wav');
  cue.loop = true;
  AudioSFX.bindSceneCue(cue);
  cue.play().catch(() => {});
}

function stopCue() {
  if (!cue) return;
  AudioSFX.bindSceneCue(null);
  cue.pause();
  cue.src = '';
  cue = null;
}

function draw(ctx, camera = { x: 0, y: 0 }) {
  if (state.phase !== 'free-roam') return;
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#4d5b66';
  ctx.fillRect(office.x - 66, office.y - 48, 132, 82);
  ctx.fillStyle = '#d8cfb5';
  ctx.fillRect(office.x - 58, office.y - 40, 116, 66);
  ctx.fillStyle = '#23364a';
  ctx.fillRect(office.x - 48, office.y - 28, 42, 32);
  ctx.fillStyle = '#f1f0d8';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LOST PROPERTY', office.x, office.y - 52);
  ctx.fillStyle = '#e927a9';
  ctx.fillRect(office.x + 17, office.y - 31, 28, 54);
  ctx.fillStyle = '#171426';
  ctx.fillRect(office.x + 20, office.y - 28, 22, 48);
  ctx.fillStyle = '#28d6dc';
  ctx.beginPath();
  ctx.moveTo(office.x + 23, office.y - 25);
  ctx.lineTo(office.x + 39, office.y - 27);
  ctx.lineTo(office.x + 38, office.y + 17);
  ctx.lineTo(office.x + 23, office.y + 19);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#171426';
  ctx.fillRect(office.x + 34, office.y - 3, 2, 2);
  if (state.doorPin) {
    ctx.fillStyle = '#28d6dc';
    ctx.fillRect(office.x - 61, office.y - 43, 7, 7);
  }
  ctx.restore();
}

function drawOverlay(ctx) {
  if (state.phase === 'free-roam') return;
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#171426';
  ctx.fillRect(0, 0, width, height);
  if (state.phase === 'credits') drawCredits(ctx, width, height);
  else drawDepot(ctx, width, height);
  ctx.restore();
}

function drawDepot(ctx, width, height) {
  ctx.fillStyle = '#5b3c35';
  ctx.fillRect(50, 40, width - 100, height - 80);
  ctx.fillStyle = '#9a6547';
  for (let y = 56; y < height - 60; y += 24) ctx.fillRect(62, y, width - 124, 2);
  ctx.fillStyle = '#f5e84a';
  for (let x = 100; x < width - 80; x += 120) {
    ctx.fillRect(x, 66, 8, 8);
    ctx.fillStyle = '#d8cfb5';
    ctx.fillRect(x - 24, 125, 56, 30);
    ctx.fillStyle = '#f5e84a';
  }
  const cast = [['MIRA', '#e927a9'], ['EILEEN', '#f5e84a'], ['DEVON', '#28d6dc'], ['RITA', '#ff941f'], ['JO', '#d9a066']];
  cast.forEach(([name, color], index) => {
    const x = 150 + index * 155;
    ctx.fillStyle = color;
    ctx.fillRect(x - 9, 190, 18, 30);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(x - 7, 176, 14, 14);
    ctx.fillStyle = '#f1f0d8';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(name, x, 238);
  });
  ctx.fillStyle = '#28d6dc';
  ctx.fillRect(width - 190, 262, 94, 30);
  ctx.fillStyle = '#b86b3d';
  ctx.fillRect(width - 166, 244, 38, 20);
  ctx.fillRect(width - 139, 232, 20, 19);
  ctx.fillStyle = '#f1f0d8';
  ctx.fillText('BRISKET · TICKET SECURITY', width - 143, 312);
  const dialogue = currentDialogue();
  if (dialogue) {
    panel(ctx, 70, height - 154, width - 140, 112);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#28d6dc';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(dialogue[0], 92, height - 126);
    ctx.fillStyle = '#f1f0d8';
    ctx.font = '14px monospace';
    wrap(dialogue[1], 88).slice(0, 3).forEach((line, index) => ctx.fillText(line, 92, height - 99 + index * 20));
    ctx.textAlign = 'right';
    ctx.fillStyle = '#aeb6b3';
    ctx.fillText('E / Enter continue', width - 92, height - 56);
  } else {
    panel(ctx, 100, height - 166, width - 200, 124);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f1f0d8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('What kind of neighbor will you be?', width / 2, height - 136);
    ctx.fillStyle = '#28d6dc';
    ctx.fillText('1 · KNOCK TWICE — become a neighborhood runner', width / 2, height - 102);
    ctx.fillStyle = '#f5e84a';
    ctx.fillText('2 · LEAVE THE LIGHT ON — no title, same welcome', width / 2, height - 72);
  }
}

function drawCredits(ctx, width, height) {
  const ticketX = width / 2 - 245;
  ctx.fillStyle = '#28d6dc';
  ctx.fillRect(ticketX, 26, 490, height - 52);
  ctx.fillStyle = '#171426';
  ctx.fillRect(ticketX + 10, 36, 470, height - 72);
  ctx.strokeStyle = '#e927a9';
  ctx.lineWidth = 3;
  ctx.strokeRect(ticketX + 20, 46, 450, height - 92);
  const offset = Math.min(260, state.creditsElapsed * 15);
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px monospace';
  const history = favorHistory();
  const lines = [...CREDIT_LINES.slice(0, 8), ...history.map(item => `You ${item}`), ...CREDIT_LINES.slice(8)];
  lines.forEach((line, index) => {
    const y = height - 54 + index * 25 - offset;
    if (y > 60 && y < height - 52) {
      ctx.fillStyle = index < 2 ? '#f5e84a' : '#f1f0d8';
      ctx.fillText(line, width / 2, y);
    }
  });
  ctx.fillStyle = state.choice === 'keeper' ? '#28d6dc' : '#f5e84a';
  if (state.choice === 'keeper') ctx.fillRect(width / 2 - 8, 62, 16, 16);
  else {
    ctx.fillRect(width / 2 - 3, 58, 6, 22);
    ctx.fillRect(width / 2 - 12, 58, 24, 5);
  }
  ctx.fillStyle = '#aeb6b3';
  ctx.font = '11px monospace';
  ctx.fillText('E / Enter return to free roam', width / 2, height - 38);
}

function panel(ctx, x, y, width, height) {
  ctx.fillStyle = 'rgba(15,15,29,0.94)';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = '#28d6dc';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);
}

function wrap(text, maxChars) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const index = lines.length - 1;
    if ((lines[index] + ' ' + word).trim().length > maxChars) lines.push(word);
    else lines[index] = (lines[index] + ' ' + word).trim();
  }
  return lines;
}

function getState() {
  return {
    ...state,
    favors: { ...state.favors }, relationships: { ...state.relationships }, clues: { ...state.clues },
    office: { ...office }, inScene: state.phase !== 'free-roam', dialogue: currentDialogue(),
    eligibility: evaluateEligibility(), favorHistory: favorHistory(), cue: 'data/secret/secret_ending.wav',
  };
}

function qaSeed(overrides = {}) {
  init(context);
  const omitted = new Set(overrides.omit || []);
  for (const id of Object.keys(FAVORS)) {
    if (omitted.has(`favor:${id}`)) continue;
    recordFavor(id);
    if (!omitted.has(`relationship:${FAVORS[id].character}`)) recordRelationship(FAVORS[id].character, `qa-followup:${id}`);
  }
  for (const id of CLUES) if (omitted.has(`clue:${id}`)) delete state.clues[id];
  for (const id of CLUES.slice(0, 3)) if (!omitted.has(`clue:${id}`)) discoverClue(id);
  if (omitted.has('clues')) for (const id of CLUES) delete state.clues[id];
  if (!omitted.has('dog-trust')) recordDogReturn('qa-ball-return');
  if (!omitted.has('office')) discoverOffice();
  if (!omitted.has('phrase')) askAboutPhrase();
  const delivery = talkTo('jo');
  const transition = knockTwice();
  return { delivery, transition, state: getState() };
}

function reset() {
  return init(context);
}

export const Secret = {
  init, reset, recordFavor, recordRelationship, discoverClue, recordDogReturn, syncDogTrust,
  discoverOffice, askAboutPhrase, talkTo, evaluateEligibility, knockTwice, interact, prompt,
  advance, choose, finishCredits, update, draw, drawOverlay, currentDialogue, getState, qaSeed,
};
export const SECRET_IDS = Object.freeze({ favors: Object.keys(FAVORS), clues: [...CLUES] });
