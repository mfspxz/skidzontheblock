// Only evaluate the locally authored watchdog. This is a synthetic canvas, not a game replay.
'use strict';
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = process.argv[2] || require('node:path').join(__dirname,'../client/index.html');
const html = readFileSync(path, 'utf8');
const watch = html.split('<script id="skidz-paint-watch">')[1].split('</script>')[0];
assert(!/caches\.delete|unregister\(|sessionStorage/.test(watch));
function session() {
  let ticks = 0, count = 0, timer, clicks = 0, hooks = 0;
  const state = {}, window = {};
  const gate = {hidden:false}, failure = {hidden:true}, reason = {};
  const retry = {addEventListener(event, listener, options) {
    assert.equal(event,'click'); assert(options.once); this.press = listener; hooks++;
  }};
  const game = {width:960,height:540};
  const nodes = {'game':game,'boot-failure':failure,'boot-reason':reason,'boot-retry':retry,'start-screen':gate};
  const document = {body:{dataset:state}, hidden:false,
    getElementById:id=>nodes[id],
    addEventListener(event, listener){ assert.equal(event,'visibilitychange'); this.flip=listener; hooks++; }};
  const context = vm.createContext({window, document, performance:{now:()=>ticks},
    setInterval(cb){timer=cb; count++;},location:{reload(){ clicks++; }}});
  vm.runInContext(watch,context);
  vm.runInContext(watch,context);
  assert.equal(count,1); assert.equal(hooks,2);
  const w = window.skidzPaint;
  function tick(ms) { ticks+=ms; timer(); }
  function enter() { w.arm();gate.hidden=true;w.dismiss();w.start(); }
  function pixels(kind) {
    const data = new Uint8ClampedArray(640*324*4);
    for(let i=0;i<data.length;i+=4) {
      const x = (i/4)%640;
      const grid = kind==='grid' || (kind==='strip' && x<140);
      data[i]=grid ? 32+(x%201) : kind==='white'?255:0;
      data[i+3]=kind==='empty'?0:255;
    }
    return {canvas:game,getImageData(x,y,a,b){
      assert.deepEqual([x,y,a,b],[160,108,640,324]);return {data}; }};
  }
  function sample(kind='grid', output=kind, increment=200) {
    ticks+=increment;
    w.world(pixels(kind),ticks);
    w.complete(pixels(output),ticks);
  }
  return {state, failure, reason, tick, enter, sample, w, game, gate, document, retry, pixels, clicks:()=>clicks};
}
let checks=0;
function check(name,fn){fn(session()); checks++;console.log('PASS',name);}
check('one watchdog instance, timeout before module load, visible manual retry',s=>{
  s.tick(21000); assert.equal(s.state.renderState,'modules');assert(!s.failure.hidden);
  assert.equal(s.clicks(),0);s.retry.press();assert.equal(s.clicks(),1);
});
check('unmounted start controls get a distinct diagnosis',s=>{
  s.w.start();s.tick(20000);s.sample();s.sample();s.tick(50);
  assert.equal(s.state.renderState,'cabinet');assert(!s.failure.hidden);
});
check('covered game, dismissal, distinct frame timestamps',s=>{
  s.w.arm();s.w.start();s.sample();s.sample();assert.equal(s.state.gameReady,'false');
  s.gate.hidden=true;s.w.dismiss();s.sample();s.sample('grid','grid',0);
  assert.equal(s.state.renderSamples,'1');assert.equal(s.state.gameReady,'false');
  s.sample();assert.equal(s.state.gameReady,'true');assert(s.failure.hidden);
});
for(const [a,b,reason] of [['empty','grid','world'],['white','grid','world'],['strip','grid','world'],['grid','empty','output']]){
  check('reject '+a+' world and '+b+' output',s=>{
    s.enter();s.sample(a,b);s.sample(a,b);s.tick(21000);
    assert.equal(s.state.renderState,reason);assert.equal(s.state.gameReady,'false');
  });
}
check('thrown frame cannot be counted even after world paint',s=>{
  s.enter();s.sample();s.w.world(s.pixels('grid'),700);
  s.w.fail('frame');s.w.complete(s.pixels('grid'),700);s.tick(21000);
  assert.equal(s.state.renderSamples,'0');assert.equal(s.state.renderState,'frame');
});
check('invalid dimensions',s=>{
  s.enter();s.game.width=800;s.sample();s.tick(21000);assert.equal(s.state.renderState,'canvas');
});
check('pixel read denied',s=>{
  s.enter();s.w.world({canvas:s.game,getImageData(){throw Error('blocked')}},80);s.tick(21000);
  assert.equal(s.state.renderState,'readback');
});
check('stalled callback loses ready, two later samples recover',s=>{
  s.enter();s.sample();s.sample();s.tick(6200);assert.equal(s.state.renderState,'stalled');
  assert.equal(s.state.gameReady,'false');assert(!s.failure.hidden);
  s.sample();assert.equal(s.state.gameReady,'false');s.sample();assert.equal(s.state.gameReady,'true');
  assert(s.failure.hidden);
});
check('visibility return needs fresh evidence',s=>{
  s.enter();s.sample();s.sample();s.document.hidden=true;s.tick(30000);assert(s.failure.hidden);
  s.document.hidden=false;s.document.flip();assert.equal(s.state.gameReady,'false');
  s.sample();s.sample();assert.equal(s.state.gameReady,'true');
});
check('post-ready black output revokes readiness',s=>{
  s.enter();s.sample();s.sample();s.sample('grid','empty',3200);
  assert.equal(s.state.gameReady,'false');s.tick(2700);assert.equal(s.state.renderState,'output');
});
console.log('PASS',checks,'isolated watchdog fixtures. No game modules executed.');
