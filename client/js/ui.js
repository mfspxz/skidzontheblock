// Owns HUD updates, prompts, and menus.

import { CONFIG } from './config.js';
import { Input, INPUT_DIALS, registerHitTarget, unregisterHitTarget } from './input.js';
import { Map } from './map.js';
import { PALETTE } from './juice.js';
import { zoneAt, deriveStandingStatus } from './v1-corners.js';
import { FACTION_IDS } from './systems/governor.js';
import { DIALOGUE_ATTRIBUTION } from './systems/dialogue.js';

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
// NOTE (WO-X06): the canvas font stays the bare generic — the
// WO-X04 a11y suite pins the exact font strings this module sets
// ('bold 13px monospace', …). The Courier New identity stack
// lives in style.css and the juice floater layer instead.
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

// One palette discipline (WO-X06 art pass): every colour below is
// the shared identity PALETTE from juice.js (source of truth:
// style.css :root, U-008) or a rain-dark neutral derived from it.
// The pre-pass blue-grey/lavender set is gone. Faction colours are
// NOT here — FACTION_CODING keeps its Okabe–Ito + glyph + shape
// discipline, never colour-only.
const COLORS = {
  shade: 'rgba(7, 6, 11, 0.88)', // PALETTE.ink at HUD opacity
  panel: PALETTE.panel,
  panelEdge: PALETTE.pink, // identity rule colour: HUD/prompt/panel edges
  accent: PALETTE.green,   // phosphor hairline paired with the pink rule
  text: PALETTE.paper,
  muted: PALETTE.paperDim,
  cash: PALETTE.yellow,
  product: PALETTE.pinkHot,
  good: PALETTE.green,
  warn: PALETTE.orange,
  bad: PALETTE.danger,
  track: '#2a2735', // stat-bar track: panel lifted one step
  road: '#3f3a4d',  // rain-dark street neutral
  block: '#1b1826', // minimap ground: panel-adjacent dark
  player: PALETTE.pink,
  stall: PALETTE.orange,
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
  // Layout reflow (WO-X04 follow-through): the HUD is a flow
  // layout driven by these dials, so bigger text wraps to more
  // rows instead of overflowing the canvas.
  charWidthRatio: 0.62, // dial: est. monospace char width / font px (conservative)
  layoutGapPx: 14,      // dial: horizontal gap between flowed HUD items
  layoutRowGapPx: 6,    // dial: vertical gap between flowed HUD rows
  panelMarginPx: 16,    // dial: min gap between a panel and the canvas edge
  promptMaxLines: 2,    // dial: prompt text wraps to at most this many lines
};

// --- zone plate (U-030) -------------------------------------------
// Where the player stands announces itself: the corner zone's
// nameplate (label from corners.json presentation data) plus the
// U-027 presence readout — every faction's level, glyph + label +
// level word, never colour-only. The plate READS the zone status
// feed's exported state; it derives nothing itself. With no feed
// wired it falls back to the zone's standing status (the same
// derivation, flagged standing) so the plate never invents a
// level. All sizes are dials (G3) and flow through the same
// scaled-font + flow-layout discipline as the HUD.
export const ZONE_UI_DIALS = {
  namePx: 12,   // dial: zone nameplate font size (pre-scale)
  tagPx: 10,    // dial: faction presence tag font size (pre-scale)
  padPx: 10,    // dial: plate padding, matches the HUD's
  rowGapPx: 4,  // dial: gap between the name row and the tag rows
};

