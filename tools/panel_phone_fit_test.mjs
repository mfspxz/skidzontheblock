// panel_phone_fit_test.mjs — the pause/journal panel phone fit.
//
// Zack's phone playtest remainder (receipts/PLAYTEST-JOURNAL-FIX.md,
// "Phone-width panel fit"): at a 390 CSS px phone viewport the
// pause/journal panels rendered wider than the viewport — the
// title and account line clipped at the edges in the embodied
// screenshots. Measured at HEAD (honest ctx, canvas displayed
// at 390px -> display boost 2): drawPanel capped the panel at
// the canvas margins (928 of 960 canvas px = 377 CSS px, inside
// the viewport), but the panel TITLE was drawn at the full
// scaled size regardless — the pause title's measure is
// 1101 canvas px, its glyphs span [-74, 1034], i.e. ~30 CSS px
// past EACH edge of the glass. The panel could not contain its
// own title. The fix (ui.js drawPanel): when the scaled title
// outruns the capped panel, the title draws at the largest size
// whose measure fits the panel's own title allowance
// (panelW - 64); the panel geometry and every fitting title —
// desktop included — are byte-identical to before.
//
// This suite pins, for the pause and journal surfaces:
//   - phone shape (390px): the panel box and the panel-title
//     box resolve to <= the 390px viewport when displayed, the
//     title box sits inside the panel box, no recorded layout
//     box leaves the canvas, and no drawn text's honest extent
//     crosses the canvas edge;
//   - desktop shape (960px): boost is exactly 1, the dealt
//     panel widths are the pre-fix widths (pause 614.6 — the
//     title-widened width; journal 570 — PANEL_WIDTH), and the
//     title still draws at the shipped 'bold 24px monospace'.
//
// Run: node tools/panel_phone_fit_test.mjs

let rectWidth = 960;
const canvasStub = {
  width: 960, height: 540,
  getContext: () => null,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: rectWidth, height: rectWidth * 9 / 16 }),
  setPointerCapture() {},
};
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(), querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'panel-phone-fit-test', maxTouchPoints: 5 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

// An HONEST ctx (the hud_layout_test convention): text widths
// follow the set font — monospace 0.6em per char, bold 1.04x —
// so extents are the geometry the real canvas produces.
function makeCtx() {
  const rec = { texts: [], fonts: [] };
  const ctx = {
    canvas: { width: 960, height: 540 },
    fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: 'left', textBaseline: 'alphabetic',
    save() {}, restore() {},
    fillRect() {}, strokeRect() {},
    fillText(t, x, y) {
      const m = /(\d+(?:\.\d+)?)px/.exec(ctx._font || '');
      const px = m ? Number(m[1]) : 10;
      const bold = (ctx._font || '').includes('bold');
      const w = String(t).length * px * 0.6 * (bold ? 1.04 : 1);
      rec.texts.push({ text: String(t), x, w, align: ctx.textAlign });
    },
    measureText(t) {
      const m = /(\d+(?:\.\d+)?)px/.exec(ctx._font || '');
      const px = m ? Number(m[1]) : 10;
      const bold = (ctx._font || '').includes('bold') ? 1.04 : 1;
      return { width: String(t).length * px * 0.6 * bold };
    },
    beginPath() {}, arc() {}, moveTo() {}, lineTo() {}, rect() {}, closePath() {}, fill() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
  };
  Object.defineProperty(ctx, 'font', {
    get() { return this._font || ''; },
    set(v) { this._font = v; rec.fonts.push(v); },
  });
  return { ctx, rec };
}

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const { UI } = await import(new URL('../client/js/ui.js', import.meta.url));

const state = {
  player: { x: 1206, y: 2718, stats: { health: 80, sanity: 70, sleep: 60, battery: 90 } },
  cash: 40, product: 10, day: 1, hour: 7, globalRep: 0,
  rep: { rock: 0, down: 0, side: 0 },
  character: { cash: 0 },
  survival: { hunger: 99, wet: 1, cold: 0 },
  journal: {
    legit: ['Carried the soup across the block without spilling a drop of it at all.'],
    burns: ['The stall read the bag as fake and the whole block watched it happen.'],
  },
  quests: { active: () => [], offers: () => [], records: () => [] },
  missions: { active: () => [], completions: () => [], current: () => null },
};

