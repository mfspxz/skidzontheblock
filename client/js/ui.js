// Owns HUD updates, prompts, and menus.

import { CONFIG } from './config.js';
import { Input } from './input.js';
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

  ctx.font = `bold 13px ${FONT_FAMILY}`;
  drawText(ctx, `${CASH_LABEL} $${Math.floor(hud.cash)}`, HUD_PADDING, 18, COLORS.cash);
  drawText(ctx, `${PRODUCT_LABEL} ${Math.floor(hud.product)}/${CONFIG.ECONOMY.productCap}`, 133, 18, COLORS.product);
  drawText(ctx, `${DAY_LABEL} ${hud.day}  ${hud.clock}`, 300, 18);
  drawText(ctx, `${GLOBAL_REP_LABEL} ${Math.floor(hud.globalRep)}`, width - HUD_PADDING, 18, COLORS.good, 'right');

  ctx.font = `10px ${FONT_FAMILY}`;
  const statGap = Math.max(79, (width - 360) / 4);
  drawStat(ctx, HEALTH_LABEL, hud.health, HUD_PADDING, 39);
  drawStat(ctx, SANITY_LABEL, hud.sanity, HUD_PADDING + statGap, 39);
  drawStat(ctx, SLEEP_LABEL, hud.sleep, HUD_PADDING + statGap * 2, 39);
  drawStat(ctx, BATTERY_LABEL, hud.battery, HUD_PADDING + statGap * 3, 39);

  const repX = width - 222;
  drawText(ctx, `${ROCK_REP_LABEL} ${Math.floor(hud.rock)}`, repX, 42, COLORS.muted);
  drawText(ctx, `${DOWN_REP_LABEL} ${Math.floor(hud.down)}`, repX + 73, 42, COLORS.muted);
  drawText(ctx, `${SIDE_REP_LABEL} ${Math.floor(hud.side)}`, repX + 146, 42, COLORS.muted);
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
  ctx.font = `10px ${FONT_FAMILY}`;
  drawText(ctx, zone, x + MINIMAP_WIDTH / 2, y + MINIMAP_HEIGHT - 9, COLORS.text, 'center');
}

function drawPrompt(ctx, width, height) {
  const text = promptText || DEFAULT_PROMPT;
  if (!text) return;
  ctx.font = `bold 12px ${FONT_FAMILY}`;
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
  ctx.font = `bold 24px ${FONT_FAMILY}`;
  drawText(ctx, title, width / 2, y + 52, COLORS.text, 'center');
  return { x, y };
}

function drawMenu(ctx, state, width, height) {
  if (!activeMenu) return;
  if (activeMenu === 'menu') {
    const panel = drawPanel(ctx, width, height, GAME_TITLE);
    ctx.font = `13px ${FONT_FAMILY}`;
    drawText(ctx, GAME_SUBTITLE, width / 2, panel.y + 115, COLORS.muted, 'center');
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    drawText(ctx, START_PROMPT, width / 2, panel.y + 230, COLORS.cash, 'center');
    return;
  }
  if (activeMenu === 'select') {
    const panel = drawPanel(ctx, width, height, SELECT_TITLE);
    ctx.font = `13px ${FONT_FAMILY}`;
    drawText(ctx, SELECT_BODY, width / 2, panel.y + 115, COLORS.muted, 'center');
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    drawText(ctx, SELECT_ACTION, width / 2, panel.y + 230, COLORS.cash, 'center');
    return;
  }
  if (activeMenu === 'pause') {
    const panel = drawPanel(ctx, width, height, 'PAUSED — EVEN THE PIGEONS ARE WAITING');
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    drawText(ctx, 'Esc resume · M sound · J journal', width / 2, panel.y + 145, COLORS.cash, 'center');
    drawText(ctx, 'Your poor decisions will be preserved exactly as you left them.', width / 2, panel.y + 185, COLORS.muted, 'center');
    return;
  }
  if (activeMenu === 'journal') {
    const panel = drawPanel(ctx, width, height, JOURNAL_TITLE);
    const journal = state.journal || {};
    const total = (journal.legit?.length || 0) + (journal.burns?.length || 0);
    ctx.font = `13px ${FONT_FAMILY}`;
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
};
