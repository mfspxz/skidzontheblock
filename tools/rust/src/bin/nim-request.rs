//! nim-request — assemble the production-package generation
//! request for the ai-router.
//!
//! Rust port of `tools/nim_package_request.py` (Zack's order:
//! all dev tooling is Rust, no Python at runtime). See
//! tools/rust/PORT-NOTES-nim-request.md for parity notes.
//!
//! What the Python does — all of it, nothing more:
//!   1. Reads the repo's five canon docs (KIMI-V1-SCOPE,
//!      DESIGN-SPEC, DEV-PLAN, FACTORY-QUEUE, client/IMPORT).
//!   2. Prepends the FRAME prompt and joins the docs behind
//!      "\n\n===== <path> =====\n" separators.
//!   3. Writes the chat-completions request body to
//!      docs/production-package/request.json, serialized with
//!      Python json.dumps defaults.
//!   4. Prints `request bytes: <file size>`.
//!
//! It takes NO arguments (Python never inspects sys.argv, so
//! any args are silently ignored — same here), makes NO network
//! call, and reads NO key: the POSTing of this request file is
//! the caller's job (nim-package / router-call machinery), not
//! this helper's. A missing input doc is fatal before anything
//! is written, exactly as the Python traceback was.

use std::env;
use std::fs;
use std::path::PathBuf;
use std::process::exit;

/// Verbatim from nim_package_request.py's FRAME (the triple-
/// quoted string: no leading newline, no trailing newline).
const FRAME: &str = r#"You are the production planner for SKIDZ ON THE BLOCK, a browser game.
Produce the FULL production package described at the end. Hard rules:

- Architecture: the Living Neighborhood Architecture — 9 systems (WORLD
  SIMULATION, GEOGRAPHY, ECONOMY, POPULATION, TRANSPORT, INTERACTION,
  PRESENTATION, SHARED WORLD STATE + EVENT BUS, BROWSER RUNTIME/RELEASE)
  communicating through documented contracts. Geography drives movement
  and placement; time drives schedules; NPCs have identities and routines;
  missions emerge from systems.
- Structure: exactly 30 work orders x 5 deliverables = 150 numbered units
  (U-001..U-150 grouped under WO-01..WO-30). Every deliverable names: the
  owning system, exact repo file paths it creates or modifies, its
  dependencies (unit numbers), and ONE gameplay acceptance test a player
  or tester can actually run. No documentation-only stubs.
- Canon invariants (from the design spec, non-negotiable): persistent
  real Vancouver time (the jam build's 300-second days are SUPERSEDED);
  never sell power (cosmetics + convenience only); offline-first, the
  offline bundle is the print run; everything published is signed;
  no crypto on storefront surfaces; player data minimal and local-first;
  spray paint is stroke data on registered surfaces, never image uploads;
  reads on player events only, never polling.
- Ground truth you must build on (already done, do not re-plan as new):
  the world is compiled from real OpenStreetMap data at 8 px/metre
  (data/world.json: 2,157 buildings, 2,490 roads, 1,489 POIs, 4,647
  sprayable surfaces, 1 m collision grid); corner layouts exist as data
  (data/corners.json, 6 zones around Main & Hastings); the jam-era client
  baseline is imported under client/ (real: map/input/player/ui/economy/
  dialogue/minigames-extra; comment-only stubs: audio, npc, juice,
  minigames, select, systems/day, systems/stealth, systems/trust);
  OSM data carries ODbL attribution which ships with the game.
- The V1 scope (rides, traffic fleet, service vehicles, cop pigs, corner
  economy, mandatory secret ending) is defined in the KIMI-V1-SCOPE doc
  below and is part of V1. A reduced release is a PREVIEW, not V1.
- Waves: group the 30 work orders into execution waves by dependency.
  Main branch stays playable throughout. Wave 1 must end with the player
  walking the real compiled DTES map in the browser.

Output format: markdown. Start with the wave map (waves -> work orders),
then WO-01..WO-30, each with its 5 deliverables in the format:
U-<nnn> [SYSTEM] <title> — files: <paths> — deps: <units> — test: <test>.
Be specific and terse. No preamble, no essay."#;

/// The Python's read list, in order.
const INPUTS: [&str; 5] = [
    "docs/KIMI-V1-SCOPE.md",
    "docs/DESIGN-SPEC-2026-11-22.md",
    "docs/DEV-PLAN-WORK-ORDERS-2026-11-22.md",
    "FACTORY-QUEUE.md",
    "client/IMPORT.md",
];

/// Repo root: the Python derives it from its own file location
/// (tools/ -> parent). The Rust bin derives it at compile time
/// from CARGO_MANIFEST_DIR (tools/rust/ -> parent -> parent) —
/// the same pattern nim-package uses.
fn repo_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .and_then(|p| p.parent())
        .expect("tools/rust must live two levels below the repo root")
        .to_path_buf()
}

