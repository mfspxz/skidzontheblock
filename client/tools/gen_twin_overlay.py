#!/usr/bin/env python3
"""Generate client/twin-overlay.json (GeoJSON) from the game's citydata.js.

Strips the JS prefix/suffix (text between first '{' and last '}'), converts
game px back to lat/lon:
    lon = -123.1130 + x/3072*0.021
    lat =  49.2870 - y/1792*0.008
Roads -> LineString (cyan #28D6DC w2 op0.7), buildings -> Polygon (pink
#ff2e9a fill op0.25 w1), parks -> Polygon (green #46ff7d op0.3),
landmarks -> Point (name/kind). Drops minor road classes if output > ~2MB.
Data (c) OpenStreetMap contributors, ODbL.
"""
import json
import os

SRC = r"C:\Users\user\skidz-on-the-block\js\citydata.js"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "twin-overlay.json")
MAX_BYTES = 2_000_000
DROP_CLS = {"footway", "path", "steps", "cycleway"}


def ll(x, y):
    return [round(-123.1130 + x / 3072.0 * 0.021, 6), round(49.2870 - y / 1792.0 * 0.008, 6)]


def ring(pts):
    r = [ll(x, y) for x, y in pts]
    if r and r[0] != r[-1]:
        r.append(r[0])
    return [r]


def build(city, drop_minor):
    feats = []
    for rd in city.get("roads", []):
        if drop_minor and rd.get("cls") in DROP_CLS:
            continue
        pts = rd.get("pts", [])
        if len(pts) < 2:
            continue
        feats.append({
            "type": "Feature",
            "properties": {"kind": "road", "name": rd.get("name", ""), "cls": rd.get("cls", ""),
                           "stroke": "#28D6DC", "stroke-weight": 2, "stroke-opacity": 0.7},
            "geometry": {"type": "LineString", "coordinates": [ll(x, y) for x, y in pts]},
        })
    for b in city.get("buildings", []):
        pts = b.get("pts", [])
        if len(pts) < 3:
            continue
        feats.append({
            "type": "Feature",
            "properties": {"kind": "building", "name": b.get("name", ""),
                           "fill": "#ff2e9a", "fill-opacity": 0.25, "stroke": "#ff2e9a", "stroke-weight": 1},
            "geometry": {"type": "Polygon", "coordinates": ring(pts)},
        })
    for p in city.get("parks", []):
        pts = p.get("pts", [])
        if len(pts) < 3:
            continue
        feats.append({
            "type": "Feature",
            "properties": {"kind": "park", "name": p.get("name", ""),
                           "fill": "#46ff7d", "fill-opacity": 0.3, "stroke": "#46ff7d", "stroke-weight": 1},
            "geometry": {"type": "Polygon", "coordinates": ring(pts)},
        })
    for lm in city.get("landmarks", []):
        feats.append({
            "type": "Feature",
            "properties": {"kind": "landmark", "name": lm.get("name", ""), "lmkind": lm.get("kind", "")},
            "geometry": {"type": "Point", "coordinates": ll(lm["x"], lm["y"])},
        })
    return {"type": "FeatureCollection", "features": feats}


def main():
    text = open(SRC, encoding="utf-8").read()
    city = json.loads(text[text.index("{"):text.rindex("}") + 1])
    fc = build(city, drop_minor=False)
    blob = json.dumps(fc, separators=(",", ":"))
    if len(blob.encode("utf-8")) > MAX_BYTES:
        fc = build(city, drop_minor=True)
        blob = json.dumps(fc, separators=(",", ":"))
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(blob)
    counts = {}
    for ft in fc["features"]:
        k = ft["properties"]["kind"]
        counts[k] = counts.get(k, 0) + 1
    print("wrote", OUT)
    print("features:", counts, "total:", len(fc["features"]))
    print("bytes:", len(blob.encode("utf-8")))


if __name__ == "__main__":
    main()