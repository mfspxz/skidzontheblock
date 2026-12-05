// WO-104 — the note grammar (spec 4.3, dev plan WO-104).
//
// Notes are TEMPLATE-PHRASE compositions, Souls-style: a
// note is an ordered list of phrase-part ids drawn from
// fixed category sets, composed under a small pattern.
// There is no free-text field anywhere in a note — the
// grammar cannot encode a string outside its phrase parts,
// which is the moderation boundary (spec 4.3: "templates
// cannot carry what the format doesn't contain — moderation
// by construction"). Freeform text lives in papers and
// paint, which are signed (spec 5).
//
// This module is the ONE grammar: the client composes with
// it and the backend validates with it (the WO-101 pattern
// — same module both sides, agreement by construction; the
// acceptance suite still property-tests it).
//
// The pattern (category sequence):
//
//   [opener] subject (joiner subject)* [closer]
//
// A single part from any category is also a complete note
// ("beware", "danger", "ahead" are all classic notes).
// Tokens are unique across categories, so render/parse
// round-trips exactly: parse(render(parts)) === parts.

export const NOTE_DIALS = {
  maxParts: 5,        // dial: longest note the grammar allows
  ratingRep: 1,       // dial: rep per reader rating (the trickle, 4.3)
  maxRepPerNote: 10,  // dial: cap on rep one note can ever earn its author
};

export const NOTE_PARTS = {
  opener: [
    'beware', 'look', 'listen', 'remember', 'seek', 'try', 'praise', 'alas',
  ],
  subject: [
    'dealer', 'cop', 'grandmother', 'kid', 'trike', 'stash', 'shelter',
    'soup-line', 'night-bus', 'pigeon', 'digger', 'friend', 'stranger',
    'danger', 'safety', 'cash', 'product', 'blanket', 'corner', 'alley',
    'rain', 'dawn', 'wall', 'box', 'paper', 'ghost', 'stain', 'home',
    'food', 'water', 'the-block',
  ],
  joiner: [
    'and', 'but', 'or', 'then', 'so', 'yet',
  ],
  closer: [
    'ahead', 'here', 'nearby', 'above', 'below', 'at-dawn', 'at-night',
    'by-day', 'no-more', 'forever', 'again',
  ],
};

const CATEGORY_OF = (() => {
  const map = new Map();
  for (const [category, tokens] of Object.entries(NOTE_PARTS)) {
    for (const token of tokens) map.set(token, category);
  }
  return map;
})();

export function categoryOf(token) {
  return CATEGORY_OF.get(token) || null;
}

// The composition pattern as a state machine over category
// sequences. States: start -> (opener) -> subject ->
// (joiner -> subject)* -> (closer) -> end. Accepting at end
// from any state that has seen at least one part.
function patternAccepts(categories) {
  let state = 'start';
  for (const category of categories) {
    switch (state) {
      case 'start':
        if (category === 'opener') state = 'opened';
        else if (category === 'subject') state = 'core';
        else if (category === 'closer') state = 'closed';
        else return false;
        break;
      case 'opened':
        if (category === 'subject') state = 'core';
        else return false;
        break;
      case 'core':
        if (category === 'joiner') state = 'joined';
        else if (category === 'closer') state = 'closed';
        else return false;
        break;
      case 'joined':
        if (category === 'subject') state = 'core';
        else return false;
        break;
      case 'closed':
        return false;
      default:
        return false;
    }
  }
  return state !== 'start' && state !== 'joined';
}

// A note's parts are valid iff every part is a known token
// and the category sequence matches the pattern, within the
// length dial. This is the whole validation — the server
// runs exactly this on submission.
export function validateParts(parts, dials = NOTE_DIALS) {
  if (!Array.isArray(parts)) return { ok: false, code: 'note-grammar-invalid' };
  if (parts.length < 1 || parts.length > dials.maxParts) {
    return { ok: false, code: 'note-grammar-invalid' };
  }
  const categories = [];
  for (const part of parts) {
    const category = typeof part === 'string' ? categoryOf(part) : null;
    if (!category) return { ok: false, code: 'note-grammar-invalid' };
    categories.push(category);
  }
  if (!patternAccepts(categories)) return { ok: false, code: 'note-grammar-invalid' };
  return { ok: true, categories };
}

// Render a valid composition to its display string. The
// string is derived, never stored as the note's content —
// the parts are the note.
export function renderParts(parts) {
  const text = parts.join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Parse a display string back to parts, or null if the
// string is not exactly a rendering of a valid composition.
// (Used by the property test to prove the grammar cannot
// encode an outside string: any string that parses is, by
// construction, a composition of phrase parts.)
export function parseRendered(text, dials = NOTE_DIALS) {
  if (typeof text !== 'string' || !text) return null;
  const parts = text.charAt(0).toLowerCase() + text.slice(1);
  const tokens = parts.split(' ');
  const verdict = validateParts(tokens, dials);
  if (!verdict.ok) return null;
  if (renderParts(tokens) !== text) return null;
  return tokens;
}

export default validateParts;
