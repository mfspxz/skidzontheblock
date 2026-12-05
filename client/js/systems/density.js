// density.js — THE SOURCED POPULATION MODEL, WIRED (v13
// integration; the density lane's model, receipts/DENSITY.md).
//
// client/data/population-density.json carries people-present
// ranges per zone per hour (weekday/weekend), derived from 42
// cited sources (docs/DENSITY-SOURCES.md): StatsCan and City
// counts, Insite volumes, the one counted pedestrian street
// (Water St), station boardings, the cheque-day literature.
// No hourly count exists for any DTES zone — every curve is
// DERIVED from anchors + shape and says so in the data.
//
// This module is the consumer the density lane named: it
// places the model's six zones on the real geography (the
// same projection as map.js / port.js, from DTES_DATA.meta),
// reads the model's curve for an hour, applies the model's
// own modifiers (cheque day at full strength on the DTES
// zones; the Gastown summer recovery), and hands the
// population dealer (npc.js) an ebb/flow FACTOR: this hour's
// people-present midpoint over the zone's daily peak
// midpoint. At the peak hour the factor is 1; at the 03:00
// floor it is the model's floor/peak (the DTES zones keep
// 20–30% of peak on the street all night; Gastown and
// Chinatown fall to ~5% — as their counted days actually do).
//
// The events/festivals modifiers carry NO multiplier in the
// model ("flagged, not faked" — station boardings cannot size
// a street), so none is applied here either.

import DENSITY_DATA from '../../data/population-density.json' with { type: 'json' };
import { DTES_DATA } from '../dtes-places.js';
import { vancouverNow } from '../weather.js';

// The weekday (0 = Sunday … 6 = Saturday) of a vancouverNow
// reading, over the reading's own date fields — npc.js's
// weekdayOf, the same computation.
function weekdayOf(reading) {
  return new Date(Date.UTC(reading.year, reading.month - 1, reading.day)).getUTCDay();
}

const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

function projectLon(lon) { return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER; }
function projectLat(lat) { return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER; }
function unproject(x, y) {
  return {
    lon: ORIGIN_LON + x / (LON_SCALE * PIXELS_PER_METER),
    lat: ORIGIN_LAT - y / (METERS_PER_DEGREE * PIXELS_PER_METER),
  };
}

// The model's zones on the real geography. Anchors are the
// zone descriptions' own ground (the model's `geography`
// fields); radii are the stated extents in metres. Order is
// precedence: the crossroads (a congregation point inside
// the corridor) and the park (inside the core) claim their
// ground before the zones that contain them.
export const DENSITY_ZONES = Object.freeze([
  Object.freeze({ id: 'main-hastings-crossroads', lat: 49.28151, lon: -123.09998, radiusM: 110 }),
  Object.freeze({ id: 'oppenheimer', lat: 49.282765, lon: -123.09495, radiusM: 80 }),
  Object.freeze({ id: 'chinatown', lat: 49.28030, lon: -123.10050, radiusM: 280 }),
  Object.freeze({ id: 'gastown', lat: 49.28470, lon: -123.10600, radiusM: 300 }),
  Object.freeze({ id: 'dtes-core', lat: 49.28240, lon: -123.09680, radiusM: 330 }),
]);

// The Hastings corridor is a band, not a circle: E Hastings
// from Cambie to Clark, both sidewalks (the model's own
// geography). Half-width 0.0006° of latitude ≈ 67 m.
const CORRIDOR = Object.freeze({
  id: 'hastings-corridor', lat: 49.28151, lonW: -123.10984, lonE: -123.07850, halfLatDeg: 0.0006,
});

const MODEL_ZONES = new Map((DENSITY_DATA.zones || []).map((z) => [z.id, z]));

export function densityZoneAt(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  for (const z of DENSITY_ZONES) {
    const dx = x - projectLon(z.lon);
    const dy = y - projectLat(z.lat);
    if (Math.hypot(dx, dy) <= z.radiusM * PIXELS_PER_METER) return z.id;
  }
  const { lat, lon } = unproject(x, y);
  if (Math.abs(lat - CORRIDOR.lat) <= CORRIDOR.halfLatDeg && lon >= CORRIDOR.lonW && lon <= CORRIDOR.lonE) {
    return CORRIDOR.id;
  }
  return null;
}

