import json, sys, urllib.request, urllib.parse, datetime
BBOX = "49.276,-123.112,49.2845,-123.075"
Q = f"""[out:json][timeout:60];
(
  way["highway"]({BBOX});
  way["building"]({BBOX});
  node["amenity"]({BBOX});
  node["shop"]({BBOX});
  way["amenity"]({BBOX});
  way["shop"]({BBOX});
);
out body geom;"""
data = urllib.parse.urlencode({"data": Q}).encode()
last = None
for url in ("https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter"):
    try:
        req = urllib.request.Request(url, data=data, headers={"User-Agent": "skidzontheblock-factory/1.0"})
        raw = urllib.request.urlopen(req, timeout=110).read()
        break
    except Exception as e:
        last = e
else:
    print("FETCH FAILED:", last); sys.exit(1)
out = "/home/hatch/workspace/skidzontheblock/data/osm-dtes-core-raw.json"
open(out, "wb").write(raw)
d = json.loads(raw)
els = d.get("elements", [])
from collections import Counter
kinds = Counter((e["type"], ("building" if "building" in e.get("tags", {}) else "highway" if "highway" in e.get("tags", {}) else "poi")) for e in els)
named = sum(1 for e in els if e.get("tags", {}).get("name"))
print(f"OK {len(raw)} bytes, {len(els)} elements, named={named}")
for k, v in sorted(kinds.items()): print(k, v)
print("fetched:", datetime.datetime.now(datetime.timezone.utc).isoformat(), "from:", url)
