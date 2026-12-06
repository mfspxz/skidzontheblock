// The Art Desk: the installed Weave/Gemini reference boards, in play.
//
// What this surface is for. The 2026-12 drop is 126 annotated
// art-direction boards — mural locators, prop families, palettes,
// registry templates — not sprite sheets. Nothing in it is a
// shipped-scene asset, so the game does not paste them onto walls:
// the streets keep drawing procedurally (map.js, furniture.js) and
// this surface shows the paperwork behind them, with the archive,
// member path and content hash of every master. A player can see how
// the block was designed; a hiring manager can inspect what powers it.
//
// Images are optional art on the estate's own convention
// (client/js/assets.js): requested lazily, null on failure, no hole
// in the surface. The registry text is inline in art-boards.js, so
// the wall reads offline before a single byte of image arrives.
//
// Held boards — the three Expansion-04 plaque sheets whose baked-in
// "1981 - 2011" life dates contradict receipts/WO10-STREET.md s4
// (Trey Helten died 2025; no in-tree source gives a birth year) — are
// not installed and not hung. They stay listed with their reason, so
// the wall says what is missing instead of quietly dropping it.
import { ART_BOARDS, ART_BOARDS_META } from '../art-boards.js';

const BASE = 'assets/art/weave-2026-12/';
const images = new Map();

function request(path) {
  if (!path) return null;
  const seen = images.get(path);
  if (seen !== undefined) return seen === 'pending' ? null : seen;
  if (typeof Image === 'undefined') {
    images.set(path, null);
    return null;
  }
  images.set(path, 'pending');
  const image = new Image();
  image.decoding = 'async';
  image.onload = () => images.set(path, image);
  image.onerror = () => images.set(path, null);
  image.src = `${BASE}${path}`;
  return null;
}

function imageFor(board, kind) {
  if (!board || board.ship !== true) return null;
  return request(kind === 'thumb' ? board.thumbFile : board.sheetFile);
}

const shipped = ART_BOARDS.filter((b) => b.ship === true);
const held = ART_BOARDS.filter((b) => b.ship !== true);

export const artDesk = {
  meta: ART_BOARDS_META,
  shipped: () => shipped,
  held: () => held,
  image: imageFor,
  // The wall's rows: every installed board, then the held ones, so
  // the omission is visible on the surface rather than edited out.
  rows: () => [
    ...shipped.map((board) => ({ board, held: false })),
    ...held.map((board) => ({ board, held: true })),
  ],
  byWorkflow(board) {
    return board.workflow.replace('SkidZ DTES Expansion ', 'DTES EXP ')
      .replace('Cute City — Brand and 214-Task Game Art Queue', 'CUTE CITY BRAND QUEUE');
  },
  label(board) {
    return `${board.workflowSlug} · board ${String(board.sheetIndex).padStart(4, '0')}`;
  },
  status() {
    let hung = 0;
    let failed = 0;
    for (const value of images.values()) {
      if (value && value !== 'pending') hung += 1;
      else if (value === null) failed += 1;
    }
    return {
      installed: shipped.length,
      held: held.length,
      requested: images.size,
      hung,
      failed,
      derivativeBytes: ART_BOARDS_META.shippedBytes,
    };
  },
  reset() {
    images.clear();
  },
};
