import { Map } from './map.js';
import { Player } from './player.js';

const DATA_URL = 'data/sros.json';
const INTERACT_RANGE = 70;
const DEFAULT_ROTATIONS = [
  { id: 'morning', label: 'MORNING STOOP', startHour: 6, endHour: 14 },
  { id: 'evening', label: 'EVENING STOOP', startHour: 14, endHour: 22 },
  { id: 'night', label: 'NIGHT STOOP', startHour: 22, endHour: 6 },
];
const OFFSETS = [-42, 42, -70, 70];

let context = null;
let data = null;
let sites = [];
let residents = [];
let hour = 7;
let rotation = DEFAULT_ROTATIONS[0];
let status = { ready: false, error: null, loaded: 0, available: 0 };

function normalizeHour(value) {
  return ((Number(value) % 24) + 24) % 24;
}

function getRotationAtHour(value) {
  const normalized = normalizeHour(Number.isFinite(Number(value)) ? Number(value) : 7);
  const rotations = data?.schedule?.rotations || DEFAULT_ROTATIONS;
  return rotations.find(entry => {
    const start = normalizeHour(entry.startHour);
    const end = normalizeHour(entry.endHour);
    return start <= end ? normalized >= start && normalized < end : normalized >= start || normalized < end;
  }) || rotations[0];
}

function validateData(candidate) {
  if (!candidate || candidate.schemaVersion !== 1 || !Array.isArray(candidate.sites)) throw new Error('Invalid SRO data schema');
  if (!Array.isArray(candidate.schedule?.rotations) || candidate.schedule.rotations.length !== 3) throw new Error('SRO schedule must define three rotations');
  const rotationIds = new Set(candidate.schedule.rotations.map(entry => entry.id));
  const verified = candidate.sites.filter(site => site.locationVerification?.verified === true);
  if (verified.length < 6) throw new Error('At least six verified SRO locations are required');
  const siteIds = new Set();
  const residentIds = new Set();
  for (const site of candidate.sites) {
    if (!site.id || siteIds.has(site.id) || !site.name || !site.address) throw new Error('SRO site IDs must be unique and labeled');
    siteIds.add(site.id);
    if (!Number.isInteger(site.locationVerification?.osmId)) throw new Error(`${site.id} lacks an OSM footprint ID`);
    if (!Array.isArray(site.unverified) || typeof site.operationVerification?.verified !== 'boolean') throw new Error(`${site.id} lacks verification flags`);
    if (!Array.isArray(site.cast) || site.cast.length < 4) throw new Error(`${site.id} needs four rotating residents`);
    for (const resident of site.cast) {
      if (!resident.id || residentIds.has(resident.id) || !resident.name || !Array.isArray(resident.lines) || resident.lines.length === 0) throw new Error(`${site.id} has an invalid resident`);
      residentIds.add(resident.id);
      if (!resident.shifts?.length || resident.shifts.some(shift => !rotationIds.has(shift))) throw new Error(`${resident.id} has an invalid shift`);
    }
    for (const shift of rotationIds) {
      if (site.cast.filter(resident => resident.shifts.includes(shift)).length < 2) throw new Error(`${site.id} lacks two residents for ${shift}`);
    }
  }
  return candidate;
}

function entranceFor(site) {
  const building = Map.buildings?.find(item => Number(item.id) === Number(site.locationVerification.osmId));
  if (!building) return null;
  const center = building.center;
  const candidates = [];
  for (const road of Map.streets || []) {
    if (Math.abs(center.y - road.centerY) > 260) continue;
    const side = center.y >= road.centerY ? 1 : -1;
    const y = road.centerY + side * (road.height / 2 + 20);
    candidates.push({ x: center.x, y, distance: Math.abs(center.y - y) });
  }
  for (const road of Map.crossStreets || []) {
    if (Math.abs(center.x - road.centerX) > 260) continue;
    const side = center.x >= road.centerX ? 1 : -1;
    const x = road.centerX + side * (road.width / 2 + 20);
    candidates.push({ x, y: center.y, distance: Math.abs(center.x - x) });
  }
  candidates.sort((a, b) => a.distance - b.distance);
  return candidates[0] || { x: center.x, y: center.y, distance: 0 };
}