// --- dialogue box (U-045) -----------------------------------------
// The conversation surface for the U-041 dialogue engine's node
// views: speaker, the resolved line, the numbered options, and
// the bank's OSM attribution as a footer credit. Spray-paint
// aesthetic by the WO-X06 discipline — the panel treatment is
// drawPanel's graffiti print (hard offset shadows, no blur) and
// the drips under the top rule are DEALT from the line itself
// (an FNV-1a hash of speaker + text: same words, same drips, on
// every machine — decoration, never an outcome, so the chance
// doctrine is not engaged; there is no Math.random here).
// Offline is the box's native state: the engine and the bank
// are local data, so a conversation renders identically with
// the network gone; the host flags offline and the box LABELS
// it (RFC-001 C3: fallbacks are named, never silent). All
// sizes are dials (G3), text flows through the scaled-font
// discipline, and option rows are canvas hit targets grown to
// the touch dial by input.js.
export const DIALOGUE_UI_DIALS = {
  namePx: 13,        // dial: speaker name font size (pre-scale)
  textPx: 13,        // dial: line font size (pre-scale)
  optionPx: 12,      // dial: option row font size (pre-scale)
  attributionPx: 9,  // dial: OSM credit font size (pre-scale)
  tagPx: 9,          // dial: offline tag font size (pre-scale)
  padPx: 12,         // dial: box padding
  rowGapPx: 6,       // dial: gap between box rows
  bottomPx: 24,      // dial: box offset from the canvas bottom (the prompt's)
  maxWidthPx: 640,   // dial: widest box, px (before canvas margins)
  maxTextLines: 3,   // dial: the line wraps to at most this many rows
  dripMax: 7,        // dial: max paint drips under the top rule
  dripLenMaxPx: 14,  // dial: longest drip, px
};

// DIALOGUE: dialogue.offlineTag
const OFFLINE_TAG = 'OFFLINE — LOCAL WORDS';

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
let zoneFeed = null;
let dialogueView = null;
let dialogueOffline = false;
let dialogueChoiceHandler = null;
let latestState = {};
let activeMenu = null;
let promptText = '';
let promptAction = null;
let lastHUD = null;
// Layout probe surface (WO-X04 follow-through): every box the
// last draw placed, { id, x, y, w, h } in canvas px. Tests and
// tooling read this to prove nothing overflows at any scale.
let layoutBoxes = [];
let lastHudHeight = HUD_HEIGHT;

export function getLayoutBoxes() {
  return layoutBoxes.map((b) => ({ ...b }));
}

function recordBox(id, x, y, w, h) {
  layoutBoxes.push({ id, x, y, w, h });
}

// Conservative text-width estimate for layout: monospace glyphs
// run ~0.6em; the dial pads that so flowed rows wrap early
// rather than late. Used for layout only — drawn text is real.
function estTextWidth(text, px) {
  return String(text).length * scaledFontPx(px) * a11y.charWidthRatio;
}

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

