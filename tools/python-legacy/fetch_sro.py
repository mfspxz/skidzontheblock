import json, sys, urllib.request, urllib.parse
BBOX = "(49.276,-123.112,49.2845,-123.075)"
Q = f"""[out:json][timeout:60];
(
  nwr["tourism"~"hotel|guest_house|hostel"]{BBOX};
  nwr["amenity"="social_facility"]{BBOX};
  nwr["name"~"Funky|Metropole|Lamplighter|Greta|Dugout|Brandiz|West Pub|Carnegie|The Local",i]{BBOX};
  way["building"]["name"~"Hotel",i]{BBOX};
);
out center tags;"""
data = urllib.parse.urlencode({"data": Q}).encode()
for url in ("https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter"):
    try:
        req = urllib.request.Request(url, data=data, headers={"User-Agent": "skidzontheblock-factory/1.0"})
        raw = urllib.request.urlopen(req, timeout=110).read(); break
    except Exception as e: last = e
else: print("FETCH FAILED:", last); sys.exit(1)
open("/home/hatch/workspace/skidzontheblock/data/osm-sro-nightlife-raw.json", "wb").write(raw)
d = json.loads(raw)
rows = []
for e in d.get("elements", []):
    t = e.get("tags", {})
    c = e.get("center") or ({"lat": e["lat"], "lon": e["lon"]} if "lat" in e else {})
    rows.append((t.get("name", "(unnamed)"), t.get("tourism") or t.get("amenity") or t.get("building", ""), c.get("lat"), c.get("lon"), e["type"], e["id"]))
rows.sort(key=lambda r: r[0].lower())
targets = ["Funky", "Metropole", "Lamplighter", "Greta", "Dugout", "Brandiz", "West Pub", "Carnegie", "The Local", "The 44"]
print(f"elements={len(rows)}")
for t in targets:
    hit = [r for r in rows if t.lower() in r[0].lower()]
    print(f"TARGET {t}: {'FOUND ' + str(len(hit)) if hit else 'NOT FOUND in OSM'}")
    for r in hit: print("   ", r)
print("--- all candidates ---")
for r in rows: print(r)
