"""Local acceptance gate. Use Python 3.10+, Playwright and its Chromium installation.
Serve client/ at the root on loopback. Results go to a fresh directory outside the checkout.
Run with: python3 tools/browser_play_test.py http://127.0.0.1:8080 /tmp/skidz-proof
"""
from pathlib import Path
from urllib.parse import urlsplit
import json, sys, hashlib, time
from playwright.sync_api import sync_playwright

url, outdir = sys.argv[1:]
origin = urlsplit(url)
if (origin.scheme != 'http' or origin.hostname not in {'localhost','127.0.0.1','::1'}
    or origin.username or origin.password or origin.path not in {'','/'} or origin.query or origin.fragment):
    raise SystemExit('Expected a loopback client root')
dst = Path(outdir).resolve()
if dst.is_relative_to(Path(__file__).resolve().parents[1]):
    raise SystemExit('Choose an output directory outside the repository')
if not __debug__:
    raise SystemExit('Run with assertions enabled')
dst.mkdir(parents=True,exist_ok=False)
data = {'start':time.time(), 'result':'UNKNOWN','events':[], 'errors':[], 'failures':[]}
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        data['browser']=browser.version
        context=browser.new_context(viewport={'width':1364,'height':900},service_workers='block')
        def restrict(route):
            dest=urlsplit(route.request.url)
            if (dest.scheme, dest.netloc)==(origin.scheme,origin.netloc):
                return route.continue_()
            route.abort()
        context.route('**/*',restrict)
        page=context.new_page()
        page.on('pageerror',lambda e:data['errors'].append(str(e)[:250]))
        page.on('console',lambda m:data['errors'].append(m.text[:250]) if 'frame fault' in m.text else None)
        page.on('response',lambda r:data['failures'].append([r.status,urlsplit(r.url).path]) if r.status>=400 else None)
        page.set_default_timeout(25000)
        data['result']='FAIL'
        page.goto(url,wait_until='domcontentloaded')
        def record(name):
            image=page.screenshot(path=str(dst/(name+'.png')))
            row=page.evaluate("""() => {
              const canvas=document.getElementById('game'), g=window.__eastVanGame;
              const rect=canvas.getBoundingClientRect();
              return {state:g?.state,x:g?.player?.x,y:g?.player?.y,box:rect.toJSON(),
                 render:{...document.body.dataset},art:window.SkidzArt?.snapshot().summary,
                 cover:!document.getElementById('start-screen').hidden};
            }""")
            row.update(name=name,sha256=hashlib.sha256(image).hexdigest())
            data['events'].append(row)
            return row
        record('cabinet')
        page.get_by_role('button',name='Play SkidZ on the Block').click()
        page.wait_for_function("document.body.dataset.gameReady==='true'")
        before=record('entered')
        assert not before['cover'] and before['state']=='play'
        assert before['box']['width']>=320 and before['box']['height']>=180
        page.keyboard.down('ArrowRight')
        try:
            page.wait_for_function('x=>window.__eastVanGame.player.x>x+12',arg=before['x'],timeout=3500)
        finally:
            page.keyboard.up('ArrowRight')
        page.wait_for_function('window.SkidzArt.snapshot().assets.some(a=>a.gameDraws>0 && a.keys.some(k=>/^player_(down|left|right|up)_[01]$/.test(k)))')
        after=record('moved')
        assert after['x']>before['x']+8 and after['sha256']!=before['sha256']
        assert after['render']['gameReady']=='true' and after['art']['gameDrawn']>0
        assert not data['errors']
        data['art']=page.evaluate('window.SkidzArt.snapshot()')
        # Independent screenshot check. Inspect the actual compositor inside the
        # canvas box. CSS-only scanlines must fail even with a moving border.
        from PIL import Image
        for name,event in [('entered',before),('moved',after)]:
            im=Image.open(dst/(name+'.png')).convert('RGB')
            box=event['box']
            x,y,w,h=(box[k] for k in ('x','y','width','height'))
            patch=im.crop((x+w*.2,y+h*.28,x+w*.8,y+h*.72))
            hist=patch.convert('L').histogram()
            event['visible']=sum(hist[32:])/sum(hist)
            assert event['visible']>.05
        browser.close()
        data['result']='PASS'
finally:
    data['end']=time.time()
    (dst/'browser.json').write_text(json.dumps(data,indent=2))
