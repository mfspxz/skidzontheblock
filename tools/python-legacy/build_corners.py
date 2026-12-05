#!/usr/bin/env python3
"""U-004 corner layouts: Main & Hastings as data overlays.

All anchor geometry is FOUND in the compiled world (street
polylines, the alley between Main and Gore, the Carnegie POI,
the nearest NW pharmacy) — nothing is hand-placed. Zones are
emitted in world pixels with the behaviour rules from
docs/KIMI-V1-SCOPE.md (corners section).
"""
import json, math

W = json.load(open("data/world.json"))
PX = W["meta"]["scale_px_per_m"]

def roads_named(name):
    return [r for r in W["roads"] if r.get("name") == name]

def seg_int(p1, p2, p3, p4):
    d = (p2[0]-p1[0])*(p4[1]-p3[1]) - (p2[1]-p1[1])*(p4[0]-p3[0])
    if d == 0: return None
    t = ((p3[0]-p1[0])*(p4[1]-p3[1]) - (p3[1]-p1[1])*(p4[0]-p3[0])) / d
    u = ((p3[0]-p1[0])*(p2[1]-p1[1]) - (p3[1]-p1[1])*(p2[0]-p1[0])) / d
    if 0 <= t <= 1 and 0 <= u <= 1:
        return [p1[0] + t*(p2[0]-p1[0]), p1[1] + t*(p2[1]-p1[1])]
    return None

def lines_intersect(a_lines, b_lines):
    for a in a_lines:
        for i in range(len(a["line"]) - 1):
            for b in b_lines:
                for j in range(len(b["line"]) - 1):
                    p = seg_int(a["line"][i], a["line"][i+1],
                                b["line"][j], b["line"][j+1])
                    if p: return p
    return None

main = roads_named("Main Street")
hast = roads_named("East Hastings Street")
pend = roads_named("East Pender Street")
gore = roads_named("Gore Avenue")
assert main and hast and pend and gore, "named streets missing"
IX = lines_intersect(main, hast)
assert IX, "Main x Hastings intersection not found"
ix, iy = IX

# Gore Ave x position at Hastings' y (for extent reference)
gx = lines_intersect(gore, hast)
gore_x = gx[0] if gx else ix + 100 * PX

# First alley east of Main crossing the Hastings line (the
# merch block's east edge, "alley halfway towards Gore").
alley_x = None
for r in W["roads"]:
    if r.get("service") != "alley":
        continue
    line = r["line"]
    xs = [p[0] for p in line]; ys = [p[1] for p in line]
    if min(xs) > ix + 5 * PX and max(xs) < gore_x and min(ys) < iy < max(ys):
        cand = sum(xs) / len(xs)
        if alley_x is None or cand < alley_x:
            alley_x = cand
assert alley_x, "no alley found between Main and Gore"
print(f"intersection Main x Hastings at px ({ix:.0f},{iy:.0f}); "
      f"alley east edge at x={alley_x:.0f} "
      f"({(alley_x-ix)/PX:.0f} m east of Main); Gore at {(gore_x-ix)/PX:.0f} m")

pend_y = lines_intersect(main, pend)[1]
main_west_x = ix - 11 * PX   # Main St half-width ~11 m
main_east_x = ix + 11 * PX
hast_north_y = iy - 13 * PX  # Hastings half-width ~13 m
hast_south_y = iy + 13 * PX
DEPTH = 16 * PX              # frontage band depth

def rect(x0, y0, x1, y1):
    return [[round(x0), round(y0)], [round(x1), round(y0)],
            [round(x1), round(y1)], [round(x0), round(y1)]]

zones = [
    {"zone": "merch_block_south", "poly": rect(ix, hast_south_y, alley_x, hast_south_y + DEPTH),
     "rules": ["vendors lay out cardboard/bag/blanket merch setups, purchasable",
               "dense hanging-out population at all hours"]},
    {"zone": "merch_block_main_east", "poly": rect(main_east_x, iy, main_east_x + DEPTH, pend_y),
     "rules": ["merch setups continue down the east side of Main to Pender"]},
    {"zone": "native_block", "poly": rect(ix, hast_north_y - DEPTH, alley_x, hast_north_y),
     "rules": ["Indigenous smoke vendors", "no generic hangout crowd"]},
    {"zone": "benches_south", "poly": rect(ix - 60 * PX, hast_south_y, ix, hast_south_y + 8 * PX),
     "rules": ["benches, very busy always", "dealer concentration"]},
    {"zone": "carnegie_sw", "poly": rect(main_west_x - 90 * PX, hast_south_y, main_west_x, pend_y),
     "rules": ["Carnegie Community Centre quadrant", "steady community population"]},
    {"zone": "nw_corner", "poly": rect(main_west_x - 90 * PX, hast_north_y - DEPTH, main_west_x, hast_north_y),
     "rules": ["no hanging-out crowd", "smoke vendors + the big pharmacy"]},
]

# Verification anchors: Carnegie POI inside carnegie_sw;
# nearest pharmacy NW of the intersection.
def inside(pt, poly):
    x, y = pt; ok = False; n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            ok = not ok
    return ok

carn = [p for p in W["pois"] if p.get("name") == "Carnegie Community Centre"]
assert carn and inside(carn[0]["at"], zones[4]["poly"]), "Carnegie POI not in SW zone"
pharm = [p for p in W["pois"] if p["kind"] == "pharmacy" and p["at"][0] < ix and p["at"][1] < iy]
pharm.sort(key=lambda p: math.dist(p["at"], IX))
print("Carnegie POI verified inside carnegie_sw zone")
print(f"NW pharmacies found: {[(p.get('name'), round(math.dist(p['at'], IX)/PX)) for p in pharm[:3]]} (name, metres from corner)")

out = {"meta": {"intersection_px": [round(ix), round(iy)],
                "alley_east_edge_px": round(alley_x),
                "scale_px_per_m": PX},
       "zones": zones}
with open("data/corners.json", "w") as f:
    json.dump(out, f, sort_keys=True, indent=1)
print(f"corners.json: {len(zones)} zones written")
