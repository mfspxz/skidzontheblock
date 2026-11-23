# SKIDZ — FEATURE DOSSIERS (index)

32 features. Each gets a dossier in this directory:
F-<nn>-<slug>.md with exactly these sections:

1. `## What it is` — grounded in OUR spec (DESIGN-SPEC /
   KIMI-V1-SCOPE / RFC-001 / RFC-002 / production package units).
2. `## Done right` — how comparable games nailed this feature.
   Golden examples first: **Escape Velocity Nova** and
   **Hotline Miami** are the house standard for dev done right.
3. `## Done wrong` — how other games (or jam builds) botched it,
   and the failure mode we refuse.
4. `## The golden standard` — the specific EV Nova / Hotline
   Miami lesson for THIS feature (data-driven content, mission
   bits, plug-ins, përs / one-hit lethality, instant restart,
   combo pressure, masks, density of feedback).
5. `## Implementation plan` — concrete steps against the real
   repo (client/js paths), mapped to production-package unit
   numbers (U-001..U-150), with one acceptance test.

Comparative drafts run on NVIDIA Nemotron 3 Ultra 550B via the
ai-router; the answering model is recorded per dossier, honestly
(the router fails over; a substitution is noted, never hidden).
Dossiers are proposals until the owner validator passes:
tools/validate_features.py checks existence, sections, and
package-unit references. The SupDox manual for the game is
built from these dossiers.

## The 32

World: F01 real OSM world · F02 persistent real clock ·
F03 live weather + offline fallback · F04 live transit (GTFS-RT)
Corner: F05 corner zones · F06 NPC population + routines ·
F07 dialogue + street writing · F08 SROs + nightlife
Economy: F09 merch economy · F10 respect/status ladder ·
F11 rides roster · F12 traffic fleet
Law & chaos: F13 cop pigs + cop radio · F14 service vehicles ·
F15 spray/paint system · F16 sleep-and-get-dug
Death & haunting: F17 death, tithe + locker · F18 haunting
(bloodstain replays) · F19 Fairy Phone secret ending ·
F20 shop (cosmetics + slots, never power)
Press: F21 the RAG + newspaper boxes · F22 open publishing ·
F23 THE BOOKS (governor receipts in print) · F24 credits alley
Estate: F25 exchange NPC brains · F26 federation (sovereign
blocks) · F27 offline-first + sync · F28 signed ownership ledger
Ship: F29 juice/feedback layer · F30 sound · F31 mobile/touch/
performance · F32 saves + event-bus contracts
