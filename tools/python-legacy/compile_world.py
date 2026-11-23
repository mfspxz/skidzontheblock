#!/usr/bin/env python3
"""U-003 world compiler: frozen OSM extract -> game world data.

Deterministic: sorted outputs, sha256-derived colours (never
Python hash()). Rerunning on the same raw extract must produce
byte-identical outputs. Projection: equirectangular about the
bbox, 8 px per metre (Kimi V1 render scale). Collision: 1 m
cells, building footprints only — streets and alleys stay
walkable by construction.
"""
import hashlib, json, math, sys

RAW = "data/osm-dtes-core-raw.json"
OUT_JSON = "data/world.json"
OUT_BIN = "data/collision.bin"

LAT0, LON0 = 49.276, -123.112          # SW corner of the V1 box
LAT1, LON1 = 49.2845, -123.075         # NE corner
PHI = math.radians((LAT0 + LAT1) / 2)
M_PER_DEG_LAT = 111132.92 - 559.82 * math.cos(2 * PHI) + 1.175 * math.cos(4 * PHI)
M_PER_DEG_LON = 111412.84 * math.cos(PHI) - 93.5 * math.cos(3 * PHI)
PX = 8  # pixels per metre

W_M = (LON1 - LON0) * M_PER_DEG_LON
H_M = (LAT1 - LAT0) * M_PER_DEG_LAT

def to_m(lon, lat):
    return ((lon - LON0) * M_PER_DEG_LON, (LAT1 - lat) * M_PER_DEG_LAT)

def to_px(lon, lat):
    x, y = to_m(lon, lat)
    return [round(x * PX), round(y * PX)]

ROOF_PALETTE = ["#6b4a3a", "#59504c", "#715c46", "#4e4a52", "#7a4f42",
                "#5d6650", "#66584a", "#54423e", "#707a80", "#826550"]
ROAD_W = {"motorway": 14, "trunk": 12, "primary": 12, "secondary": 10,
          "tertiary": 9, "residential": 8, "unclassified": 8, "service": 5,
          "footway": 2, "path": 2, "cycleway": 2, "pedestrian": 6,
          "steps": 2, "living_street": 7, "corridor": 2}

def roof_for(osm_id):
    h = hashlib.sha256(f"osm-way-{osm_id}".encode()).digest()
    return {"roof": ROOF_PALETTE[h[0] % len(ROOF_PALETTE)],
            "detail_seed": int.from_bytes(h[1:5], "big")}

def main():
    d = json.load(open(RAW))
    els = d["elements"]
    buildings, roads, pois, surfaces = [], [], [], []
    grid = bytearray(int(W_M) * int(H_M))
    gw, gh = int(W_M), int(H_M)

    def fill_poly(pts_m):
        ys = [p[1] for p in pts_m]
        y0, y1 = max(0, int(min(ys))), min(gh - 1, int(max(ys)))
        n = len(pts_m)
        for row in range(y0, y1 + 1):
            yc = row + 0.5
            xs = []
            for i in range(n):
                x1, y1p = pts_m[i]
                x2, y2p = pts_m[(i + 1) % n]
                if (y1p <= yc < y2p) or (y2p <= yc < y1p):
                    xs.append(x1 + (yc - y1p) * (x2 - x1) / (y2p - y1p))
            xs.sort()
            for k in range(0, len(xs) - 1, 2):
                xa, xb = max(0, int(xs[k])), min(gw - 1, int(xs[k + 1]))
                base = row * gw
                for cx in range(xa, xb + 1):
                    grid[base + cx] = 1

    for e in sorted(els, key=lambda e: (e["type"], e["id"])):
        tags = e.get("tags", {})
        geom = e.get("geometry")
        if e["type"] == "way" and "building" in tags and geom:
            ring_m = [to_m(g["lon"], g["lat"]) for g in geom]
            ring_px = [to_px(g["lon"], g["lat"]) for g in geom]
            b = {"id": e["id"], "poly": ring_px, **roof_for(e["id"])}
            if tags.get("name"):
                b["name"] = tags["name"]
            buildings.append(b)
            surfaces.append({"surface_id": f"surf-b{e['id']}",
                             "kind": "building", "ref": e["id"]})
            fill_poly(ring_m)
        elif e["type"] == "way" and "highway" in tags and geom:
            hw = tags["highway"]
            r = {"id": e["id"], "highway": hw,
                 "width_m": ROAD_W.get(hw, 6),
                 "line": [to_px(g["lon"], g["lat"]) for g in geom]}
            if tags.get("name"):
                r["name"] = tags["name"]
            if tags.get("service"):
                r["service"] = tags["service"]
            roads.append(r)
            surfaces.append({"surface_id": f"surf-r{e['id']}",
                             "kind": "street", "ref": e["id"]})
        kind = tags.get("amenity") or tags.get("shop")
        if kind and (e["type"] == "node" or geom):
            if e["type"] == "node":
                pt = to_px(e["lon"], e["lat"])
            else:
                cx = sum(g["lon"] for g in geom) / len(geom)
                cy = sum(g["lat"] for g in geom) / len(geom)
                pt = to_px(cx, cy)
            p = {"id": e["id"], "kind": kind, "at": pt}
            if tags.get("name"):
                p["name"] = tags["name"]
            pois.append(p)

    alleys = sum(1 for r in roads if r.get("service") == "alley")
    world = {
        "meta": {"scale_px_per_m": PX, "origin": {"lat": LAT0, "lon": LON0},
                 "width_m": round(W_M, 1), "height_m": round(H_M, 1),
                 "width_px": round(W_M * PX), "height_px": round(H_M * PX),
                 "collision": {"file": "collision.bin", "cell_m": 1,
                               "w": gw, "h": gh, "blocked": sum(grid)}},
        "buildings": buildings, "roads": roads, "pois": pois,
        "surfaces": surfaces,
    }
    with open(OUT_JSON, "w") as f:
        json.dump(world, f, sort_keys=True, separators=(",", ":"))
    with open(OUT_BIN, "wb") as f:
        f.write(grid)
    print(f"world: {world['meta']['width_px']}x{world['meta']['height_px']}px "
          f"({W_M:.0f}x{H_M:.0f} m)")
    print(f"buildings={len(buildings)} roads={len(roads)} "
          f"alleys={alleys} pois={len(pois)} surfaces={len(surfaces)}")
    print(f"collision blocked cells={sum(grid)} / {gw*gh} "
          f"({100.0*sum(grid)/(gw*gh):.1f}% built)")

if __name__ == "__main__":
    sys.exit(main())