const VIEWPORT = 390;
const CSS_PER_CANVAS = VIEWPORT / 960; // the 390px phone's display scale
const extentOf = (t) => (t.align === 'center'
  ? [t.x - t.w / 2, t.x + t.w / 2]
  : t.align === 'right' ? [t.x - t.w, t.x] : [t.x, t.x + t.w]);

function drawSurface(menu) {
  const { ctx, rec } = makeCtx();
  UI.showMenu(menu);
  UI.draw(ctx, state);
  UI.showMenu(null);
  return { boxes: UI.getLayoutBoxes(), rec };
}

// --- phone shape: the panels resolve inside the viewport -------
rectWidth = VIEWPORT;
for (const menu of ['pause', 'journal']) {
  const { boxes, rec } = drawSurface(menu);
  const panel = boxes.find((b) => b.id === 'panel');
  const title = boxes.find((b) => b.id === 'panel-title');
  check(`${menu}: display boost engaged at the phone shape`, UI.getDisplayBoost() === 2,
    `boost=${UI.getDisplayBoost()}`);
  check(`${menu}: panel is recorded`, Boolean(panel));
  check(`${menu}: panel resolves to <= the ${VIEWPORT}px viewport when displayed`,
    panel && panel.w * CSS_PER_CANVAS <= VIEWPORT,
    `panel displayed ${(panel ? panel.w * CSS_PER_CANVAS : NaN).toFixed(1)} CSS px`);
  check(`${menu}: panel sits inside the canvas with its margins`,
    panel && panel.x >= 0 && panel.x + panel.w <= 960,
    `panel spans [${panel?.x}, ${panel ? panel.x + panel.w : NaN}]`);
  check(`${menu}: title box resolves to <= the ${VIEWPORT}px viewport when displayed`,
    title && title.w * CSS_PER_CANVAS <= VIEWPORT,
    `title displayed ${(title ? title.w * CSS_PER_CANVAS : NaN).toFixed(1)} CSS px`);
  check(`${menu}: title box sits inside the panel box`,
    Boolean(panel && title) && title.x >= panel.x && title.x + title.w <= panel.x + panel.w,
    `title [${title?.x}, ${title ? title.x + title.w : NaN}] vs panel [${panel?.x}, ${panel ? panel.x + panel.w : NaN}]`);
  check(`${menu}: no recorded layout box leaves the canvas`,
    boxes.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= 960 && b.y + b.h <= 540),
    boxes.filter((b) => b.x < 0 || b.x + b.w > 960).map((b) => b.id).join(','));
  const clipped = rec.texts.filter((t) => {
    const [l, r] = extentOf(t);
    return l < -0.01 || r > 960.01;
  });
  check(`${menu}: no drawn text clips at the canvas edge`, clipped.length === 0,
    clipped.map((t) => JSON.stringify(t.text.slice(0, 32))).join(','));
}

// --- desktop shape: the dealt geometry is the pre-fix geometry --
rectWidth = 960;
{
  const { boxes, rec } = drawSurface('pause');
  const panel = boxes.find((b) => b.id === 'panel');
  check('desktop: boost is exactly 1', UI.getDisplayBoost() === 1, `boost=${UI.getDisplayBoost()}`);
  check('desktop: pause panel keeps its pre-fix title-widened width (614.6)',
    panel && Math.abs(panel.w - 614.6) < 0.5, `w=${panel?.w}`);
  check('desktop: pause title still draws at the shipped size',
    rec.fonts.includes('bold 24px monospace'), rec.fonts.join(' | '));
}
{
  const { boxes } = drawSurface('journal');
  const panel = boxes.find((b) => b.id === 'panel');
  check('desktop: journal panel keeps its pre-fix width (570 = PANEL_WIDTH)',
    panel && Math.abs(panel.w - 570) < 0.01, `w=${panel?.w}`);
}
rectWidth = 960;

console.log(`\nPANEL PHONE FIT ${failures ? 'FAILED' : 'OK'}: ${total - failures}/${total} checks pass`);
process.exit(failures ? 1 : 0);
