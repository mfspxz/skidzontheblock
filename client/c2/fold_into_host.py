"""Fold the restored C2 dashboard + ODIN viewer into the playable page host (8095).

Copies the static export and rewrites its absolute localhost bases to
same-origin paths so ONE playable webpage hosts game, C2, map and AI.
"""
import os, re, shutil

ROOT = r'C:\Users\user\northstar\data\shambhala-restoration\extracted\shambhala'
CLIENT = r'C:\Users\user\northstar\data\estate-repos\skidzontheblock\client'
SRC = os.path.join(ROOT, 'ui-dashboard', 'out')
DST = os.path.join(CLIENT, 'c2-dashboard')

if os.path.isdir(DST):
    shutil.rmtree(DST)
shutil.copytree(SRC, DST)
# Next export bakes absolute /_next/ asset paths; mirror them at the host root.
NEXT_DST = os.path.join(CLIENT, '_next')
if os.path.isdir(NEXT_DST):
    shutil.rmtree(NEXT_DST)
shutil.copytree(os.path.join(SRC, '_next'), NEXT_DST)

VIEW_SRC = os.path.join(CLIENT, 'c2', 'odin_viewer')
VIEW_DST = os.path.join(CLIENT, 'odin-viewer')
if os.path.isdir(VIEW_DST):
    shutil.rmtree(VIEW_DST)
shutil.copytree(VIEW_SRC, VIEW_DST)

patched = 0
for base in (DST, NEXT_DST):
    for dirpath, _, files in os.walk(base):
        for fn in files:
            if not fn.endswith(('.js', '.html', '.json')):
                continue
            p = os.path.join(dirpath, fn)
            with open(p, encoding='utf-8') as f:
                text = f.read()
            orig = text
            text = text.replace('"ws://localhost:8090/ws"',
                                '(location.protocol==="https:"?"wss://":"ws://")+location.host+"/ws"')
            text = text.replace('http://localhost:8088/', '/odin-viewer/')
            text = text.replace('http://localhost:8082', '/llama')
            text = text.replace('http://localhost:8090', '')
            if text != orig:
                with open(p, 'w', encoding='utf-8') as f:
                    f.write(text)
                patched += 1
print('patched files:', patched)
left = 0
for dirpath, _, files in os.walk(DST):
    for fn in files:
        if fn.endswith(('.js', '.html')):
            with open(os.path.join(dirpath, fn), encoding='utf-8') as f:
                left += len(re.findall(r'localhost:80\d\d', f.read()))
print('remaining localhost refs:', left)