function applyData(candidate) {
  data = validateData(candidate);
  hour = normalizeHour(data.schedule.defaultStartHour ?? 7);
  sites = data.sites.map(site => {
    const entrance = entranceFor(site);
    const unverified = [...site.unverified];
    if (!entrance) unverified.push('Runtime map footprint was not found');
    return {
      ...site,
      x: entrance?.x ?? null,
      y: entrance?.y ?? null,
      available: Boolean(entrance),
      unverified,
      positionModel: 'Nearest sidewalk to OSM footprint center; not a surveyed entrance',
    };
  });
  residents = sites.flatMap(site => site.cast.map((resident, index) => ({
    ...resident,
    siteId: site.id,
    siteName: site.name,
    x: site.x === null ? null : site.x + OFFSETS[index],
    y: site.y === null ? null : site.y + (index % 2 === 0 ? -10 : 10),
    active: false,
    phase: index * 1.7,
    lineIndex: 0,
  })));
  status = {
    ready: true,
    error: null,
    loaded: sites.length,
    available: sites.filter(site => site.available).length,
  };
  setHour(hour);
  return status;
}

async function load(dataUrl = DATA_URL, suppliedData = null) {
  status = { ready: false, error: null, loaded: 0, available: 0 };
  try {
    let candidate = suppliedData;
    if (!candidate) {
      const response = await fetch(dataUrl);
      if (!response.ok) throw new Error(`SRO data HTTP ${response.status}`);
      candidate = await response.json();
    }
    return applyData(candidate);
  } catch (error) {
    data = null;
    sites = [];
    residents = [];
    status = { ready: false, error: error.message, loaded: 0, available: 0 };
    context?.notify?.('SRO neighbor data unavailable; the rest of the block remains playable.');
    return status;
  }
}

function init(entityContext = {}, options = {}) {
  context = entityContext;
  return load(options.dataUrl || DATA_URL, options.data || null);
}

function setHour(value) {
  hour = normalizeHour(value);
  rotation = getRotationAtHour(hour);
  for (const resident of residents) {
    const site = sites.find(item => item.id === resident.siteId);
    resident.active = Boolean(site?.available && resident.shifts.includes(rotation.id));
  }
  if (interior) refreshInteriorPresence();
  return rotation;
}

function update(dt, game = null) {
  if (!status.ready || game?.paused) return;
  const nextHour = Number.isFinite(game?.hour)
    ? game.hour
    : hour + Math.max(0, Number(dt) || 0) / (data.schedule.secondsPerGameHour || 45);
  const previousRotation = rotation.id;
  setHour(nextHour);
  if (rotation.id !== previousRotation) {
    for (const resident of residents) resident.phase = 0;
  }
  for (const resident of residents) resident.phase += Math.max(0, Number(dt) || 0);
}

// --- INTERIORS (Closure Lane D, Unit 3a) ------------------
// The module shipped as a stoop: entrances, rotating casts,
// a housing note. The interior is the same data walked
// through the door. What the data honestly supports: one
// room per cast resident (the cast IS the building's
// population), numbered in cast order, with presence read
// off the same rotation rule the stoop uses — a resident
// is IN when their shift covers the hour, OUT otherwise.
// What the data does NOT carry, named rather than invented:
// no floor plans, no room layouts, no interior collision,
// no per-room contents — data/sros.json holds sites, casts,
// lines and shifts, nothing spatial inside the walls. The
// interior below is therefore a corridor view DERIVED from
// the cast, and says so on its face.
let interior = null;

function refreshInteriorPresence() {
  if (!interior) return;
  // (A plain object, not a Map: this module imports the
  // game's Map module under that name.)
  const byId = Object.create(null);
  for (const resident of residents) byId[resident.id] = resident;
  for (const room of interior.rooms) {
    const resident = byId[room.residentId];
    room.present = Boolean(resident?.active);
    room.line = resident?.lines?.[resident.lineIndex % resident.lines.length] || room.line;
  }
}

function enterInterior(siteId) {
  if (!status.ready) return { ok: false, reason: 'no-data' };
  const site = sites.find(item => item.id === siteId);
  if (!site) return { ok: false, reason: 'unknown-site' };
  if (!site.available) return { ok: false, reason: 'no-entrance' };
  const cast = residents.filter(resident => resident.siteId === site.id);
  interior = {
    siteId: site.id,
    name: site.name,
    address: site.address,
    operationVerified: site.operationVerification.verified,
    operationStatus: site.operationVerification.status,
    rooms: cast.map((resident, index) => ({
      n: index + 1,
      residentId: resident.id,
      name: resident.name,
      color: resident.color,
      present: Boolean(resident.active),
      line: resident.lines[0] || '',
    })),
  };
  return { ok: true, interior: interiorState() };
}

