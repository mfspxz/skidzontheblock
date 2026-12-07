#!/usr/bin/env python3
"""Unified playable-page host: ONE origin serves game, C2 dashboard, ODIN map, AI.

http://127.0.0.1:8095/            — the game (playable shell)
http://127.0.0.1:8095/c2-dashboard/ — restored Shambhala C2 (same-origin patched)
http://127.0.0.1:8095/odin-viewer/  — ODIN tactical map (the C2 MAP tab iframe)
/llama/*                        — same-origin proxy to llama-server 127.0.0.1:8081
/incidents, /api/v1/permissions/*, /api/thresholds, /shifts, /receipts,
/api/layers, /geojson/*, /layers/*, /odin.geojson, /ws — real C2 API + WebSocket

Stdlib only. Run:  python serve_demo.py
"""
import os
import re
import json
import sys
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, "c2"))
import serve_c2 as c2  # noqa: E402  (real contracts: RBAC, incidents, thresholds, WS)
import serve_odin as odin  # noqa: E402  (real survey layers + 18-node scout tour)

HOST, PORT = "127.0.0.1", 8095
UPSTREAM = "http://127.0.0.1:8081"
PREFIX = "/llama/"
HOP_HEADERS = {"connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
               "te", "trailers", "transfer-encoding", "upgrade", "host", "content-length"}
MIME = {
    ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
    ".geojson": "application/geo+json; charset=utf-8", ".png": "image/png",
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml",
    ".wav": "audio/wav", ".mp3": "audio/mpeg", ".woff2": "font/woff2",
    ".woff": "font/woff", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json",
    ".txt": "text/plain; charset=utf-8", ".map": "application/json",
}


class DemoHandler(c2.Handler):
    """C2 API + WS from serve_c2; static from the playable client root."""

    def serve_static(self, path):
        rel = path.lstrip("/") or "index.html"
        full = os.path.normpath(os.path.join(ROOT, rel))
        if not full.startswith(os.path.normpath(ROOT)):
            return self.send_error(403)
        if os.path.isdir(full):
            full = os.path.join(full, "index.html")
        if not os.path.isfile(full):
            return self.send_error(404)
        with open(full, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", MIME.get(os.path.splitext(full)[1].lower(), "application/octet-stream"))
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def _proxy(self):
        url = UPSTREAM + "/" + self.path[len(PREFIX):]
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else None
        headers = {k: v for k, v in self.headers.items() if k.lower() not in HOP_HEADERS}
        req = urllib.request.Request(url, data=body, headers=headers, method=self.command)
        try:
            with urllib.request.urlopen(req, timeout=600) as resp:
                data = resp.read()
                self.send_response(resp.status)
                for k, v in resp.headers.items():
                    if k.lower() not in HOP_HEADERS:
                        self.send_header(k, v)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as e:
            data = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", e.headers.get("Content-Type", "application/json"))
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except Exception as e:
            msg = ('{"error":"llama-server offline at 127.0.0.1:8081","detail":%r}' % str(e)).encode()
            self.send_response(502)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(msg)))
            self.end_headers()
            self.wfile.write(msg)

    def _maybe_proxy(self):
        if self.path.startswith(PREFIX):
            self._proxy()
            return True
        return False

    def _no_corpus(self):
        # The survey corpus is a corpus outside this repo, not a build product.
        # Answer the cause instead of raising out of the handler and dropping
        # the connection; tools/tooling_status.mjs names the same dependency.
        data = json.dumps({
            "error": "survey-corpus-absent",
            "detail": f"no geojson_raw under {odin.ROOT} — set SKIDZ_SHAMBHALA_ROOT "
                      "or vendor client/c2/shambhala/geojson_raw",
            "still_served": "the game, the suite pages, and the committed 18-node "
                            "scout tour at /layers/c2.geojson",
        }).encode("utf-8")
        self.send_response(503)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self._maybe_proxy():
            return
        path = urlsplit(self.path).path
        if path in ("/odin.geojson", "/layers/c2.geojson"):
            with open(os.path.join(ROOT, "odin-viewer", "c2.geojson"), "rb") as f:
                data = f.read()
            self.send_response(200)
            self.send_header("Content-Type", "application/geo+json; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        m = re.fullmatch(r"/layers/([a-z0-9_]+)\.geojson", path)
        if m and m.group(1) in odin.SLUGS:
            if not odin.LAYERS_PRESENT:
                return self._no_corpus()
            data = json.dumps(odin.stamped(m.group(1))).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/geo+json; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if path == "/zones":
            if not odin.LAYERS_PRESENT:
                return self._no_corpus()
            gj = odin.stamped("shambhalodging_zones")
            items = []
            for f in gj.get("features", []):
                p = f.get("properties") or {}
                geom = f.get("geometry") or {}
                coords = geom.get("coordinates") or []
                if geom.get("type") == "Point":
                    lng, lat = coords[0], coords[1]
                else:
                    ring = coords[0] if coords and isinstance(coords[0], list) else coords
                    pts = ring[0] if ring and isinstance(ring[0], list) and isinstance(ring[0][0], list) else ring
                    pts = [q for q in pts if isinstance(q, list) and len(q) >= 2] or [[0, 0]]
                    lng = sum(q[0] for q in pts) / len(pts)
                    lat = sum(q[1] for q in pts) / len(pts)
                items.append({
                    "name": p.get("name") or p.get("Name") or "zone",
                    "location": {"lat": lat, "lng": lng},
                    "zone_type": p.get("zone_type") or p.get("type") or "lodging",
                    "occupancy": p.get("occupancy") or 0,
                    "capacity": p.get("capacity") or 0,
                })
            data = json.dumps({"items": items}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if path == "/drone_tiles_manifest.json":
            mf = os.path.join(odin.ROOT, "drone_tiles_manifest.json")
            data = open(mf, "rb").read() if os.path.isfile(mf) else b'{"total":0,"tiles":[]}'
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()

    def do_POST(self):
        if not self._maybe_proxy():
            super().do_POST()

    def do_PATCH(self):
        if not self._maybe_proxy():
            super().do_PATCH()

    def do_OPTIONS(self):
        if not self._maybe_proxy():
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Content-Length", "0")
            self.end_headers()


if __name__ == "__main__":
    print(f"unified playable host: http://{HOST}:{PORT}/  (C2 /c2-dashboard/, map /odin-viewer/, AI {PREFIX}*)")
    ThreadingHTTPServer((HOST, PORT), DemoHandler).serve_forever()