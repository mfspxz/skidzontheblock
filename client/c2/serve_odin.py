"""ODIN tactical map viewer on 8088 — the iframe the C2 MAP tab embeds.

Serves the restored viewer HTML verbatim plus the real geojson_raw survey
layers and the 18-node scout tour, stamped with layer_type like the Rust original.
"""
import json, os, re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, unquote

HERE = os.path.dirname(os.path.abspath(__file__))
VIEWER = os.path.join(HERE, 'odin_viewer')
# One survey root for both servers, resolved by serve_c2 (declared env ->
# in-tree vendored copy -> host path -> absent). Importing it rather than
# repeating the literal keeps the two pages honest about the same corpus.
from serve_c2 import ROOT, LAYERS_PRESENT  # noqa: E402
GEO = os.path.join(ROOT, 'geojson_raw')

SLUGS = {
    'roads': 'roads.geojson', 'fences': 'fences.geojson',
    'crew_volunteer_stations': 'crew_volunteer_stations.geojson',
    'heli_evac': 'heli_evac.geojson', 'grid': 'grid.geojson',
    'staging_areas': 'staging_areas.geojson',
    'shambhalodging_zones': 'shambhalodging_zones.geojson',
    'sham_utilities_lines': 'sham_utilities_lines.geojson',
    'smf_areas': 'smf_areas.geojson', 'smf_points': 'smf_points.geojson',
    'drone_deploy_20260708': 'drone_deploy_20260708.geojson',
}


def stamped(slug):
    with open(os.path.join(GEO, SLUGS[slug]), encoding='utf-8') as f:
        data = json.load(f)
    for feat in data.get('features', []):
        props = feat.setdefault('properties', {})
        if props is None:
            props = feat['properties'] = {}
        props['layer_type'] = slug
    return data


class Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *a):
        pass

    def send(self, code, body, ctype):
        if isinstance(body, str):
            body = body.encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if path in ('/', '/index.html'):
            with open(os.path.join(VIEWER, 'index.html'), encoding='utf-8') as f:
                return self.send(200, f.read(), 'text/html; charset=utf-8')
        if path in ('/odin.geojson', '/layers/c2.geojson'):
            with open(os.path.join(VIEWER, 'c2.geojson'), encoding='utf-8') as f:
                return self.send(200, f.read(), 'application/json; charset=utf-8')
        m = re.fullmatch(r'/layers/([a-z0-9_]+)\.geojson', path)
        if m and m.group(1) in SLUGS:
            if not LAYERS_PRESENT:
                return self.send(503, json.dumps({
                    'error': 'survey-corpus-absent',
                    'detail': f'the geojson_raw corpus is not on this host (looked in {GEO}); '
                              'set SKIDZ_SHAMBHALA_ROOT or vendor client/c2/shambhala/geojson_raw',
                    'tour': 'the 18-node scout tour at /layers/c2.geojson is committed and still served',
                }), 'application/json; charset=utf-8')
            return self.send(200, json.dumps(stamped(m.group(1))), 'application/json; charset=utf-8')
        if path == '/drone_tiles_manifest.json':
            mf = os.path.join(ROOT, 'drone_tiles_manifest.json')
            if os.path.isfile(mf):
                with open(mf, encoding='utf-8') as f:
                    return self.send(200, f.read(), 'application/json; charset=utf-8')
            return self.send(200, '{"total":0,"tiles":[]}', 'application/json; charset=utf-8')
        self.send(404, '{"error":"not found"}', 'application/json; charset=utf-8')


if __name__ == '__main__':
    print('ODIN viewer on 127.0.0.1:8088', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 8088), Handler).serve_forever()