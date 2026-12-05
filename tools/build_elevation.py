#!/usr/bin/env python3
"""TOPOGRAPHY lane (2026-11-23): bake the real elevation grid.

Primary source: NRCan HRDEM Mosaic DTM (CanElevation series) —
LiDAR-derived bare-earth elevation, CGVD2013 — pulled as one
WCS 1.1.1 GetCoverage over the world frame at 20 m posts from
https://datacube.services.geo.ca/ows/elevation (the federal
service built on the same LiDAR lineage as the City of
Vancouver's DEM; the city's own DEM ships only as a single
1.91 GB TIF zip with no API cut — see receipts/TOPOGRAPHY.md).

Fill source: AWS Terrain Tiles (terrarium), zoom 15 — an
SRTM/CDED-class composite. It covers the whole frame including
the harbour; wherever the HRDEM returns nodata (offshore edges,
coverage seams), the terrarium value fills the post. Terrarium
void pixels (pure black, decoded -32768) are treated as sea.

Output: client/data/elevation.json — a grid aligned to the
world projection (docs/WORLD-SCALE.md): origin lat/lon = the
frame's NW corner, square 20 m cells, values int16 decimetres,
little-endian, base64.

Requires a python with rasterio + pillow + numpy (the WCS
GeoTIFF is a GDAL-written float TIFF that PIL misreads):
    python3 -m venv ~/workspace/skidz-topo-scratch/venv
    ~/workspace/skidz-topo-scratch/venv/bin/pip install rasterio pillow
    ~/workspace/skidz-topo-scratch/venv/bin/python tools/build_elevation.py

Tiles and the raw coverage are cached in
~/workspace/skidz-topo-scratch/ so a re-bake never re-downloads.
"""
import base64
import io
import json
import math
import os
import sys
import time
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image

ORIGIN_LAT = 49.320
ORIGIN_LON = -123.170
EAST_LON = -123.075
SOUTH_LAT = 49.269
METERS_PER_DEGREE = 111320.0
LON_SCALE = METERS_PER_DEGREE * math.cos(math.radians(ORIGIN_LAT))
CELL_M = 20.0
ZOOM = 15
SCRATCH = os.path.expanduser("~/workspace/skidz-topo-scratch")
TILE_CACHE = os.path.join(SCRATCH, "tiles")
HRDEM_CACHE = os.path.join(SCRATCH, "hrdem-frame.tif")
OUT = os.path.join(os.path.dirname(__file__), "..", "client", "data", "elevation.json")
WCS = "https://datacube.services.geo.ca/ows/elevation"

COLS = int(math.ceil((EAST_LON - ORIGIN_LON) * LON_SCALE / CELL_M))
ROWS = int(math.ceil((ORIGIN_LAT - SOUTH_LAT) * METERS_PER_DEGREE / CELL_M))


def cell_lat(r):
    return ORIGIN_LAT - ((r + 0.5) * CELL_M) / METERS_PER_DEGREE


def cell_lon(c):
    return ORIGIN_LON + ((c + 0.5) * CELL_M) / LON_SCALE


# ---------------------------------------------------------------- terrarium
def tile_xy(lon, lat, z):
    n = 2 ** z
    x = int((lon + 180.0) / 360.0 * n)
    phi = math.radians(lat)
    y = int((1.0 - math.log(math.tan(phi) + 1.0 / math.cos(phi)) / math.pi) / 2.0 * n)
    return x, y


def fetch_tile(z, x, y):
    path = os.path.join(TILE_CACHE, f"{z}_{x}_{y}.png")
    if os.path.exists(path):
        with open(path, "rb") as fh:
            return fh.read()
    url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "skidz-topo/1.0"})
            data = urllib.request.urlopen(req, timeout=60).read()
            with open(path, "wb") as fh:
                fh.write(data)
            return data
        except Exception as exc:  # noqa: BLE001 - retry then report
            last = exc
            time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"tile {z}/{x}/{y} failed: {last}")


def terrarium_mosaic():
    x0, y0 = tile_xy(ORIGIN_LON, ORIGIN_LAT, ZOOM)
    x1, y1 = tile_xy(EAST_LON, SOUTH_LAT, ZOOM)
    mosaic = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), dtype=np.float64)
    for ty in range(y0, y1 + 1):
        for tx in range(x0, x1 + 1):
            raw = fetch_tile(ZOOM, tx, ty)
            im = np.asarray(Image.open(io.BytesIO(raw)).convert("RGB")).astype(np.float64)
            elev = im[:, :, 0] * 256.0 + im[:, :, 1] + im[:, :, 2] / 256.0 - 32768.0
            mosaic[(ty - y0) * 256:(ty - y0) * 256 + 256,
                   (tx - x0) * 256:(tx - x0) * 256 + 256] = elev
    mosaic[mosaic <= -10000.0] = 0.0  # void specks are water here
    return mosaic, x0, y0


