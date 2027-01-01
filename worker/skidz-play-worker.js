// skidz-play — pimped edge: static assets + sparkle GPS + complaints.
// Analytics-free: no tracking, no cookies set. Bindings: ASSETS,
// SPARKLE_KV, COMPLAINTS_KV. Secret: SPARKLE_PUBLISH_TOKEN (never repo).
const GRID_M=250,TTL=900,M_PER_DEG=111320;
const coarsen=(lat,lon)=>{const a=GRID_M/M_PER_DEG,b=GRID_M/(M_PER_DEG*Math.cos(lat*Math.PI/180));
  return{lat:(Math.floor(lat/a)+.5)*a,lon:(Math.floor(lon/b)+.5)*b,coarse:true,gridM:GRID_M}};
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'}});
const authed=(req,env)=>env.SPARKLE_PUBLISH_TOKEN&&(req.headers.get('authorization')||'')===`Bearer ${env.SPARKLE_PUBLISH_TOKEN}`;
async function audit(env,ev){try{const r=await env.SPARKLE_KV.get('audit');const l=r?JSON.parse(r):[];
  l.push({ts:Math.floor(Date.now()/1000),ev});await env.SPARKLE_KV.put('audit',JSON.stringify(l.slice(-100)))}catch{}}
async function api(req,env,url){
  if(url.pathname==='/api/health')return json({ok:true,service:'skidz-play',analytics:false});
  if(url.pathname==='/api/sparkle-location'&&req.method==='GET'){
    const raw=await env.SPARKLE_KV.get('point');return json({point:raw?JSON.parse(raw):null});}
  if(url.pathname==='/api/sparkle-location'&&req.method==='POST'){
    if(!authed(req,env))return json({error:'unauthorized'},401);
    const b=await req.json().catch(()=>null);
    if(!b||!isFinite(b.lat)||!isFinite(b.lon)||Math.abs(b.lat)>90||Math.abs(b.lon)>180)return json({error:'bad point'},400);
    const mode=b.mode==='precise'?'precise':'coarse';
    const point={...(mode==='precise'?{lat:b.lat,lon:b.lon,coarse:false}:coarsen(b.lat,b.lon)),ts:Math.floor(Date.now()/1000),mode};
    await env.SPARKLE_KV.put('point',JSON.stringify(point),{expirationTtl:TTL});
    return json({ok:true,mode,coarse:point.coarse});}
  if(url.pathname==='/api/sparkle-location/off'&&req.method==='POST'){
    if(!authed(req,env))return json({error:'unauthorized'},401);
    await env.SPARKLE_KV.delete('point');await audit(env,'off');return json({ok:true,off:true});}
  if(url.pathname==='/api/sparkle-hail'&&req.method==='POST'){
    const ip=req.headers.get('cf-connecting-ip')||'unknown',key=`hail:${ip}`;
    if(await env.SPARKLE_KV.get(key))return json({error:'rate limited, pony heard you'},429);
    await env.SPARKLE_KV.put(key,'1',{expirationTtl:60});
    const b=await req.json().catch(()=>({}));
    const raw=await env.SPARKLE_KV.get('hails'),hails=raw?JSON.parse(raw):[];
    hails.push({ts:Math.floor(Date.now()/1000),note:String(b.note||'').slice(0,140),
      lat:isFinite(b.lat)?b.lat:null,lon:isFinite(b.lon)?b.lon:null});
    await env.SPARKLE_KV.put('hails',JSON.stringify(hails.slice(-50)),{expirationTtl:86400});
    await audit(env,'hail');return json({ok:true,text:'HAIL RECEIVED. WHINNY INBOUND.'});}
  if(url.pathname==='/api/complaints'&&req.method==='POST'){
    const ip=req.headers.get('cf-connecting-ip')||'unknown',key=`rate:${ip}`;
    if(await env.COMPLAINTS_KV.get(key))return json({error:'Boots is stamping, wait a minute'},429);
    await env.COMPLAINTS_KV.put(key,'1',{expirationTtl:60});
    const b=await req.json().catch(()=>null);
    const text=String(b?.text||'').replace(/[<>]/g,'').trim().slice(0,1000);
    const cat=String(b?.category||b?.cat||'THE GAME ITSELF').slice(0,60);
    if(!text)return json({error:'silent glare needs words here'},400);
    const id='CD-'+Math.floor(1000+Math.random()*9000)+'-'+Date.now().toString(36).toUpperCase();
    const raw=await env.COMPLAINTS_KV.get('queue'),q=raw?JSON.parse(raw):[];
    q.push({id,cat,text,ts:Math.floor(Date.now()/1000),status:'new'});
    await env.COMPLAINTS_KV.put('queue',JSON.stringify(q.slice(-200)));
    return json({ok:true,id,text:'RECEIVED. Boots has stamped it. Email lucidota@muse.ai for the full department.'});}
  if(url.pathname==='/api/complaints'&&req.method==='GET'){
    const raw=await env.COMPLAINTS_KV.get('queue'),q=raw?JSON.parse(raw):[];
    return json({count:q.length,recent:q.slice(-20).map(({id,cat,ts,status})=>({id,cat,ts,status}))});}
  return null;
}
function decorate(res,url){
  const h=new Headers(res.headers),p=url.pathname;
  h.set('x-content-type-options','nosniff');
  h.set('referrer-policy','strict-origin-when-cross-origin');
  h.set('permissions-policy','geolocation=(self), microphone=(), camera=(), payment=()');
  h.set('cross-origin-opener-policy','same-origin');
  h.set('x-frame-options','SAMEORIGIN');
  if(p==='/'||p.endsWith('.html')||p==='/sw.js'||p.endsWith('.webmanifest')||p==='/BUNDLE-MANIFEST.txt')
    h.set('cache-control','no-cache');
  else if(p.startsWith('/assets/'))
    h.set('cache-control','public, max-age=86400, stale-while-revalidate=604800');
  else if(/\.(js|css|json|svg|png|jpg|jpeg|webp|wav|mp3|woff2?)$/.test(p))
    h.set('cache-control','public, max-age=3600, stale-while-revalidate=86400');
  if (['/pony','/pony/','/pony.html','/pony-share.js'].includes(p)) {
    h.set('cache-control','private, no-store');
    h.set('referrer-policy','no-referrer');
    h.set('x-frame-options','DENY');
    h.set('content-security-policy', "default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  }
  return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h});
}
export default{async fetch(req,env){
  const url=new URL(req.url);
  if (url.pathname === '/api/pony' || url.pathname.startsWith('/api/pony/')) {
    try { return await ponyApi(req,env,url); }
    catch { return req.method === 'GET' ? ponyEmpty() : json({error:'publisher temporarily unavailable'},503); }
  }
  if(url.pathname.startsWith('/api/')){const r=await api(req,env,url);if(r)return r;}
  return decorate(await env.ASSETS.fetch(req),url);
}};

