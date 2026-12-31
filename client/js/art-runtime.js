// The cache is keyed by source. Registry aliases must share one in-flight
// request. Optional art is never a prerequisite for the simulation.
export function createArtRuntime(files, { warm = [], timeoutMs = 5000, imageFactory } = {}) {
  const byKey = new Map(), byURL = new Map(), byImage = new WeakMap();
  const makeImage = imageFactory || (() => typeof Image === 'undefined' ? null : new Image());
  let unknownKeys = 0;
  function register({ key, url, w, h }) {
    let row = byURL.get(url);
    if (!row) {
      row = { url, keys: [], w, h, state: 'idle', image: null, pending: null,
        misses: 0, draws: 0, gameDraws: 0, drawErrors: 0, lastGameDraw: null };
      byURL.set(url, row);
    }
    if (byKey.has(key)) return;
    row.keys.push(key);
    byKey.set(key, row);
  }
  files.forEach(register);

  function request(row) {
    if (row.state !== 'idle') return row.pending;
    row.state = 'loading';
    row.pending = new Promise((resolve) => {
      let img, timer;
      function finish(state) {
        if (row.state !== 'loading') return;
        clearTimeout(timer);
        if (img) img.onload = img.onerror = null;
        row.state = state;
        if (state === 'loaded') {
          row.image = img;
          byImage.set(img, row);
        }
        resolve(row.image);
      }
      try {
        img = makeImage();
        if (!img) return finish('unavailable');
        img.decoding = 'async';
        img.onerror = () => finish('error');
        img.onload = () => {
          if (!img.naturalWidth || !img.naturalHeight ||
              (row.w && img.naturalWidth !== row.w) || (row.h && img.naturalHeight !== row.h)) {
            return finish('bad-dimensions');
          }
          finish('loaded');
        };
        timer = setTimeout(() => finish('timeout'), timeoutMs);
        img.src = row.url;
      } catch {
        finish('error');
      }
    });
    return row.pending;
  }

  // The legacy layer compositor also reads the generated outfit files.
  // Its offscreen pixel reads are not gameplay draw evidence.
  function acquire(url) {
    if (!byURL.has(url) && /^assets\/layers\/[a-zA-Z0-9_-]+\.png$/.test(url)) {
      register({ key: 'layer:' + url.slice(14), url });
    }
    const row = byURL.get(url);
    return row ? request(row) : Promise.resolve(null);
  }

  let startup;
  function load(waitMs = timeoutMs) {
    if (startup) return startup;
    startup = new Promise(resolve => {
      const timer = setTimeout(() => resolve(api), Number.isFinite(waitMs) ? Math.max(0, waitMs) : timeoutMs);
      Promise.all(warm.map(key => byKey.get(key)).filter(Boolean).map(request)).then(() => {
        clearTimeout(timer);
        resolve(api);
      });
    });
    return startup;
  }

  function get(name, dir, frame) {
    if (typeof name !== 'string') return null;
    const key = dir === undefined && frame === undefined ? name : name + '_' + dir + '_' + (frame ?? 0);
    const row = byKey.get(key) || byKey.get('benchmark:' + key);
    if (!row) { unknownKeys++; return null; }
    if (row.state === 'idle') request(row);
    if (!row.image) row.misses++;
    return row.image;
  }

  // Only the idle south-facing frame in this sheet has an opaque slate
  // matte. Read it once, so other poses and custom outfits are untouched.
  // A transparent replacement or a canvas without readback needs no mask.
  function runnerMask(image) {
    if (image.naturalWidth !== 96 || image.naturalHeight !== 128) return null;
    try {
      const surface = document.createElement('canvas');
      surface.width = 96;
      surface.height = 128;
      const g = surface.getContext('2d');
      g.drawImage(image, 0, 0);
      const pixels = g.getImageData(0, 0, 96, 128).data;
      const matte = i => pixels[i] === 63 && pixels[i+1] === 58 && pixels[i+2] === 77 && pixels[i+3] === 255;
      if (![0,95,96*127,96*128-1].every(i => matte(i*4))) return null;
      const spans = [];
      let count = 0;
      for (let j=0; j<128; j++) {
        let start = -1;
        for (let i=0; i<=96; i++) {
          if (i<96 && !matte((j*96+i)*4)) {
            if (start < 0) start = i;
            count++;
          } else if (start >= 0) {
            const run = spans.findLast(r => r[0] === start && r[2] === i-start && r[1]+r[3] === j);
            if (run) run[3]++;
            else spans.push([start,j,i-start,1]);
            start = -1;
          }
        }
      }
      return count === 6096 ? spans : null;
    } catch { return null; }
  }

  function drawImage(ctx, image, ...args) {
    const row = byImage.get(image);
    if (!row || (args.length !== 4 && args.length !== 8) || !args.every(Number.isFinite)) return false;
    const [x, y, w, h] = args.slice(-4);
    if (!w || !h || ctx.globalAlpha === 0 || ctx.isContextLost?.()) return false;
    if (args.length === 8 && (args[0] < 0 || args[1] < 0 || args[2] <= 0 || args[3] <= 0 ||
        args[0] + args[2] > image.naturalWidth || args[1] + args[3] > image.naturalHeight)) return false;
    let saved = false;
    try {
      if (args.length === 4 && row.keys.includes('gen:people_player_skid_down_0')) {
        if (row.mask === undefined) row.mask = runnerMask(image);
        if (row.mask && ctx.clip && ctx.rect) {
          ctx.save();
          saved = true;
          ctx.beginPath();
          for (const [l,t,dx,dy] of row.mask) ctx.rect(x+w*l/96, y+h*t/128, w*dx/96, h*dy/128);
          ctx.clip();
          ctx.beginPath();
        }
      }
      ctx.drawImage(image, ...args);
    } catch { row.drawErrors++; return false; }
    finally { if (saved) ctx.restore(); }
    row.draws++;
    // Count only successful submissions whose transformed bounds intersect
    // the play canvas. This cannot attest to clipping or later overpainting.
    if (ctx.canvas?.id === 'game') {
      const box = bounds(ctx, x, y, w, h);
      if (box && overlaps(ctx.canvas, box)) {
        row.gameDraws++;
        row.lastGameDraw = { box, args, canvas: [ctx.canvas.width, ctx.canvas.height] };
      }
    }
    return true;
  }

  function draw(ctx, key, ...args) {
    const image = get(key);
    return image ? drawImage(ctx, image, ...args) : false;
  }

  function snapshot({ all = false } = {}) {
    const summary = { keys: byKey.size, expected: byURL.size, loaded: 0, pending: 0, idle: 0,
      failed: 0, drawn: 0, gameDrawn: 0, drawErrors: 0, unknownKeys };
    const assets = [];
    for (const row of byURL.values()) {
      if (row.state === 'idle') summary.idle++;
      else if (row.state === 'loading') summary.pending++;
      else if (row.state === 'loaded') summary.loaded++;
      else summary.failed++;
      if (row.draws) summary.drawn++;
      if (row.gameDraws) summary.gameDrawn++;
      summary.drawErrors += row.drawErrors;
      if (all || row.state !== 'idle') {
        const { url, keys, state, misses, draws, gameDraws, drawErrors, lastGameDraw: d } = row;
        assets.push({ url, keys: keys.slice(), state, misses, draws, gameDraws, drawErrors,
          size: row.image ? [row.image.naturalWidth, row.image.naturalHeight] : null,
          lastGameDraw: d && { box: d.box.slice(), args: d.args.slice(), canvas: d.canvas.slice() } });
      }
    }
    summary.loading = summary.pending > 0;
    return { summary, assets };
  }
  const api = { load, get, acquire, draw, drawImage, has: key => byKey.has(key),
    state: key => byKey.get(key)?.state, snapshot, status: () => snapshot().summary };
  return api;
}

function bounds(ctx, x, y, w, h) {
  let m;
  try { m = ctx.getTransform?.(); }
  catch { return null; }
  if (!m || ![m.a, m.b, m.c, m.d, m.e, m.f].every(Number.isFinite)) return null;
  const cx = m.a * (x + w / 2) + m.c * (y + h / 2) + m.e;
  const cy = m.b * (x + w / 2) + m.d * (y + h / 2) + m.f;
  const dx = (Math.abs(m.a * w) + Math.abs(m.c * h)) / 2;
  const dy = (Math.abs(m.b * w) + Math.abs(m.d * h)) / 2;
  return [cx - dx, cy - dy, cx + dx, cy + dy];
}

function overlaps(canvas, [l, t, r, b]) {
  return l < r && t < b && l < canvas.width && t < canvas.height && r > 0 && b > 0;
}

export function inView(ctx, x, y, w, h) {
  const box = bounds(ctx, x, y, w, h);
  return !ctx.canvas || !box || overlaps(ctx.canvas, box);
}