function exitInterior() {
  const was = interior;
  interior = null;
  return was;
}

function interiorActive() {
  return interior !== null;
}

function interiorState() {
  if (!interior) return null;
  return {
    ...interior,
    rotation: rotation.id,
    rotationLabel: rotation.label,
    presentCount: interior.rooms.filter(room => room.present).length,
  };
}

// Screen-space corridor view. Rooms are doors on a
// corridor, derived from the cast (see the header note):
// a lit door is a resident whose shift covers the hour.
function drawInterior(ctx, view = {}) {
  if (!interior) return;
  const width = view.width || ctx.canvas.width;
  const height = view.height || ctx.canvas.height;
  ctx.save();
  ctx.fillStyle = '#0d0b16';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e0f780';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`${interior.name.toUpperCase()} — INSIDE`, 24, 40);
  ctx.fillStyle = '#f1f0d8';
  ctx.font = '12px monospace';
  ctx.fillText(`${interior.address} · ${rotation.label} · ${interiorState().presentCount} of ${interior.rooms.length} home`, 24, 62);
  ctx.fillStyle = '#aeb6b3';
  ctx.fillText('Rooms are the cast, one door each — the data carries no floor plan, so none is invented.', 24, 80);
  const cols = Math.min(4, Math.max(1, interior.rooms.length));
  const cellW = Math.min(190, (width - 48) / cols);
  const cellH = 108;
  interior.rooms.forEach((room, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = 24 + col * cellW;
    const y = 104 + row * (cellH + 14);
    ctx.fillStyle = room.present ? '#2a2438' : '#171426';
    ctx.fillRect(x, y, cellW - 12, cellH);
    ctx.strokeStyle = room.present ? (room.color || '#e927a9') : '#3a3548';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, cellW - 14, cellH - 2);
    ctx.fillStyle = '#f5e84a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`ROOM ${room.n}`, x + 10, y + 20);
    ctx.fillStyle = room.present ? '#f1f0d8' : '#77717b';
    ctx.fillText(room.name, x + 10, y + 38);
    ctx.fillStyle = room.present ? '#e0f780' : '#77717b';
    ctx.font = '11px monospace';
    ctx.fillText(room.present ? 'IN' : 'OUT', x + 10, y + 56);
    if (room.present) {
      ctx.fillStyle = room.color || '#e927a9';
      ctx.fillRect(x + 12, y + 66, 10, 14);
      ctx.fillStyle = '#d9a066';
      ctx.fillRect(x + 13, y + 59, 8, 7);
    }
  });
  const presentLines = interior.rooms.filter(room => room.present).slice(0, 2);
  ctx.font = '12px monospace';
  presentLines.forEach((room, index) => {
    ctx.fillStyle = '#f1f0d8';
    ctx.fillText(`${room.name}: ${room.line}`, 24, height - 64 + index * 18);
  });
  ctx.fillStyle = '#e0f780';
  ctx.fillText(interior.operationVerified
    ? `Operator-listed housing · ${interior.operationStatus} · E step back out`
    : `CURRENT OPERATION UNVERIFIED · E step back out`, 24, height - 24);
  ctx.restore();
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function nearestTarget() {
  if (!status.ready) return null;
  const targets = [];
  for (const resident of residents) {
    if (resident.active) targets.push({ type: 'sro-resident', ref: resident, distance: distance(Player, resident) });
  }
  for (const site of sites) {
    if (site.available) targets.push({ type: 'sro', ref: site, distance: distance(Player, site) });
  }
  return targets.filter(target => target.distance <= INTERACT_RANGE).sort((a, b) => a.distance - b.distance)[0] || null;
}

function prompt(target) {
  if (!target) return '';
  if (target.type === 'sro-resident') return `E talk to ${target.ref.name} · fictional ${rotation.label.toLowerCase()}`;
  if (target.type === 'sro') {
    const operation = target.ref.operationVerification.verified ? 'operator-listed housing' : 'operation unverified';
    return `E housing note · ${target.ref.name} · ${operation}`;
  }
  return '';
}

