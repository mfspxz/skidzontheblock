"""Extract the restored ODIN viewer HTML + 18 tour nodes; emit serve_odin.py inputs."""
import json, os, re

ROOT = r'C:\Users\user\northstar\data\shambhala-restoration\extracted\shambhala'
OUT = r'C:\Users\user\northstar\data\estate-repos\skidzontheblock\client\c2\odin_viewer'
os.makedirs(OUT, exist_ok=True)

src = open(os.path.join(ROOT, 'crates', 'pt-odin-viewer', 'src', 'main.rs'), encoding='utf-8').read()
start = src.index('r##"<!doctype html>') + len('r##"')
end = src.index('"##', start)
html = src[start:end]

slugs = [
    ('roads', 'Roads'), ('fences', 'Fences'),
    ('crew_volunteer_stations', 'Crew + Volunteer Stations'),
    ('heli_evac', 'Heli Evac'), ('grid', 'Grid'),
    ('staging_areas', 'Staging Areas'),
    ('shambhalodging_zones', 'Shambhalodging Zones'),
    ('sham_utilities_lines', 'Utilities Lines'),
    ('smf_areas', 'SMF Areas'), ('smf_points', 'SMF Points'),
    ('drone_deploy_20260708', 'Drone Deploy 2026-07-08'),
]
html = html.replace('REFERENCE_LAYER_SLUGS_JSON', json.dumps([{'slug': s, 'label': l} for s, l in slugs]))
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)

tour = open(os.path.join(ROOT, 'crates', 'pt-bridge-odin', 'src', 'tour_demo.rs'), encoding='utf-8').read()
nodes = [
    {'label': m[0], 'lat': float(m[1]), 'lng': float(m[2]), 'node_type': m[3].lower()}
    for m in re.findall(r'node\(\s*"([^"]+)"\s*,\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*,\s*NodeType::(\w+)', tour, re.S)
]
fc = {'type': 'FeatureCollection', 'features': [
    {'type': 'Feature', 'geometry': {'type': 'Point', 'coordinates': [n['lng'], n['lat']]},
     'properties': {'label': n['label'], 'node_type': n['node_type'], 'layer_type': 'c2'}}
    for n in nodes]}
json.dump(fc, open(os.path.join(OUT, 'c2.geojson'), 'w', encoding='utf-8'))
print('html bytes', len(html), 'nodes', len(nodes))