// Deterministic snapshot generator — WO-108 MANUALS IN-WORLD
// (Lane D, Wave 8, Unit 1).
//
// Reads docs/manual/SKIDZ-MANUAL.md (the single source) and
// writes client/data/manual-index.json: the manual's structure
// — parts, sections, and each section's Law of Root layers
// (how / why / eli25) where the manual carries them — in the
// shape client/js/systems/manuals.js serves in-world.
//
// Determinism is the contract: the same manual bytes produce
// the same snapshot bytes, every run, on any machine. No
// timestamps, no locale, no iteration over unordered maps;
// object keys are emitted in construction order and the JSON
// is stringified with a fixed indent. tools/manuals_test.mjs
// asserts byte-identical regeneration, twice, against the
// committed snapshot.
//
// Parse rules (deliberately small, stated here so the shape
// never surprises):
//   - The first `# ` line is the document title; text before
//     the first `# PART ` header is the 'front' part.
//   - `# PART ...` opens a part; its id is 'part-' + the
//     roman numeral token, lowercased ('part-v').
//   - Inside a part, a section starts at a `## ` or `### `
//     heading, or at an inner `# ` heading that is neither
//     the title nor a part header (Part I carries one).
//     Text before a part's first section is the part intro.
//   - A section's body runs to the next heading of any level;
//     a trailing `---` rule is not body text.
//   - Layers: the spans after the `**How.**`, `**Why.**` and
//     `**ELI25.**` markers, each running to the next marker
//     or the section's end (shape 'root'). Four sections
//     carry the same three layers inline in prose instead —
//     the v1 draft shape (§OFFLINE WEATHER) and the v1.7
//     verbatim transcriptions (§SYNC, §HAUNTING SERVICE,
//     §PRESS KIT): an `ELI25:` token with no bold markers
//     selects the inline rule (shape 'inline') — eli25 runs
//     from the last `ELI25:`, why from the last `Why ...:`
//     before it, and how is the prose before that (after a
//     final `How:` when one is present), minus the *Source:*
//     note. A layer the source does not carry is null in
//     the snapshot — never summarised, never invented
//     (§ZONE UI stands in draft shape in v1.7 and the
//     snapshot says so by its nulls, shape 'draft').
//   - A section whose body declares itself a pointer ("is a
//     pointer, kept verbatim") is recorded as one:
//     pointer: true, pointerTo: the docs/*.md path it names.
//     §DIALS is the manual's one pointer by design (WO-X01);
//     the snapshot points where the manual points and does
//     not duplicate the dial sheet.
//   - Section ids are slugs of the full heading text and
//     must be unique; a collision fails the build loudly.
//
// Usage: node tools/manual_snapshot.mjs [--out <path>]
// Run: tools/manuals_test.mjs exercises this module.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const MANUAL_SOURCE = 'docs/manual/SKIDZ-MANUAL.md';
export const SNAPSHOT_FORMAT = 'skidz-manual-index/1';

const LAYER_MARKERS = [
  ['how', '**How.**'],
  ['why', '**Why.**'],
  ['eli25', '**ELI25.**'],
];