function drawStat(ctx, label, value, x, y, barWidth = STAT_BAR_WIDTH) {
  const normalized = clamp(finite(value, 0), 0, 100);
  drawText(ctx, label, x, y, COLORS.muted);
  ctx.fillStyle = COLORS.track;
  ctx.fillRect(x, y + 5, barWidth, STAT_BAR_HEIGHT);
  ctx.fillStyle = normalized <= 25 ? COLORS.bad : normalized <= 50 ? COLORS.warn : COLORS.good;
  ctx.fillRect(x, y + 5, barWidth * normalized / 100, STAT_BAR_HEIGHT);
  drawText(ctx, Math.ceil(normalized), x + barWidth - 2, y, COLORS.text, 'right');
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
  const px13 = scaledFontPx(13);
  const px10 = scaledFontPx(10);
  const barWidth = Math.round(STAT_BAR_WIDTH * a11y.textScale);
  const statH = px10 + 5 + STAT_BAR_HEIGHT;

  // Flow items: each knows its content box and how to draw
  // itself at a placed (x, top). The layout pass below wraps
  // items onto fresh rows when they would pass the right edge,
  // so at high text scale the HUD grows rows instead of
  // overflowing (WO-X04 follow-through).
  const textItem = (id, text, px, bold, color) => ({
    id, w: estTextWidth(text, px), h: px,
    draw(x, top) {
      ctx.font = font(px, bold);
      drawText(ctx, text, x, top + px, color);
    },
  });
  const statItem = (id, label, value) => ({
    id, w: barWidth, h: statH,
    draw(x, top) {
      ctx.font = font(10);
      drawStat(ctx, label, value, x, top + px10, barWidth);
    },
  });
  const items = [
    textItem('cash', `${CASH_LABEL} $${Math.floor(hud.cash)}`, 13, true, COLORS.cash),
    textItem('product', `${PRODUCT_LABEL} ${Math.floor(hud.product)}/${CONFIG.ECONOMY.productCap}`, 13, true, COLORS.product),
    textItem('clock', `${DAY_LABEL} ${hud.day}  ${hud.clock}`, 13, true, COLORS.text),
    textItem('globalRep', `${GLOBAL_REP_LABEL} ${Math.floor(hud.globalRep)}`, 13, true, COLORS.good),
    statItem('health', HEALTH_LABEL, hud.health),
    statItem('sanity', SANITY_LABEL, hud.sanity),
    statItem('sleep', SLEEP_LABEL, hud.sleep),
    statItem('battery', BATTERY_LABEL, hud.battery),
    // Faction rep is glyph + colour + label, never colour-only (WO-X04).
    textItem('rep-rock', `${factionTag('rock')} ${Math.floor(hud.rock)}`, 10, false, FACTION_CODING.rock.color),
    textItem('rep-down', `${factionTag('down')} ${Math.floor(hud.down)}`, 10, false, FACTION_CODING.down.color),
    textItem('rep-side', `${factionTag('side')} ${Math.floor(hud.side)}`, 10, false, FACTION_CODING.side.color),
  ];

  // Layout pass: place left→right, wrap at the right edge.
  let cursorX = HUD_PADDING;
  let rowTop = HUD_PADDING;
  let rowH = 0;
  for (const item of items) {
    if (cursorX > HUD_PADDING && cursorX + item.w > width - HUD_PADDING) {
      rowTop += rowH + a11y.layoutRowGapPx;
      cursorX = HUD_PADDING;
      rowH = 0;
    }
    item.x = cursorX;
    item.y = rowTop;
    cursorX += item.w + a11y.layoutGapPx;
    rowH = Math.max(rowH, item.h);
  }
  const hudHeight = rowTop + rowH + HUD_PADDING;
  lastHudHeight = hudHeight;

  ctx.fillStyle = COLORS.shade;
  ctx.fillRect(0, 0, width, hudHeight);
  // Identity edge treatment: a phosphor hairline over the pink
  // rule (the CSS frame pairs the same two colours).
  ctx.fillStyle = COLORS.accent;
  ctx.fillRect(0, hudHeight - 3, width, 1);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, hudHeight - 2, width, 2);
  recordBox('hud', 0, 0, width, hudHeight);
  for (const item of items) {
    item.draw(item.x, item.y);
    recordBox(item.id, item.x, item.y, item.w, item.h);
  }
  return hudHeight;
}

// The zone status record the plate shows, by precedence: a
// record the host put on the state wins; then the wired feed's
// current zone (the host feeds it the player's position per
// step — the plate only reads); then the standing derivation
// for the ground under the player. Null on open street: the
// crossing belongs to no corner and gets no plate.
function zoneStatusFrom(state) {
  if (state.zoneStatus) return state.zoneStatus;
  if (zoneFeed) return zoneFeed.current();
  const player = playerFrom(state);
  if (!Number.isFinite(player.x) || !Number.isFinite(player.y)) return null;
  const zone = zoneAt(player.x, player.y);
  return zone ? deriveStandingStatus(zone) : null;
}

