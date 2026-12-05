// manuals.js — WO-108 MANUALS IN-WORLD: the reader surface.
//
// The game's manual (docs/manual/SKIDZ-MANUAL.md, the single
// source) reaches the client as a generated snapshot,
// client/data/manual-index.json, produced by
// tools/manual_snapshot.mjs. This module is the lookup
// surface over that snapshot: parts, sections, and each
// section's Law of Root layers (how / why / eli25) where
// the manual carries them.
//
// Honesty rules, inherited from the manual itself:
//   - A layer the source does not carry is null here —
//     §ZONE UI stands in draft shape in v1.7 and reads as
//     nulls, not as a summary invented at runtime.
//   - §DIALS is a pointer by design (WO-X01): the record
//     says pointer: true and names pointerTo
//     (docs/DIAL-SHEET.md); the dial sheet is not duplicated
//     into the snapshot, so it stays the single source.
//   - Records are returned as clones; callers cannot mutate
//     the index.
//
// This module is data + lookup only. Rendering the manual
// into the game loop (an in-world reader at the manuals'
// §5.6 homes) is the coordinator's integration pass — see
// receipts/WO-108-laneD.md for the wiring note. No network
// surface: the snapshot ships inside the offline bundle.

import INDEX from '../../data/manual-index.json' with { type: 'json' };

export const MANUAL_FORMAT = INDEX.format;
export const MANUAL_SOURCE = INDEX.source;
export const MANUAL_SOURCE_SHA256 = INDEX.sourceSha256;

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

const SECTIONS = INDEX.parts.flatMap(part => part.sections);
const BY_ID = new Map(SECTIONS.map(s => [s.id, s]));

// Part summaries: { id, title, sectionIds } in manual order.
export function parts() {
  return INDEX.parts.map(part => ({
    id: part.id,
    title: part.title,
    sectionIds: part.sections.map(s => s.id),
  }));
}

// One part's intro prose (front matter / part preamble), or
// null for an unknown part id.
export function partIntro(partId) {
  const part = INDEX.parts.find(p => p.id === partId);
  return part ? part.intro : null;
}

// Section summaries (no bodies) in manual order, optionally
// restricted to one part: { id, part, title, level, shape,
// pointer } — shape is 'root' | 'inline' | 'draft' as the
// snapshot recorded it.
export function sections(partId = null) {
  return SECTIONS
    .filter(s => partId === null || s.part === partId)
    .map(s => ({
      id: s.id,
      part: s.part,
      title: s.title,
      level: s.level,
      shape: s.shape,
      pointer: s.pointer,
    }));
}

// The full record for one section id — title, the three
// Root layers (null where the manual does not carry them),
// the pointer fields where the section is one, and the
// verbatim body — or null for an unknown id.
export function section(id) {
  const found = BY_ID.get(id);
  return found ? clone(found) : null;
}

// Title search: case-insensitive substring over section
// titles; returns summaries in manual order.
export function search(query) {
  const needle = String(query || '').trim().toLowerCase();
  if (!needle) return [];
  return sections().filter(s => s.title.toLowerCase().includes(needle));
}

export default { parts, partIntro, sections, section, search };