function say(name, line) {
  if (context?.showDialogue) context.showDialogue(name, line, null, 1);
  else context?.notify?.(`${name}: ${line}`);
}

function interact(target) {
  if (!target) return false;
  if (target.type === 'sro-resident') {
    const resident = target.ref;
    if (!resident.active) return false;
    const line = resident.lines[resident.lineIndex % resident.lines.length];
    resident.lineIndex += 1;
    say(resident.name, `${line} [Fictional resident · ${resident.siteName}]`);
    return true;
  }
  if (target.type === 'sro') {
    const site = target.ref;
    const operation = site.operationVerification.verified
      ? site.operationVerification.status
      : `UNVERIFIED: ${site.operationVerification.status}`;
    say(site.name.toUpperCase(), `${site.address}. ${operation}. Location: bundled OSM footprint. Fictional characters only; not a live availability or intake directory.`);
    return true;
  }
  return false;
}

function label(ctx, text, x, y, color = '#f1f0d8') {
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#171426';
  ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, Math.round(x), Math.round(y));
}

function draw(ctx) {
  if (!status.ready) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (const site of sites) {
    if (!site.available) continue;
    ctx.fillStyle = '#171426';
    ctx.fillRect(Math.round(site.x - 13), Math.round(site.y - 10), 26, 20);
    ctx.fillStyle = site.operationVerification.verified ? '#e927a9' : '#77717b';
    ctx.fillRect(Math.round(site.x - 11), Math.round(site.y - 8), 22, 4);
    ctx.fillStyle = '#f5e84a';
    ctx.fillRect(Math.round(site.x - 2), Math.round(site.y + 2), 3, 3);
    label(ctx, `${site.operationVerification.verified ? 'SRO' : 'SRO?'} · ${site.name.toUpperCase()}`, site.x, site.y - 17, site.operationVerification.verified ? '#f1f0d8' : '#f5e84a');
  }
  for (const resident of residents) {
    if (!resident.active) continue;
    const bob = Math.sin(resident.phase * 2.4) > 0.65 ? -1 : 0;
    const x = Math.round(resident.x);
    const y = Math.round(resident.y + bob);
    ctx.fillStyle = resident.color;
    ctx.fillRect(x - 5, y - 8, 10, 14);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(x - 4, y - 15, 8, 7);
    ctx.fillStyle = '#171426';
    ctx.fillRect(x - 2, y - 13, 1, 1);
    ctx.fillRect(x + 2, y - 13, 1, 1);
    label(ctx, resident.name, x, y - 21, resident.color);
  }
  ctx.restore();
}

function drawOverlay(ctx) {
  if (!status.ready) return;
  const nearby = sites.filter(site => site.available && distance(Player, site) < 190).sort((a, b) => distance(Player, a) - distance(Player, b))[0];
  if (!nearby) return;
  const width = Math.min(420, ctx.canvas.width - 24);
  const x = 12;
  const y = ctx.canvas.height - 72;
  ctx.save();
  ctx.fillStyle = 'rgba(23,20,38,0.9)';
  ctx.fillRect(x, y, width, 58);
  ctx.strokeStyle = nearby.operationVerification.verified ? '#e927a9' : '#f5e84a';
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, 57);
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#e0f780';
  ctx.fillText(`${nearby.name.toUpperCase()} · ${rotation.label}`, x + 10, y + 19);
  ctx.fillStyle = '#f1f0d8';
  ctx.fillText(nearby.operationVerification.verified ? 'Operator-listed housing · fictional cast' : 'CURRENT OPERATION UNVERIFIED · fictional cast', x + 10, y + 39);
  ctx.restore();
}

function getDebug() {
  return {
    sites,
    residents,
    activeResidents: residents.filter(resident => resident.active),
    schedule: data?.schedule || null,
    status: { ...status },
    hour,
    rotation,
    fictionNotice: data?.fictionNotice || null,
    sourceNotice: data?.sourceNotice || null,
    setHour,
  };
}

export const SROS = {
  init, load, update, setHour, getRotationAtHour, nearestTarget, prompt, interact, draw, drawWorld: draw, drawOverlay, getDebug,
  enterInterior, exitInterior, interiorActive, interiorState, drawInterior,
};
