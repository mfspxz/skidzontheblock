// Owns HUD updates, prompts, and menus.

import { drawPonyMap } from './systems/sparkle-pony.js';
import { CONFIG } from './config.js';
import { Input, INPUT_DIALS, registerHitTarget, unregisterHitTarget, touchControlsLikely } from './input.js';
import { Map } from './map.js';
import { PALETTE } from './juice.js';
import { zoneAt, deriveStandingStatus } from './v1-corners.js';
import { FACTION_IDS } from './systems/governor.js';
import { DIALOGUE_ATTRIBUTION } from './systems/dialogue.js';
// Lane C owns the death-cause vocabulary in stain.js. The death
// screen below reads the LIVE cause (the stain is not written
// until the respawn door), so it folds through the same
// normalizer instead of keeping a second alias table here.
import { normalizeCause } from './stain.js';
// Closure Lane F (the front door): the shell's own wiring —
// sound prefs, the creation screen's picks, the runner's
// worn fold, the manuals shelf, and the account's recovery
// surface. None of these import ui.js back (credits.js does,
// which is why the credits wall arrives via a setter below).
import { AudioSFX } from './audio.js';
import { getSelectionView } from './select.js';
import { drawFigurePreview } from './systems/appearance.js';
import { sections as manualSections, section as manualSection } from './systems/manuals.js';
import { artDesk } from './systems/art-desk.js';
import {
  loadIdentity, encodeRecoveryCode, decodeRecoveryCode, importIdentity,
} from './systems/sync.js';
import { defaultStorage } from './replay.js';
import { saveSlot, loadSlot } from './systems/save.js';

const DEFAULT_WIDTH = 960;
const DEFAULT_HEIGHT = 540;
const HUD_HEIGHT = 66;
const HUD_PADDING = 10;
// Phone playtest pass: the minimap grew (176x116 read as a
// postage stamp on a phone — Zack: "the minimal should be
// larger and more clear"). The panel, its zone label and its
// markers all scale from these two numbers.
const MINIMAP_WIDTH = 264;
const MINIMAP_HEIGHT = 172;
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
// DIALOGUE: hud.purse — the OTHER money (Closure Lane F,
// Unit 5): the jam's CASH is what's in your hand tonight;
// the PURSE is the governor's book — what the account holds.
// Two purses, two labels, no more pretending they're one.
const PURSE_LABEL = 'PURSE';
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
// DIALOGUE: hud.hunger / hud.wet / hud.cold — the body
// bars (S6a, Lane C's ui.js spec verbatim): hunger is a
// FULLNESS bar (100 = fed, like sleep = restedness);
// wet/cold are LOAD bars (0 = dry/warm).
const HUNGER_LABEL = 'HUNGER';
const WET_LABEL = 'WET';
const COLD_LABEL = 'COLD';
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
// DIALOGUE: prompt.default — J is JOBS (the loop's binding:
// it cycles the job board). It was labelled 'journal' while
// the journal rode the same key's other life; one binding,
// labelled true (Closure Lane F, Unit 5).
// The prompt teaches the controls the player HAS: on a touch
// device the buttons are labelled in words, so the line names
// the buttons, not keys that don't exist (phone playtest fix).
const DEFAULT_PROMPT = touchControlsLikely()
  ? 'Stick move · USE interact · ACT action · RUN sprint (hold) · JOBS board · PAUSE · MUTE'
  : 'WASD move · E interact · Space action · Shift sprint · J jobs · Esc pause · M sound';
// DIALOGUE: menu.title — the game's real name (the audit's
// §1.1: the shell sold a different game than the one inside).
const GAME_TITLE = 'SKIDZ ON THE BLOCK';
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

// --- the front door (Closure Lane F) ------------------------------
// The shell strings the audit found missing or lying: the
// account told to the player's face, the death and win
// screens' standing text, the pause surface's rows.
// DIALOGUE: menu.accountNotice1
const ACCOUNT_NOTICE_1 = 'You have an account on this block. It lives in this browser, under a key only this device holds.';
// DIALOGUE: menu.accountNotice2
const ACCOUNT_NOTICE_2 = 'Its key page — the recovery code — waits in the pause menu (Esc), under ACCOUNT. Copy it somewhere safe, or a cleared browser ends the life.';
// DIALOGUE: menu.restoreLine
const RESTORE_LINE = '4 · HAVE A CODE? RESTORE YOUR ACCOUNT';
// DIALOGUE: menu.pauseHint
const PAUSE_HINT = 'Esc pauses: your account code, the field manuals, the credits wall, and the art desk live there.';
// DIALOGUE: menu.deadTitle
const DEAD_TITLE = 'YOU DIED';
// DIALOGUE: menu.winTitle
const WIN_TITLE = 'THE BLOCK IS YOURS';
// DIALOGUE: menu.respawn
const RESPAWN_LINE = 'Press ACTION — the block gives you another body. It keeps the rest.';
// What took you, per cause (Lane C owns the cause vocabulary
// in stain.js — closed set: bus, cold, starved, exhaustion,
// dug, rival, od, traffic, puddle, shipped, crushed, crabs, dead.
// The epitaphs live
// here, where the screen does; an unmapped cause falls back
// to the standing line, never to silence).
const DEATH_CAUSE_LINES = {
  bus: 'The bus did not stop. It never stops.',
  cold: 'The rain got in and the heat got out.',
  starved: 'An empty stomach makes poor decisions.',
  exhaustion: 'You ran until there was nothing left to run on.',
  dug: 'Dug. Whatever it was cut with, it was not mercy.',
  rival: 'A rival crew sends its regards.',
  od: 'The bag was lying. It is always the quiet ones.',
  traffic: 'The street collects its tolls in person.',
  puddle: 'Face down in two inches of Main Street.',
  shipped: 'Shipped off in a drug box. The manifest just said CONTENTS: ONE (1) GUY.',
  crushed: 'The night crane stacked a pile on your spot. It was very efficient.',
  crabs: 'the people of north van paid them to feed you to the crabs.',
  dead: 'The block took you. It does not say why.',
};

// The death screen's lookup, exported pure (the darknessAt
// precedent): the line for a cause, the standing line for
// anything unmapped — never silence.
export function deathCauseLine(cause) {
  return DEATH_CAUSE_LINES[cause] || DEATH_CAUSE_LINES.dead;
}

// --- night lighting (U-088, Closure Lane F Unit 3) ----------------
// Spec §9.4's lighting model, as dials: the dark is a function
// of the game clock (it is dark when it is dark — the same
// hour the HUD prints and the sleep gate reads), laid down as
// ONE overlay pass after the world draws: a darkness fill,
// warm light inside the buildings in view, streetlight pools
// pooled along the lit streets' centrelines, and one pool on
// the player. No per-entity lights — the map-culling
// precedent: sample the street grid inside the camera view,
// cap the count, one composite mode, done.
export const LIGHTING_DIALS = {
  dayAlpha: 0,          // dial: overlay darkness at full day
  nightAlpha: 0.74,     // dial: overlay darkness at deep night
  duskStartHour: 16.5,  // dial: the dark starts falling
  nightStartHour: 19.5, // dial: fully night by here
  nightEndHour: 5,      // dial: the dark starts lifting
  dawnEndHour: 7.5,     // dial: fully day by here
  lampSpacingPx: 170,   // dial: streetlight spacing along a street centreline
  lampRadiusPx: 64,     // dial: one pool's radius
  lampAlpha: 0.5,       // dial: one pool's peak warmth (additive)
  lampWarmth: '255, 196, 110', // dial: streetlight colour (r, g, b)
  maxLamps: 64,         // dial: hard cap on pools per frame (perf)
  interiorAlpha: 0.1,   // dial: warm fill inside buildings in view at full dark
  playerRadiusPx: 46,   // dial: the pool the player carries
  playerAlpha: 0.32,    // dial: the player pool's peak warmth (additive)
};

// The darkness over the block at an hour: flat day, a dusk
// ramp down, flat deep night, a dawn ramp back. Pure — the
// headless proof drives it directly.
export function darknessAt(hour, dials = LIGHTING_DIALS) {
  const h = ((finite(hour, 12) % 24) + 24) % 24;
  if (h >= dials.nightStartHour || h < dials.nightEndHour) return dials.nightAlpha;
  if (h >= dials.duskStartHour) {
    const t = (h - dials.duskStartHour) / (dials.nightStartHour - dials.duskStartHour);
    return dials.dayAlpha + (dials.nightAlpha - dials.dayAlpha) * t;
  }
  if (h >= dials.nightEndHour && h < dials.dawnEndHour) {
    const t = (h - dials.nightEndHour) / (dials.dawnEndHour - dials.nightEndHour);
    return dials.nightAlpha + (dials.dayAlpha - dials.nightAlpha) * t;
  }
  return dials.dayAlpha;
}

