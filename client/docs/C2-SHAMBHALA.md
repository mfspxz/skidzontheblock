---
product: c2-mapping
node: c2
status: +1
ninety_five: The contract is a fixed enum set and a hash chain. The only seeded chance is the rate limiter's token bucket, which governs input, never output.
receipts: api:http://127.0.0.1:8095/api/thresholds
owner: Cute City
updated: 2026-12-05
---

# Shambhala C2 — the contracts

The restored festival command-and-control console, its API, and the exact
enumerations it will accept.

## WHAT IT IS

A command console for a festival ground, restored from a read-only source tree
and served by the unified host. It carries a role-based permissions API, a
threshold set, an incident lifecycle with content-addressed ids, a hash-chained
receipt ledger, and a WebSocket that broadcasts every state change to every
open dashboard. api:http://127.0.0.1:8095/c2-dashboard/

The console's own source of truth is a restoration directory outside this repo.
file:client/c2/serve_c2.py

## HOW TO RUN

It runs as part of the unified host; there is nothing extra to start.

```
cd client
python serve_demo.py
```

The standalone C2 server exists for development on its own port.
file:client/c2/serve_c2.py

## PROOF

### RBAC — 14 roles, levels 0 to 13

counted:ROLES table in file:client/c2/serve_c2.py

| Level | Role id | Label | Receipt |
|---|---|---|---|
| 0 | `public` | Public | counted:file:client/c2/serve_c2.py |
| 1 | `ga` | General Admission | counted:file:client/c2/serve_c2.py |
| 2 | `vip` | VIP | counted:file:client/c2/serve_c2.py |
| 3 | `volunteer` | Volunteer | counted:file:client/c2/serve_c2.py |
| 4 | `vendor` | Vendor | counted:file:client/c2/serve_c2.py |
| 5 | `talent` | Artist / Talent | counted:file:client/c2/serve_c2.py |
| 6 | `special` | Special Guest | counted:file:client/c2/serve_c2.py |
| 7 | `staff` | Staff | counted:file:client/c2/serve_c2.py |
| 8 | `crew` | Crew | api:http://127.0.0.1:8095/api/v1/permissions/crew |
| 9 | `security` | Security | counted:file:client/c2/serve_c2.py |
| 10 | `medical` | Medical | counted:file:client/c2/serve_c2.py |
| 11 | `owner` | Property Owner | counted:file:client/c2/serve_c2.py |
| 12 | `emergency` | Emergency Services | counted:file:client/c2/serve_c2.py |
| 13 | `admin` | Administrator | api:http://127.0.0.1:8095/api/v1/permissions/admin |

Aliases resolve to the same payload: `general_admission`, `artist`,
`special_guest`, `property_owner`, `emergency_services`, `administrator`.
counted:ALIASES in file:client/c2/serve_c2.py

An unknown role is a 404, not a fallback. measured:live probe of
api:http://127.0.0.1:8095/api/v1/permissions/coordinator returned 404

### Incident types — 10

`stalled_vehicle`, `medical_emergency`, `road_obstruction`, `fire`,
`weather_hazard`, `power_outage`, `capacity_overflow`, `structural_failure`,
`security_breach`, `custom`. counted:INCIDENT_TYPES in file:client/c2/serve_c2.py

### Severities — 5

`info`, `low`, `medium`, `high`, `critical`.
counted:SEVERITIES in file:client/c2/serve_c2.py

### Statuses — 6

`reported`, `acknowledged`, `responding`, `resolved`, `escalated`,
`quarantined`. counted:STATUSES in file:client/c2/serve_c2.py

### Thresholds — 5

api:http://127.0.0.1:8095/api/thresholds

