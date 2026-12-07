#!/usr/bin/env python3
"""SHAMBHALA C2 — restored festival command-and-control demo server.

Stdlib only. Serves on 127.0.0.1:8090:
  /                     static Next.js export (restoration ui-dashboard/out)
  /geojson/<layer>.geojson  13 real restored layers (geojson_raw)
  /api/v1/permissions/{role}  14 RBAC roles (crew verbatim from docs; others derived-demo)
  /api/thresholds       5 live-verified threshold definitions
  /incidents GET/POST, /incidents/{id} PATCH  (sha256 content ids, token bucket 10/0.5s)
  /receipts /shifts     hash-chained receipts (receipts.jsonl next to this file)
  /ws                   RFC6455 WebSocket, server->client broadcast

Source of truth (READ-ONLY): the restoration corpus named by OPERATOR_ROOT below
           (or $SKIDZ_SHAMBHALA_ROOT / a vendored client/c2/shambhala/). It lives
           outside this repo; with no corpus the host boots and serves no layers.
Contracts: docs/essentials/permissions.mdx, docs/api-reference/incidents.mdx,
           permissions-thresholds.mdx, websocket.mdx, shifts-receipts.mdx
"""
import base64
import hashlib
import html
import json
import os
import re
import struct
import threading
import time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

HERE = os.path.dirname(os.path.abspath(__file__))
# The survey corpus lives OUTSIDE this repo, so a clone without it used to die
# here at import time (os.listdir below) and take the whole unified demo host
# with it. Resolution order is declared root -> in-tree vendored copy -> the
# operator's host path; when none has geojson_raw the host boots and serves no
# layers, which tools/tooling_status.mjs reports as a named gap.
OPERATOR_ROOT = r"C:\Users\user\northstar\data\shambhala-restoration\extracted\shambhala"
VENDORED_ROOT = os.path.join(HERE, "shambhala")


def _resolve_root():
    declared = os.environ.get("SKIDZ_SHAMBHALA_ROOT")
    if declared:
        # An explicit declaration is authoritative: silently falling back to the
        # operator's host path would make a stated-absent run report layers.
        label = "declared" if os.path.isdir(os.path.join(declared, "geojson_raw")) else "absent"
        return declared, label
    for cand, label in ((VENDORED_ROOT, "vendored"), (OPERATOR_ROOT, "host")):
        if os.path.isdir(os.path.join(cand, "geojson_raw")):
            return cand, label
    return OPERATOR_ROOT, "absent"


ROOT, LAYER_SOURCE = _resolve_root()
LAYERS_PRESENT = LAYER_SOURCE != "absent"
STATIC = os.path.join(ROOT, "ui-dashboard", "out")
GEOJSON = os.path.join(ROOT, "geojson_raw")
RECEIPTS_PATH = os.path.join(HERE, "receipts.jsonl")
HOST, PORT = "127.0.0.1", 8090

# ---------------- RBAC (docs/essentials/permissions.mdx) ----------------
ALL_ZONES = ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Backstage",
             "ProductionVillage", "StaffHQ", "GeneratorFarm", "CommsTower",
             "SilentDisco", "Campgrounds", "VIPLounge", "GreenRoom", "VolunteerCheckIn",
             "VendorRow", "MedicalTent", "SecurityHQ", "EmergencyStaging", "Helipad",
             "WaterStation", "AdminOffice", "OwnerProperty", "ArtistCompound",
             "SpecialAccess", "EvacAssemblyPoint"]

CREW_PERMITTED = ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Backstage",
                  "ProductionVillage", "StaffHQ", "GeneratorFarm", "CommsTower"]
CREW_LAYERS = [
    {"name": "BaseMap", "label": "Base Map", "toggleable": False, "z_index": 0},
    {"name": "Stages", "label": "Stages", "toggleable": False, "z_index": 50},
    {"name": "BackstageAccess", "label": "Backstage", "toggleable": True, "z_index": 150},
    {"name": "SoundCheckSchedule", "label": "Sound Check", "toggleable": True, "z_index": 180},
]