// BC income assistance lands the last Wednesday of the
// month; the model's pulse covers payment day and the two
// following days (which may cross into the next month — the
// check walks back from the given date, so a following day
// in a new month still finds its payment day).
export function chequeDayKind(reading) {
  if (!reading) return null;
  const base = Date.UTC(reading.year, reading.month - 1, reading.day);
  for (let back = 0; back <= 2; back += 1) {
    const d = new Date(base - back * 86400000);
    if (d.getUTCDay() !== 3) continue; // Wednesday
    const month = d.getUTCMonth();
    const probe = new Date(d.getTime() + 7 * 86400000);
    if (probe.getUTCMonth() === month) continue; // a later Wednesday exists — not the last
    return back === 0 ? 'payment' : 'following';
  }
  return null;
}

const mid = ([lo, hi]) => (lo + hi) / 2;

// The model's reading for one zone at one hour, modifiers
// applied. `opts`: { hour, weekend, date (Date), nowMs }.
// Without a date, the reading is the plain curve (weekday
// unless weekend is passed) and no date-bound modifier can
// fire — named in the result, never silently assumed.
export function peoplePresent(zoneId, opts = {}) {
  const zone = MODEL_ZONES.get(zoneId);
  if (!zone) return null;
  const hour = Math.min(23, Math.max(0, Math.floor(opts.hour ?? 12)));
  let reading = null;
  if (opts.date || opts.nowMs !== undefined) {
    reading = vancouverNow(opts.nowMs !== undefined ? opts.nowMs : opts.date.getTime());
  }
  const weekend = opts.weekend !== undefined
    ? Boolean(opts.weekend)
    : (reading ? [0, 6].includes(weekdayOf(reading)) : false);
  const curve = zone.curves[weekend ? 'weekend' : 'weekday'];
  const entry = curve.hourly.find((h) => h.hour === hour) || curve.hourly[hour];
  if (!entry) return null;
  let low = entry.low;
  let high = entry.high;
  const applied = [];
  if (reading) {
    const cheque = chequeDayKind(reading);
    const chequeMod = DENSITY_DATA.modifiers?.chequeDay;
    if (cheque && chequeMod && chequeMod.appliesTo.includes(zoneId)) {
      const range = cheque === 'payment' ? chequeMod.paymentDayMultiplier : chequeMod.followingDaysMultiplier;
      low = Math.round(low * range[0]);
      high = Math.round(high * range[1]);
      applied.push(cheque === 'payment' ? 'cheque-day' : 'cheque-following');
    }
    const summerMod = DENSITY_DATA.modifiers?.summer;
    if (summerMod && summerMod.appliesTo.includes(zoneId) && (reading.month === 7 || reading.month === 8)) {
      low = Math.round(low * summerMod.multiplier[0]);
      high = Math.round(high * summerMod.multiplier[1]);
      applied.push('summer');
    }
  }
  return {
    zoneId, hour, weekend,
    present: [low, high],
    peak: curve.peakRange,
    floor: curve.floorRange,
    modifiers: applied,
    confidence: zone.confidence || null,
  };
}

// The ebb/flow factor the dealer consumes: this hour's
// people-present midpoint (modifiers applied) over the
// zone's daily peak midpoint for the same day type. Null
// off the model's ground — the deal there is unscaled, as
// it was before the model was wired.
export function densityFactorAt(x, y, opts = {}) {
  const zoneId = densityZoneAt(x, y);
  if (!zoneId) return null;
  const p = peoplePresent(zoneId, opts);
  if (!p) return null;
  const factor = Math.round((mid(p.present) / mid(p.peak)) * 1000) / 1000;
  return {
    ...p,
    factor,
    note: `${zoneId} ${String(p.hour).padStart(2, '0')}:00 — ${p.present[0]}–${p.present[1]} people present`
      + ` of a ${p.peak[0]}–${p.peak[1]} peak (sourced density model`
      + `${p.modifiers.length ? `; ${p.modifiers.join(', ')}` : ''})`,
  };
}

export const Density = { densityZoneAt, peoplePresent, densityFactorAt, chequeDayKind, DENSITY_ZONES };