// Draw the zone plate directly under the HUD. Returns its
// height (0 when there is no plate) so the minimap stacks
// below it. Layout is the HUD's flow discipline: items place
// left→right and wrap inside the canvas at any text scale,
// and every placed box is recorded for the layout probe.
function drawZonePlate(ctx, state, width, top) {
  const status = zoneStatusFrom(state);
  if (!status || !status.presence) return 0;
  const pad = ZONE_UI_DIALS.padPx;
  const namePx = scaledFontPx(ZONE_UI_DIALS.namePx);
  const tagPx = scaledFontPx(ZONE_UI_DIALS.tagPx);
  const gap = a11y.layoutGapPx;

  const nameItem = {
    id: 'zone-name', w: estTextWidth(status.label, ZONE_UI_DIALS.namePx), h: namePx,
    draw(x, rowTop) {
      ctx.font = font(ZONE_UI_DIALS.namePx, true);
      drawText(ctx, status.label, x, rowTop + namePx, COLORS.text);
    },
  };
  const tagItems = FACTION_IDS.map((faction) => {
    const level = status.presence[faction]?.level || 'absent';
    const text = `${factionTag(faction)} ${level}`;
    return {
      id: `zone-presence-${faction}`, w: estTextWidth(text, ZONE_UI_DIALS.tagPx), h: tagPx,
      draw(x, rowTop) {
        ctx.font = font(ZONE_UI_DIALS.tagPx);
        drawText(ctx, text, x, rowTop + tagPx, FACTION_CODING[faction].color);
      },
    };
  });

  // Flow pass: name first, then the faction tags, wrapping at
  // the right edge exactly like the HUD rows.
  const placed = [];
  let cursorX = pad;
  let rowTop = top + pad;
  let rowH = 0;
  for (const item of [nameItem, ...tagItems]) {
    if (cursorX > pad && cursorX + item.w > width - pad) {
      rowTop += rowH + ZONE_UI_DIALS.rowGapPx;
      cursorX = pad;
      rowH = 0;
    }
    item.x = cursorX;
    item.y = rowTop;
    placed.push(item);
    cursorX += item.w + gap;
    rowH = Math.max(rowH, item.h);
  }
  const plateHeight = rowTop + rowH + pad - top;

  ctx.fillStyle = COLORS.shade;
  ctx.fillRect(0, top, width, plateHeight);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, top + plateHeight - 2, width, 2);
  recordBox('zone-plate', 0, top, width, plateHeight);
  for (const item of placed) {
    item.draw(item.x, item.y);
    recordBox(item.id, item.x, item.y, item.w, item.h);
  }
  return plateHeight;
}

function drawMinimap(ctx, state, width, hudHeight = lastHudHeight) {
  if (!cityMap) return;
  const player = playerFrom(state);
  const mapWidth = finite(cityMap.width, DEFAULT_WIDTH);
  const mapHeight = finite(cityMap.height, DEFAULT_HEIGHT);
  const x = width - MINIMAP_WIDTH - MINIMAP_MARGIN;
  const y = hudHeight + MINIMAP_MARGIN;
  recordBox('minimap', x, y, MINIMAP_WIDTH, MINIMAP_HEIGHT);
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

// Greedy word wrap against the real measurer when the ctx has
// one, else the layout estimator. Returns at most maxLines
// lines (the last line absorbs the overflow with an ellipsis).
function wrapText(ctx, text, px, bold, maxWidth, maxLines) {
  const measure = (t) => (typeof ctx.measureText === 'function'
    ? ctx.measureText(t).width
    : estTextWidth(t, px));
  ctx.font = font(px, bold);
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next) > maxWidth) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = next;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines) {
    const joined = lines.join(' ');
    if (joined.length < String(text).length && !lines[maxLines - 1].endsWith('…')) {
      lines[maxLines - 1] = `${lines[maxLines - 1]}…`;
    }
  }
  return { lines, measure };
}

function drawPrompt(ctx, width, height) {
  const text = promptText || DEFAULT_PROMPT;
  if (!text) {
    unregisterHitTarget('prompt');
    return;
  }
  const px = scaledFontPx(12);
  const lineH = px + 4;
  const { lines, measure } = wrapText(ctx, text, 12, true, width - 24 - 30, a11y.promptMaxLines);
  const widest = Math.max(...lines.map((l) => measure(l)));
  const boxWidth = Math.min(width - 24, widest + 30);
  const boxHeight = lines.length * lineH + 12;
  const x = (width - boxWidth) / 2;
  const y = height - PROMPT_BOTTOM - boxHeight;
  ctx.fillStyle = COLORS.shade;
  ctx.fillRect(x, y, boxWidth, boxHeight);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.strokeRect(x + 0.5, y + 0.5, boxWidth - 1, boxHeight - 1);
  ctx.font = font(12, true);
  lines.forEach((line, i) => {
    drawText(ctx, line, width / 2, y + 6 + px + i * lineH, COLORS.text, 'center');
  });
  recordBox('prompt', x, y, boxWidth, boxHeight);
  // Interactive prompts are canvas hit targets (WO-X04
  // follow-through): input.js grows the stored rect to the
  // touch-target dial, so a drawn prompt is always tappable.
  if (promptAction) {
    registerHitTarget({
      id: 'prompt', action: promptAction, x, y, width: boxWidth, height: boxHeight,
      bounds: { width, height },
    });
  } else {
    unregisterHitTarget('prompt');
  }
}

