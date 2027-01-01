import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fixture,start,end,origin,token} from './pony-fixture.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const executablePath=process.env.CHROMIUM_PATH || chromium.executablePath();
const browser=await chromium.launch({executablePath,headless:true});
const f=fixture(), positions=[], errors=[];
const ctx=await browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true,
  offline:true,serviceWorkers:'block'});
const page=await ctx.newPage();
page.setDefaultTimeout(4000);
page.on('pageerror',error=>errors.push(error.message));
await ctx.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.origin!==origin) { errors.push('external URL'); return route.abort(); }
  const headers=await req.allHeaders();
  if(req.method()==='POST' && url.pathname==='/api/pony') positions.push(req.postDataJSON());
  const r=await f.handle(new Request(url,{method:req.method(),headers,body:req.postData()||undefined}));
  await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
});
f.now=start-120000;
await page.clock.install({time:new Date(f.now)});
await page.addInitScript(()=>{
  globalThis.calls=0;
  globalThis.fixMode='send';
  Object.defineProperty(navigator,'geolocation',{value:{
    getCurrentPosition(ok,fail,opts){
      ++globalThis.calls;
      if(opts.maximumAge!==0) throw new Error('cached GPS requested');
      if(globalThis.fixMode==='deny') return fail({code:1});
      const fix=()=>ok({coords:{latitude:2.12345,longitude:3.45678,accuracy:10},
                       timestamp:globalThis.fixTime});
      if(globalThis.fixMode==='wait') globalThis.delayed=fix;
      else fix();
    }
  }});
});
const status=()=>page.locator('#state').textContent();
const waitFor=async s=>{await page.locator('#state').filter({hasText:s}).waitFor({state:'visible'});};
const click=sel=>page.locator(sel).click();
const calls=()=>page.evaluate(()=>globalThis.calls);
const arm=async()=>{await page.locator('#key').fill(token);await click('#start');};
async function reset(now,mode='send') {
  f.now=now;
  await page.goto(origin+'/pony.html');
  await page.clock.setFixedTime(new Date(now));
  await page.evaluate(({mode,now})=>{globalThis.fixTime=now;globalThis.fixMode=mode;},{mode,now});
}
try{
  await reset(f.now);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await calls(),0);
  assert.equal(await page.isChecked('#precise'),false);
  await click('#start');
  await waitFor('Enter your');
  await page.locator('#key').fill('invalid');
  await click('#start');
  await waitFor('Incorrect');
  assert.equal(await calls(),0);
  await arm();
  await waitFor('Armed.');
  assert.equal(await calls(),0);
  assert.equal(positions.length,0);
  assert.equal(await page.inputValue('#key'),'');
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
  console.log('PASS no GPS on load, bad token or pre-arm, no persistent storage');
  f.now=start;
  await page.clock.setFixedTime(new Date(start));
  await page.evaluate(now=>{globalThis.fixTime=now;},start);
  await page.clock.fastForward(121000);
  await waitFor('250 m grid sent');
  assert.equal(await calls(),1);
  assert.equal(positions.length,1);
  assert.notEqual(positions[0].lat,2.12345);
  assert.notEqual(positions[0].lon,3.45678);
  assert.equal((await (await f.get()).json()).lat,positions[0].lat);
  await click('#stop');
  await waitFor('Stop confirmed');
  await page.clock.fastForward(30000);
  assert.equal(await calls(),1);
  assert.equal((await f.get()).status,204);
  console.log('PASS start gate, phone-side coarse grid, Stop and timer cancellation');
  await reset(start+45000);
  await click('#precise');
  await arm();
  await waitFor('Precise GPS sent');
  assert.equal(positions.at(-1).lat,2.12345);
  assert.equal((await (await f.get()).json()).coarse,false);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await waitFor('Stop confirmed');
  assert.equal((await f.get()).status,204);
  assert.equal(await page.isChecked('#precise'),false);
  console.log('PASS explicit precise sharing and page hide revocation');
  await reset(start+90000,'wait');
  await arm();
  await waitFor('Getting a fresh');
  await click('#stop');
  await waitFor('Stop confirmed');
  await page.evaluate(()=>globalThis.delayed());
  await page.clock.fastForward(30000);
  assert.equal(positions.length,2);
  await reset(start+135000,'deny');
  await arm();
  await waitFor('Stop confirmed');
  assert.match(await status(),/permission denied/);
  assert.equal(positions.length,2);
  console.log('PASS pending GPS ignored after Stop and permission denial stops publication');
  await reset(end-3000);
  await arm();
  await waitFor('250 m grid sent');
  f.now=end;
  await page.clock.fastForward(3100);
  await waitFor('Ride ended');
  await waitFor('Stop confirmed');
  assert.equal((await f.get()).status,204);
  await reset(end);
  await arm();
  await waitFor('Sharing is closed');
  assert.equal(await calls(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS hard expiry, no rearm after expiry, no external requests');
}catch(e){
  console.error('Last UI status:',await status().catch(()=>''),'Errors:',errors);
  throw e;
}finally{await browser.close();}