export function slugify(text) {
  return text
    .replace(/§/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function trimBody(lines) {
  const out = [...lines];
  while (out.length && out[0].trim() === '') out.shift();
  while (out.length && (out[out.length - 1].trim() === '' || out[out.length - 1].trim() === '---')) out.pop();
  return out.join('\n');
}

function extractLayers(body) {
  const layers = { how: null, why: null, eli25: null, shape: 'draft' };
  const hits = [];
  for (const [key, marker] of LAYER_MARKERS) {
    const at = body.indexOf(marker);
    if (at !== -1) hits.push({ key, marker, at });
  }
  if (hits.length) {
    hits.sort((a, b) => a.at - b.at);
    hits.forEach((hit, i) => {
      const from = hit.at + hit.marker.length;
      const to = i + 1 < hits.length ? hits[i + 1].at : body.length;
      const text = body.slice(from, to).trim();
      layers[hit.key] = text === '' ? null : text;
    });
    if (layers.how && layers.why && layers.eli25) layers.shape = 'root';
    return layers;
  }
  // Inline form: the three layers ride in prose (see header).
  const eliAt = body.lastIndexOf('ELI25:');
  if (eliAt === -1) return layers;
  const head = body.slice(0, eliAt);
  const whyMatches = [...head.matchAll(/\bWhy\b[^:.]{0,60}:/g)];
  if (!whyMatches.length) return layers;
  const whyMatch = whyMatches[whyMatches.length - 1];
  const whyFrom = whyMatch.index + whyMatch[0].length;
  let howText = head.slice(0, whyMatch.index);
  // The *Source:* attribution note is not a layer.
  howText = howText.replace(/^\*Source:[\s\S]*?\n\n/, '');
  const howAt = howText.lastIndexOf('How:');
  if (howAt !== -1) howText = howText.slice(howAt + 'How:'.length);
  const clean = (text) => {
    const t = text.trim();
    return t === '' ? null : t;
  };
  layers.how = clean(howText);
  layers.why = clean(head.slice(whyFrom));
  layers.eli25 = clean(body.slice(eliAt + 'ELI25:'.length));
  if (layers.how && layers.why && layers.eli25) layers.shape = 'inline';
  return layers;
}

export function buildSnapshot(manualText) {
  const sha256 = createHash('sha256').update(manualText, 'utf8').digest('hex');
  const lines = manualText.split('\n');

  const parts = [];
  const seenIds = new Set();
  let title = null;
  let part = null;
  let section = null;

  const openPart = (id, partTitle) => {
    part = { id, title: partTitle, introLines: [], sections: [] };
    parts.push(part);
    section = null;
  };
  const openSection = (heading, level) => {
    const id = slugify(heading);
    if (!id) throw new Error(`heading slugs to an empty id: ${heading}`);
    if (seenIds.has(id)) throw new Error(`duplicate section id '${id}' from heading: ${heading}`);
    seenIds.add(id);
    section = { id, part: part.id, title: heading, level, bodyLines: [] };
    part.sections.push(section);
  };
  const feed = (line) => {
    if (section) section.bodyLines.push(line);
    else if (part) part.introLines.push(line);
  };

  openPart('front', null);
  for (const line of lines) {
    const partMatch = line.match(/^# PART ([IVX]+)\b\s*(.*)$/);
    if (partMatch) {
      openPart(`part-${partMatch[1].toLowerCase()}`, line.replace(/^# /, ''));
      continue;
    }
    const h1 = line.match(/^# (.+)$/);
    if (h1 && title === null) { title = h1[1]; continue; }
    if (h1 && part.id === 'front') { feed(line); continue; }
    if (h1) { openSection(h1[1], 1); continue; }
    const h3 = line.match(/^### (.+)$/);
    if (h3) { openSection(h3[1], 3); continue; }
    const h2 = line.match(/^## (.+)$/);
    if (h2) { openSection(h2[1], 2); continue; }
    feed(line);
  }
  if (parts[0].sections.length === 0 && parts[0].introLines.every(l => l.trim() === '')) {
    parts.shift(); // no front matter beyond the title
  } else if (parts[0].title === null) {
    parts[0].title = title;
  }

  const outParts = parts.map(p => ({
    id: p.id,
    title: p.title,
    intro: trimBody(p.introLines),
    sections: p.sections.map(s => {
      const body = trimBody(s.bodyLines);
      const layers = extractLayers(body);
      const pointer = /is a pointer, kept verbatim/.test(body);
      const record = {
        id: s.id,
        part: p.id,
        title: s.title,
        level: s.level,
        shape: layers.shape,
        how: layers.how,
        why: layers.why,
        eli25: layers.eli25,
        pointer,
      };
      if (pointer) {
        const target = body.match(/docs\/[\w./-]+\.md/);
        record.pointerTo = target ? target[0] : null;
      }
      record.body = body;
      return record;
    }),
  }));

  return {
    format: SNAPSHOT_FORMAT,
    source: MANUAL_SOURCE,
    sourceSha256: sha256,
    title,
    parts: outParts,
    sectionCount: outParts.reduce((n, p) => n + p.sections.length, 0),
  };
}

export function renderSnapshot(manualText) {
  return `${JSON.stringify(buildSnapshot(manualText), null, 2)}\n`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const outAt = process.argv.indexOf('--out');
  const outPath = outAt !== -1 ? process.argv[outAt + 1] : 'client/data/manual-index.json';
  // The snapshot is cut from the repository's bytes, which are LF in the
  // index; a checkout that smashes them to CRLF (core.autocrlf) must not
  // change what the cut says, or the hash stops naming its source.
  const manualText = readFileSync(MANUAL_SOURCE, 'utf8').replace(/\r\n/g, '\n');
  writeFileSync(outPath, renderSnapshot(manualText));
  const snap = buildSnapshot(manualText);
  console.log(`manual snapshot: ${snap.sectionCount} sections across ${snap.parts.length} parts -> ${outPath}`);
}