# role id -> (level, label, color, aliases, permitted zones or None=all)
# crew zones/layers are VERBATIM live-verified docs data. All other zone lists
# are honestly marked derived-demo (docs publish only the crew worked example).
ROLES = {
    "public":    (0,  "Public",            "#9e9e9e", [], ["PublicGrounds"]),
    "ga":        (1,  "General Admission", "#8bc34a", ["general_admission"],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Campgrounds", "SilentDisco", "WaterStation"]),
    "vip":       (2,  "VIP",               "#e91e63", [],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Campgrounds", "SilentDisco", "WaterStation", "VIPLounge"]),
    "volunteer": (3,  "Volunteer",         "#ff9800", [],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Campgrounds", "WaterStation", "VolunteerCheckIn"]),
    "vendor":    (4,  "Vendor",            "#795548", [],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "VendorRow", "WaterStation"]),
    "talent":    (5,  "Artist / Talent",   "#9c27b0", ["artist"],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Backstage", "GreenRoom", "ArtistCompound"]),
    "special":   (6,  "Special Guest",     "#673ab7", ["special_guest"],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Backstage", "VIPLounge", "GreenRoom", "SpecialAccess"]),
    "staff":     (7,  "Staff",             "#3f51b5", [],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Backstage", "ProductionVillage", "StaffHQ",
                   "VolunteerCheckIn", "VendorRow", "WaterStation"]),
    "crew":      (8,  "Crew",              "#009688", [], CREW_PERMITTED),
    "security":  (9,  "Security",          "#f44336", [],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Backstage", "ProductionVillage", "StaffHQ",
                   "GeneratorFarm", "CommsTower", "SilentDisco", "Campgrounds", "VIPLounge", "VolunteerCheckIn",
                   "VendorRow", "MedicalTent", "SecurityHQ", "EmergencyStaging", "WaterStation", "EvacAssemblyPoint"]),
    "medical":   (10, "Medical",           "#00bcd4", [],
                  ["PublicGrounds", "MainStage", "SecondStage", "Parking", "Campgrounds", "WaterStation",
                   "MedicalTent", "EmergencyStaging", "Helipad", "EvacAssemblyPoint"]),
    "owner":     (11, "Property Owner",    "#ffc107", ["property_owner"],
                  [z for z in ALL_ZONES if z not in ("AdminOffice", "SecurityHQ")]),
    "emergency": (12, "Emergency Services", "#ff5722", ["emergency_services"], None),
    "admin":     (13, "Administrator",     "#ffffff", ["administrator"], None),
}
ALIASES = {a: rid for rid, (_, _, _, aliases, _) in ROLES.items() for a in aliases}


def permissions_payload(rid):
    level, label, color, _, permitted = ROLES[rid]
    if rid == "crew":
        return {"role": "Crew", "role_level": 8, "role_color": "#009688",
                "permitted_zones": list(CREW_PERMITTED),
                "denied_zones": [z for z in ALL_ZONES if z not in CREW_PERMITTED],
                "visible_layers": CREW_LAYERS,
                "provenance": "live-verified (docs/essentials/permissions.mdx)"}
    perm = list(ALL_ZONES) if permitted is None else list(permitted)
    layers = [
        {"name": "BaseMap", "label": "Base Map", "toggleable": False, "z_index": 0},
        {"name": "Stages", "label": "Stages", "toggleable": False, "z_index": 50},
    ]
    if level >= 5:
        layers.append({"name": "BackstageAccess", "label": "Backstage", "toggleable": True, "z_index": 150})
    if rid in ("medical", "emergency"):
        layers.append({"name": "MedicalTent", "label": "Medical", "toggleable": True, "z_index": 200})
    if rid in ("security", "emergency", "admin"):
        layers.append({"name": "SecurityHQ", "label": "Security", "toggleable": True, "z_index": 210})
    return {"role": label, "role_level": level, "role_color": color,
            "permitted_zones": perm,
            "denied_zones": [z for z in ALL_ZONES if z not in perm],
            "visible_layers": layers,
            "provenance": "derived-demo (docs publish only the crew worked example)"}


THRESHOLDS = {"thresholds": [
    {"id": "th-1", "name": "GATE FLOW", "alert": 80, "critical": 90, "color": "text-pagoda-pink"},
    {"id": "th-2", "name": "HIGHWAY CONGESTION", "alert": 70, "critical": 85, "color": "text-fractal-acid"},
    {"id": "th-3", "name": "MEDICAL CAPACITY", "alert": 50, "critical": 75, "color": "text-salmo-cyan"},
    {"id": "th-4", "name": "SECTOR OCCUPANCY", "alert": 80, "critical": 90, "color": "text-pagoda-pink"},
    {"id": "th-5", "name": "QUEUE DEPTH", "alert": 30, "critical": 50, "color": "text-fractal-acid"},
]}

# ---------------- incidents ----------------
INCIDENT_TYPES = {"stalled_vehicle", "medical_emergency", "road_obstruction", "fire",
                  "weather_hazard", "power_outage", "capacity_overflow",
                  "structural_failure", "security_breach", "custom"}
SEVERITIES = {"info", "low", "medium", "high", "critical"}
STATUSES = {"reported", "acknowledged", "responding", "resolved", "escalated", "quarantined"}

LOCK = threading.RLock()
INCIDENTS = {}          # id -> incident dict (insertion ordered)
RECEIPTS = []           # newest last in memory; GET returns newest first
LAST_RECEIPT_HASH = "0" * 64
BUCKET = {"tokens": 10.0, "ts": time.monotonic()}


def utcnow():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def incident_hash(incident_type, severity, lat, lng, description, reported_at):
    canonical = json.dumps({"incident_type": incident_type, "severity": severity,
                            "lat": lat, "lng": lng, "description": description,
                            "reported_at": reported_at},
                           sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def make_incident(incident_type, severity, lat, lng, description, reported_at, status="reported"):
    iid = incident_hash(incident_type, severity, lat, lng, description, reported_at)
    return {"id": iid, "incident_type": incident_type, "severity": severity,
            "location": {"lat": lat, "lng": lng}, "description": description,
            "reported_at": reported_at, "resolved_at": None, "status": status,
            "assigned_responder": None, "quarantine": False}


def mint_receipt(action, detail):
    global LAST_RECEIPT_HASH
    entry = {"id": hashlib.sha256((LAST_RECEIPT_HASH + action + utcnow()
                                   + json.dumps(detail, sort_keys=True)).encode()).hexdigest()[:32],
             "timestamp": utcnow(), "action": action, "source": "shambhala-api",
             "status": "succeeded", "detail": detail}
    body = json.dumps(entry, sort_keys=True, separators=(",", ":"))
    chained = hashlib.sha256((LAST_RECEIPT_HASH + body).encode()).hexdigest()
    line = {"prev_hash": LAST_RECEIPT_HASH, "hash": chained, **entry}
    LAST_RECEIPT_HASH = chained
    RECEIPTS.append(entry)
    with open(RECEIPTS_PATH, "a", encoding="utf-8") as f:
        f.write(json.dumps(line, sort_keys=True) + "\n")


def bucket_take():
    now = time.monotonic()
    BUCKET["tokens"] = min(10.0, BUCKET["tokens"] + (now - BUCKET["ts"]) * 0.5)
    BUCKET["ts"] = now
    if BUCKET["tokens"] >= 1.0:
        BUCKET["tokens"] -= 1.0
        return True
    return False


def seed():
    fire = make_incident("fire", "critical", 49.081, -117.823,
                         "Structure fire near Main Stage", "2026-07-28T01:45:29Z", "acknowledged")
    med = make_incident("medical_emergency", "critical", 49.08, -117.82,
                        "Attendee unconscious near Gate A", "2026-07-28T01:47:02Z", "reported")
    for inc in (fire, med):
        INCIDENTS[inc["id"]] = inc


# ---------------- WebSocket (RFC6455, stdlib) ----------------
WS_GUID = b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
WS_CLIENTS = {}  # socket -> send lock
WS_LOCK = threading.Lock()


def ws_frame(payload, opcode=0x1):
    data = payload.encode("utf-8") if isinstance(payload, str) else payload
    n = len(data)
    if n < 126:
        header = struct.pack("!BB", 0x80 | opcode, n)
    elif n < 65536:
        header = struct.pack("!BBH", 0x80 | opcode, 126, n)
    else:
        header = struct.pack("!BBQ", 0x80 | opcode, 127, n)
    return header + data


def ws_broadcast(obj):
    frame = ws_frame(json.dumps(obj))
    with WS_LOCK:
        clients = list(WS_CLIENTS.items())
    for sock, slock in clients:
        try:
            with slock:
                sock.sendall(frame)
        except OSError:
            with WS_LOCK:
                WS_CLIENTS.pop(sock, None)


def ws_read_frame(rfile):
    hdr = rfile.read(2)
    if not hdr or len(hdr) < 2:
        return None, None
    b1, b2 = hdr[0], hdr[1]
    opcode = b1 & 0x0F
    masked = b2 & 0x80
    ln = b2 & 0x7F
    if ln == 126:
        ln = struct.unpack("!H", rfile.read(2))[0]
    elif ln == 127:
        ln = struct.unpack("!Q", rfile.read(8))[0]
    mask = rfile.read(4) if masked else b""
    payload = rfile.read(ln) if ln else b""
    if masked:
        payload = bytes(c ^ mask[i % 4] for i, c in enumerate(payload))
    return opcode, payload


# ---------------- geojson layer index ----------------
LAYERS = {}
for fn in sorted(os.listdir(GEOJSON)) if LAYERS_PRESENT else []:
    if fn.endswith(".geojson"):
        with open(os.path.join(GEOJSON, fn), encoding="utf-8") as f:
            gj = json.load(f)
        LAYERS[fn[:-8]] = {"file": fn, "features": len(gj.get("features", []))}

MIME = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
        ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".json": "application/json", ".geojson": "application/geo+json",
        ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml",
        ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon",
        ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
        ".map": "application/json", ".webmanifest": "application/manifest+json"}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "ShambhalaC2/1.0"

    def log_message(self, fmt, *args):
        pass

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        try:
            return json.loads(self.rfile.read(n) or b"{}")
        except (ValueError, UnicodeDecodeError):
            return None

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    # ---- GET ----
    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if path == "/ws":
            return self.handle_ws()
        if path.startswith("/api/v1/permissions/"):
            rid = path.rsplit("/", 1)[1].lower()
            rid = ALIASES.get(rid, rid)
            if rid not in ROLES:
                return self._json(404, {"error": "unknown role"})
            return self._json(200, permissions_payload(rid))
        if path == "/api/thresholds":
            return self._json(200, THRESHOLDS)
        if path == "/incidents":
            with LOCK:
                items = list(INCIDENTS.values())
            return self._json(200, {"incidents": len(items), "items": items})
        if path == "/receipts":
            with LOCK:
                return self._json(200, {"receipts": list(reversed(RECEIPTS))[:50]})
        if path == "/shifts":
            return self._json(200, {"shifts": 0, "items": []})
        if path == "/api/layers":
            return self._json(200, {"layers": [{"name": k, **v} for k, v in LAYERS.items()],
                                  "total_features": sum(v["features"] for v in LAYERS.values()),
                                  "source": LAYER_SOURCE})
        if path.startswith("/geojson/"):
            name = path[len("/geojson/"):]
            if name.endswith(".geojson"):
                name = name[:-8]
            if name not in LAYERS:
                return self._json(404, {"error": "unknown layer", "layer_source": LAYER_SOURCE})
            return self.serve_file(os.path.join(GEOJSON, LAYERS[name]["file"]))
        return self.serve_static(path)

    # ---- POST ----
    def do_POST(self):
        path = unquote(urlsplit(self.path).path)
        if path != "/incidents":
            return self._json(404, {"error": "not found"})
        body = self._body()
        if not isinstance(body, dict):
            return self._json(400, {"error": "invalid JSON body"})
        it = body.get("incident_type")
        if it not in INCIDENT_TYPES:
            return self._json(422, {"error": "invalid incident_type"})
        sev = body.get("severity")
        if sev not in SEVERITIES:
            return self._json(422, {"error": "invalid severity"})
        lat, lng = body.get("lat"), body.get("lng")
        if not isinstance(lat, (int, float)) or isinstance(lat, bool) or not -90 <= lat <= 90:
            return self._json(400, {"error": "lat must be a number in [-90, 90]"})
        if not isinstance(lng, (int, float)) or isinstance(lng, bool) or not -180 <= lng <= 180:
            return self._json(400, {"error": "lng must be a number in [-180, 180]"})
        desc = body.get("description")
        if not isinstance(desc, str) or not 1 <= len(desc) <= 2000:
            return self._json(400, {"error": "description must be 1-2000 characters"})
        with LOCK:
            if not bucket_take():
                return self._json(429, {"error": "rate limit: token bucket empty (10 burst, 0.5/s refill)"})
            inc = make_incident(it, sev, float(lat), float(lng), html.escape(desc, quote=True), utcnow())
            INCIDENTS[inc["id"]] = inc
            mint_receipt("incident_reported", {"incident_id": inc["id"],
                                               "incident_type": it.replace("_", " ").title(),
                                               "severity": sev.title()})
        ws_broadcast({"type": "incident_reported", "data": inc})
        return self._json(201, {"incident_id": inc["id"], "status": "Reported"})

    # ---- PATCH ----
    def do_PATCH(self):
        path = unquote(urlsplit(self.path).path)
        m = re.fullmatch(r"/incidents/([0-9a-f]{64})", path)
        if not m:
            return self._json(404, {"error": "not found"})
        iid = m.group(1)
        body = self._body()
        status = body.get("status") if isinstance(body, dict) else None
        if status not in STATUSES:
            return self._json(400, {"error": "invalid status"})
        with LOCK:
            inc = INCIDENTS.get(iid)
            if inc is None:
                return self._json(404, {"error": "unknown incident id"})
            inc["status"] = status
            if status == "resolved":
                inc["resolved_at"] = utcnow()
            if status == "quarantined":
                inc["quarantine"] = True
            label = status.title()
            mint_receipt("incident_status_updated", {"incident_id": iid, "status": label})
        ws_broadcast({"type": "incident_updated", "data": {"incident_id": iid, "status": label}})
        return self._json(200, {"incident_id": iid, "status": label})

    # ---- WebSocket upgrade ----
    def handle_ws(self):
        key = self.headers.get("Sec-WebSocket-Key")
        if not key or "websocket" not in (self.headers.get("Upgrade") or "").lower():
            return self._json(400, {"error": "expected WebSocket upgrade"})
        accept = base64.b64encode(hashlib.sha1(key.encode() + WS_GUID).digest())
        self.wfile.write(b"HTTP/1.1 101 Switching Protocols\r\n"
                         b"Upgrade: websocket\r\nConnection: Upgrade\r\n"
                         b"Sec-WebSocket-Accept: " + accept + b"\r\n\r\n")
        self.wfile.flush()
        sock = self.connection
        slock = threading.Lock()
        with WS_LOCK:
            WS_CLIENTS[sock] = slock
        try:
            while True:
                opcode, payload = ws_read_frame(self.rfile)
                if opcode is None or opcode == 0x8:  # close
                    try:
                        with slock:
                            sock.sendall(ws_frame(b"", opcode=0x8))
                    except OSError:
                        pass
                    break
                if opcode == 0x9:  # ping -> pong
                    with slock:
                        sock.sendall(ws_frame(payload, opcode=0xA))
                # text/binary client frames ignored: no client->server messages processed
        except (OSError, ValueError, struct.error):
            pass
        finally:
            with WS_LOCK:
                WS_CLIENTS.pop(sock, None)
            self.close_connection = True

    # ---- static ----
    def serve_static(self, path):
        rel = path.lstrip("/") or "index.html"
        full = os.path.normpath(os.path.join(STATIC, rel))
        if not full.startswith(os.path.normpath(STATIC)):
            return self._json(403, {"error": "forbidden"})
        if os.path.isdir(full):
            full = os.path.join(full, "index.html")
        if not os.path.isfile(full):
            full = os.path.join(STATIC, "404.html")
            if not os.path.isfile(full):
                return self._json(404, {"error": "not found"})
            return self.serve_file(full, code=404)
        return self.serve_file(full)

    def serve_file(self, full, code=200):
        ext = os.path.splitext(full)[1].lower()
        ctype = MIME.get(ext, "application/octet-stream")
        try:
            with open(full, "rb") as f:
                data = f.read()
        except OSError:
            return self._json(404, {"error": "not found"})
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def main():
    seed()
    srv = ThreadingHTTPServer((HOST, PORT), Handler)
    srv.daemon_threads = True
    print(f"SHAMBHALA C2 restored demo on http://{HOST}:{PORT} "
          f"(static={STATIC}, layers={len(LAYERS)}, layer-source={LAYER_SOURCE}, "
          f"features={sum(v['features'] for v in LAYERS.values())}, "
          f"seeded incidents={len(INCIDENTS)})", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()