// Owns HUD updates, prompts, and menus.

import { CONFIG } from './config.js';
import { Input, INPUT_DIALS } from './input.js';
import { Map } from './map.js';

const DEFAULT_WIDTH = 960;
const DEFAULT_HEIGHT = 540;
const HUD_HEIGHT = 66;
const HUD_PADDING = 10;
const MINIMAP_WIDTH = 176;
const MINIMAP_HEIGHT = 116;
const MINIMAP_MARGIN = 12;
const PANEL_WIDTH = 570;
const PANEL_HEIGHT = 330;
const PROMPT_BOTTOM = 24;
const STAT_BAR_WIDTH = 72;
const STAT_BAR_HEIGHT = 6;
const REP_FACTIONS = ['rock', 'down', 'side'];
const FONT_FAMILY = 'monospace';

// DIALOGUE: hud.cash
const CASH_LABEL = 'CASH';
// DIALOGUE: hud.product
const PRODUCT_LABEL = 'PRODUCT';
// DIALOGUE: hud.health
const HEALTH_LABEL = 'HEALTH';
// DIALOGUE: hud.sanity
const SANITY_LABEL = 'SANITY';
// DIALOGUE: hud.sleep
const SLEEP_LABEL = 'SLEEP';
// DIALOGUE: hud.battery
const BATTERY_LABEL = 'BATTERY';
// DIALOGUE: hud.day
const DAY_LABEL = 'DAY';
// DIALOGUE: hud.globalRep
const GLOBAL_REP_LABEL = 'GLOBAL REP';
// DIALOGUE: hud.rockRep
const ROCK_REP_LABEL = 'ROCK';
// DIALOGUE: hud.downRep
const DOWN_REP_LABEL = 'DOWN';
// DIALOGUE: hud.sideRep
const SIDE_REP_LABEL = 'SIDE';
// DIALOGUE: hud.zoneUnknown
const UNKNOWN_ZONE = 'THE BLOCK';
// DIALOGUE: prompt.default
const DEFAULT_PROMPT = 'WASD move · E interact · Space action · Shift sprint · J journal · Esc pause';
// DIALOGUE: menu.title
const GAME_TITLE = 'EAST VAN: CASH MONEY & CHAOS';
// DIALOGUE: menu.subtitle
const GAME_SUBTITLE = 'The dirty side of the SkyTrain. Everybody owes somebody $40.';
// DIALOGUE: menu.start
const START_PROMPT = 'Press ACTION to start.';
// DIALOGUE: menu.selectTitle
const SELECT_TITLE = 'CHOOSE YOUR RUNNER';
// DIALOGUE: menu.selectBody
const SELECT_BODY = 'Your look changes. Your word is still everything.';
// DIALOGUE: menu.selectAction
const SELECT_ACTION = 'Press ACTION to step onto the block.';
// DIALOGUE: menu.journalTitle
const JOURNAL_TITLE = 'STREET JOURNAL';
// DIALOGUE: menu.journalEmpty
const JOURNAL_EMPTY = 'No handoffs recorded yet.';
// DIALOGUE: menu.close
const CLOSE_PROMPT = 'J or E to close.';

const COLORS = {
  shade: 'rgba(7, 10, 14, 0.88)',
  panel: '#141b22',
  panelEdge: '#5d6a70',
  text: '#f0ead8',
  muted: '#aeb6b3',
  cash: '#f2c14e',
  product: '#d9b8e6',
  good: '#72c98b',
  warn: '#e5a84b',
  bad: '#df6b5f',
  road: '#4c5659',
  block: '#252e34',
  player: '#f4df69',
  stall: '#dc8354',
};

// --- accessibility foundations (WO-X04) ---------------------------
// Text scaling is a dial (G3): every font this module sets goes
// through font(), which scales the shipped px size by the dial.
export const A11Y_DIALS = {
  textScale: 1,       // dial: HUD text scale (1 = shipped sizes)
  textScaleMin: 0.8,  // dial: clamp floor for the scale
  textScaleMax: 1.6,  // dial: clamp ceiling for the scale
  // One touch-target dial for the client, owned by input.js.
  touchTargetMinPx: INPUT_DIALS.touchTargetMinPx,
};

const a11y = { ...A11Y_DIALS };

