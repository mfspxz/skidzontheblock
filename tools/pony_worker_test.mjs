import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,start,end,origin} from './pony-fixture.mjs';
const route = '/api/pony';
const on = {mode:'coarse', consent:true};
const sample = {lat:2.12345,lon:3.45678,ts:start,accuracy:13};
async function arm(f, mode='coarse') {
  const res = await f.post(route+'/on',{...on,mode});
  assert.equal(res.status,200);
  return res.json();
}
async function absent(f) {
  const res = await f.get();
  assert.equal(res.status,204);
  assert.equal(res.headers.get('cache-control'),'no-store');
  assert.equal(await res.text(),'');
}
test('authenticated same-origin opt-in required, legacy consent is independent', async () => {
  const f = fixture();
  await f.kv.put('point', JSON.stringify(sample));
  await absent(f);
  for (const path of [route,route+'/on',route+'/off']) {
    assert.equal((await f.post(path,on,{authorization:''})).status,401);
    assert.equal((await f.post(path,on,{origin:'https://elsewhere.invalid'})).status,403);
    assert.equal((await f.post(path,on,{'content-type':'text/plain'})).status,415);
  }
  for (const body of [{},{mode:'precise'},{mode:'foo',consent:true},{mode:'coarse',consent:'true'}])
    assert.equal((await f.post(route+'/on',body)).status,400);
  assert.equal((await f.post(route,sample)).status,409);
  assert.equal((await f.get('/api/health')).status,200);
  assert.deepEqual(await (await f.get('/api/sparkle-location')).json(),{point:sample});
  assert.equal((await f.get('/api/pony/wrong')).status,404);
  assert.equal((await f.get('/api/pony/on')).status,405);
});
test('pre-arm has no location, exact inclusive start and exclusive end', async () => {
  const f=fixture();
  f.now=start-1;
  const session=await arm(f);
  assert.equal(session.startsAt,start);
  assert.equal(session.expires,end);
  const p={...sample,sid:session.sid};
  await absent(f);
  assert.equal((await f.post(route,p)).status,410);
  assert.equal(f.values.has('pony:latest'),false);
  f.now=start;
  assert.equal((await f.post(route,{...p,ts:start-1})).status,422);
  assert.equal((await f.post(route,p)).status,200);
  assert.equal((await f.get()).status,200);
  f.now=end-1;
  assert.equal((await f.post(route,{...p,ts:end-1})).status,200);
  assert.equal((await f.get()).status,200);
  f.now=end;
  await absent(f);
  assert.equal((await f.post(route,{...p,ts:end})).status,410);
  assert.equal((await f.post(route+'/on',on)).status,410);
  assert.equal((await f.post(route+'/off',{})).status,200);
});
test('coarse snaps before KV, single latest fix, no session id or token in public response',async () => {
  const f=fixture(),{sid}=await arm(f);
  assert.equal((await f.post(route,{...sample,sid,mode:'precise'})).status,200);
  const res = await f.get(), p = await res.json();
  assert.equal(res.headers.get('cache-control'),'no-store');
  assert.deepEqual(Object.keys(p).sort(),['coarse','gridM','lat','lon','ts']);
  assert.equal(p.coarse,true);
  assert.equal(p.gridM,250);
  assert.notEqual(p.lat,sample.lat);
  assert.notEqual(p.lon,sample.lon);
  assert.ok(Math.abs(p.lat-sample.lat)*111320<=125);
  assert.ok(Math.abs(p.lon-sample.lon)*111320<=126);
  const v=f.values.get('pony:latest');
  assert.equal(v.until,start+60000);
  assert.deepEqual(JSON.parse(v.text),{lat:p.lat,lon:p.lon,sid,ts:start});
  f.now+=12000;
  await f.post(route,{...sample,ts:f.now,sid,lat:p.lat,lon:p.lon});
  assert.deepEqual(await (await f.get()).json(),{...p,ts:f.now});
  assert.deepEqual([...f.values.keys()].sort(),['pony:active','pony:latest']);
});
test('explicit precise mode preserves position, freshness based on fix time not upload',async () => {
  const f=fixture(),{sid}=await arm(f,'precise');
  f.now=start+29999;
  assert.equal((await f.post(route,{...sample,sid})).status,200);
  assert.deepEqual(await (await f.get()).json(),{lat:sample.lat,lon:sample.lon,ts:start,coarse:false});
  f.now=start+30000;
  assert.equal((await f.post(route,{...sample,sid})).status,422);
  f.now=start+59999;
  assert.equal((await f.get()).status,200);
  f.now=start+60000;
  assert.ok(await f.kv.get('pony:latest'));
  await absent(f);
});
test('reject malformed, future, inaccurate and pre-session fixes', async () => {
  const f=fixture();
  f.now+=1000;
  const {sid}=await arm(f);
  for (const bad of [{lat:null},{lat:90.1},{lon:-181},{lon:'1'},{accuracy:101},{accuracy:null},
    {accuracy:-1},{ts:null},{ts:f.now+1},{ts:f.now-1},{ts:f.now+.1}]) {
    const res=await f.post(route,{...sample,sid,ts:f.now,...bad});
    assert.equal(res.status,422);
  }
  await absent(f);
});
test('Stop revokes even with a delayed point write, old tab cannot stop new session', async () => {
  const f=fixture(), {sid}=await arm(f);
  await f.post(route,{...sample,sid});
  const pending=f.values.get('pony:latest');
  assert.equal((await f.post(route+'/off',{sid})).status,200);
  await absent(f);
  f.values.set('pony:latest',pending);
  await absent(f);
  assert.equal((await f.post(route,{...sample,sid})).status,409);
  f.now+=2000;
  const other=await arm(f);
  await absent(f);
  assert.equal((await f.post(route,{...sample,sid:other.sid,ts:f.now})).status,200);
  assert.equal((await f.post(route+'/off',{sid})).status,200);
  assert.equal((await f.get()).status,200);
  assert.equal((await f.post(route+'/off',{})).status,200);
  await absent(f);
});
test('no publication when bindings absent, corrupt or KV unavailable', async () => {
  const f=fixture();
  f.env.SPARKLE_KV = undefined;
  await absent(f);
  assert.equal((await f.post(route+'/on',on)).status,503);
  f.env.SPARKLE_KV=f.kv;
  await f.kv.put('pony:active','broken');
  await absent(f);
  f.env.SPARKLE_PUBLISH_TOKEN=undefined;
  assert.equal((await f.post(route+'/on',on)).status,401);
  await absent(f);
});
test('publisher hardening, exact clock, same site only', async () => {
  const f=fixture();
  assert.deepEqual(await (await f.get(route+'/clock')).json(),{now:f.now,startsAt:start,expires:end});
  for (const path of ['/pony.html','/pony-share.js','/pony','/pony/']) {
    const r=await f.get(path);
    assert.equal(r.headers.get('cache-control'),'private, no-store');
    assert.equal(r.headers.get('x-frame-options'),'DENY');
    assert.match(r.headers.get('content-security-policy'),/connect-src 'self'/);
    assert.match(r.headers.get('permissions-policy'),/geolocation=\(self\)/);
    assert.equal(r.headers.get('referrer-policy'),'no-referrer');
  }
});