def terrarium_sampler(mosaic, x0, y0):
    world_px = 256 * (2 ** ZOOM)

    def sample(lat, lon):
        fx = (lon + 180.0) / 360.0 * world_px - x0 * 256
        phi = math.radians(lat)
        fy = (1.0 - math.log(math.tan(phi) + 1.0 / math.cos(phi)) / math.pi) / 2.0 * world_px - y0 * 256
        ix = min(max(int(math.floor(fx)), 0), mosaic.shape[1] - 2)
        iy = min(max(int(math.floor(fy)), 0), mosaic.shape[0] - 2)
        ax = min(max(fx - ix, 0.0), 1.0)
        ay = min(max(fy - iy, 0.0), 1.0)
        return (mosaic[iy, ix] * (1 - ax) * (1 - ay) + mosaic[iy, ix + 1] * ax * (1 - ay)
                + mosaic[iy + 1, ix] * (1 - ax) * ay + mosaic[iy + 1, ix + 1] * ax * ay)

    return sample


# ------------------------------------------------------------------- HRDEM
def fetch_hrdem():
    """One WCS GetCoverage over the frame at the grid's own posts.

    Returns (posts, lats, lons): the float array as served, and the
    true lat/lon of each post row/column read back from the
    coverage's own geotransform — never assumed from the request.
    """
    if os.path.exists(HRDEM_CACHE):
        path = HRDEM_CACHE
    else:
        res_lat = CELL_M / METERS_PER_DEGREE
        res_lon = CELL_M / LON_SCALE
        lat_top = cell_lat(0)
        lon_left = cell_lon(0)
        params = {
            "SERVICE": "WCS", "VERSION": "1.1.1", "REQUEST": "GetCoverage",
            "FORMAT": "image/geotiff", "IDENTIFIER": "dtm",
            "BOUNDINGBOX": f"{cell_lat(ROWS - 1) - res_lat},{ORIGIN_LON},"
                           f"{ORIGIN_LAT},{cell_lon(COLS - 1) + res_lon},"
                           "urn:ogc:def:crs:EPSG::4326",
            "GRIDBASECRS": "urn:ogc:def:crs:EPSG::4326",
            "GRIDCS": "urn:ogc:def:cs:OGC:0.0:Grid2dSquareCS",
            "GRIDTYPE": "urn:ogc:def:method:WCS:1.1:2dSimpleGrid",
            "GRIDORIGIN": f"{lat_top},{lon_left}",
            # The GeoTrellis server wants the signed (lat, lon) step
            # pair: negative latitude step from the northern origin,
            # positive longitude step. Positive-first returns
            # "invalid cols" (verified 2026-11-23); the served
            # geotransform is read back and resampled by true
            # coordinates, so the exact served lattice never has
            # to be assumed.
            "GRIDOFFSETS": f"{-res_lat},{res_lon}",
        }
        url = WCS + "?" + urllib.parse.urlencode(params)
        req = urllib.request.Request(url, headers={"User-Agent": "skidz-topo/1.0"})
        data = urllib.request.urlopen(req, timeout=280).read()
        with open(HRDEM_CACHE, "wb") as fh:
            fh.write(data)
        path = HRDEM_CACHE
        print(f"HRDEM coverage downloaded: {len(data)} bytes")
    import rasterio
    with rasterio.open(path) as ds:
        posts = ds.read(1).astype(np.float64)
        nodata = ds.nodata
        t = ds.transform
    if nodata is not None:
        posts[posts == nodata] = np.nan
    posts[posts < -10000.0] = np.nan
    rows, cols = posts.shape
    lons = t.c + (np.arange(cols) + 0.5) * t.a
    lats = t.f + (np.arange(rows) + 0.5) * t.e
    print(f"HRDEM posts {cols}x{rows}, lon step {t.a:.7f}, lat step {t.e:.7f}, "
          f"nodata {np.isnan(posts).mean() * 100:.1f}%")
    return posts, lats, lons