// The drip deal (U-045): FNV-1a over the speaker + line, the
// estate's stable-hash idiom. The drips are a function of the
// words — dealt, deterministic, identical on every redraw and
// every machine. Returns [{ at, len }] with `at` a 0..1
// fraction across the box width.
function dealDrips(speaker, text, dials = DIALOGUE_UI_DIALS) {
  let h = 0x811c9dc5;
  const s = `${speaker || ''}\n${text || ''}`;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const count = 1 + (h % Math.max(1, dials.dripMax));
  const drips = [];
  let seed = h;
  for (let i = 0; i < count; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    drips.push({
      at: (seed % 1000) / 1000,
      len: 4 + (seed % Math.max(1, dials.dripLenMaxPx)),
    });
  }
  return drips;
}

// Draw the dialogue box for the current node view (U-045).
// The view is module state set once by the host — it persists
// across frames until the host advances or clears it, which
// is what "persists through offline mode" means at this
// layer: rendering never waits on anything but the view.
// Returns the box height (0 when no conversation is up).
function drawDialogueBox(ctx, width, height) {
  const view = dialogueView;
  if (!view) {
    for (let i = 0; i < 4; i += 1) unregisterHitTarget(`dialogue-choice-${i}`);
    return 0;
  }
  const dials = DIALOGUE_UI_DIALS;
  const pad = dials.padPx;
  const boxW = Math.min(width - a11y.panelMarginPx * 2, dials.maxWidthPx);
  const innerW = boxW - pad * 2;
  const speaker = view.speaker ? String(view.speaker).toUpperCase() : '';
  const namePx = scaledFontPx(dials.namePx);
  const textPx = scaledFontPx(dials.textPx);
  const optionPx = scaledFontPx(dials.optionPx);
  const attrPx = scaledFontPx(dials.attributionPx);
  const tagPx = scaledFontPx(dials.tagPx);
  const { lines } = wrapText(ctx, view.text || '', dials.textPx, false, innerW, dials.maxTextLines);
  const options = Array.isArray(view.options) ? view.options.slice(0, 4) : [];
  const attribution = view.attribution || DIALOGUE_ATTRIBUTION;
  const attrLines = attribution?.text
    ? wrapText(ctx, attribution.text, dials.attributionPx, false, innerW, 2).lines
    : [];
  const offline = dialogueOffline || view.offline === true;

  const nameH = speaker ? namePx : 0;
  const textH = lines.length * (textPx + 4);
  // Option rows are REAL touch rows: at least the touch dial
  // tall, so their hit targets never overlap the next row
  // (a grown target on a shorter row would swallow its
  // neighbour's taps — the choice must be the row touched).
  const optionRowH = Math.max(optionPx + dials.rowGapPx, INPUT_DIALS.touchTargetMinPx);
  const optionsH = options.length ? options.length * optionRowH + dials.rowGapPx : 0;
  const attrH = attrLines.length ? attrLines.length * (attrPx + 3) + dials.rowGapPx : 0;
  const boxH = pad + nameH + (speaker ? dials.rowGapPx : 0) + textH + optionsH + attrH + pad;
  const x = (width - boxW) / 2;
  const y = height - dials.bottomPx - boxH;

  // Graffiti print treatment (drawPanel's): hard offset
  // shadows, no blur — pink dropped low-right, green high-left.
  ctx.fillStyle = 'rgba(255, 46, 154, 0.30)'; // PALETTE.pink
  ctx.fillRect(x + 8, y + 9, boxW, boxH);
  ctx.fillStyle = 'rgba(70, 255, 125, 0.18)'; // PALETTE.green
  ctx.fillRect(x - 6, y - 5, boxW, boxH);
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(x, y, boxW, boxH);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, boxW - 2, boxH - 2);
  // The dealt drips hang off the top rule.
  ctx.fillStyle = 'rgba(255, 46, 154, 0.55)'; // PALETTE.pink, spray weight
  for (const drip of dealDrips(speaker, view.text, dials)) {
    ctx.fillRect(x + 4 + drip.at * (boxW - 8), y + 2, 2, drip.len);
  }
  recordBox('dialogue-box', x, y, boxW, boxH);

  let cursorY = y + pad;
  if (speaker) {
    ctx.font = font(dials.namePx, true);
    drawText(ctx, speaker, x + pad, cursorY + namePx, COLORS.cash);
    recordBox('dialogue-speaker', x + pad, cursorY, estTextWidth(speaker, dials.namePx), namePx);
    cursorY += nameH + dials.rowGapPx;
  }
  if (offline) {
    ctx.font = font(dials.tagPx, true);
    const tagW = estTextWidth(OFFLINE_TAG, dials.tagPx);
    drawText(ctx, OFFLINE_TAG, x + boxW - pad, y + pad + tagPx, COLORS.good, 'right');
    recordBox('dialogue-offline', x + boxW - pad - tagW, y + pad, tagW, tagPx);
  }
  ctx.font = font(dials.textPx);
  lines.forEach((line, i) => {
    drawText(ctx, line, x + pad, cursorY + textPx + i * (textPx + 4), COLORS.text);
  });
  if (lines.length) {
    recordBox('dialogue-text', x + pad, cursorY, innerW, textH);
  }
  cursorY += textH;

  if (options.length) {
    cursorY += dials.rowGapPx;
    options.forEach((option, i) => {
      const rowY = cursorY + i * optionRowH;
      // Spray highlight behind the row (the panel shadow's pink).
      ctx.fillStyle = 'rgba(255, 46, 154, 0.18)';
      ctx.fillRect(x + pad / 2, rowY, boxW - pad, optionRowH - 2);
      ctx.font = font(dials.optionPx);
      const label = `${i + 1}. ${option.label}`;
      drawText(ctx, label, x + pad, rowY + optionPx, COLORS.text);
      recordBox(`dialogue-option-${i}`, x + pad / 2, rowY, boxW - pad, optionRowH - 2);
      // The row is a canvas hit target under the same action
      // name the number key fires (input.js grows it to the
      // touch dial) — one choice contract, two surfaces.
      registerHitTarget({
        id: `dialogue-choice-${i}`, action: `choice${i + 1}`,
        x: x + pad / 2, y: rowY, width: boxW - pad, height: optionRowH - 2,
        bounds: { width, height },
      });
    });
    for (let i = options.length; i < 4; i += 1) unregisterHitTarget(`dialogue-choice-${i}`);
    cursorY += optionsH - dials.rowGapPx;
  } else {
    for (let i = 0; i < 4; i += 1) unregisterHitTarget(`dialogue-choice-${i}`);
  }

  if (attrLines.length) {
    cursorY += dials.rowGapPx;
    ctx.font = font(dials.attributionPx);
    attrLines.forEach((line, i) => {
      drawText(ctx, line, x + pad, cursorY + attrPx + i * (attrPx + 3), COLORS.muted);
    });
    recordBox('dialogue-attribution', x + pad, cursorY, innerW, attrLines.length * (attrPx + 3));
  }
  return boxH;
}