export function setTextScale(value) {
  const v = Number.isFinite(value) ? value : A11Y_DIALS.textScale;
  a11y.textScale = Math.max(a11y.textScaleMin, Math.min(a11y.textScaleMax, v));
  return a11y.textScale;
}

export function getTextScale() {
  return a11y.textScale;
}

export function scaledFontPx(px, scale = a11y.textScale) {
  return Math.max(1, Math.round(px * scale));
}

function font(px, bold = false) {
  return `${bold ? 'bold ' : ''}${scaledFontPx(px)}px ${FONT_FAMILY}`;
}

// Colour-blind-safe faction coding (WO-X04): a faction is NEVER
// carried by colour alone. Every faction pairs its colour (the
// Okabe–Ito colourblind-safe palette) with a distinct glyph for
// text and a distinct shape for canvas markers, so the coding
// survives every common colour-vision deficiency — and greyscale.
export const FACTION_CODING = {
  // jam product tribes (the HUD rep row)
  rock: { label: ROCK_REP_LABEL, glyph: '▲', shape: 'triangle-up', color: '#e69f00' },
  down: { label: DOWN_REP_LABEL, glyph: '▼', shape: 'triangle-down', color: '#0072b2' },
  side: { label: SIDE_REP_LABEL, glyph: '●', shape: 'circle', color: '#009e73' },
  // spec §3.3 factions (systems/factions.js FACTION_IDS)
  DEALERS: { label: 'DEALERS', glyph: '◆', shape: 'diamond', color: '#f0e442' },
  OUTREACH: { label: 'OUTREACH', glyph: '✚', shape: 'cross', color: '#56b4e9' },
  SECURITY: { label: 'SECURITY', glyph: '■', shape: 'square', color: '#d55e00' },
  LAW: { label: 'LAW', glyph: '★', shape: 'star', color: '#cc79a7' },
};

export function factionCoding(id) {
  return FACTION_CODING[id] || null;
}

// Text form of a faction: glyph + label, always both.
export function factionTag(id) {
  const coding = FACTION_CODING[id];
  return coding ? `${coding.glyph} ${coding.label}` : String(id);
}