// One warm pool, additive. Returns false when the ctx cannot
// make gradients (bare stubs) — the dark still falls.
function drawLightPool(ctx, sx, sy, radius, alpha, warmth) {
  if (typeof ctx.createRadialGradient !== 'function') return false;
  const gradient = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
  gradient.addColorStop(0, `rgba(${warmth}, ${alpha})`);
  gradient.addColorStop(1, `rgba(${warmth}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(sx - radius, sy - radius, radius * 2, radius * 2);
  return true;
}

// The overlay pass. Scene: { hour, camera, width, height,
// streets, crossStreets, buildings, player }. Returns
// { alpha, lamps } — the proof reads the lamps count and the
// recorded paint; the host reads nothing (fire and forget).
export function drawLightingOverlay(ctx, scene = {}, dials = LIGHTING_DIALS) {
  if (!ctx) return { alpha: 0, lamps: 0 };
  const alpha = darknessAt(scene.hour, dials);
  if (alpha <= 0.001) return { alpha, lamps: 0 };
  const camera = scene.camera || { x: 0, y: 0 };
  const width = finite(scene.width, finite(ctx.canvas?.width, DEFAULT_WIDTH));
  const height = finite(scene.height, finite(ctx.canvas?.height, DEFAULT_HEIGHT));
  const viewL = camera.x - dials.lampRadiusPx;
  const viewT = camera.y - dials.lampRadiusPx;
  const viewR = camera.x + width + dials.lampRadiusPx;
  const viewB = camera.y + height + dials.lampRadiusPx;
  ctx.save();
  ctx.fillStyle = `rgba(5, 6, 18, ${alpha})`;
  ctx.fillRect(0, 0, width, height);
  // Interiors lit: the buildings in view hold their warmth
  // against the dark (a flat warm fill inside each bounds —
  // the overlay stays one pass, no windows are modelled).
  ctx.fillStyle = `rgba(255, 190, 105, ${dials.interiorAlpha * (alpha / dials.nightAlpha || 0)})`;
  for (const building of scene.buildings || []) {
    const b = building.bounds || building;
    if (!b || b.x + b.width < viewL || b.x > viewR || b.y + b.height < viewT || b.y > viewB) continue;
    ctx.fillRect(b.x - camera.x, b.y - camera.y, b.width, b.height);
  }
  // Streetlight pools along the lit streets, capped.
  ctx.globalCompositeOperation = 'lighter';
  let lamps = 0;
  const streets = [...(scene.streets || []), ...(scene.crossStreets || [])];
  for (const street of streets) {
    if (lamps >= dials.maxLamps) break;
    if (!street || street.x + street.width < viewL || street.x > viewR
      || street.y + street.height < viewT || street.y > viewB) continue;
    const horizontal = street.width >= street.height;
    const from = horizontal ? Math.max(street.x, viewL) : Math.max(street.y, viewT);
    const to = horizontal ? Math.min(street.x + street.width, viewR) : Math.min(street.y + street.height, viewB);
    for (let at = from + dials.lampSpacingPx / 2; at < to && lamps < dials.maxLamps; at += dials.lampSpacingPx) {
      const wx = horizontal ? at : street.x + street.width / 2;
      const wy = horizontal ? street.y + street.height / 2 : at;
      if (drawLightPool(ctx, wx - camera.x, wy - camera.y, dials.lampRadiusPx, dials.lampAlpha, dials.lampWarmth)) {
        lamps += 1;
      }
    }
  }
  // The player's own pool — you are never fully in the dark
  // you walk through.
  const player = scene.player;
  if (player && Number.isFinite(player.x) && Number.isFinite(player.y)) {
    drawLightPool(ctx, player.x - camera.x, player.y - camera.y,
      dials.playerRadiusPx, dials.playerAlpha, dials.lampWarmth);
  }
  ctx.restore();
  return { alpha, lamps };
}

const a11y = { ...A11Y_DIALS };

export function setTextScale(value) {
  const v = Number.isFinite(value) ? value : A11Y_DIALS.textScale;
  a11y.textScale = Math.max(a11y.textScaleMin, Math.min(a11y.textScaleMax, v));
  return a11y.textScale;
}

export function getTextScale() {
  return a11y.textScale;
}

// --- display-fit text boost (phone playtest pass) ----------------
// The canvas backing store is a fixed 960x540, but CSS shrinks
// it to the phone's width (a 390px-wide portrait phone shows
// every canvas pixel at ~0.41x), so the shipped 13px HUD text
// landed at ~5 CSS px — "barely readable", "needs writing more
// hi def" (Zack, live on his phone). The text dial alone can't
// know the glass shrank. So: when the canvas ELEMENT is being
// displayed smaller than its backing store, the effective text
// scale grows by the shrink ratio (capped), on top of the
// player's own dial. On desktop (displayed at or above backing
// size) the boost is exactly 1 and nothing changes. Measured
// off the canvas element's own rect at draw time; any stub or
// missing rect reads as 1, so test rigs see shipped behaviour.
export const DISPLAY_TEXT_DIALS = {
  boostMax: 2, // dial: cap on the display-fit multiplier
};
let displayBoost = 1;

export function getDisplayBoost() {
  return displayBoost;
}

export function refreshDisplayBoost() {
  displayBoost = 1;
  try {
    const el = canvas || (typeof document !== 'undefined' && document.getElementById
      ? document.getElementById('game') : null);
    if (!el || typeof el.getBoundingClientRect !== 'function' || !el.width) return displayBoost;
    const rect = el.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.width < el.width) {
      displayBoost = Math.min(DISPLAY_TEXT_DIALS.boostMax, el.width / rect.width);
    }
  } catch { displayBoost = 1; }
  return displayBoost;
}

export function scaledFontPx(px, scale = a11y.textScale * displayBoost) {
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

// Stat coding (phone playtest pass): the same never-one-channel
// discipline as FACTION_CODING, applied to the body/load bars.
// Zack, live on his phone: "Yellow fonts no symbols for all
// your stats no change in shape or delineation is fuckin
// lame." Every stat now carries its own glyph (text), its own
// shape (canvas marker) and its own tint, all three distinct
// across the set — the label reads in the stat's tint, the
// marker draws in it, and a tick of it edges the bar track.
// The bar FILL keeps the status ramp (good/warn/bad): the tint
// says WHICH stat, the fill says HOW it is doing.
export const STAT_CODING = {
  health: { label: HEALTH_LABEL, glyph: '+', shape: 'cross', color: '#ff5f7a' },
  sanity: { label: SANITY_LABEL, glyph: '◐', shape: 'half-disc', color: '#b388ff' },
  sleep: { label: SLEEP_LABEL, glyph: '☾', shape: 'crescent', color: '#7aa2ff' },
  battery: { label: BATTERY_LABEL, glyph: '▮', shape: 'battery', color: '#ffd23f' },
  hunger: { label: HUNGER_LABEL, glyph: '◎', shape: 'ring', color: '#ffa94d' },
  wet: { label: WET_LABEL, glyph: '≋', shape: 'drop', color: '#4dd0e1' },
  cold: { label: COLD_LABEL, glyph: '❄', shape: 'flake', color: '#a5e8ff' },
};

export function statCoding(id) {
  return STAT_CODING[id] || null;
}

// Text form of a stat: glyph + label, always both.
export function statTag(id) {
  const coding = STAT_CODING[id];
  return coding ? `${coding.glyph} ${coding.label}` : String(id);
}

// Canvas form of a stat: its shape, filled in its tint.
// Fill-only paths (the HUD's ctx contract has no stroke).
// Returns false (and draws nothing) for an unknown stat.
export function drawStatMarker(ctx, id, x, y, size = 10) {
  const coding = STAT_CODING[id];
  if (!coding || !ctx) return false;
  const h = size / 2;
  ctx.save();
  ctx.fillStyle = coding.color;
  ctx.beginPath();
  switch (coding.shape) {
    case 'cross': {
      const t = size / 6;
      ctx.rect(x - t, y - h, t * 2, size);
      ctx.rect(x - h, y - t, size, t * 2);
      break;
    }
    case 'half-disc':
      ctx.moveTo(x, y - h);
      ctx.arc(x, y, h, -Math.PI / 2, Math.PI / 2);
      ctx.closePath();
      break;
    case 'crescent':
      ctx.arc(x, y, h, 0, Math.PI * 2);
      break;
    case 'battery': {
      ctx.rect(x - h, y - h * 0.62, size * 0.82, size * 1.24);
      ctx.rect(x + h * 0.82, y - h * 0.3, h * 0.36, h * 0.6);
      break;
    }
    case 'ring':
      ctx.arc(x, y, h, 0, Math.PI * 2);
      break;
    case 'drop':
      ctx.moveTo(x, y - h);
      ctx.lineTo(x + h * 0.78, y + h * 0.25);
      ctx.lineTo(x + h * 0.42, y + h);
      ctx.lineTo(x - h * 0.42, y + h);
      ctx.lineTo(x - h * 0.78, y + h * 0.25);
      ctx.closePath();
      break;
    case 'flake': {
      // A filled six-spoke asterisk: 12 alternating points.
      for (let i = 0; i < 12; i += 1) {
        const r = i % 2 === 0 ? h : h * 0.3;
        const a = (Math.PI / 6) * i;
        const px = x + r * Math.cos(a);
        const py = y + r * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    default:
      ctx.restore();
      return false;
  }
  ctx.fill();
  if (coding.shape === 'crescent') {
    // Punch the bite out of the disc with the HUD's own shade.
    ctx.fillStyle = COLORS.shade;
    ctx.beginPath();
    ctx.arc(x + h * 0.45, y - h * 0.3, h * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }
  if (coding.shape === 'ring') {
    ctx.fillStyle = COLORS.shade;
    ctx.beginPath();
    ctx.arc(x, y, h * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }
  if (coding.shape === 'battery') {
    // The cell's charge window, punched then part-filled.
    ctx.fillStyle = COLORS.shade;
    ctx.fillRect(x - h * 0.72, y - h * 0.36, size * 0.56, h * 0.72);
    ctx.fillStyle = coding.color;
    ctx.fillRect(x - h * 0.72, y - h * 0.36, size * 0.34, h * 0.72);
  }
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
// WO-17: the full top stack — HUD + zone plate — as drawn by
// the last draw() pass. Everything else that paints under the
// HUD (the host's transit/status lines, the V1 overlay panel)
// stacks below THIS, never at a fixed y guessed against a
// HUD height that changes with text scale and survival state.
let lastTopStackHeight = 0;

// --- shell state (Closure Lane F) ---------------------------------
// The front door's own memory: whether the account has been
// told to the player's face, the pause surface's cursor, the
// manuals shelf's place, the credits wall's scroll. Prefs
// ride the save.js envelope like everything else on this
// device (SHELL_PREFS_KEY) — text scale included, so the
// a11y dial survives a reload next to the account it serves.
const SHELL_PREFS_KEY = 'skidz.shell.v1';
let shellPrefs = { accountTold: false };
let pauseCursor = 0;
let manualCursor = 0;
let manualOpenId = null;
let manualScroll = 0;
let manualLinesCache = null;
let creditsScroll = 0;
let creditsEntries = [];
// The Art Desk's place on the wall and the open board's scroll
// (installed 2026-12 drop, client/js/systems/art-desk.js).
let artCursor = 0;
let artOpenId = null;
let artScroll = 0;
let shellHandlers = {};
let menuPrevSignX = 0;
let menuPrevSignY = 0;
let accountPanelWired = false;

function shellStorage() {
  try { return defaultStorage(); } catch { return null; }
}

function persistShellPrefs() {
  const storage = shellStorage();
  if (!storage) return;
  try {
    saveSlot(storage, SHELL_PREFS_KEY, { ...shellPrefs, textScale: getTextScale() });
  } catch { /* session-only prefs: the shell still works */ }
}

function loadShellPrefs() {
  const storage = shellStorage();
  if (!storage) return;
  try {
    const loaded = loadSlot(storage, SHELL_PREFS_KEY);
    const data = loaded && loaded.data && typeof loaded.data === 'object' ? loaded.data : null;
    if (!data) return;
    shellPrefs = { accountTold: data.accountTold === true };
    if (Number.isFinite(data.textScale)) setTextScale(data.textScale);
  } catch { /* unreadable prefs are no prefs */ }
}
loadShellPrefs();

/** Host wiring for the shell (main.js): onResume (the pause
 * surface's RESUME row — unpausing is the host's state),
 * isPaused (so surfaces opened FROM pause return to it). */
export function setShellHandlers(handlers = {}) {
  shellHandlers = { ...shellHandlers, ...handlers };
  return shellHandlers;
}

/** The credits wall's entries, set by the host (credits.js
 * imports THIS module for its dials, so the wall's data
 * travels by setter, never by import — no cycle). Each entry
 * is an array of display lines (credits.panelText's shape). */
export function setCreditsEntries(entries) {
  creditsEntries = Array.isArray(entries) ? entries : [];
  return creditsEntries.length;
}

function accountIdLine() {
  try {
    const identity = loadIdentity(shellStorage());
    return identity ? identity.accountId : null;
  } catch { return null; }
}

// --- the account panel (DOM, in index.html) -----------------------
// The recovery code is no use as canvas pixels — the player
// has to be able to COPY it. The panel is a DOM surface the
// shell fills and wires: the code in a readonly field with a
// copy button, and the restore path (paste a code, get your
// life back) beside it. In-world voice, honest stakes.
export function openAccountPanel() {
  if (typeof document === 'undefined' || !document.getElementById) return false;
  const panel = document.getElementById('account-panel');
  if (!panel) return false;
  const storage = shellStorage();
  const identity = storage ? loadIdentity(storage) : null;
  const codeField = document.getElementById('account-code');
  if (codeField) codeField.value = identity ? encodeRecoveryCode(identity) : '';
  const idLine = document.getElementById('account-id');
  if (idLine) {
    idLine.textContent = identity
      ? `Account ${identity.accountId} — the governor's book has your name in it.`
      : 'No account on this device yet. Step onto the block and one is made for you.';
  }
  const status = document.getElementById('account-status');
  if (status) status.textContent = '';
  if (!accountPanelWired) {
    accountPanelWired = true;
    const say = (text) => { if (status) status.textContent = text; };
    document.getElementById('account-copy')?.addEventListener('click', async () => {
      const code = codeField ? codeField.value : '';
      if (!code) { say('There is no code to copy — no account lives on this device yet.'); return; }
      try {
        await navigator.clipboard.writeText(code);
        say('Copied. That code IS the account — whoever holds it, holds the life. Keep it like a key.');
      } catch {
        if (codeField && typeof codeField.select === 'function') codeField.select();
        say('The browser refused the copy. The code is selected — copy it by hand.');
      }
    });
    document.getElementById('account-close')?.addEventListener('click', () => {
      panel.hidden = true;
    });
    document.getElementById('account-restore-btn')?.addEventListener('click', () => {
      const field = document.getElementById('account-restore');
      const decoded = decodeRecoveryCode(field ? field.value : '');
      if (!decoded.ok) {
        say('That is not a recovery code. The block does not know it, and neither do I.');
        return;
      }
      const imported = importIdentity(shellStorage(), decoded.record);
      if (!imported.ok) {
        say('That code is broken — the key inside does not bind. Nothing was restored.');
        return;
      }
      say(`Restored: ${imported.identity.accountId}. The block reloads — your life picks up where it was.`);
      setTimeout(() => { try { location.reload(); } catch { /* headless */ } }, 600);
    });
  }
  panel.hidden = false;
  return true;
}