/** Host surface (U-045): set (or clear, with null) the node
 * view the dialogue box renders. The view persists until the
 * host replaces it — advancing a conversation is the host
 * setting the next view, ending one is clearing it. */
function setDialogueView(view, options = {}) {
  dialogueView = view || null;
  if ('offline' in options) dialogueOffline = options.offline === true;
  return dialogueView;
}

function setDialogueOffline(value) {
  dialogueOffline = value === true;
  return dialogueOffline;
}

function setDialogueChoiceHandler(handler) {
  dialogueChoiceHandler = typeof handler === 'function' ? handler : null;
  return dialogueChoiceHandler;
}

// Draw one menu line centred, wrapped to the panel width, and
// record each line's box. Returns the y just past the text.
function drawMenuLine(ctx, id, text, cx, y, panelW, px, bold, color) {
  const { lines, measure } = wrapText(ctx, text, px, bold, panelW - 32, 3);
  const lineH = scaledFontPx(px) + 4;
  ctx.font = font(px, bold);
  lines.forEach((line, i) => {
    const w = measure(line);
    drawText(ctx, line, cx, y + i * lineH, color, 'center');
    recordBox(id, cx - w / 2, y + i * lineH - scaledFontPx(px), w, scaledFontPx(px));
  });
  return y + lines.length * lineH;
}