| Id | Name | Alert | Critical | Receipt |
|---|---|---|---|---|
| `th-1` | GATE FLOW | 80 | 90 | api:http://127.0.0.1:8095/api/thresholds |
| `th-2` | HIGHWAY CONGESTION | 70 | 85 | api:http://127.0.0.1:8095/api/thresholds |
| `th-3` | MEDICAL CAPACITY | 50 | 75 | api:http://127.0.0.1:8095/api/thresholds |
| `th-4` | SECTOR OCCUPANCY | 80 | 90 | api:http://127.0.0.1:8095/api/thresholds |
| `th-5` | QUEUE DEPTH | 30 | 50 | api:http://127.0.0.1:8095/api/thresholds |

A worked example, which is also the worked example in the model prompt: gate
flow at 84 is a warning, because 84 is at or above the 80 alert and below the
90 critical. file:client/mind.html

### Incidents

- The id is a sha256 over the canonical incident body, so the same report
  hashes to the same id. file:client/c2/serve_c2.py
- Create takes a flat body: `incident_type`, `severity`, `lat`, `lng`,
  `description`. A nested `location` object is rejected.
  measured:live POST with a nested location returned 400
- `PATCH /incidents/{id}` accepts one of the six statuses; `resolved` stamps
  `resolved_at` and `quarantined` sets the quarantine flag.
  file:client/c2/serve_c2.py
- Writes are rate limited by a token bucket: a burst of 10, refilling at 0.5
  per second. counted:BUCKET in file:client/c2/serve_c2.py

### Receipts — hash chained

Every incident create and every status change mints a receipt. Each entry
carries `prev_hash`, and the new `hash` is a sha256 over the previous hash
concatenated with the canonical entry body. The chain is append-only and is
written to a JSONL file beside the server.
file:client/c2/serve_c2.py

measured:live POST to api:http://127.0.0.1:8095/incidents returned 201 and
appended one chained receipt, readable at api:http://127.0.0.1:8095/receipts

### WebSocket

`/ws` is an RFC6455 upgrade implemented in the standard library. On upgrade it
answers 101, then broadcasts every incident create and every status change to
every connected client. file:client/c2/serve_c2.py

measured:handshake returned 101 Switching Protocols, and a subsequent incident
create was received on the open socket as an `incident_reported` frame

### Survey layers

- Layers: 13. Features across them: 1,411.
  api:http://127.0.0.1:8095/api/layers
- The largest layer is the drone deployment at 394 features.
  api:http://127.0.0.1:8095/api/layers

## GAPS

- **Incidents are not role-scoped.** Any session sees the whole incident
  feed; RBAC is enforced on the permissions API only, not on the incident
  list. file:client/c2/serve_c2.py
- **Thresholds are read-only.** The console serves them; there is no write
  route and no live tuning loop. api:http://127.0.0.1:8095/api/thresholds
- **The shifts feed is an empty stub.** api:http://127.0.0.1:8095/shifts
- **Only the crew role is verbatim from the source contract.** Every other
  role's zone list is marked `derived-demo` in its own payload, because the
  source publishes only the crew worked example.
  file:client/c2/serve_c2.py
- **The seeded demo incidents do not appear under the unified host.** The
  seed runs only when the C2 server is started directly, so a freshly started
  unified host answers zero incidents. file:client/c2/serve_c2.py
- **The ledger is not reloaded at boot.** Receipts on disk from a previous
  process are not served until new ones are minted.
  file:client/c2/serve_c2.py

## RECEIPTS

- api:http://127.0.0.1:8095/api/thresholds — the 5 thresholds, live.
- api:http://127.0.0.1:8095/api/layers — 13 layers, 1,411 features, live.
- api:http://127.0.0.1:8095/api/v1/permissions/crew — a live RBAC payload.
- counted:file:client/c2/serve_c2.py — 14 roles, 10 incident types,
  5 severities, 6 statuses, 5 thresholds, 6 aliases.
- measured:live 404 on an unknown role; live 400 on a nested incident
  location; live 201 on a valid create; live 101 on the WebSocket upgrade.
- file:client/c2/receipts.jsonl — the append-only chain on disk.
