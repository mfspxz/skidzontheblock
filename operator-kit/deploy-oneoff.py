#!/usr/bin/env python3
"""WO-401 operator kit — full-metadata Worker upload.

The estate's cf-worker-deploy.py carries KV/D1 bindings
only; a block needs its Durable Object binding and
migration in the same upload or the zone routes strip.
This is the WO-301/WO-302 one-off, made a kit tool: the
whole upload metadata comes from one JSON config file
the operator owns.

Usage:
  python3 deploy-oneoff.py --config deploy.json

Config shape:
  {
    "account": "<cloudflare account id>",
    "script": "skidz-governor",
    "file": "../backend/dist/worker.js",
    "compatibility_date": "2026-10-01",
    "vars": { "BLOCK_ID": "flagship", ... },
    "d1": [ { "name": "DB", "id": "<database uuid>" } ],
    "durable_objects": {
      "bindings": [ { "name": "ZONE", "class_name": "ZoneRoom" } ],
      "migrations": { "new_tag": "v1-zones",
                      "new_sqlite_classes": ["ZoneRoom"] }
      // or, once the migration has applied:
      // "migrations": { "old_tag": "v1-zones", "new_tag": "v2",
      //                 "steps": [] }  -- see Cloudflare docs;
      // omit "migrations" entirely to leave classes as-is.
    }
  }

Secrets are NOT set here: use set-secret.py (value on
stdin, never argv) after the upload. Auth: the estate's
custom.cloudflare vault credential via authd surrogate.
"""
import argparse
import json
import os
import sys
import urllib.request
import uuid

sys.path.insert(0, "/opt/hatch/skills/skill-creator/bin")
from dynamic_credentials import (  # noqa: E402
    add_surrogate_to_request,
    ensure_allowed_url,
    read_json_response,
)

API = "https://api.cloudflare.com/client/v4"
HOSTS = ["api.cloudflare.com"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    args = ap.parse_args()

    with open(args.config) as f:
        cfg = json.load(f)
    acct = cfg["account"]
    script = cfg["script"]
    with open(cfg["file"]) as f:
        code = f.read()

    metadata = {
        "main_module": os.path.basename(cfg["file"]),
        "compatibility_date": cfg.get("compatibility_date", "2026-10-01"),
        "bindings": [],
    }
    for name, value in (cfg.get("vars") or {}).items():
        metadata["bindings"].append(
            {"type": "plain_text", "name": name, "text": str(value)})
    for db in cfg.get("d1") or []:
        metadata["bindings"].append(
            {"type": "d1", "name": db["name"], "id": db["id"]})
    do = cfg.get("durable_objects") or {}
    for b in do.get("bindings") or []:
        metadata["bindings"].append({
            "type": "durable_object_namespace",
            "name": b["name"],
            "class_name": b["class_name"],
        })
    if do.get("migrations"):
        metadata["migrations"] = do["migrations"]
    if cfg.get("workers_dev") is not None:
        metadata["workers_dev"] = bool(cfg["workers_dev"])

    fname = os.path.basename(cfg["file"])
    boundary = uuid.uuid4().hex
    parts = [
        f'--{boundary}\r\nContent-Disposition: form-data; name="metadata"\r\n'
        f"Content-Type: application/json\r\n\r\n{json.dumps(metadata)}\r\n",
        f'--{boundary}\r\nContent-Disposition: form-data; name="{fname}"; '
        f'filename="{fname}"\r\n'
        f"Content-Type: application/javascript+module\r\n\r\n{code}\r\n",
        f"--{boundary}--\r\n",
    ]
    body = "".join(parts).encode()
    url = f"{API}/accounts/{acct}/workers/scripts/{script}"
    ensure_allowed_url(url, HOSTS)
    req = urllib.request.Request(
        url,
        data=body,
        method="PUT",
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    add_surrogate_to_request(req, "custom.cloudflare", allowed_hosts=HOSTS)
    with urllib.request.urlopen(req, timeout=120) as resp:
        r = read_json_response(resp)
    if not r.get("success"):
        sys.exit("ERR deploy: " + json.dumps(r.get("errors")))
    result = r.get("result") or {}
    print(json.dumps({
        "success": True,
        "script": script,
        "id": result.get("id"),
        "url": f"https://{script}.cutecity.workers.dev",
    }))


if __name__ == "__main__":
    main()
