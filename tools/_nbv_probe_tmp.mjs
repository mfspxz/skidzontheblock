import { readFileSync } from 'node:fs';
const gradStub={addColorStop(){}};const canvasStub={width:960,height:540,getContext:()=>ctxStub,addEventListener(){},removeEventListener(){},getBoundingClientRect:()=>({left:0,top:0,width:960,height:540}),setPointerCapture(){}};
const ctxStub=new Proxy({},{get:(t,k)=>{if(k==='canvas')return canvasStub;if(k==='createLinearGradient'||k==='createRadialGradient')return()=>gradStub;if(k==='measureText')return()=>({width:10});if(k==='getImageData')return()=>({data:new Uint8ClampedArray(4)});return typeof k==='string'?(()=>{}):undefined;},set:()=>true});
const elStub=()=>({classList:{add(){},remove(){},toggle(){},contains:()=>false},style:{},dataset:{},children:[],textContent:'',innerHTML:'',addEventListener(){},removeEventListener(){},appendChild(){},remove(){},focus(){},querySelector:()=>elStub(),querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),setAttribute(){},getAttribute:()=>null,setPointerCapture(){}});
globalThis.document={getElementById:(id)=>(id==='game'?canvasStub:elStub()),querySelector:()=>elStub(),querySelectorAll:()=>[],createElement:(tag)=>(tag==='canvas'?{...canvasStub}:elStub()),addEventListener(){},body:elStub(),documentElement:elStub(),hidden:false};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};globalThis.removeEventListener=()=>{};globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};globalThis.location={href:'http://localhost/',reload(){}};
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'probe',maxTouchPoints:0},configurable:true});
globalThis.fetch=async(url)=>{if(String(url).includes('bus-timetables.json')){return{ok:true,status:200,json:async()=>JSON.parse(readFileSync(new URL('../client/data/bus-timetables.json',import.meta.url),'utf8'))};}return{ok:false,status:404,json:async()=>({}),text:async()=>''};};
globalThis.AudioContext=undefined;globalThis.Image=class{constructor(){this.width=0;this.height=0;}};globalThis.Audio=class{constructor(){this.src='';this.loop=false;this.volume=1;this.currentTime=0;}play(){return Promise.resolve();}pause(){}load(){}addEventListener(){}};

const { Map: GameMap } = await import('../client/js/map.js');
const { Player } = await import('../client/js/player.js');
Player.x = GameMap.busStops[0].x; Player.y = GameMap.busStops[0].y + 4000;
for (let i=0;i<40;i++) GameMap.update(0.25, Player, 2.5);
await new Promise(r=>setTimeout(r,150));
GameMap.update(0.25, Player, 2.5);
// stop candidates near the N35/N8 same-minute pair at W Pender @ Howe
const d = JSON.parse(readFileSync(new URL('../client/data/bus-timetables.json', import.meta.url), 'utf8'));
const { project } = await import('../client/js/transit.js');
const cfg = GameMap.transit.cfg;
const pts=[];
for(const [rid,idx] of [['N35',3],['N8',3]]){ const st=d.routes[rid].dirs.a.stops[idx]; const p=project(st.lat,st.lon,cfg); console.log(rid,st.id,st.name,Math.round(p.x),Math.round(p.y)); pts.push({id:st.id,name:st.name,x:p.x,y:p.y}); }
// also try every shared point between N35 dir a and N8 dir a/b
const shared=new Map();
for(const [rid,dirs] of [['N35',['a','b']],['N8',['a','b']]]) for(const dir of dirs){ const D=d.routes[rid].dirs[dir]; if(!D) continue;
  D.stops.forEach((st,i)=>{ const mins=[]; for(const t of (d.routes[rid].dirs[dir].trips.weekday||[])){ const p=t.pts.find(x=>x[0]===i); if(p) mins.push(p[1]); }
    if(!mins.length) return; const k=st.lat.toFixed(5)+','+st.lon.toFixed(5); if(!shared.has(k))shared.set(k,[]); shared.get(k).push({rid,dir,id:st.id,name:st.name,lat:st.lat,lon:st.lon,mins}); }); }
const cands=[];
for(const [,g] of shared){ if(g.length<2) continue; const byMin=new Map();
  for(const s of g) for(const m of s.mins){ const mm=Math.floor(m); if(!byMin.has(mm))byMin.set(mm,new Set()); byMin.get(mm).add(s.rid); }
  const pairs=[...byMin].filter(([,s])=>s.size>=2); if(!pairs.length) continue; const p=project(g[0].lat,g[0].lon,cfg);
  cands.push({id:g[0].id,name:g[0].name,x:p.x,y:p.y,pair:pairs[0][0],routes:[...pairs[0][1]].join('+')}); }
console.log('shared candidates',cands.length, cands.map(c=>`${c.id}:${c.pair}@${c.routes}`).slice(0,12).join(' '));
const all=[...pts,...cands];
const { createVisitObserver, observeVisits } = await import('../client/js/systems/night-bus-visit.js');
for(const P of all){
  const st=createVisitObserver(); let ms=Date.now(); const edges=[];
  for(let step=0;step<12000;step++){ GameMap.update(0.25,Player,2.5); ms+=250;
    edges.push(...observeVisits(st,GameMap.transitVehicles(),[{id:P.id,name:P.name,x:P.x,y:P.y}],ms,41).visits.map(v=>({r:v.route,o:v.ordinal,m:Math.floor(ms/60000)}))); }
  let pair=null; for(let i=1;i<edges.length;i++) if(edges[i].r!==edges[i-1].r && edges[i].m===edges[i-1].m) pair=[edges[i-1],edges[i]];
  console.log('AT',P.id,Math.round(P.x),Math.round(P.y),'edges',edges.length,'->',edges.map(e=>`${e.r}#${e.o}@${e.m}`).join(' '),'PAIR',pair?pair[0].route+'#'+pair[0].ordinal+' '+pair[1].route+'#'+pair[1].ordinal+'@'+pair[0].m:'none');
  if(pair) break;
}