/// Python json.dumps string escaping with ensure_ascii=True
/// (the same semantics estate-demo's writer reproduces):
/// `"` and `\` backslash-escaped, \n \r \t \b \f named, other
/// control chars \u00xx, and EVERY char outside 0x20..=0x7E as
/// \uXXXX (surrogate pairs above U+FFFF), lowercase hex.
fn escape_json_string(s: &str, out: &mut String) {
    out.push('"');
    for ch in s.chars() {
        let n = ch as u32;
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            '\u{0008}' => out.push_str("\\b"),
            '\u{000C}' => out.push_str("\\f"),
            _ if (0x20..=0x7E).contains(&n) => out.push(ch),
            _ if n <= 0xFFFF => out.push_str(&format!("\\u{n:04x}")),
            _ => {
                let v = n - 0x1_0000;
                out.push_str(&format!(
                    "\\u{:04x}\\u{:04x}",
                    0xD800 + (v >> 10),
                    0xDC00 + (v & 0x3FF)
                ));
            }
        }
    }
    out.push('"');
}

fn main() {
    let root = repo_root();

    // parts = [FRAME]; then one "\n\n===== <rel> =====\n" + text
    // per input, joined with "". A failed read aborts before
    // anything is written (Python raised; exit code 1 either
    // way — only the failure text differs).
    let mut content = String::from(FRAME);
    for rel in INPUTS {
        match fs::read_to_string(root.join(rel)) {
            Ok(text) => {
                content.push_str("\n\n===== ");
                content.push_str(rel);
                content.push_str(" =====\n");
                content.push_str(&text);
            }
            Err(e) => {
                eprintln!("nim-request: cannot read {rel}: {e}");
                exit(1);
            }
        }
    }

    // json.dumps(req) with default separators (", " / ": ") and
    // the dict's insertion order: model, messages, max_tokens,
    // temperature. Hand-rolled because serde_json's compact
    // writer emits no spaces and its default Map sorts keys —
    // neither matches the Python bytes (see port notes).
    // 16000 and 0.3 are the Python literals; Python reprs 0.3
    // as "0.3", so the literal is written as-is.
    let mut req = String::from(
        "{\"model\": \"nim/google/gemma-4-31b-it\", \"messages\": [{\"role\": \"user\", \"content\": ",
    );
    escape_json_string(&content, &mut req);
    req.push_str("}], \"max_tokens\": 16000, \"temperature\": 0.3}");

    // out.write_text(json.dumps(req)) — no trailing newline.
    // A missing docs/production-package/ dir fails here, as in
    // Python (write_text creates no parents).
    let out = root.join("docs/production-package/request.json");
    if let Err(e) = fs::write(&out, &req) {
        eprintln!("nim-request: cannot write {}: {e}", out.display());
        exit(1);
    }

    // print("request bytes:", out.stat().st_size) — the byte
    // length of the file just written.
    println!("request bytes: {}", req.len());
}
