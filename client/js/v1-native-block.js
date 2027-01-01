import DATA from '../data/native-block.json' with { type: 'json' };
import { Map } from './map.js';
import { Player } from './player.js';
import { AudioSFX } from './audio.js';
import { zoneAt, zoneById, drawZone, deriveStandingStatus } from './v1-corners.js';
import { FACTION_IDS } from './systems/governor.js';
import { drawFactionMarker } from './ui.js';

let context = null;
let map = Map;
let places = [];
let people = [];
let elapsed = 0;
let zoneFeed = null;

function anchorPoint(anchor) {
  const street = map.streets?.find(candidate => candidate.name === anchor.street);
  const crossStreet = map.crossStreets?.find(candidate => candidate.name === anchor.crossStreet);
  if (!street || !crossStreet) throw new Error(`Native block anchor not found: ${anchor.crossStreet} / ${anchor.street}`);
  return { x: crossStreet.centerX, y: street.centerY };
}

function walkable(x, y) {
  if (typeof map.isSolid !== 'function') return true;
  const tileSize = map.tileSize || 32;
  return !map.isSolid(Math.floor(x / tileSize), Math.floor(y / tileSize));
}

function nearestWalkable(x, y) {
  if (walkable(x, y)) return { x, y };
  for (let radius = 8; radius <= 64; radius += 8) {
    for (let step = 0; step < 16; step += 1) {
      const angle = step * Math.PI / 8;
      const candidate = { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
      if (walkable(candidate.x, candidate.y)) return candidate;
    }
  }
  return { x, y };
}

function positioned(place, offset = { x: 0, y: 0 }) {
  const anchor = anchorPoint(place.anchor);
  return nearestWalkable(
    anchor.x + place.offset.x + offset.x,
    anchor.y + place.offset.y + offset.y,
  );
}

function init(entityContext, options = {}) {
  context = entityContext;
  map = options.map || entityContext?.map || Map;
  // U-030: the block reads the U-027 zone status feed when one
  // is wired (init option wins; the game context's feed is the
  // integration pass's hookup). Without one, zoneStatus()
  // falls back to the standing derivation — never invented.
  if ('zoneFeed' in options) zoneFeed = options.zoneFeed || null;
  else if (entityContext?.game?.zoneFeed) zoneFeed = entityContext.game.zoneFeed;
  elapsed = 0;
  places = DATA.places.map(source => ({
    ...source,
    ...positioned(source),
    fictional: true,
    source: DATA.source.status,
  }));
  // U-026: every place knows the corner zone it stands in.
  for (const place of places) {
    const zone = zoneAt(place.x, place.y);
    place.zoneId = zone ? zone.id : null;
  }
  people = DATA.people.map(source => {
    const place = places.find(candidate => candidate.id === source.placeId);
    if (!place) throw new Error(`Native block place not found: ${source.placeId}`);
    return {
      ...source,
      ...positioned(place, source.offset),
      phase: 0,
      source: DATA.source.status,
    };
  });
  return getDebug();
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function update(dt) {
  if (!Number.isFinite(dt) || dt <= 0) return;
  elapsed += dt;
  for (const person of people) person.phase += dt;
}

function nearestTarget(target = Player) {
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return null;
  const candidates = [
    ...people.map(ref => ({ type: 'native-person', ref })),
    ...places.map(ref => ({ type: 'native-place', ref })),
  ];
  return candidates
    .map(candidate => ({ ...candidate, distance: distance(target, candidate.ref) }))
    .filter(candidate => candidate.distance <= DATA.interactionRange)
    .sort((a, b) => a.distance - b.distance)[0] || null;
}

function decimalHour() {
  const hour = context?.game?.hour ?? context?.getState?.()?.hour ?? 12;
  return Number.isFinite(hour) ? ((hour % 24) + 24) % 24 : 12;
}

function businessStatus(place, hour = decimalHour()) {
  const match = String(place.hours || '').match(/^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/);
  if (!match) return { open: true, text: 'hours unlisted' };
  const start = Number(match[1]) + Number(match[2]) / 60;
  const end = Number(match[3]) + Number(match[4]) / 60;
  const open = end > start ? hour >= start && hour < end : hour >= start || hour < end;
  return { open, text: `listed ${place.hours}` };
}

function prompt(target) {
  if (!target) return '';
  if (target.type === 'native-place') {
    const status = businessStatus(target.ref);
    if (target.ref.kind === 'pharmacy') return `${status.open ? 'E fictional recovery' : 'CLOSED'} ${target.ref.name} · $${target.ref.service.price}`;
    return `${status.open ? 'E visit' : 'CLOSED'} ${target.ref.name} · ${status.text}`;
  }
  if (target.type === 'native-person') {
    const person = target.ref;
    const place = places.find(candidate => candidate.id === person.placeId);
    if (person.offer && businessStatus(place).open) return `E buy ${person.offer.label} · $${person.offer.price}`;
    return `E talk to ${person.name}`;
  }
  return '';
}

function say(person, text) {
  context?.showDialogue?.(person.name.toUpperCase(), text, person.voice || null, person.pitch || 1);
}

function interact(target = nearestTarget()) {
  if (!target) return false;
  if (target.type === 'native-place') return interactPlace(target.ref);
  if (target.type === 'native-person') return interactPerson(target.ref);
  return false;
}

function interactPlace(place) {
  const status = businessStatus(place);
  if (!status.open) {
    context?.showDialogue?.(place.name.toUpperCase(), `Closed. ${status.text}.`, null, 1);
    return false;
  }
  if (place.kind === 'pharmacy') return recover(place);
  const attendant = people.find(person => person.placeId === place.id);
  if (attendant) return interactPerson(attendant);
  return false;
}

function interactPerson(person) {
  const place = places.find(candidate => candidate.id === person.placeId);
  if (!businessStatus(place).open) {
    say(person, `The counter is closed right now. Listed hours: ${place.hours}.`);
    return false;
  }
  if (!person.offer) {
    const index = Math.floor(elapsed / 6) % person.lines.length;
    say(person, person.lines[index]);
    return true;
  }
  return buy(person, person.offer);
}

function buy(person, offer) {
  const state = context?.getState?.();
  if (!state || typeof context.changeCash !== 'function') return false;
  if (!Number.isFinite(state.cash) || state.cash < offer.price) {
    say(person, `That is $${offer.price}. No worries if you are just browsing.`);
    AudioSFX.play('warning');
    return false;
  }
  context.changeCash(-offer.price);
  state.inventory = state.inventory || {};
  state.inventory[offer.item] = (state.inventory[offer.item] || 0) + 1;
  AudioSFX.play('cash');
  say(person, offer.item === 'tobacco'
    ? 'Thanks. Fictional sale, no real brand. Tobacco is addictive; there is no smoking mechanic here.'
    : 'Thanks. Careful with the lid; it has ambitions of independence.');
  return true;
}

function recover(place) {
  const state = context?.getState?.();
  const service = place.service;
  if (!state || typeof context.changeCash !== 'function') return false;
  if (!Number.isFinite(state.cash) || state.cash < service.price) {
    context?.notify?.(`Fictional recovery costs $${service.price}. No medical advice is being sold.`);
    return false;
  }
  if (!Player.stats || !Number.isFinite(Player.stats.health)) return false;
  if (Player.stats.health >= 100) {
    context?.notify?.('Health is already full. The pharmacy saved you five dollars.');
    return false;
  }
  context.changeCash(-service.price);
  Player.stats.health = Math.min(100, Player.stats.health + service.healing);
  state.slow = 0;
  AudioSFX.play('success');
  context?.showDialogue?.('MORGAN', `Fictional recovery +${service.healing} HP. Actual emergencies need actual emergency services.`, null, 1);
  return true;
}

// U-030: this block's zone status — the wired feed's live
// record for the native_block zone, or the standing derivation
// when no feed is wired (flagged `standing` on the record).
function zoneStatus() {
  const zone = zoneById('native_block');
  if (!zone) return null;
  return zoneFeed ? zoneFeed.statusFor(zone.id) : deriveStandingStatus(zone);
}

// U-030: world-space presence pips for the block — one faction
// marker (glyph-shape, WO-X04 coding) per faction whose
// presence is not absent, in a centred row under the zone's
// centroid label. Pure derivation from zoneStatus(); draw()
// renders exactly this list.
function zonePips() {
  const status = zoneStatus();
  const zone = zoneById('native_block');
  if (!status || !zone) return [];
  const present = FACTION_IDS.filter(faction => {
    const level = status.presence[faction]?.level;
    return level && level !== 'absent';
  });
  return present.map((faction, i) => ({
    faction,
    level: status.presence[faction].level,
    x: Math.round(zone.centroid.x + (i - (present.length - 1) / 2) * 16),
    y: Math.round(zone.centroid.y + 16),
  }));
}

function setZoneFeed(feed) {
  zoneFeed = feed || null;
  return zoneFeed;
}

function draw(ctx) {
  if (!ctx) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // U-026: the Native Block's own corner-zone boundary under its places.
  const nativeZone = zoneById('native_block');
  if (nativeZone) drawZone(ctx, nativeZone);
  for (const place of places) drawPlace(ctx, place);
  for (const person of people) drawPerson(ctx, person);
  // U-030: presence pips under the zone label — who holds this
  // ground right now, in faction shapes, never colour-only.
  for (const pip of zonePips()) drawFactionMarker(ctx, pip.faction, pip.x, pip.y, 10);
  ctx.restore();
}

function drawPlace(ctx, place) {
  const width = place.kind === 'pharmacy' ? 48 : 38;
  ctx.fillStyle = 'rgba(15,15,29,0.35)';
  ctx.fillRect(Math.round(place.x - width / 2 + 3), Math.round(place.y - 10), width, 19);
  ctx.fillStyle = '#302b43';
  ctx.fillRect(Math.round(place.x - width / 2), Math.round(place.y - 14), width, 19);
  ctx.fillStyle = place.color;
  for (let x = -width / 2; x < width / 2; x += 8) {
    ctx.fillRect(Math.round(place.x + x), Math.round(place.y - 15), 5, 5);
  }
  ctx.fillStyle = '#171426';
  ctx.fillRect(Math.round(place.x - 5), Math.round(place.y - 7), 10, 12);
  if (place.kind === 'pharmacy') {
    ctx.fillStyle = '#f1f0d8';
    ctx.fillRect(Math.round(place.x + 13), Math.round(place.y - 10), 3, 10);
    ctx.fillRect(Math.round(place.x + 9), Math.round(place.y - 6), 11, 3);
  }
  label(ctx, place.name.toUpperCase(), place.x, place.y - 23, place.color);
}

function drawPerson(ctx, person) {
  const bob = Math.sin(person.phase * 2) > 0.8 ? 1 : 0;
  const x = Math.round(person.x);
  const y = Math.round(person.y - bob);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x - 8, y + 8, 16, 4);
  ctx.fillStyle = person.color;
  ctx.fillRect(x - 6, y - 5, 12, 14);
  ctx.fillStyle = '#d9a066';
  ctx.fillRect(x - 5, y - 13, 10, 8);
  ctx.fillStyle = '#302b43';
  ctx.fillRect(x - 5, y - 15, 10, 3);
  ctx.fillStyle = '#171426';
  ctx.fillRect(x - 5, y + 9, 4, 3);
  ctx.fillRect(x + 2, y + 9, 4, 3);
  label(ctx, person.name.toUpperCase(), x, y - 21, '#f1f0d8');
}

function label(ctx, text, x, y, color) {
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#171426';
  ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, Math.round(x), Math.round(y));
}

function getDebug() {
  return {
    data: DATA, places, people,
    vendors: people.filter(person => person.offer),
    elapsed,
    zone: zoneById('native_block'),
    zoneStatus: zoneStatus(),
    zonePips: zonePips(),
  };
}

export const NativeBlock = {
  init,
  update,
  nearestTarget,
  prompt,
  interact,
  businessStatus,
  draw,
  getDebug,
  setZoneFeed,
  zoneStatus,
  zonePips,
};