export function closeAccountPanel() {
  if (typeof document === 'undefined' || !document.getElementById) return false;
  const panel = document.getElementById('account-panel');
  if (!panel) return false;
  panel.hidden = true;
  return true;
}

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
    // S6a / Lane C Unit 1 HUD spec: the survival meters ride
    // the state the host already holds (game.survival),
    // read verbatim — NaN when no survival state rides, and
    // the bars simply do not draw.
    hunger: finite(state.survival?.hunger, NaN),
    wet: finite(state.survival?.wet, NaN),
    cold: finite(state.survival?.cold, NaN),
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
  const pad = HUD_PADDING;
  const gap = a11y.layoutGapPx;
  const rowGap = a11y.layoutRowGapPx;
  // WO-17: the bar is 7px, not 6 — a glance needs a bar, not a
  // hairline. Label row sits above it, value right-aligned on
  // the label's own baseline, inside the same column.
  const barH = STAT_BAR_HEIGHT + 1;
  const barBandH = px10 + 5 + barH;

  // WO-17 — THE GRID. The old HUD was one long flow: five text
  // items and seven bars shoulder-to-shoulder in whatever order
  // they wrapped, widths from a character-count ESTIMATE, so
  // the drawn text outran its box and the bars read as one
  // green smear (Zack, playing the shipped game: "the status
  // bars are very busy and overlapping each other visually").
  // Now: three bands with separate jobs, every width taken
  // from the canvas's own measureText under the exact font
  // that will draw it, and columns wide enough to read at a
  // glance. The recorded boxes are the drawn boxes.
  const measure = (text, px, bold = false) => {
    ctx.font = font(px, bold);
    try {
      const w = ctx.measureText(text)?.width;
      if (Number.isFinite(w) && w > 0) return w;
    } catch { /* a stubbed ctx in tests: fall through */ }
    return estTextWidth(text, px);
  };

  const placed = [];
  let cursorY = pad;

  // --- Band A: the hand and the hour — money, product, clock,
  // standing. Measured text items, flowing with wrap.
  const purseCents = finite(state.character?.cash, NaN);
  const bandA = [
    { id: 'cash', text: `${CASH_LABEL} $${Math.floor(hud.cash)}`, color: COLORS.cash },
    ...(Number.isFinite(purseCents)
      ? [{ id: 'purse', text: `${PURSE_LABEL} ${Math.floor(purseCents)}¢`, color: COLORS.good }]
      : []),
    { id: 'product', text: `▣ ${PRODUCT_LABEL} ${Math.floor(hud.product)}/${CONFIG.ECONOMY.productCap}`, color: COLORS.product },
    { id: 'clock', text: `${DAY_LABEL} ${hud.day}  ${hud.clock}`, color: COLORS.text },
    { id: 'globalRep', text: `${GLOBAL_REP_LABEL} ${Math.floor(hud.globalRep)}`, color: COLORS.good },
  ];
  {
    let cx = pad;
    let rowH = px13;
    for (const cell of bandA) {
      const w = measure(cell.text, 13, true);
      if (cx > pad && cx + w > width - pad) {
        cursorY += rowH + rowGap;
        cx = pad;
      }
      placed.push({
        ...cell, x: cx, y: cursorY, w, h: px13,
        draw(x, top) {
          ctx.font = font(13, true);
          drawText(ctx, cell.text, x, top + px13, cell.color);
        },
      });
      cx += w + gap + 4;
    }
    cursorY += rowH + rowGap;
  }

  // --- The bar grid: bands B and C share one column layout,
  // so every bar on the glass lines up under the same columns
  // and no bar ever touches another.
  const bodyBars = [
    { id: 'health', label: HEALTH_LABEL, value: hud.health, load: false },
    { id: 'sanity', label: SANITY_LABEL, value: hud.sanity, load: false },
    { id: 'sleep', label: SLEEP_LABEL, value: hud.sleep, load: false },
    { id: 'battery', label: BATTERY_LABEL, value: hud.battery, load: false },
    ...(Number.isFinite(hud.hunger) ? [{ id: 'hunger', label: HUNGER_LABEL, value: hud.hunger, load: false }] : []),
  ];
  const loadBars = [
    ...(Number.isFinite(hud.wet) ? [{ id: 'wet', label: WET_LABEL, value: hud.wet, load: true }] : []),
    ...(Number.isFinite(hud.cold) ? [{ id: 'cold', label: COLD_LABEL, value: hud.cold, load: true }] : []),
  ];
  const nCols = bodyBars.length;
  const colW = (width - pad * 2 - gap * (nCols - 1)) / nCols;
  const barCell = (cell, col, top) => ({
    id: cell.id, x: pad + col * (colW + gap), y: top, w: colW, h: barBandH,
    draw(x, y) {
      ctx.font = font(10);
      const v = clamp(finite(cell.value, 0), 0, 100);
      // The stat's own marker + tinted label (STAT_CODING):
      // WHICH stat this is never rides on the fill colour or
      // on one shared font colour (phone playtest pass).
      const coding = statCoding(cell.id);
      if (coding) drawStatMarker(ctx, cell.id, x + px10 / 2, y + px10 / 2, px10 + 2);
      drawText(ctx, cell.label, x + px10 + 6, y + px10, coding ? coding.color : COLORS.muted);
      drawText(ctx, Math.ceil(v), x + colW - 2, y + px10, COLORS.text, 'right');
      ctx.fillStyle = COLORS.track;
      ctx.fillRect(x, y + px10 + 5, colW, barH);
      // A LOAD bar (wet/cold) runs the ramp the other way: the
      // fill is the burden — low is dry/warm (good), high is
      // soaked/frozen (bad). Same geometry, opposite meaning,
      // so nobody reads a full WET bar as a good night.
      ctx.fillStyle = cell.load
        ? (v >= 70 ? COLORS.bad : v >= 40 ? COLORS.warn : COLORS.good)
        : (v <= 25 ? COLORS.bad : v <= 50 ? COLORS.warn : COLORS.good);
      ctx.fillRect(x, y + px10 + 5, colW * v / 100, barH);
      // The stat's tick down the track's left edge: per-stat
      // shape delineation between the columns at a glance.
      if (coding) {
        ctx.fillStyle = coding.color;
        ctx.fillRect(x, y + px10 + 5, 3, barH);
      }
    },
  });

  // --- Band B: the body — health, sanity, sleep, battery,
  // hunger. One bar per column, nothing else on the row.
  bodyBars.forEach((cell, col) => placed.push(barCell(cell, col, cursorY)));
  cursorY += barBandH + rowGap;

  // --- Band C: the burdens (wet, cold) in the first columns,
  // then the faction reps as measured chips on the same label
  // row — glyph + colour + number, never colour-only (WO-X04).
  loadBars.forEach((cell, col) => placed.push(barCell(cell, col, cursorY)));
  {
    let cx = pad + loadBars.length * (colW + gap);
    const chips = ['rock', 'down', 'side'].map((faction) => ({
      id: `rep-${faction}`,
      text: `${factionTag(faction)} ${Math.floor(hud[faction])}`,
      color: FACTION_CODING[faction].color,
    }));
    let chipRowY = cursorY;
    for (const chip of chips) {
      const w = measure(chip.text, 10, false);
      if (cx > pad && cx + w > width - pad) {
        chipRowY += px10 + rowGap;
        cx = pad;
      }
      placed.push({
        ...chip, x: cx, y: chipRowY, w, h: px10,
        draw(x, top) {
          ctx.font = font(10);
          drawText(ctx, chip.text, x, top + px10, chip.color);
        },
      });
      cx += w + gap;
    }
    cursorY += Math.max(loadBars.length ? barBandH : 0, (chipRowY - cursorY) + px10);
  }

  const hudHeight = cursorY + pad;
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
  for (const item of placed) {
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

  // WO-17: widths come from the canvas's own measureText
  // under the exact drawing font, same as the HUD grid — the
  // estimator's boxes let drawn text outrun its slot.
  const plateMeasure = (text, px, bold = false) => {
    ctx.font = font(px, bold);
    try {
      const w = ctx.measureText(text)?.width;
      if (Number.isFinite(w) && w > 0) return w;
    } catch { /* stubbed ctx: fall through */ }
    return estTextWidth(text, px);
  };
  const nameItem = {
    id: 'zone-name', w: plateMeasure(status.label, ZONE_UI_DIALS.namePx, true), h: namePx,
    draw(x, rowTop) {
      ctx.font = font(ZONE_UI_DIALS.namePx, true);
      drawText(ctx, status.label, x, rowTop + namePx, COLORS.text);
    },
  };
  const tagItems = FACTION_IDS.map((faction) => {
    const level = status.presence[faction]?.level || 'absent';
    const text = `${factionTag(faction)} ${level}`;
    return {
      id: `zone-presence-${faction}`, w: plateMeasure(text, ZONE_UI_DIALS.tagPx), h: tagPx,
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

// DEFECT-FIX (2026-12-05, operator on v18: "minimap of the
// DTES doesn't track"): the old minimap fitted the WHOLE world
// frame (220,672 x 181,664 world px — Stanley Park to Clark
// Drive) into the panel, scale 0.000683. The DTES slice the
// game is played in occupied ~59x38 px of it, the 12px player
// dot spanned ~550 m of world, and a 100 m walk moved the dot
// ~2.2 px — under its own radius (measured:
// tools/minimap_scale_test.mjs, pre-fix). The minimap now
// shows a window of the DTES slice that FOLLOWS the player:
// 18,200 x 9,200 world px (569 x 288 m at the shipped
// 32 px/m — about five blocks across), same world transform
// the game renders with (world px in, one linear projection),
// clamped to the slice the dealt streets span. Off-slice, the
// window pins to the slice edge and the dot rides the panel
// edge, so the player is never lost off the map.
const MINIMAP_VIEW_WIDTH = 18200;
const MINIMAP_VIEW_HEIGHT = 9200;

function drawMinimap(ctx, state, width, hudHeight = lastHudHeight) {
  if (!cityMap) return;
  const player = playerFrom(state);
  const mapWidth = finite(cityMap.width, DEFAULT_WIDTH);
  const mapHeight = finite(cityMap.height, DEFAULT_HEIGHT);
  const x = width - MINIMAP_WIDTH - MINIMAP_MARGIN;
  const y = hudHeight + MINIMAP_MARGIN;
  recordBox('minimap', x, y, MINIMAP_WIDTH, MINIMAP_HEIGHT);
  const innerX = x + 9;
  const innerY = y + 24;
  const innerWidth = MINIMAP_WIDTH - 18;
  const innerHeight = MINIMAP_HEIGHT - 48;

  // The DTES slice: the dealt avenues run from the slice's
  // west edge to the world frame's east edge, the cross
  // streets from its north edge to the south edge (map.js) —
  // so the slice is recoverable from the map's own data.
  let sliceX = 0;
  let sliceY = 0;
  for (const street of cityMap.streets || []) sliceX = Math.min(sliceX || street.x, street.x);
  for (const street of cityMap.crossStreets || []) sliceY = Math.min(sliceY || street.y, street.y);
  const sliceWidth = Math.max(1, mapWidth - sliceX);
  const sliceHeight = Math.max(1, mapHeight - sliceY);
  const viewWidth = Math.min(MINIMAP_VIEW_WIDTH, sliceWidth);
  const viewHeight = Math.min(MINIMAP_VIEW_HEIGHT, sliceHeight);
  const focusX = Number.isFinite(player.x) ? player.x : sliceX + sliceWidth / 2;
  const focusY = Number.isFinite(player.y) ? player.y : sliceY + sliceHeight / 2;
  const winX = clamp(focusX - viewWidth / 2, sliceX, sliceX + sliceWidth - viewWidth);
  const winY = clamp(focusY - viewHeight / 2, sliceY, sliceY + sliceHeight - viewHeight);
  const scale = Math.min(innerWidth / viewWidth, innerHeight / viewHeight);
  const groundX = innerX + (innerWidth - viewWidth * scale) / 2;
  const groundY = innerY + (innerHeight - viewHeight * scale) / 2;
  const groundWidth = viewWidth * scale;
  const groundHeight = viewHeight * scale;
  const offsetX = groundX - winX * scale;
  const offsetY = groundY - winY * scale;

  ctx.fillStyle = COLORS.shade;
  ctx.fillRect(x, y, MINIMAP_WIDTH, MINIMAP_HEIGHT);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.strokeRect(x + 0.5, y + 0.5, MINIMAP_WIDTH - 1, MINIMAP_HEIGHT - 1);
  ctx.font = font(10, true);
  drawText(ctx, 'MAP', x + 9, y + 16, COLORS.muted);

  // Map content clips to the ground rect: the window shows a
  // slice of a larger world, and unclipped streets would paint
  // across the panel and the HUD beyond it.
  ctx.save();
  ctx.fillStyle = COLORS.block;
  ctx.fillRect(groundX, groundY, groundWidth, groundHeight);
  // Guarded the way wrapText guards measureText: every real
  // canvas has clip(), the headless layout stubs do not, and
  // a stub has no raster for the clip to protect anyway.
  if (typeof ctx.clip === 'function') {
    ctx.beginPath();
    ctx.rect(groundX, groundY, groundWidth, groundHeight);
    ctx.clip();
  }

  // Streets draw at a 2px floor (was 1px): at phone size a
  // 1px line is a rumour (phone playtest pass).
  ctx.fillStyle = COLORS.road;
  for (const street of cityMap.streets || []) {
    ctx.fillRect(
      offsetX + street.x * scale,
      offsetY + street.y * scale,
      Math.max(2, street.width * scale),
      Math.max(2, street.height * scale),
    );
  }
  for (const street of cityMap.crossStreets || []) {
    ctx.fillRect(
      offsetX + street.x * scale,
      offsetY + street.y * scale,
      Math.max(2, street.width * scale),
      Math.max(2, street.height * scale),
    );
  }

  const stall = economy?.stall;
  if (stall && Number.isFinite(stall.x) && Number.isFinite(stall.y)) {
    // Paper-backed so the marker reads on any ground.
    ctx.fillStyle = COLORS.text;
    ctx.fillRect(offsetX + stall.x * scale - 4.5, offsetY + stall.y * scale - 4.5, 9, 9);
    ctx.fillStyle = COLORS.stall;
    ctx.fillRect(offsetX + stall.x * scale - 3, offsetY + stall.y * scale - 3, 6, 6);
  }
  if (Number.isFinite(player.x) && Number.isFinite(player.y)) {
    // The player dot grew and wears a paper ring: at the old
    // 3px it vanished into the street grid on a phone. The dot
    // clamps to the ground rect's edge when the player stands
    // outside the window (off-slice), so it always shows.
    const dotX = clamp(offsetX + player.x * scale, groundX + 6, groundX + groundWidth - 6);
    const dotY = clamp(offsetY + player.y * scale, groundY + 6, groundY + groundHeight - 6);
    ctx.fillStyle = COLORS.text;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (state.state === 'play' && !state.paused) {
    drawPonyMap(ctx, player, {
      x: groundX, y: groundY, w: groundWidth, h: groundHeight, scale, offsetX, offsetY,
    });
  }
  let zone = UNKNOWN_ZONE;
  if (typeof cityMap.getZone === 'function' && Number.isFinite(player.x) && Number.isFinite(player.y)) {
    zone = cityMap.getZone(player.x, player.y);
  }
  ctx.font = font(12, true);
  drawText(ctx, zone, x + MINIMAP_WIDTH / 2, y + MINIMAP_HEIGHT - 11, COLORS.text, 'center');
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
  // Phone fit (playtest remainder, receipts/PLAYTEST-JOURNAL-FIX.md):
  // the panel cannot outgrow the canvas, so when the scaled
  // title's measure outruns the capped panel — at display boost
  // the pause title measures 1101px against the 960px glass —
  // the title, not the panel, gives: it draws at the largest
  // size whose measure fits the panel's own title allowance
  // (panelW - 64, the same 64 the widen rule above grants).
  // The panel's geometry is unchanged (panelH still reflows
  // off the unfitted titlePx); every title that fits — desktop
  // included — draws at exactly the shipped size.
  let titleDrawPx = titlePx;
  let titleDrawW = titleW;
  if (titleW > panelW - 64 && titleW > 0) {
    titleDrawPx = Math.max(1, Math.floor(titlePx * ((panelW - 64) / titleW)));
    titleDrawW = String(title).length * titleDrawPx * a11y.charWidthRatio;
  }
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
  ctx.font = `bold ${titleDrawPx}px ${FONT_FAMILY}`;
  drawText(ctx, title, width / 2, y + 52, COLORS.text, 'center');
  recordBox('panel', x, y, panelW, panelH);
  recordBox('panel-title', width / 2 - titleDrawW / 2, y + 52 - titleDrawPx, titleDrawW, titleDrawPx);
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

function pauseRowText(row) {
  switch (row) {
    case 'resume': return 'RESUME';
    case 'sound': return `SOUND: ${AudioSFX.status().muted ? 'OFF' : 'ON'}`;
    case 'volume': {
      const v = Math.round(AudioSFX.getVolume() * 10);
      return `VOLUME ${'█'.repeat(v)}${'░'.repeat(10 - v)} ${Math.round(AudioSFX.getVolume() * 100)}%`;
    }
    case 'text': return `TEXT SIZE: ${getTextScale().toFixed(2)}×  ◀ ▶`;
    case 'account': return 'ACCOUNT + RECOVERY CODE';
    case 'manuals': return 'FIELD MANUALS';
    case 'credits': return 'CREDITS WALL';
    case 'art': return `ART DESK — ${artDesk.status().installed} BOARDS`;
    case 'journal': return 'STREET JOURNAL';
    default: return row;
  }
}

// One manual's readable lines: the Root layers first (where
// the record carries them), then the verbatim body, wrapped
// to the panel. Cached per record + text scale.
function manualLines(ctx, record, panelW) {
  const key = `${record.id}@${getTextScale()}`;
  if (manualLinesCache && manualLinesCache.key === key) return manualLinesCache.lines;
  const blocks = [];
  if (record.how) blocks.push(`HOW — ${record.how}`);
  if (record.why) blocks.push(`WHY — ${record.why}`);
  if (record.eli25) blocks.push(`ELI25 — ${record.eli25}`);
  if (record.body) blocks.push(record.body);
  const lines = [];
  for (const block of blocks) {
    for (const rawLine of String(block).split('\n')) {
      if (!rawLine.trim()) { lines.push(''); continue; }
      lines.push(...wrapText(ctx, rawLine, 11, false, panelW - 48, 40).lines);
    }
    lines.push('');
  }
  manualLinesCache = { key, lines };
  return lines;
}

function drawMenu(ctx, state, width, height) {
  if (!activeMenu) return;
  if (activeMenu !== 'select') {
    for (const id of ['select-name-prev', 'select-name-next', 'select-look-prev', 'select-look-next']) {
      unregisterHitTarget(id);
    }
  }
  if (activeMenu !== 'menu') unregisterHitTarget('menu-restore');
  if (activeMenu === 'menu') {
    const panel = drawPanel(ctx, width, height, GAME_TITLE);
    drawMenuLine(ctx, 'menu-subtitle', GAME_SUBTITLE, width / 2, panel.y + 100, panel.w, 13, false, COLORS.muted);
    // Told once, at first boot, in the open (Unit 1): an
    // account exists, it lives and dies with this browser,
    // and its key page has a home. After the telling, the
    // line retires to the standing hint.
    if (!shellPrefs.accountTold) {
      let y = drawMenuLine(ctx, 'menu-account-1', ACCOUNT_NOTICE_1, width / 2, panel.y + 128, panel.w, 12, false, COLORS.text);
      y = drawMenuLine(ctx, 'menu-account-2', ACCOUNT_NOTICE_2, width / 2, y + 4, panel.w, 12, false, COLORS.warn);
      void y;
    } else {
      drawMenuLine(ctx, 'menu-pause-hint', PAUSE_HINT, width / 2, panel.y + 132, panel.w, 12, false, COLORS.muted);
    }
    drawMenuLine(ctx, 'menu-start', START_PROMPT, width / 2, panel.y + 228, panel.w, 15, true, COLORS.cash);
    registerMenuAction(ctx, START_PROMPT, width / 2, panel.y + 228, 15, panel.w);
    // The fresh-boot restore path (Unit 1): key 4, or the
    // line itself as a canvas hit target — the same press.
    drawMenuLine(ctx, 'menu-restore', RESTORE_LINE, width / 2, panel.y + 262, panel.w, 12, true, COLORS.good);
    registerHitTarget({
      id: 'menu-restore', action: 'choice4',
      x: width / 2 - estTextWidth(RESTORE_LINE, 12) / 2, y: panel.y + 262 - scaledFontPx(12),
      width: estTextWidth(RESTORE_LINE, 12), height: scaledFontPx(12) + 6,
      bounds: { width, height },
    });
    return;
  }
  if (activeMenu === 'select') {
    const panel = drawPanel(ctx, width, height, SELECT_TITLE);
    const view = getSelectionView();
    drawMenuLine(ctx, 'select-body', SELECT_BODY, width / 2, panel.y + 84, panel.w, 13, false, COLORS.muted);
    drawMenuLine(ctx, 'select-name-label', 'YOUR NAME ON THE BLOCK', width / 2, panel.y + 112, panel.w, 11, true, COLORS.muted);
    const nameRow = `◀  ${view.name.toUpperCase()}  ▶`;
    drawMenuLine(ctx, 'select-name', nameRow, width / 2, panel.y + 136, panel.w, 16, true,
      view.cursor === 0 ? COLORS.cash : COLORS.text);
    registerHitTarget({
      id: 'select-name-prev', action: 'choice1',
      x: width / 2 - 170, y: panel.y + 136 - scaledFontPx(16), width: 80, height: scaledFontPx(16) + 8,
      bounds: { width, height },
    });
    registerHitTarget({
      id: 'select-name-next', action: 'choice2',
      x: width / 2 + 90, y: panel.y + 136 - scaledFontPx(16), width: 80, height: scaledFontPx(16) + 8,
      bounds: { width, height },
    });
    drawMenuLine(ctx, 'select-look-label', 'YOUR LOOK', width / 2, panel.y + 166, panel.w, 11, true, COLORS.muted);
    const lookRow = `◀  ${view.look.label}  ▶`;
    drawMenuLine(ctx, 'select-look', lookRow, width / 2, panel.y + 190, panel.w, 16, true,
      view.cursor === 1 ? COLORS.cash : COLORS.text);
    registerHitTarget({
      id: 'select-look-prev', action: 'choice3',
      x: width / 2 - 170, y: panel.y + 190 - scaledFontPx(16), width: 80, height: scaledFontPx(16) + 8,
      bounds: { width, height },
    });
    registerHitTarget({
      id: 'select-look-next', action: 'choice4',
      x: width / 2 + 90, y: panel.y + 190 - scaledFontPx(16), width: 80, height: scaledFontPx(16) + 8,
      bounds: { width, height },
    });
    // The pick, standing there: what you choose is what walks.
    drawFigurePreview(ctx, width / 2, panel.y + 246, view.look, 2);
    const worn = [view.cosmetics.outfit?.name, view.cosmetics.title?.name, view.cosmetics.companion?.name]
      .filter(Boolean);
    if (worn.length) {
      drawMenuLine(ctx, 'select-worn', `Wearing: ${worn.join(' · ')}`, width / 2, panel.y + 282, panel.w, 11, false, COLORS.muted);
    }
    drawMenuLine(ctx, 'select-action', SELECT_ACTION, width / 2, panel.y + panel.h - 30, panel.w, 15, true, COLORS.cash);
    registerMenuAction(ctx, SELECT_ACTION, width / 2, panel.y + panel.h - 30, 15, panel.w);
    return;
  }
  if (activeMenu === 'pause') {
    const panel = drawPanel(ctx, width, height, 'PAUSED — EVEN THE PIGEONS ARE WAITING');
    const rowH = scaledFontPx(13) + 7;
    const firstRowY = 84;
    // The rows page instead of overflowing (phone playtest,
    // 2026-12-06): the standing account line and the note own the
    // bottom of the panel, and at display boost a 13px row measures
    // 32px, so nine rows walked straight over the account line. The
    // allowance is therefore measured in the same scaled pixels as
    // the rows, and the page line reserves a row of its own.
    const bottomBlock = scaledFontPx(11) + scaledFontPx(12) + 26;
    const pageLineH = scaledFontPx(10) + 4;
    let rowsFit = Math.max(1, Math.floor((panel.h - bottomBlock - firstRowY) / rowH));
    if (PAUSE_ROWS.length > rowsFit) {
      rowsFit = Math.max(1, Math.floor((panel.h - bottomBlock - pageLineH - firstRowY) / rowH));
    }
    const pageStart = Math.floor(pauseCursor / rowsFit) * rowsFit;
    PAUSE_ROWS.slice(pageStart, pageStart + rowsFit).forEach((row, i) => {
      const index = pageStart + i;
      const selected = index === pauseCursor;
      const text = `${selected ? '▶ ' : '  '}${pauseRowText(row)}`;
      drawMenuLine(ctx, `pause-row-${row}`, text, width / 2, panel.y + firstRowY + i * rowH, panel.w, 13,
        selected, selected ? COLORS.cash : COLORS.text);
    });
    if (PAUSE_ROWS.length > rowsFit) {
      drawMenuLine(ctx, 'pause-page', `page ${Math.floor(pauseCursor / rowsFit) + 1}/${Math.ceil(PAUSE_ROWS.length / rowsFit)} — ${PAUSE_ROWS.length} rows`,
        width / 2, panel.y + firstRowY + rowsFit * rowH + 2, panel.w, 10, false, COLORS.muted);
    }
    // The standing account line (Unit 1): the pause surface
    // always says whose life this is and where its key lives.
    const account = accountIdLine();
    drawMenuLine(ctx, 'pause-account', account
      ? `Account ${account} — its key page is the ACCOUNT row above.`
      : 'No account read on this device yet.', width / 2, panel.y + panel.h - 46, panel.w, 11, false, COLORS.muted);
    drawMenuLine(ctx, 'pause-note', 'Your poor decisions will be preserved exactly as you left them.', width / 2, panel.y + panel.h - 24, panel.w, 12, false, COLORS.muted);
    return;
  }
  if (activeMenu === 'dead') {
    // Your own death, itemised (Unit 2): what took you (Lane
    // C's cause, plumbed through the stain the loop wrote),
    // what you lost, where the stain waits, how you come back.
    const panel = drawPanel(ctx, width, height, DEAD_TITLE);
    const stain = state.lastStain || null;
    // THE CAUSE IS READ LIVE, NOT ONLY FROM THE STAIN. The stain
    // is written at the respawn door (main.js handleDeath), so on
    // the one screen where a player asks what killed them there is
    // no stain yet — Lane C's epitaph table has been correct since
    // the day it landed and unreachable on every death since. The
    // killing damage applier names its cause (game.lastDeathCause)
    // and survival's harm ledger keeps the dominant one; either
    // answers before the ledger does.
    const liveCause = state.lastDeathCause || state.survival?.lastHarmCause || null;
    const causeLine = deathCauseLine(stain?.cause || normalizeCause(liveCause));
    let y = drawMenuLine(ctx, 'dead-cause', causeLine, width / 2, panel.y + 104, panel.w, 15, true, COLORS.warn);
    const status = state.status || {};
    y = drawMenuLine(ctx, 'dead-kept', `The book keeps your standing: REP ${finite(status.rep, 0)} · ${status.tier || 'T0'}. Rep is not buried with the body.`,
      width / 2, y + 14, panel.w, 13, false, COLORS.text);
    const lockerCount = Array.isArray(state.character?.locker) ? state.character.locker.length : 0;
    y = drawMenuLine(ctx, 'dead-locker', lockerCount
      ? `The locker keeps its ${lockerCount} item${lockerCount === 1 ? '' : 's'}. The hand comes back empty.`
      : 'The hand comes back empty. It left empty too.', width / 2, y + 8, panel.w, 13, false, COLORS.text);
    // Where you fell is the same number the stain is written at
    // (handleDeath records Player.x/y at the respawn door), so the
    // line is truthful before the ledger exists — and without it
    // the screen silently drops the one coordinate that tells the
    // player where to go meet themselves.
    const fall = stain && Number.isFinite(stain.x) && Number.isFinite(stain.y)
      ? stain
      : (Number.isFinite(state.player?.x) && Number.isFinite(state.player?.y) ? state.player : null);
    if (fall) {
      y = drawMenuLine(ctx, 'dead-stain', `Your stain waits at (${Math.round(fall.x)}, ${Math.round(fall.y)}) — go and meet yourself.`,
        width / 2, y + 8, panel.w, 13, false, COLORS.muted);
    }
    void y;
    drawMenuLine(ctx, 'dead-respawn', RESPAWN_LINE, width / 2, panel.y + panel.h - 32, panel.w, 15, true, COLORS.cash);
    registerMenuAction(ctx, RESPAWN_LINE, width / 2, panel.y + panel.h - 32, 15, panel.w);
    return;
  }
  if (activeMenu === 'win') {
    // The ladder, topped (Unit 2): T4 with nowhere left to
    // climb (status.next is null only at the top).
    const panel = drawPanel(ctx, width, height, WIN_TITLE);
    const status = state.status || {};
    const name = String(state.character?.name || 'RUNNER').toUpperCase();
    let y = drawMenuLine(ctx, 'win-name', `${name} · TIER 4 · REP ${finite(status.rep, 0)}`, width / 2, panel.y + 104, panel.w, 15, true, COLORS.cash);
    y = drawMenuLine(ctx, 'win-cash', `$${Math.floor(finite(status.cashHandled, 0) / 100)} moved through your hands to get here.`,
      width / 2, y + 14, panel.w, 13, false, COLORS.text);
    y = drawMenuLine(ctx, 'win-line-1', 'Every corner knows the name. Every crew pays the tithe without being asked.',
      width / 2, y + 8, panel.w, 13, false, COLORS.text);
    y = drawMenuLine(ctx, 'win-line-2', 'The golden ghost walks at dawn now, and it is you.',
      width / 2, y + 8, panel.w, 13, false, COLORS.muted);
    void y;
    drawMenuLine(ctx, 'win-action', 'Press ACTION — walk the block as a legend.', width / 2, panel.y + panel.h - 32, panel.w, 15, true, COLORS.cash);
    registerMenuAction(ctx, 'Press ACTION — walk the block as a legend.', width / 2, panel.y + panel.h - 32, 15, panel.w);
    return;
  }
  if (activeMenu === 'manuals') {
    const panel = drawPanel(ctx, width, height, 'FIELD MANUALS');
    const list = manualSections();
    const pageSize = 9;
    const pageStart = Math.floor(manualCursor / pageSize) * pageSize;
    list.slice(pageStart, pageStart + pageSize).forEach((entry, i) => {
      const index = pageStart + i;
      const selected = index === manualCursor;
      drawMenuLine(ctx, `manual-row-${entry.id}`, `${selected ? '▶ ' : '  '}${entry.title}`,
        width / 2, panel.y + 88 + i * (scaledFontPx(12) + 6), panel.w, 12, selected,
        selected ? COLORS.cash : COLORS.text);
    });
    if (!list.length) {
      drawMenuLine(ctx, 'manuals-empty', 'The shelf is empty.', width / 2, panel.y + 120, panel.w, 13, false, COLORS.muted);
    }
    drawMenuLine(ctx, 'manuals-foot', '↑↓ choose · E open · Esc unpauses', width / 2, panel.y + panel.h - 26, panel.w, 12, false, COLORS.muted);
    return;
  }
  if (activeMenu === 'manual') {
    const record = manualOpenId ? manualSection(manualOpenId) : null;
    const panel = drawPanel(ctx, width, height, record ? record.title : 'FIELD MANUALS');
    if (record) {
      const lines = manualLines(ctx, record, panel.w);
      const perPage = 13;
      const start = Math.min(Math.floor(manualScroll), Math.max(0, lines.length - perPage));
      ctx.font = font(11);
      lines.slice(start, start + perPage).forEach((line, i) => {
        drawText(ctx, line, panel.x + 24, panel.y + 84 + i * (scaledFontPx(11) + 4), COLORS.text);
      });
      drawMenuLine(ctx, 'manual-foot', '↑↓ scroll · E back to the shelf', width / 2, panel.y + panel.h - 26, panel.w, 12, false, COLORS.muted);
    }
    return;
  }
  if (activeMenu === 'credits') {
    const panel = drawPanel(ctx, width, height, 'CREDITS WALL');
    const lines = creditsEntries.flatMap((entry) => [...entry, '']);
    if (!lines.length) {
      drawMenuLine(ctx, 'credits-empty', 'The wall is not hung yet.', width / 2, panel.y + 120, panel.w, 13, false, COLORS.muted);
    } else {
      const perPage = 14;
      const start = Math.min(Math.floor(creditsScroll), Math.max(0, lines.length - perPage));
      ctx.font = font(11);
      lines.slice(start, start + perPage).forEach((line, i) => {
        drawText(ctx, line, panel.x + 24, panel.y + 84 + i * (scaledFontPx(11) + 4),
          i % 3 === 0 ? COLORS.text : COLORS.muted);
      });
    }
    drawMenuLine(ctx, 'credits-foot', '↑↓ scroll · E back', width / 2, panel.y + panel.h - 26, panel.w, 12, false, COLORS.muted);
    return;
  }
  if (activeMenu === 'art') {
    // The Art Desk (client/js/systems/art-desk.js): the installed
    // Weave/Gemini boards, one row each, thumb hung at the left.
    // The boards are the art lane's paperwork — locators, palettes,
    // prop families — so the wall shows them as what they are instead
    // of pretending a reference sheet is a tile.
    const panel = drawPanel(ctx, width, height, 'ART DESK');
    const st = artDesk.status();
    const rows = artDesk.rows();
    drawMenuLine(ctx, 'art-sub', `${st.installed} boards hung · ${st.held} held · ${Math.round(st.derivativeBytes / 1048576)} MB of derivatives, masters left in the estate`,
      width / 2, panel.y + 74, panel.w, 10, false, COLORS.muted);
    const rowH = scaledFontPx(12) + 8;
    // The footer owns the bottom of the panel, and a plate is only
    // hung as wide as its own row is tall — at display boost a fixed
    // 96px thumb is taller than the row pitch and the boards smear
    // into each other.
    const firstRowY = 98;
    const bottomBlock = scaledFontPx(12) + 34;
    const pageSize = Math.max(1, Math.floor((panel.h - bottomBlock - firstRowY) / rowH));
    const pageStart = Math.floor(artCursor / pageSize) * pageSize;
    rows.slice(pageStart, pageStart + pageSize).forEach((entry, i) => {
      const index = pageStart + i;
      const selected = index === artCursor;
      const y = panel.y + firstRowY + i * rowH;
      const thumb = artDesk.image(entry.board, 'thumb');
      if (thumb) {
        const ratio = thumb.height / thumb.width;
        const tw = Math.max(24, Math.min(96, Math.round((rowH - 6) / ratio)));
        const th = Math.round(tw * ratio);
        ctx.drawImage(thumb, panel.x + 18, y - th + 3, tw, th);
      } else {
        drawText(ctx, '▨', panel.x + 22, y, COLORS.muted);
      }
      drawMenuLine(ctx, `art-row-${entry.board.id}`,
        `${selected ? '▶ ' : '  '}${entry.held ? '✗ HELD ' : ''}${artDesk.label(entry.board)} — ${artDesk.byWorkflow(entry.board)}`,
        width / 2 + 40, y, panel.w - 120, 12, selected, selected ? COLORS.cash : COLORS.text);
    });
    if (!rows.length) {
      drawMenuLine(ctx, 'art-empty', 'The crate is empty.', width / 2, panel.y + 120, panel.w, 13, false, COLORS.muted);
    }
    drawMenuLine(ctx, 'art-foot', '↑↓ choose · E open · Esc unpauses', width / 2, panel.y + panel.h - scaledFontPx(12) - 10, panel.w, 12, false, COLORS.muted);
    return;
  }
  if (activeMenu === 'board') {
    const row = artDesk.rows().find((entry) => entry.board.id === artOpenId);
    const board = row ? row.board : null;
    const panel = drawPanel(ctx, width, height, board ? artDesk.label(board) : 'ART DESK');
    if (!board) {
      drawMenuLine(ctx, 'board-gone', 'That board is not on the wall.', width / 2, panel.y + 120, panel.w, 13, false, COLORS.muted);
    } else if (row.held) {
      // GAP, said out loud: the held sheet's reason is the content,
      // so it never truncates — the type shrinks until the whole
      // reason sits above the master line.
      const lineStart = panel.y + 100;
      const idY = panel.y + panel.h - (scaledFontPx(10) + 34);
      let px = 12;
      let lines = wrapText(ctx, `HELD — ${board.holdReason}`, px, false, panel.w - 64, px).lines;
      while (px > 8 && lines.length * (scaledFontPx(px) + 5) > idY - lineStart) {
        px -= 1;
        lines = wrapText(ctx, `HELD — ${board.holdReason}`, px, false, panel.w - 64, px).lines;
      }
      ctx.font = font(px);
      lines.forEach((line, i) => {
        drawText(ctx, line, panel.x + 32, lineStart + i * (scaledFontPx(px) + 5), COLORS.warn);
      });
      drawMenuLine(ctx, 'board-held-id', `${board.sourceMember} · master sha256 ${board.masterSha256.slice(0, 16)}`,
        width / 2, idY, panel.w, 10, false, COLORS.muted);
    } else {
      const img = artDesk.image(board, 'sheet');
      // The record block and the footer reserve their own scaled
      // height, so the plate cannot land on top of either at display
      // boost (the phone shot, 2026-12-06: three 10px meta lines
      // measure 69px, and a fixed panel.h-62 start put the last one
      // on the footer).
      const metaH = scaledFontPx(10) + 3;
      const footH = scaledFontPx(11) + 12;
      const metaTop = panel.y + panel.h - footH - 3 * metaH - 8;
      const topY = panel.y + 92;
      const availW = panel.w - 56;
      const availH = Math.max(28, metaTop - topY - 8);
      if (img) {
        const scale = Math.min(availW / img.width, availH / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const off = Math.min(artScroll, Math.max(0, h - availH));
        ctx.drawImage(img, panel.x + (panel.w - w) / 2, topY + (availH - h) / 2 + off, w, h);
      } else {
        drawMenuLine(ctx, 'board-pending', 'The plate has not arrived — offline, or it never hung. The record below stands either way.',
          width / 2, panel.y + 118, panel.w, 12, false, COLORS.muted);
      }
      ctx.font = font(10);
      const meta = [
        board.workflow,
        `Master ${board.masterSha256.slice(0, 16)} · ${board.masterBytes} B`,
        `derivative ${board.sheetFile} · ${board.sheetBytes} B`,
      ];
      meta.forEach((line, i) => {
        drawText(ctx, line, panel.x + 28, metaTop + i * metaH,
          i === 0 ? COLORS.text : COLORS.muted);
      });
    }
    drawMenuLine(ctx, 'board-foot', '↑↓ scroll · E back to the wall', width / 2, panel.y + panel.h - scaledFontPx(11) - 8, panel.w, 11, false, COLORS.muted);
    return;
  }
  if (activeMenu === 'journal') {
    const panel = drawPanel(ctx, width, height, JOURNAL_TITLE);
    const journal = state.journal || {};
    const legit = journal.legit || [];
    const burns = journal.burns || [];
    const total = legit.length + burns.length;
    if (total === 0) {
      drawMenuLine(ctx, 'journal-empty', JOURNAL_EMPTY, width / 2, panel.y + 120, panel.w, 13, false, COLORS.muted);
    } else {
      // The book itself, latest first (the audit: the journal
      // rendered a count and nothing else).
      const entries = [...legit.map((e) => ({ e, burn: false })), ...burns.map((e) => ({ e, burn: true }))]
        .slice(-8).reverse();
      entries.forEach((entry, i) => {
        const raw = entry.e;
        const text = typeof raw === 'string' ? raw
          : String(raw?.text || raw?.label || raw?.title || raw?.kind || 'a handoff');
        drawMenuLine(ctx, `journal-entry-${i}`, `${entry.burn ? '✗ ' : '✓ '}${text}`,
          width / 2, panel.y + 96 + i * (scaledFontPx(11) + 5), panel.w, 11, false,
          entry.burn ? COLORS.warn : COLORS.text);
      });
    }
    // S6a / Lane A Unit 4: the quest log surface. The data
    // layer is live on the game object (game.quests offers /
    // active / records; game.missions active / current /
    // completions) — this is its rendering, in the journal
    // where Lane F settled it (J is jobs; the journal lives
    // in pause). Read-only: the lists are refresh-safe.
    const questLines = [];
    if (state.quests) {
      for (const entry of state.quests.active()) {
        const p = entry.progress || {};
        questLines.push(`▸ ${entry.offer?.title || entry.id} · phase ${p.phase ?? 0}${Number.isFinite(p.distancePx) ? ` · ${p.distancePx}px` : ''}`);
      }
      for (const offer of state.quests.offers().slice(0, 3)) {
        questLines.push(`· ${offer.title || offer.id}${Number.isFinite(offer.payCents) ? ` — ${offer.payCents}¢` : ''}`);
      }
      for (const rec of state.quests.records().slice(-3)) {
        questLines.push(`✓ ${rec.title || rec.id} +${rec.paidCents ?? 0}¢`);
      }
    }
    if (state.missions) {
      for (const inst of state.missions.active()) {
        const cur = state.missions.current(inst.id);
        questLines.push(`▸ ${inst.title} · ${cur?.objective?.prompt || ''}`);
      }
      for (const rec of state.missions.completions().slice(-2)) {
        questLines.push(`✓ ${rec.title} — ${rec.text}`);
      }
    }
    if (questLines.length) {
      const step = scaledFontPx(11) + 5;
      const y = panel.y + 96 + (total === 0 ? 24 : Math.min(total, 8) * step) + 12;
      drawMenuLine(ctx, 'journal-quests-title', '— THE BOARD —', width / 2, y, panel.w, 11, true, COLORS.accent);
      questLines.slice(0, 6).forEach((line, i) => {
        drawMenuLine(ctx, `journal-quest-${i}`, line, width / 2, y + (i + 1) * step, panel.w, 11, false, COLORS.text);
      });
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

// The pause surface's rows, in cursor order (Closure Lane F).
// Activation and adjustment live below; the draw side renders
// exactly this list, so the two can never drift.
// The ART DESK row goes last, behind the STREET JOURNAL: the journal
// is the player's own account of the block and keeps the cursor
// distance it had before the art drop landed; the desk is the
// paperwork about how the block was drawn.
const PAUSE_ROWS = [
  'resume', 'sound', 'volume', 'text', 'account', 'manuals', 'credits', 'journal', 'art',
];

function menuMoveEdges() {
  const move = input?.getMoveVector?.() || { x: 0, y: 0 };
  const signX = Math.sign(move.x || 0);
  const signY = Math.sign(move.y || 0);
  const edges = {
    x: signX !== 0 && menuPrevSignX === 0 ? signX : 0,
    y: signY !== 0 && menuPrevSignY === 0 ? signY : 0,
    levelY: signY,
  };
  menuPrevSignX = signX;
  menuPrevSignY = signY;
  return edges;
}

function adjustPauseRow(row, dir) {
  if (row === 'sound') { AudioSFX.toggleMute(); return; }
  if (row === 'volume') {
    AudioSFX.setVolume(Math.round((AudioSFX.getVolume() + dir * 0.1) * 100) / 100);
    return;
  }
  if (row === 'text') {
    setTextScale(Math.round((getTextScale() + dir * 0.1) * 100) / 100);
    persistShellPrefs();
  }
}

function activatePauseRow(row) {
  if (row === 'resume') { shellHandlers.onResume?.(); return; }
  if (row === 'sound') { AudioSFX.toggleMute(); return; }
  if (row === 'volume') {
    const next = AudioSFX.getVolume() >= 1 ? 0 : Math.round((AudioSFX.getVolume() + 0.25) * 100) / 100;
    AudioSFX.setVolume(next);
    return;
  }
  if (row === 'text') {
    const steps = [0.8, 1, 1.25, 1.6];
    const at = steps.findIndex((s) => Math.abs(s - getTextScale()) < 0.01);
    setTextScale(steps[(at + 1 + steps.length) % steps.length]);
    persistShellPrefs();
    return;
  }
  if (row === 'account') { openAccountPanel(); return; }
  if (row === 'manuals') { manualCursor = 0; activeMenu = 'manuals'; return; }
  if (row === 'credits') { creditsScroll = 0; activeMenu = 'credits'; return; }
  if (row === 'art') { artCursor = 0; artOpenId = null; artScroll = 0; activeMenu = 'art'; return; }
  if (row === 'journal') { activeMenu = 'journal'; }
}

function backToPauseOrClose() {
  return shellHandlers.isPaused?.() ? 'pause' : null;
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
  // The front door's surfaces (Closure Lane F): the pause
  // menu is a real settings surface now — cursor rows for
  // sound, volume, text size, the account panel, the manuals
  // shelf, the credits wall, and the journal. Surfaces opened
  // FROM pause return to it; the journal keeps its old
  // open-over-play life when it was not opened from pause.
  if (activeMenu === 'pause') {
    const edges = menuMoveEdges();
    if (edges.y) pauseCursor = clamp(pauseCursor + edges.y, 0, PAUSE_ROWS.length - 1);
    if (edges.x) adjustPauseRow(PAUSE_ROWS[pauseCursor], edges.x);
    if (input?.isPressed?.('interact') || input?.isPressed?.('action')) {
      activatePauseRow(PAUSE_ROWS[pauseCursor]);
    }
    return activeMenu;
  }
  if (activeMenu === 'manuals') {
    const edges = menuMoveEdges();
    const count = manualSections().length;
    if (edges.y && count) manualCursor = clamp(manualCursor + edges.y, 0, count - 1);
    if (input?.isPressed?.('interact') || input?.isPressed?.('action')) {
      const list = manualSections();
      if (list[manualCursor]) {
        manualOpenId = list[manualCursor].id;
        manualScroll = 0;
        manualLinesCache = null;
        activeMenu = 'manual';
      }
    }
    return activeMenu;
  }
  if (activeMenu === 'manual') {
    const move = input?.getMoveVector?.() || { x: 0, y: 0 };
    manualScroll = Math.max(0, manualScroll + Math.sign(move.y || 0) * (dt || 0) * 14);
    if (input?.isPressed?.('interact')) activeMenu = 'manuals';
    return activeMenu;
  }
  if (activeMenu === 'credits') {
    const move = input?.getMoveVector?.() || { x: 0, y: 0 };
    creditsScroll = Math.max(0, creditsScroll + Math.sign(move.y || 0) * (dt || 0) * 14);
    if (input?.isPressed?.('interact')) activeMenu = backToPauseOrClose() || 'pause';
    return activeMenu;
  }
  if (activeMenu === 'art') {
    const edges = menuMoveEdges();
    const count = artDesk.rows().length;
    if (edges.y && count) artCursor = clamp(artCursor + edges.y, 0, count - 1);
    if (input?.isPressed?.('interact') || input?.isPressed?.('action')) {
      const entry = artDesk.rows()[artCursor];
      if (entry) {
        artOpenId = entry.board.id;
        artScroll = 0;
        activeMenu = 'board';
      }
    }
    return activeMenu;
  }
  if (activeMenu === 'board') {
    const move = input?.getMoveVector?.() || { x: 0, y: 0 };
    artScroll = Math.max(0, artScroll + Math.sign(move.y || 0) * (dt || 0) * 14);
    if (input?.isPressed?.('interact')) activeMenu = 'art';
    return activeMenu;
  }
  if (input?.isPressed?.('journal')
    && (activeMenu === null || activeMenu === 'journal' || activeMenu === 'pause')) {
    activeMenu = activeMenu === 'journal' ? backToPauseOrClose() : 'journal';
  } else if (activeMenu === 'journal' && input?.isPressed?.('interact')) {
    activeMenu = backToPauseOrClose();
  }
  return activeMenu;
}

/** Draw all screen-space UI. setHUD also draws for compatibility with the current main loop. */
function draw(ctx, state = latestState) {
  if (!ctx) return;
  refreshDisplayBoost();
  latestState = state || latestState;
  const width = finite(ctx.canvas?.width, finite(canvas?.width, DEFAULT_WIDTH));
  const height = finite(ctx.canvas?.height, finite(canvas?.height, DEFAULT_HEIGHT));
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  layoutBoxes = [];
  unregisterHitTarget('menu-action');
  const hudHeight = drawHUD(ctx, latestState, width);
  const plateHeight = drawZonePlate(ctx, latestState, width, hudHeight);
  lastTopStackHeight = hudHeight + plateHeight;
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
  if (activeMenu === 'pause') pauseCursor = 0;
  // The telling happens when a first-boot surface (title or
  // creation) is actually shown — once, then the prefs carry
  // it and the notice retires (Unit 1).
  if ((activeMenu === 'menu' || activeMenu === 'select') && !shellPrefs.accountTold) {
    shellPrefs = { ...shellPrefs, accountTold: true };
    persistShellPrefs();
  }
  return activeMenu;
}

/** The night overlay, wired for the host's draw path
 * (U-088): the live map + the latest state's player + the
 * game clock the host passes. One pass, after the world,
 * before the screen juice and HUD. */
function drawLighting(ctx, scene = {}) {
  return drawLightingOverlay(ctx, {
    hour: scene.hour,
    camera: scene.camera || { x: 0, y: 0 },
    width: scene.width,
    height: scene.height,
    streets: cityMap?.streets || [],
    crossStreets: cityMap?.crossStreets || [],
    buildings: cityMap?.buildings || [],
    player: playerFrom(latestState),
  });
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
  // Phone playtest pass: per-stat coding + the display-fit boost.
  statTag,
  statCoding,
  drawStatMarker,
  getDisplayBoost,
  getDisplayDials: () => ({ ...DISPLAY_TEXT_DIALS }),
  getA11yDials: () => ({ ...a11y }),
  getLayoutBoxes,
  // WO-17: HUD + zone plate height from the last draw pass —
  // the one stack every under-HUD surface must clear.
  getTopStackHeight: () => lastTopStackHeight,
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
  // The front door (Closure Lane F): shell handlers, the
  // credits wall's data setter, the account panel, and the
  // U-088 night overlay.
  setShellHandlers,
  setCreditsEntries,
  getCreditsEntries: () => creditsEntries,
  openAccountPanel,
  closeAccountPanel,
  getShellPrefs: () => ({ ...shellPrefs }),
  drawLighting,
  getLightingDials: () => ({ ...LIGHTING_DIALS }),
  darknessAt,
};
