# EPIC3 — PERCYPHONAI WIRING

How percyphonai procedurally generates variations across every EPIC3
asset class. Grounded in the recovered engines (RECOVERED-CANON.md §c);
nothing here invents a new generator — it routes the existing one.

## The engine, as recovered

- **Rust (Gen-3, canonical):** `~/workspace/longtail/rust/percyphon/`,
  installed copy at `release/epic3/percyphonai/`. Persona = deterministic
  128-slot vector from (master seed, index, env) via sha256/xxh3. Slot =
  { coord (xxh3-128), ternary valence −1/0/+1, role }. Slots 0–27 =
  identity trunk. 18 roles. Epigenome masks switch slots active/deprecated.
  Kronenberg copy-on-borrow composes components (FACE 1,3 · VOICE 2 ·
  WORDS 0 · STYLE 2,4 · HANDS 5,6 · MIND 0,4,7) without mutating sources.
  CLI `percyphon` + MCP `percyphon-mcp` (tools incl. `percyphon_generate`).
  **Verified running 2026-12-04** (build exit 0; minted
  0x4515ebcdb6dbb062, receipt 45df04d1…; demo store in epic3/percyphonai/).
- **JS port (in-game):** `client/js/systems/charactergen.js` —
  byte-identical derivation, golden-vector proven, test re-run green
  this session (14/14). This is the runtime the game actually calls;
  the Rust engine is the offline oracle/bulk minter.
- **Gen-1 Python (the older Diogenes line):** RFC-090-PERCYPHONAI is the
  design authority. `percyphon_village_seed.py` is the population
  algorithm: a seed corpus → per-seed scaffolds → village table. Its
  model maps 1:1 onto zone population dealing (below). The 5,000-persona
  cap is a Python-line limit, not an engine limit (Rust index is u32).

## The wiring rule (WO-11 canon)

Percyphon is the **seed/trait layer, not a sprite maker**. Every
generated thing in EPIC3 = (asset-db base entry) × (percyphon vector
read through a per-class mapping table). Same (seed, index, env) →
same variation, every load, forever — a resident, a truck logo, a bus
wrap are all just indices in named envs:

| env | generates |
|---|---|
| `dtes`, `chinatown`, `gastown`, `commercial-drive`, `strathcona`, … (zone envs) | foot population per zone |
| `fleet` | vehicle colour/trim/logo variations |
| `wraps` | bus wrap slogan selection + art seed |
| `radio` | DJ persona (voice + patter seed) per station |
| `critters` | dog/pigeon markings |

## Per-class variation maps

- **Humans (foot pop):** `generateResident(worldSeed, zoneEnv, n)` →
  persona (anchor word = name seed, trunkRole, temperament from valence
  sum) + appearance layers from the WO-11 LAYER_TABLE (head/top/bottom/
  feet/accessory — 2,654 layer files verified on disk). Archetype
  (asset-db `human-*`) is chosen by the zone spawn table first; the
  percyphon vector then fixes identity + outfit so the same skid is the
  same skid every day.
- **Pigs:** pig TYPE is authored canon (pigs.js) — never generated.
  Percyphon varies only surface: uniform wear, name/anchor, temperament,
  and (for chauvinist pigs) which subtype a zone's vibe table weights.
  Proportions (1.5–1.8× / 1.5–4×, super-pig exception) are law, outside
  the generator's reach. Kronenberg STYLE borrow gives an undercoverpig
  a street-cop's stance without touching its powers.
- **Vehicles:** fleet env index → palette from the class palette table,
  trim level, dirt/wear from valence bands. **Box-truck logos:** the
  wordlist machinery (slot-0 anchor word + permutation, cf. wordlist.rs)
  composes business-name / trade / slogan strings in the shape of Google
  business listings (name, trade, neighbourhood, phone-shaped digits) —
  text is generated, never scraped live; the truck class entry carries
  the template.
- **Bus wraps:** wraps env picks 1 of the `bus-wrap` entries per bus
  index (deterministic, so a given bus keeps its wrap), enforcing the
  1-in-5 rule at the fleet table level, not per-spawn dice.
- **Mobility & weapons:** percyphon varies wear, colour, and graphic
  (skateboard deck art, spoke-guard art, rattle-can jobs) via the same
  palette/wear bands; stats stay authored.
- **Critters:** markings only (dog coat, pigeon neck sheen); behaviour
  is authored per class.
- **Legends:** NOT generated. Legends are authored, unique, and dealt
  by their recovered spawn models (sewers evidence chain; street-life
  MRSA dealing). Percyphon may name a night's omen via WORDS borrow —
  flavour only.
- **Zone populations:** the village-seeder pattern — each zone has a
  seed list (its asset-db `zone-population` entry + archetype table);
  dealing a zone = walking its seed list with percyphon indices, so a
  zone's cast is stable across sessions and varies by hour via the
  epigenome mask (night mask deprecates day slots: tents, bonfires,
  hookers' strolls, triad elders' evening chess all ride the mask).

## Radio: MIDI + generated TTS DJ system

- **Tracks:** the asset-db `radio-track` catalog (45 entries, 1970s–
  2020s, station-assigned). Playback = original lead-sheet-style MIDI
  arrangements (melody + chord roots + rhythm template per genre),
  rendered by the game's WebAudio stack on the WO-20 stem/panner
  runtime (F30). No copyrighted audio is downloaded or shipped;
  compositions stay their writers'/publishers' — each catalog entry
  carries the licensing flag, and "style slot" entries are pastiches
  written to a genre, not transcriptions.
- **Mixing:** per-station MIDI template = tempo band, instrument set
  (soft-rock: Rhodes-ish EP + fretless; edge: square-wave bass +
  noise hats; roldies: honky-tonk piano), crossfade = bar-quantized
  hard cuts on state change per F30's Hotline rule (music cuts, never
  politely fades, when the chase starts — the station gets interrupted
  by the chase stem).
- **TTS DJs:** one percyphon persona per station (env `radio`, index =
  station #): anchor word = DJ name, VOICE slots (Kronenberg component
  2) seed the TTS voice parameters (rate/pitch/voice pick from the
  runtime's available voices), WORDS slots seed the patter templates
  (station ident, time check, weather read from the live F03 weather,
  fake traffic on the R5, dedications to corners). Patter is template +
  slot-filled text spoken by generated TTS — no recorded DJ audio.
  CEE BEE CEE's host says "oh" at everything; FALSE SOFT ROCK's DJ is
  named after weather. Both are in their station entries.

## Build-time vs runtime

- **Build-time (offline, Rust CLI/MCP):** mint the world's fixed casts —
  named NPCs, SRO casts, fleet logo strings, wrap assignments — into a
  committed JSON the game ships. Receipts (hash-chained) ride along.
- **Runtime (JS port):** ambient population by (zone, index) as the
  player moves; identical derivation means runtime walkers match the
  build-time cast bit-for-bit where indices collide.

## Unknowns / limits

- The Rust MCP server (`percyphon-mcp`) was built as part of the crate
  workspace build? — the CLI bin is verified; the MCP bin was not
  separately invoked this session (UNKNOWN, not claimed).
- Gen-1 Python engine not executed this session (its village seeder is
  read and mapped, not run — it wants a Postgres `lucidota_go` DSN).
- Kronenberg borrow across asset CLASSES (e.g. a pig wearing a human
  resident's STYLE) is engine-legal but untested against the game's
  layer tables — flagged for the EPIC3 implementation, not assumed.