function drawPanel(ctx, width, height, title) {
  // Panel reflows with the text scale (WO-X04 follow-through):
  // it widens until the scaled title fits and grows taller as
  // the title font grows, always inside the canvas margins.
  const titlePx = scaledFontPx(24);
  const titleW = estTextWidth(title, 24);
  const panelW = Math.min(
    width - a11y.panelMarginPx * 2,
    Math.max(PANEL_WIDTH, titleW + 64),
  );
  const panelH = Math.min(
    height - a11y.panelMarginPx * 2,
    PANEL_HEIGHT + (titlePx - 24) * 2,
  );
  const x = (width - panelW) / 2;
  const y = (height - panelH) / 2;
  ctx.fillStyle = 'rgba(7, 6, 11, 0.68)'; // PALETTE.ink dim
  ctx.fillRect(0, 0, width, height);
  // Hard offset shadows, no blur — the graffiti-print treatment
  // the CSS frame uses (pink dropped low-right, green high-left).
  ctx.fillStyle = 'rgba(255, 46, 154, 0.30)'; // PALETTE.pink
  ctx.fillRect(x + 8, y + 9, panelW, panelH);
  ctx.fillStyle = 'rgba(70, 255, 125, 0.18)'; // PALETTE.green
  ctx.fillRect(x - 6, y - 5, panelW, panelH);
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(x, y, panelW, panelH);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, panelW - 2, panelH - 2);
  ctx.font = font(24, true);
  drawText(ctx, title, width / 2, y + 52, COLORS.text, 'center');
  recordBox('panel', x, y, panelW, panelH);
  recordBox('panel-title', width / 2 - titleW / 2, y + 52 - titlePx, titleW, titlePx);
  return { x, y, w: panelW, h: panelH };
}

// The menu's primary action line is a canvas hit target: at
// touch scale the whole line is tappable, not just readable.
function registerMenuAction(ctx, text, cx, baselineY, px, panelW) {
  const w = Math.min(panelW - 32, estTextWidth(text, px));
  registerHitTarget({
    id: 'menu-action', action: 'action',
    x: cx - w / 2, y: baselineY - scaledFontPx(px), width: w, height: scaledFontPx(px),
  });
}