// Canvas form of a faction: its shape, filled in its colour.
// Returns false (and draws nothing) for an unknown faction.
export function drawFactionMarker(ctx, id, x, y, size = 10) {
  const coding = FACTION_CODING[id];
  if (!coding || !ctx) return false;
  const h = size / 2;
  ctx.save();
  ctx.fillStyle = coding.color;
  ctx.beginPath();
  switch (coding.shape) {
    case 'triangle-up':
      ctx.moveTo(x, y - h); ctx.lineTo(x + h, y + h); ctx.lineTo(x - h, y + h);
      break;
    case 'triangle-down':
      ctx.moveTo(x, y + h); ctx.lineTo(x + h, y - h); ctx.lineTo(x - h, y - h);
      break;
    case 'circle':
      ctx.arc(x, y, h, 0, Math.PI * 2);
      break;
    case 'diamond':
      ctx.moveTo(x, y - h); ctx.lineTo(x + h, y); ctx.lineTo(x, y + h); ctx.lineTo(x - h, y);
      break;
    case 'square':
      ctx.rect(x - h, y - h, size, size);
      break;
    case 'cross': {
      const t = size / 6;
      ctx.rect(x - t, y - h, t * 2, size);
      ctx.rect(x - h, y - t, size, t * 2);
      break;
    }
    case 'star': {
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? h : h * 0.45;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const px = x + r * Math.cos(a);
        const py = y + r * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      break;
    }
    default:
      ctx.restore();
      return false;
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  return true;
}

let canvas = null;
let context = null;
let input = Input;
let cityMap = Map;
let economy = null;
let trust = null;
let daySystem = null;
let latestState = {};
let activeMenu = null;
let promptText = '';
let lastHUD = null;

function finite(value, fallback = 0) {
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function resolveContext() {
  if (context) return context;
  if (!canvas && typeof document !== 'undefined') canvas = document.getElementById('game');
  if (canvas && typeof canvas.getContext === 'function') context = canvas.getContext('2d');
  return context;
}

function playerFrom(state) {
  return state.player || {};
}

function statsFrom(state) {
  return playerFrom(state).stats || state.stats || {};
}

function moneyFrom(state) {
  return finite(state.cash, finite(economy?.cash, CONFIG.ECONOMY.startCash));
}

function productFrom(state) {
  return finite(state.product, finite(economy?.product, CONFIG.ECONOMY.startProduct));
}

function hourFrom(state) {
  return finite(state.hour, finite(daySystem?.hour, CONFIG.DAY.startHour));
}

function dayFrom(state) {
  return Math.max(1, Math.floor(finite(state.day, finite(daySystem?.day, 1))));
}

function repFrom(state, faction) {
  const supplied = state.rep?.[faction] ?? state.reputation?.[faction];
  return finite(supplied, trust?.getRep?.(faction) ?? 0);
}

function globalRepFrom(state) {
  return finite(state.globalRep, trust?.getGlobal?.() ?? 0);
}

function formatHour(hour) {
  const wrapped = ((hour % 24) + 24) % 24;
  const hours = Math.floor(wrapped);
  const minutes = Math.floor((wrapped - hours) * 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function drawText(ctx, text, x, y, color = COLORS.text, align = 'left') {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(String(text), x, y);
}

function drawStat(ctx, label, value, x, y) {
  const normalized = clamp(finite(value, 0), 0, 100);
  drawText(ctx, label, x, y, COLORS.muted);
  ctx.fillStyle = '#303a40';
  ctx.fillRect(x, y + 5, STAT_BAR_WIDTH, STAT_BAR_HEIGHT);
  ctx.fillStyle = normalized <= 25 ? COLORS.bad : normalized <= 50 ? COLORS.warn : COLORS.good;
  ctx.fillRect(x, y + 5, STAT_BAR_WIDTH * normalized / 100, STAT_BAR_HEIGHT);
  drawText(ctx, Math.ceil(normalized), x + STAT_BAR_WIDTH - 2, y, COLORS.text, 'right');
}

function buildHUD(state) {
  const stats = statsFrom(state);
  return {
    cash: moneyFrom(state),
    product: productFrom(state),
    health: finite(stats.health, CONFIG.PLAYER.health),
    sanity: finite(stats.sanity, CONFIG.PLAYER.sanity),
    sleep: finite(stats.sleep, CONFIG.PLAYER.sleep),
    battery: finite(stats.battery, CONFIG.PLAYER.battery),
    day: dayFrom(state),
    clock: formatHour(hourFrom(state)),
    globalRep: globalRepFrom(state),
    rock: repFrom(state, 'rock'),
    down: repFrom(state, 'down'),
    side: repFrom(state, 'side'),
  };
}

function drawHUD(ctx, state, width) {
  const hud = buildHUD(state);
  lastHUD = hud;
  ctx.fillStyle = COLORS.shade;
  ctx.fillRect(0, 0, width, HUD_HEIGHT);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, HUD_HEIGHT - 2, width, 2);

  ctx.font = font(13, true);
  drawText(ctx, `${CASH_LABEL} $${Math.floor(hud.cash)}`, HUD_PADDING, 18, COLORS.cash);
  drawText(ctx, `${PRODUCT_LABEL} ${Math.floor(hud.product)}/${CONFIG.ECONOMY.productCap}`, 133, 18, COLORS.product);
  drawText(ctx, `${DAY_LABEL} ${hud.day}  ${hud.clock}`, 300, 18);
  drawText(ctx, `${GLOBAL_REP_LABEL} ${Math.floor(hud.globalRep)}`, width - HUD_PADDING, 18, COLORS.good, 'right');

  ctx.font = font(10);
  const statGap = Math.max(79, (width - 360) / 4);
  drawStat(ctx, HEALTH_LABEL, hud.health, HUD_PADDING, 39);
  drawStat(ctx, SANITY_LABEL, hud.sanity, HUD_PADDING + statGap, 39);
  drawStat(ctx, SLEEP_LABEL, hud.sleep, HUD_PADDING + statGap * 2, 39);
  drawStat(ctx, BATTERY_LABEL, hud.battery, HUD_PADDING + statGap * 3, 39);

  // Faction rep is glyph + colour + label, never colour-only (WO-X04).
  const repX = width - 222;
  drawText(ctx, `${factionTag('rock')} ${Math.floor(hud.rock)}`, repX, 42, FACTION_CODING.rock.color);
  drawText(ctx, `${factionTag('down')} ${Math.floor(hud.down)}`, repX + 73, 42, FACTION_CODING.down.color);
  drawText(ctx, `${factionTag('side')} ${Math.floor(hud.side)}`, repX + 146, 42, FACTION_CODING.side.color);
}

function drawMinimap(ctx, state, width) {
  if (!cityMap) return;
  const player = playerFrom(state);
  const mapWidth = finite(cityMap.width, DEFAULT_WIDTH);
  const mapHeight = finite(cityMap.height, DEFAULT_HEIGHT);
  const x = width - MINIMAP_WIDTH - MINIMAP_MARGIN;
  const y = HUD_HEIGHT + MINIMAP_MARGIN;
  const innerX = x + 7;
  const innerY = y + 18;
  const innerWidth = MINIMAP_WIDTH - 14;
  const innerHeight = MINIMAP_HEIGHT - 38;
  const scale = Math.min(innerWidth / mapWidth, innerHeight / mapHeight);
  const offsetX = innerX + (innerWidth - mapWidth * scale) / 2;
  const offsetY = innerY + (innerHeight - mapHeight * scale) / 2;

  ctx.fillStyle = COLORS.shade;
  ctx.fillRect(x, y, MINIMAP_WIDTH, MINIMAP_HEIGHT);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.strokeRect(x + 0.5, y + 0.5, MINIMAP_WIDTH - 1, MINIMAP_HEIGHT - 1);
  ctx.fillStyle = COLORS.block;
  ctx.fillRect(offsetX, offsetY, mapWidth * scale, mapHeight * scale);

  ctx.fillStyle = COLORS.road;
  for (const street of cityMap.streets || []) {
    ctx.fillRect(
      offsetX + street.x * scale,
      offsetY + street.y * scale,
      Math.max(1, street.width * scale),
      Math.max(1, street.height * scale),
    );
  }
  for (const street of cityMap.crossStreets || []) {
    ctx.fillRect(
      offsetX + street.x * scale,
      offsetY + street.y * scale,
      Math.max(1, street.width * scale),
      Math.max(1, street.height * scale),
    );
  }

  const stall = economy?.stall;
  if (stall && Number.isFinite(stall.x) && Number.isFinite(stall.y)) {
    ctx.fillStyle = COLORS.stall;
    ctx.fillRect(offsetX + stall.x * scale - 2, offsetY + stall.y * scale - 2, 4, 4);
  }
  if (Number.isFinite(player.x) && Number.isFinite(player.y)) {
    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.arc(offsetX + player.x * scale, offsetY + player.y * scale, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  let zone = UNKNOWN_ZONE;
  if (typeof cityMap.getZone === 'function' && Number.isFinite(player.x) && Number.isFinite(player.y)) {
    zone = cityMap.getZone(player.x, player.y);
  }
  ctx.font = font(10);
  drawText(ctx, zone, x + MINIMAP_WIDTH / 2, y + MINIMAP_HEIGHT - 9, COLORS.text, 'center');
}

function drawPrompt(ctx, width, height) {
  const text = promptText || DEFAULT_PROMPT;
  if (!text) return;
  ctx.font = font(12, true);
  const measured = typeof ctx.measureText === 'function' ? ctx.measureText(text).width : text.length * 8;
  const boxWidth = Math.min(width - 24, measured + 30);
  const x = (width - boxWidth) / 2;
  const y = height - PROMPT_BOTTOM - 28;
  ctx.fillStyle = COLORS.shade;
  ctx.fillRect(x, y, boxWidth, 30);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.strokeRect(x + 0.5, y + 0.5, boxWidth - 1, 29);
  drawText(ctx, text, width / 2, y + 20, COLORS.text, 'center');
}

function drawPanel(ctx, width, height, title) {
  const x = (width - PANEL_WIDTH) / 2;
  const y = (height - PANEL_HEIGHT) / 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(x, y, PANEL_WIDTH, PANEL_HEIGHT);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, PANEL_WIDTH - 2, PANEL_HEIGHT - 2);
  ctx.font = font(24, true);
  drawText(ctx, title, width / 2, y + 52, COLORS.text, 'center');
  return { x, y };
}

function drawMenu(ctx, state, width, height) {
  if (!activeMenu) return;
  if (activeMenu === 'menu') {
    const panel = drawPanel(ctx, width, height, GAME_TITLE);
    ctx.font = font(13);
    drawText(ctx, GAME_SUBTITLE, width / 2, panel.y + 115, COLORS.muted, 'center');
    ctx.font = font(15, true);
    drawText(ctx, START_PROMPT, width / 2, panel.y + 230, COLORS.cash, 'center');
    return;
  }
  if (activeMenu === 'select') {
    const panel = drawPanel(ctx, width, height, SELECT_TITLE);
    ctx.font = font(13);
    drawText(ctx, SELECT_BODY, width / 2, panel.y + 115, COLORS.muted, 'center');
    ctx.font = font(15, true);
    drawText(ctx, SELECT_ACTION, width / 2, panel.y + 230, COLORS.cash, 'center');
    return;
  }
  if (activeMenu === 'pause') {
    const panel = drawPanel(ctx, width, height, 'PAUSED — EVEN THE PIGEONS ARE WAITING');
    ctx.font = font(15, true);
    drawText(ctx, 'Esc resume · M sound · J journal', width / 2, panel.y + 145, COLORS.cash, 'center');
    drawText(ctx, 'Your poor decisions will be preserved exactly as you left them.', width / 2, panel.y + 185, COLORS.muted, 'center');
    return;
  }
  if (activeMenu === 'journal') {
    const panel = drawPanel(ctx, width, height, JOURNAL_TITLE);
    const journal = state.journal || {};
    const total = (journal.legit?.length || 0) + (journal.burns?.length || 0);
    ctx.font = font(13);
    if (total === 0) drawText(ctx, JOURNAL_EMPTY, width / 2, panel.y + 120, COLORS.muted, 'center');
    drawText(ctx, CLOSE_PROMPT, width / 2, panel.y + PANEL_HEIGHT - 32, COLORS.muted, 'center');
  }
}

/** Attach canvas, input, map, and optional Lane A service providers. */
function init(options = {}) {
  canvas = options.canvas || canvas;
  context = options.ctx || options.context || context;
  input = options.input || input;
  cityMap = options.map || cityMap;
  economy = options.economy || economy;
  trust = options.trust || trust;
  daySystem = options.daySystem || options.day || daySystem;
  if (!context) resolveContext();
  return UI;
}

/** Update keyboard-driven menu state. Main calls this once per fixed step. */
function update(dt, state = latestState) {
  latestState = state || latestState;
  if (input?.isPressed?.('journal')) {
    activeMenu = activeMenu === 'journal' ? null : 'journal';
  } else if (activeMenu === 'journal' && input?.isPressed?.('interact')) {
    activeMenu = null;
  }
  return activeMenu;
}

/** Draw all screen-space UI. setHUD also draws for compatibility with the current main loop. */
function draw(ctx, state = latestState) {
  if (!ctx) return;
  latestState = state || latestState;
  const width = finite(ctx.canvas?.width, finite(canvas?.width, DEFAULT_WIDTH));
  const height = finite(ctx.canvas?.height, finite(canvas?.height, DEFAULT_HEIGHT));
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  drawHUD(ctx, latestState, width);
  drawMinimap(ctx, latestState, width);
  drawPrompt(ctx, width, height);
  drawMenu(ctx, latestState, width, height);
  ctx.restore();
}

function setHUD(state) {
  latestState = state || {};
  draw(resolveContext(), latestState);
  return lastHUD;
}

function showPrompt(text) {
  promptText = typeof text === 'string' ? text : '';
}

function showMenu(name) {
  activeMenu = !name || name === 'play' || name === 'none' ? null : name;
  return activeMenu;
}

export const UI = {
  init,
  update,
  draw,
  setHUD,
  showPrompt,
  showMenu,
  getMenu: () => activeMenu,
  getHUD: () => lastHUD,
  // WO-X04 accessibility surface.
  setTextScale,
  getTextScale,
  scaledFontPx,
  factionTag,
  factionCoding,
  drawFactionMarker,
  getA11yDials: () => ({ ...a11y }),
};
