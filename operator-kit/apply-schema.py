#!/usr/bin/env python3
"""WO-401 operator kit — apply backend/schema.sql to a D1
database, statement by statement, through the D1 API.

schema.sql is the ONLY schema source (estate rule): this
tool splits it on statement boundaries, strips comment
lines, and posts the batch. CREATE TABLE IF NOT EXISTS
makes re-runs safe; the ALTER migrations live in the
file as comments — run those by hand with cf-d1.py when
your database predates them (the comments say which).

Usage:
  python3 apply-schema.py --account <id> --db <uuid> \
      [--schema ../backend/schema.sql] [--create --name <db-name>]

With --create, the database is created first and its
uuid printed (an operator's first step).
"""
import argparse
import json
import sys
import urllib.error
import urllib.request

sys.path.insert(0, "/opt/hatch/skills/skill-creator/bin")
from dynamic_credentials import (  # noqa: E402
    add_surrogate_to_request,
    ensure_allowed_url,
    read_json_response,
)

API = "https://api.cloudflare.com/client/v4"
HOSTS = ["api.cloudflare.com"]


def api(method, path, body=None):
    url = API + path
    ensure_allowed_url(url, HOSTS)
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(
        url, data=data, method=method,
        headers={"Content-Type": "application/json"},
    )
    add_surrogate_to_request(req, "custom.cloudflare", allowed_hosts=HOSTS)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return read_json_response(resp)


def split_statements(text):
    lines = []
    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith("--"):
            continue
        lines.append(line)
    joined = "\n".join(lines)
    return [s.strip() for s in joined.split(";") if s.strip()]


def split_migrations(text):
    """The schema's migrations ride in its comments as
    '--   ALTER TABLE ...;' lines (the file's own
    convention). A fresh database needs them all; an old
    one has some already — the caller applies them one
    by one and tolerates duplicate-column refusals."""
    out = []
    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith("--"):
            body = stripped[2:].strip()
            if body.upper().startswith("ALTER TABLE"):
                out.append(body.rstrip(";").strip())
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--account", required=True)
    ap.add_argument("--db")
    import os
    default_schema = os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "..", "backend", "schema.sql")
    ap.add_argument("--schema", default=default_schema)
    ap.add_argument("--create", action="store_true")
    ap.add_argument("--name")
    args = ap.parse_args()

    db = args.db
    if args.create:
        if not args.name:
            sys.exit("ERR: --create needs --name")
        r = api("POST", f"/accounts/{args.account}/d1/database",
                {"name": args.name})
        if not r.get("success"):
            sys.exit("ERR create db: " + json.dumps(r.get("errors")))
        db = (r.get("result") or {}).get("uuid")
        print(json.dumps({"created": args.name, "uuid": db}))
    if not db:
        sys.exit("ERR: --db <uuid> required (or --create --name)")

    with open(args.schema) as f:
        text = f.read()
    statements = split_statements(text)
    batch = [{"sql": s} for s in statements]
    r = api("POST", f"/accounts/{args.account}/d1/database/{db}/query",
            {"batch": batch})
    if not r.get("success"):
        sys.exit("ERR apply schema: " + json.dumps(r.get("errors"))[:800])
    applied_migrations = 0
    skipped_migrations = 0
    for migration in split_migrations(text):
        try:
            r = api("POST", f"/accounts/{args.account}/d1/database/{db}/query",
                    {"sql": migration})
            success = bool(r.get("success"))
            errors = json.dumps(r.get("errors") or [])
        except urllib.error.HTTPError as e:
            # D1 answers a refused statement with HTTP 400
            # and the reason in the body.
            success = False
            errors = e.read().decode("utf-8", "replace")
        if success:
            applied_migrations += 1
        elif "duplicate column" in errors.lower():
            skipped_migrations += 1
        else:
            sys.exit("ERR apply migration: " + errors[:500])
    print(json.dumps({
        "applied": len(statements), "db": db, "success": True,
        "migrationsApplied": applied_migrations,
        "migrationsSkipped": skipped_migrations,
    }))


if __name__ == "__main__":
    main()