function drawMenu(ctx, state, width, height) {
  if (!activeMenu) return;
  if (activeMenu === 'menu') {
    const panel = drawPanel(ctx, width, height, GAME_TITLE);
    drawMenuLine(ctx, 'menu-subtitle', GAME_SUBTITLE, width / 2, panel.y + 115, panel.w, 13, false, COLORS.muted);
    drawMenuLine(ctx, 'menu-start', START_PROMPT, width / 2, panel.y + 230, panel.w, 15, true, COLORS.cash);
    registerMenuAction(ctx, START_PROMPT, width / 2, panel.y + 230, 15, panel.w);
    return;
  }
  if (activeMenu === 'select') {
    const panel = drawPanel(ctx, width, height, SELECT_TITLE);
    drawMenuLine(ctx, 'select-body', SELECT_BODY, width / 2, panel.y + 115, panel.w, 13, false, COLORS.muted);
    drawMenuLine(ctx, 'select-action', SELECT_ACTION, width / 2, panel.y + 230, panel.w, 15, true, COLORS.cash);
    registerMenuAction(ctx, SELECT_ACTION, width / 2, panel.y + 230, 15, panel.w);
    return;
  }
  if (activeMenu === 'pause') {
    const panel = drawPanel(ctx, width, height, 'PAUSED — EVEN THE PIGEONS ARE WAITING');
    drawMenuLine(ctx, 'pause-keys', 'Esc resume · M sound · J journal', width / 2, panel.y + 145, panel.w, 15, true, COLORS.cash);
    drawMenuLine(ctx, 'pause-note', 'Your poor decisions will be preserved exactly as you left them.', width / 2, panel.y + 185, panel.w, 13, false, COLORS.muted);
    return;
  }
  if (activeMenu === 'journal') {
    const panel = drawPanel(ctx, width, height, JOURNAL_TITLE);
    const journal = state.journal || {};
    const total = (journal.legit?.length || 0) + (journal.burns?.length || 0);
    if (total === 0) {
      drawMenuLine(ctx, 'journal-empty', JOURNAL_EMPTY, width / 2, panel.y + 120, panel.w, 13, false, COLORS.muted);
    }
    drawMenuLine(ctx, 'journal-close', CLOSE_PROMPT, width / 2, panel.y + panel.h - 32, panel.w, 13, false, COLORS.muted);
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
  // An explicit zoneFeed key (even null) replaces the wired
  // feed; omitting the key leaves it alone.
  if ('zoneFeed' in options) zoneFeed = options.zoneFeed || null;
  if ('dialogueChoiceHandler' in options) {
    dialogueChoiceHandler = typeof options.dialogueChoiceHandler === 'function'
      ? options.dialogueChoiceHandler : null;
  }
  if (!context) resolveContext();
  return UI;
}

/** Wire (or clear) the U-027 zone status feed the plate reads. */
function setZoneFeed(feed) {
  zoneFeed = feed || null;
  return zoneFeed;
}

/** Update keyboard-driven menu state. Main calls this once per fixed step. */
function update(dt, state = latestState) {
  latestState = state || latestState;
  // U-045: a number-key (or option-row tap, same action names)
  // press while a conversation is up goes to the host's choice
  // handler with the option's id — the UI routes input, the
  // host owns the engine.
  if (dialogueView && dialogueChoiceHandler
    && Array.isArray(dialogueView.options) && dialogueView.options.length) {
    for (let i = 0; i < dialogueView.options.length && i < 4; i += 1) {
      if (input?.isPressed?.(`choice${i + 1}`)) {
        dialogueChoiceHandler(dialogueView.options[i].id, dialogueView);
        break;
      }
    }
  }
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
  layoutBoxes = [];
  unregisterHitTarget('menu-action');
  const hudHeight = drawHUD(ctx, latestState, width);
  const plateHeight = drawZonePlate(ctx, latestState, width, hudHeight);
  drawMinimap(ctx, latestState, width, hudHeight + plateHeight);
  drawPrompt(ctx, width, height);
  drawDialogueBox(ctx, width, height);
  drawMenu(ctx, latestState, width, height);
  ctx.restore();
}

function setHUD(state) {
  latestState = state || {};
  draw(resolveContext(), latestState);
  return lastHUD;
}

function showPrompt(text, action = null) {
  promptText = typeof text === 'string' ? text : '';
  // Optional: when the prompt asks for a tap, name the input
  // action it fires; drawPrompt registers it as a hit target.
  promptAction = typeof action === 'string' ? action : null;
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
  getLayoutBoxes,
  // U-030 zone plate surface.
  setZoneFeed,
  getZoneFeed: () => zoneFeed,
  getZoneStatus: (state = latestState) => zoneStatusFrom(state),
  getZoneDials: () => ({ ...ZONE_UI_DIALS }),
  // U-045 dialogue box surface.
  setDialogueView,
  getDialogueView: () => dialogueView,
  setDialogueOffline,
  getDialogueOffline: () => dialogueOffline,
  setDialogueChoiceHandler,
  getDialogueDials: () => ({ ...DIALOGUE_UI_DIALS }),
  getDialogueAttribution: () => DIALOGUE_ATTRIBUTION,
};
