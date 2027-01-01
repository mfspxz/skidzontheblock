'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const key = byId('key'), precise = byId('precise'), start = byId('start'), stop = byId('stop');
  const say = message => { byId('state').textContent = message; };
  const refresh = () => {
    start.textContent = precise.checked ? 'Share precise GPS during ride' : 'Share 250 m grid during ride';
  };
  let active = null;
  const valid = s => active === s && !document.hidden;
  const controls = busy => { start.disabled = precise.disabled = key.disabled = busy; };
  precise.checked = false;
  precise.addEventListener('change', refresh);
  refresh();

  // Same point as the Worker, so no precise coordinates leave the phone in coarse mode.
  function grid(lat, lon) {
    const dy = 250 / 111320;
    const y = Math.max(-90, Math.min(90, (Math.floor(lat / dy) + .5) * dy));
    const dx = Math.min(360, dy / Math.max(1e-6, Math.cos(y * Math.PI / 180)));
    return {lat:y, lon:Math.max(-180, Math.min(180, (Math.floor(lon / dx) + .5) * dx))};
  }
  async function request(s, path, body) {
    const post = body !== undefined;
    const r = await fetch('/api/pony' + path, {
      method: post ? 'POST' : 'GET',
      mode:'same-origin', redirect:'error', cache:'no-store', credentials:'omit',
      referrerPolicy:'no-referrer', keepalive:path === '/off',
      ...(post && {headers:{'Content-Type':'application/json','Authorization':'Bearer ' + s.token},
                   body:JSON.stringify(body)}),
      signal:AbortSignal.timeout(9000)
    });
    if (!r.ok || !r.headers.get('content-type')?.includes('application/json'))
      throw Object.assign(new Error('request failed'), {status:r.status});
    return r.json();
  }
  async function revoke(s) {
    const r = await request(s, '/off', s.sid ? {sid:s.sid} : {});
    if (r.off !== true) throw new Error('unconfirmed');
  }
  async function end(reason) {
    const s = active || {token:key.value.trim()};
    active = null;
    clearTimeout(s.timer);
    clearTimeout(s.expire);
    key.value = '';
    precise.checked = false;
    refresh();
    if (!s.token) return say('Off here. Enter your token to stop a session from another tab.');
    controls(true);
    stop.disabled = true;
    say(reason + ' No more updates from this tab. Requesting Stop…');
    try {
      // An arm request still in flight cannot publish a fix before it is acknowledged.
      if (s.opening) {
        try { s.sid = (await s.opening).sid; } catch {
          say(reason + ' No fixes sent. Re-enter your token to confirm Stop.');
          return;
        }
      }
      await revoke(s);
      say(reason + ' Stop confirmed. The marker expires within 60 seconds of its last fix.');
    } catch {
      say(reason + ' Updates stopped here. Server Stop unconfirmed. Re-enter your token to retry.');
    } finally {
      s.token = '';
      stop.disabled = false;
      controls(false);
    }
  }
  const retry = (s, message) => {
    if (!valid(s)) return;
    say(message + ' Retrying in 12 seconds.');
    s.timer = setTimeout(() => locate(s), 12000);
  };
  const serverTime = s => s.now + (performance.now() - s.at);
  function locate(s) {
    if (!valid(s)) return;
    if (serverTime(s) >= s.expires) return end('Ride ended.');
    say('Getting a fresh location…');
    navigator.geolocation.getCurrentPosition(async pos => {
      if (!valid(s)) return;
      const {latitude:lat, longitude:lon, accuracy} = pos.coords;
      const ts = Math.trunc(pos.timestamp);
      if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100 ||
          !Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isSafeInteger(ts) ||
          ts < s.startsAt || Date.now() - ts >= 30000 || ts > Date.now())
        return retry(s, 'No fresh accurate fix sent.');
      if (serverTime(s) >= s.expires) return end('Ride ended.');
      const point = s.mode === 'precise' ? {lat,lon} : grid(lat,lon);
      try {
        const r = await request(s, '', {...point, accuracy:Math.ceil(accuracy), ts, sid:s.sid});
        if (!valid(s)) return;
        if (!r.ok || r.mode !== s.mode || r.ts !== ts) return end('Unexpected publisher response.');
        const label = s.mode === 'precise' ? 'Precise GPS' : '250 m grid';
        say(label + ' sent at ' + new Date(ts).toLocaleTimeString() + '. Keep this screen open.');
        s.timer = setTimeout(() => locate(s), 12000);
      } catch (e) {
        if (!valid(s)) return;
        if ([401,403,409,410].includes(e.status)) return end('Session ended.');
        retry(s, 'Last fix unconfirmed.');
      }
    }, err => {
      if (!valid(s)) return;
      if (err.code === 1) return end('Location permission denied.');
      retry(s, 'GPS unavailable.');
    }, {enableHighAccuracy:true, maximumAge:0, timeout:8000});
  }
  async function gate(s) {
    if (!valid(s)) return;
    try {
      const clock = await request(s, '/clock');
      if (!valid(s)) return;
      if (!Number.isSafeInteger(clock.now) || !Number.isSafeInteger(clock.startsAt) ||
          !Number.isSafeInteger(clock.expires) || clock.expires !== s.expires ||
          clock.startsAt > s.startsAt || clock.now >= s.expires)
        return end('Ride unavailable.');
      s.now = clock.now;
      s.at = performance.now();
      if (clock.now < s.startsAt) {
        say('Armed. No GPS until 10:30 pm Pacific. Keep this screen open and allow location when prompted.');
        s.timer = setTimeout(() => gate(s), s.startsAt - clock.now + 150);
        return;
      }
      locate(s);
    } catch { if (valid(s)) end('Cannot verify ride time.'); }
  }

  start.addEventListener('click', async () => {
    if (active || document.hidden) return;
    const token = key.value.trim();
    if (!token) return say('Enter your Sparkle publisher token.');
    if (!window.isSecureContext || !navigator.geolocation || !window.AbortSignal?.timeout)
      return say('Use a current browser over HTTPS with location available.');
    const s = {token,mode:precise.checked ? 'precise' : 'coarse'};
    active = s;
    key.value = '';
    controls(true);
    say('Checking publisher access…');
    try {
      s.opening = request(s, '/on', {mode:s.mode,consent:true});
      const r = await s.opening;
      if (!valid(s)) return;
      if (typeof r.sid !== 'string' || r.mode !== s.mode || !Number.isSafeInteger(r.now) ||
          !Number.isSafeInteger(r.startsAt) || !Number.isSafeInteger(r.expires) ||
          r.expires <= r.now || r.expires <= r.startsAt) throw new Error('bad session');
      Object.assign(s,{sid:r.sid, startsAt:r.startsAt, expires:r.expires, opening:null});
      s.expire = setTimeout(() => { if (active === s) end('Ride ended.'); }, r.expires - r.now);
      await gate(s);
    } catch (e) {
      if (!valid(s)) return;
      active = null;
      controls(false);
      s.token = '';
      say(e.status === 401 ? 'Incorrect publisher token.' : e.status === 410 ?
        'Ride ended. Sharing is closed.' : 'Unable to arm. No location sent.');
    }
  });
  stop.addEventListener('click', () => end('Stopped.'));
  const away = () => {
    key.value = '';
    if (active) end('Page hidden.');
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) away(); });
  window.addEventListener('pagehide', away);
})();
