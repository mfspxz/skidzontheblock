"""Run against loopback game launcher. Inspect real draws, not just cache state."""
import sys,json,os,base64
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
url,out=sys.argv[1:]
assert urlsplit(url).hostname=='127.0.0.1' and urlsplit(url).scheme=='http'
out=Path(out);out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 p=b.new_page(viewport={'width':1364,'height':900},service_workers='block')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
 p.add_init_script("""(()=>{
 const real=CanvasRenderingContext2D.prototype.drawImage;
 const seen=new Set();
 window.proof={calls:0,looks:0,rows:[0,0,0,0],ink:0};
 CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   const outcome=real.call(this,image,...args);
   if(this.canvas.id==='game' && image instanceof HTMLCanvasElement && image.width===64 && image.height===384 && args.length===8 && args[6]===32 && args[7]===48) {
     const row=args[1]/96;
     proof.rows[row]++;proof.calls++;
     seen.add(image);proof.looks=seen.size;
     if(!proof.ink){
       const pixels=image.getContext('2d').getImageData(0,args[1],64,96).data;
       proof.ink=pixels.filter((v,i)=>i%4===3&&v>0).length;
       window.cell=image.toDataURL();
     }
   }
   return outcome;
 };
})()""")
 p.goto(url,wait_until='domcontentloaded');p.get_by_role('button', name='Play SkidZ on the Block').click()
 p.wait_for_function("document.body.dataset.gameReady==='true'")
 try:p.wait_for_function("proof.looks>=2 && proof.calls>=15",timeout=14000)
 finally:
  result=p.evaluate("""()=>{const s=SkidzArt.snapshot();const layers=s.assets.filter(a=>a.url.startsWith('assets/layers/'));
   return {...proof,summary:s.summary,layers:layers.filter(a=>a.state==='loaded').length,miss:layers.filter(a=>a.state!=='loaded').map(a=>a.url),state:__eastVanGame.state}}""")
  result['ckdog']=p.evaluate("""async()=>{
    const {Entities}=await import('/js/v1-entities.js');
    const {liveCitizen}=await import('/js/systems/percyphon-live.js');
    const {citizenKey}=await import('/js/systems/spritegen.js');
    const crowd=Entities.populationBodies().filter(b=>b.persona?.ckdog);
    const exact=crowd.filter(b=>b.outfit?.sheetKey===citizenKey(liveCitizen(b.persona.ordinal)));
    return {crowd:crowd.length,exact:exact.length};
  }""")
  assert result['ckdog']['crowd']>0 and result['ckdog']['exact']==result['ckdog']['crowd']
  result['errors']=errors;print(json.dumps(result),flush=True)
 assert result['state']=='play' and result['layers']==55 and result['ink']>300 and not errors and result['rows'][2:]==[0,0]
 (out/'resident-sheet.png').write_bytes(base64.b64decode(p.evaluate('cell.split(",")[1]')))
 p.screenshot(path=out/'resident-game.png')
 b.close()