def bilinear_nan(posts, lats, lons, lat, lon, fill):
    """Bilinear sample of the HRDEM posts; NaN corners fall back
    per-corner to `fill(lat, lon)` (the terrarium sampler)."""
    fx = (lon - lons[0]) / (lons[1] - lons[0])
    fy = (lat - lats[0]) / (lats[1] - lats[0])
    ix = min(max(int(math.floor(fx)), 0), posts.shape[1] - 2)
    iy = min(max(int(math.floor(fy)), 0), posts.shape[0] - 2)
    ax = min(max(fx - ix, 0.0), 1.0)
    ay = min(max(fy - iy, 0.0), 1.0)
    total = 0.0
    for dy, wy in ((0, 1 - ay), (1, ay)):
        for dx, wx in ((0, 1 - ax), (1, ax)):
            v = posts[iy + dy, ix + dx]
            if math.isnan(v):
                v = fill(lats[iy + dy], lons[ix + dx])
            total += v * wx * wy
    return total


def main():
    os.makedirs(TILE_CACHE, exist_ok=True)
    mosaic, tx0, ty0 = terrarium_mosaic()
    fill = terrarium_sampler(mosaic, tx0, ty0)
    print(f"terrarium mosaic {mosaic.shape[1]}x{mosaic.shape[0]} px, "
          f"range {mosaic.min():.1f}..{mosaic.max():.1f} m")
    posts, lats, lons = fetch_hrdem()

    grid = np.zeros((ROWS, COLS), dtype=np.float64)
    hrdem_cells = 0
    for r in range(ROWS):
        for c in range(COLS):
            lat, lon = cell_lat(r), cell_lon(c)
            fx = (lon - lons[0]) / (lons[1] - lons[0])
            fy = (lat - lats[0]) / (lats[1] - lats[0])
            ix = min(max(int(math.floor(fx)), 0), posts.shape[1] - 2)
            iy = min(max(int(math.floor(fy)), 0), posts.shape[0] - 2)
            if not math.isnan(posts[iy, ix]):
                hrdem_cells += 1
            grid[r, c] = bilinear_nan(posts, lats, lons, lat, lon, fill)
    print(f"grid {COLS}x{ROWS}: HRDEM-covered cell corners {hrdem_cells}/{ROWS * COLS}")

    dm = np.clip(np.round(grid * 10.0), -32768, 32767).astype("<i2")
    doc = {
        "meta": {
            "dataset": "NRCan HRDEM Mosaic DTM (LiDAR-derived, CGVD2013) via WCS "
                       "GetCoverage at 20 m posts; AWS Terrain Tiles (terrarium z15, "
                       "SRTM/CDED class) filling HRDEM nodata",
            "retrieved": "2026-11-23",
            "originLat": ORIGIN_LAT,
            "originLon": ORIGIN_LON,
            "cellM": CELL_M,
            "cols": COLS,
            "rows": ROWS,
            "pixelsPerMeter": 32,
            "encoding": "int16-decimetres-le-base64",
            "units": "metres above sea level, stored x10",
        },
        "data": base64.b64encode(dm.tobytes()).decode("ascii"),
    }
    with open(OUT, "w") as fh:
        json.dump(doc, fh)
    print(f"wrote {OUT} ({os.path.getsize(OUT)} bytes)")
    print(f"grid elev range {grid.min():.1f}..{grid.max():.1f} m, mean {grid.mean():.1f} m")

    def at(lat, lon):
        r = int(((ORIGIN_LAT - lat) * METERS_PER_DEGREE) / CELL_M)
        c = int(((lon - ORIGIN_LON) * LON_SCALE) / CELL_M)
        return grid[r, c]

    for name, lat, lon in [
        ("Burrard Inlet mid-water", 49.2925, -123.1080),
        ("Siwash Rock", 49.30857, -123.15675),
        ("Prospect Point lookout coords", 49.31473, -123.15185),
        ("Main x Hastings", 49.28072, -123.09948),
        ("Victory Square", 49.28236, -123.11057),
        ("Oppenheimer Park", 49.28220, -123.09450),
        ("False Creek flats (Clark x Terminal)", 49.27250, -123.07850),
        ("North Shore slope (top edge)", 49.31800, -123.10500),
    ]:
        print(f"  {name}: {at(lat, lon):.1f} m")
    park = grid[int((ORIGIN_LAT - 49.31172) * METERS_PER_DEGREE / CELL_M):
                int((ORIGIN_LAT - 49.29300) * METERS_PER_DEGREE / CELL_M),
                int(((-123.15599) - ORIGIN_LON) * LON_SCALE / CELL_M):
                int(((-123.11944) - ORIGIN_LON) * LON_SCALE / CELL_M)]
    print(f"  Stanley Park grid max: {park.max():.1f} m (published park high: 64 m)")


if __name__ == "__main__":
    sys.exit(main())
