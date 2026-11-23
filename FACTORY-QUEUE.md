# FACTORY QUEUE — SkidZ on the Block

Factory discipline: work order → unit → builder → receipt.
A unit is DONE only when its acceptance receipt exists.
Global gates G1–G4 from docs/DEV-PLAN-WORK-ORDERS apply.

## Status key
QUEUED / RUNNING / BLOCKED(missing input named) / DONE(receipt)

## Units

- U-001 OSM WORLD DATA (spec WO-001, DTES-core V1 extent)
  Fetch + freeze the raw OSM extract for the V1 box
  (49.276,-123.112 → 49.2845,-123.075): highways, buildings,
  alleys/paths, named businesses/amenities. Raw JSON lands in
  data/ unmodified, with a provenance note (source, query,
  timestamp, ODbL).
  Acceptance: file present, parses, feature counts reported.
  Status: DONE 2026-11-23 — data/osm-dtes-core-raw.json,
  4,153,300 bytes, 6,055 elements, 2,157 buildings (matches
  Kimi's import count exactly), 2,490 highways, 1,408 POIs.
  Provenance: data/PROVENANCE.md.

- U-002 IMPORT KIMI SOURCE
  Merge east-van-web + Godot scaffold from the Windows
  machine into client/ as the working baseline; keep its
  test suite runnable.
  BLOCKED: source is on Zack's E14 (C:\Users\user\east-van-web,
  Desktop\east-van-itch.zip). Missing input = the upload
  (Drive or chat). Nothing else blocks on it except U-003+.

- U-003 WORLD COMPILER (spec WO-001 second half)
  Project the U-001 extract to the 8 px/m grid; emit tiles,
  1 m collision cells, surface registry, business entities.
  Deps: U-001. (Can run before U-002 against data/.)

- U-004 CORNER LAYOUTS (Kimi scope §corners)
  Merch block, Native Block, Carnegie SW, NW pharmacy corner,
  alleys — as data overlays on the compiled world.
  Deps: U-003.

- U-005 SRO + NIGHTLIFE IMPORT
  Funky Winker Beans, Metropole, The Local, Lamplighter,
  GRETA + ≥6 verified SROs from OSM/public data.
  Deps: U-001 (second Overpass pull) — review before merge
  (Kimi flagged this import unreviewed).

- U-006+ Phase 0 work orders WO-002..WO-011 re-point at the
  imported Kimi baseline when U-002 lands; several are partly
  built there (shell, spray, entities) and become
  verify-and-finish units instead of greenfield builds.

## Backup rule (Zack: "back everything up")
Every unit lands as a git commit in this repo. Repo mirrors
to R2 cold storage on the estate's existing discipline once
U-002 lands and the tree is worth mirroring.