// NYE ride. The older Sparkle feed has independent consent, cadence and retention.
// Do not treat a legacy fix or a player's location as the rider's permission.
const PONY_START = Date.parse('2027-01-01T06:30:00Z');
const PONY_END = Date.parse('2027-01-01T10:00:00Z');
const PONY_SESSION = 'pony:active';
const PONY_POINT = 'pony:latest';
const ponyLive = now => now >= PONY_START && now < PONY_END;
const ponyEmpty = () => new Response(null, {status: 204, headers: {'cache-control': 'no-store'}});
const ponyRead = (kv, key) => kv.get(key, {type: 'json', cacheTtl: 30});
const ponyLifetime = now => ({expirationTtl: Math.max(60, Math.ceil((PONY_END - now) / 1000))});
const ponySessionValid = s => s && typeof s.sid === 'string' && Number.isSafeInteger(s.startsAt)
  && s.startsAt >= PONY_START && s.startsAt < PONY_END && ['precise','coarse'].includes(s.mode);
function ponyFix(p, start, now, maxAge) {
  return p && Number.isFinite(p.lat) && Math.abs(p.lat) <= 90 &&
    Number.isFinite(p.lon) && Math.abs(p.lon) <= 180 && Number.isSafeInteger(p.ts) &&
    p.ts >= start && p.ts <= now && now - p.ts < maxAge;
}
// Choose the E/W scale from the *snapped* latitude, never the private fix.
// The handset applies the same grid before upload. Reapplying it is idempotent.
function ponyGrid(lat, lon) {
  const dy = GRID_M / M_PER_DEG;
  const y = Math.max(-90, Math.min(90, (Math.floor(lat / dy) + .5) * dy));
  const dx = Math.min(360, dy / Math.max(1e-6, Math.cos(y * Math.PI / 180)));
  const x = Math.max(-180, Math.min(180, (Math.floor(lon / dx) + .5) * dx));
  return {lat:y, lon:x};
}
async function ponyApi(req, env, url) {
  const path = url.pathname;
  const now = Date.now();
  const kv = env.SPARKLE_KV;
  if (path === '/api/pony/clock' && req.method === 'GET')
    return json({now, startsAt:PONY_START, expires:PONY_END});
  if (req.method === 'GET' && path === '/api/pony') {
    if (!ponyLive(now) || !kv || !env.SPARKLE_PUBLISH_TOKEN) return ponyEmpty();
    const [s, p] = await Promise.all([ponyRead(kv,PONY_SESSION), ponyRead(kv,PONY_POINT)]);
    if (!ponySessionValid(s) || p?.sid !== s.sid || await ponyRead(kv,'pony:stop:'+s.sid))
      return ponyEmpty();
    const when = Date.now();
    if (!ponyLive(when) || !ponyFix(p,s.startsAt,when,60000)) return ponyEmpty();
    const coarse = s.mode === 'coarse';
    return json({...coarse ? {...ponyGrid(p.lat,p.lon),gridM:GRID_M} : {lat:p.lat,lon:p.lon},
                 ts:p.ts, coarse});
  }
  if (!['/api/pony','/api/pony/on','/api/pony/off'].includes(path)) return json({error:'unknown route'},404);
  if (req.method !== 'POST') return json({error:'POST required'},405);
  if (!authed(req,env)) return json({error:'publisher authentication required'},401);
  if (req.headers.get('origin') !== url.origin) return json({error:'same origin required'},403);
  if (!kv) return json({error:'publisher unavailable'},503);
  if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return json({error:'JSON required'},415);
  const b = await req.json().catch(()=>null);
  if (!b || typeof b !== 'object' || Array.isArray(b)) return json({error:'invalid request'},400);
  if (path === '/api/pony/on') {
    if (now >= PONY_END) return json({error:'ride ended'},410);
    if (b.consent !== true || !['coarse','precise'].includes(b.mode))
      return json({error:'explicit sharing choice required'},400);
    const s = {sid:crypto.randomUUID(), mode:b.mode, startsAt:Math.max(now,PONY_START)};
    await kv.put(PONY_SESSION, JSON.stringify(s), ponyLifetime(now));
    return json({...s, now, expires:PONY_END});
  }
  const s = await ponyRead(kv,PONY_SESSION);
  if (path === '/api/pony/off') {
    // A stop scoped to an old tab must never revoke a newly armed session.
    const sid = b.sid ?? s?.sid;
    if (sid !== undefined && (typeof sid !== 'string' || !/^[0-9a-f-]{36}$/i.test(sid)))
      return json({error:'invalid session'},400);
    if (sid) {
      // Revoke first. A late in-flight fix cannot undo this separate tombstone.
      await kv.put('pony:stop:'+sid,'true',ponyLifetime(now));
      if (s?.sid === sid) {
        try { await kv.delete(PONY_POINT); } catch { /* point expires independently in 60s */ }
      }
    }
    return json({ok:true,off:true});
  }
  if (!ponyLive(now)) return json({error:'outside ride window'},410);
  if (!ponySessionValid(s) || s.sid !== b.sid || await ponyRead(kv,'pony:stop:'+s.sid))
    return json({error:'session inactive'},409);
  const when = Date.now();
  if (!ponyLive(when)) return json({error:'ride ended'},410);
  if (!ponyFix(b,s.startsAt,when,30000) || !Number.isFinite(b.accuracy) || b.accuracy < 0 || b.accuracy > 100)
    return json({error:'fresh accurate fix required'},422);
  const point = s.mode === 'coarse' ? ponyGrid(b.lat,b.lon) : {lat:b.lat,lon:b.lon};
  await kv.put(PONY_POINT, JSON.stringify({...point,ts:b.ts,sid:s.sid}), {expirationTtl:60});
  return json({ok:true, ts:b.ts, mode:s.mode});
}
