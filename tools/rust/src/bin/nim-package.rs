//! nim-package — production-package generation via the ai-router.
//!
//! One Rust bin replacing two Python scripts (Zack's order:
//! all dev tooling is Rust, no Python at runtime):
//!
//! - `nim-package wo`     <- tools/nim_package_wo.py
//!   Per-work-order regeneration: one small call per WO demanding
//!   exactly 5 deliverables, grounded on DIGEST.md + the real repo
//!   layout. WOs already on disk with >= 5 units are skipped.
//!   (WO-16..20 are not in the list: wave 4 came back format-
//!   perfect from the chunked run and is kept.)
//! - `nim-package chunks` <- tools/nim_package_chunks.py
//!   One call per wave (5 work orders). Each chunk lands as its
//!   own file the moment it returns; chunks already on disk
//!   (> 500 bytes) are skipped, so a killed run resumes.
//!
//! The model proposes; the integration owner verifies before the
//! package is canon. See tools/rust/PORT-NOTES-nim-package.md for
//! parity notes against the Python originals.
//!
//! HTTP: shells out to `curl` (a binary) against the ai-router
//! worker, with the bearer key read from the same files
//! router-call.py prefers (~/workspace/keys/ROUTER_KEY, then the
//! router skill's legacy .router_key). No Python anywhere.

use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{exit, Command};

use serde_json::{json, Value};

const MODEL: &str = "nim/google/gemma-4-31b-it";
const ROUTER_URL: &str = "https://ai-router.cutecity.workers.dev/v1/chat/completions";
/// Same User-Agent router-call.py sends.
const USER_AGENT: &str = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
/// router-call.py's urllib timeout was 120s, which in practice
/// fired long before the Python scripts' outer subprocess
/// timeouts (200s wo / 280s chunks) ever could. 120s is therefore
/// the effective per-call timeout of the Python pair; keep it.
const CURL_MAX_TIME: &str = "120";

/// Verbatim from nim_package_wo.py (leading/trailing newlines
/// included — the prompt is DIGEST + LAYOUT + INSTR).
const LAYOUT: &str = r#"
REAL REPO LAYOUT (use only these paths, or new files inside these dirs):
client/js/: main.js map.js player.js ui.js input.js config.js assets.js
audio.js juice.js npc.js select.js minigames.js minigames-extra.js
v1.js v1-entities.js v1-spray.js v1-economy.js v1-merch.js v1-sros.js
v1-native-block.js v1-secret.js v1-data-registry.js v1-test.js
dtes-geometry.js dtes-places.js systems/day.js systems/dialogue.js
systems/economy.js systems/stealth.js systems/trust.js
client/: index.html style.css sw.js data/ (rag/, dialogue-street.json,
merch-block.json, native-block.json, sros.json) dtes-buildings.json
dtes-pois.json dtes-landmarks.json dtes-alleys.json
data/: world.json collision.bin corners.json osm-dtes-core-raw.json
tools/: compile_world.py build_corners.py build_dtes_places.py
boot_test.mjs estate-demo/ ; godot/ (desktop foundation)
"#;

/// Verbatim from nim_package_wo.py; {wo:02d} / {title} / {lo:03d} /
/// {hi:03d} are substituted exactly as Python's str.format did.
const WO_INSTR: &str = r#"
Write WO-{wo:02d} ({title}) ONLY. Output exactly 5 lines, one per
deliverable, numbered U-{lo:03d}..U-{hi:03d}, in this exact format:
U-<nnn> [SYSTEM] <title> - files: <real repo paths> - deps: <unit numbers or none> - test: <one runnable gameplay acceptance test>
SYSTEM is one of: WORLD SIMULATION, GEOGRAPHY, ECONOMY, POPULATION,
TRANSPORT, INTERACTION, PRESENTATION, WORLD STATE, RUNTIME.
No preamble, no code fences, no extra lines. Specific, buildable,
grounded in the digest's ground truth.
"#;

/// Verbatim from nim_package_chunks.py; {wave} / {name} / {lo} /
/// {hi} substituted as Python's str.format did (lo/hi are the
/// zero-padded strings from the WAVES table, not numbers).
const CHUNK_INSTR: &str = r#"
Write the deliverables for WO-{lo}..WO-{hi} ONLY (Wave {wave}: {name}).
For each work order: a one-line objective, then exactly 5 deliverables,
one per line, in this exact format:
U-<nnn> [SYSTEM] <title> - files: <repo paths> - deps: <unit numbers or none> - test: <one runnable gameplay acceptance test>
Unit numbering: WO-01 = U-001..U-005, WO-02 = U-006..U-010, and so on
(WO-n owns U-(5n-4)..U-(5n)). SYSTEM is one of: WORLD SIMULATION,
GEOGRAPHY, ECONOMY, POPULATION, TRANSPORT, INTERACTION, PRESENTATION,
WORLD STATE, RUNTIME. Terse and specific. No preamble, no closing essay.
"#;

/// nim_package_wo.py's WOS dict, in its (insertion) order.
const WOS: [(u32, &str); 25] = [
    (1, "world data pipeline + spatial chunking"),
    (2, "rendering + camera on the compiled map"),
    (3, "player movement + 1m collision"),
    (4, "persistent clock + live weather"),
    (5, "event bus + save contracts"),
    (6, "corner zones runtime"),
    (7, "NPC identities + routines"),
    (8, "economy, merch + vendors"),
    (9, "dialogue system + street writing"),
    (10, "rides roster"),
    (11, "traffic fleet"),
    (12, "service vehicles (cop pigs, ambulance, fire, city)"),
    (13, "transit (GTFS static + repeater live layer)"),
    (14, "spray system on registered surfaces"),
    (15, "SRO interiors + nightlife"),
    (21, "papers, newspaper boxes + the RAG"),
    (22, "organelle tie-ins (Noter notebook, VanCan depot)"),
    (23, "shop: cosmetics + locker slots"),
    (24, "secret ending (Fairy Phone chain)"),
    (25, "haunting + async traces"),
    (26, "mobile, touch + performance"),
    (27, "itch package + attribution + provenance"),
    (28, "test harness + QA gates"),
    (29, "federation envelopes + offline sync"),
    (30, "final QA, SupDox manual + release"),
];

/// nim_package_chunks.py's WAVES list: (wave, name, lo, hi).
const WAVES: [(u32, &str, &str, &str); 6] = [
    (1, "Playable real map", "01", "05"),
    (2, "The corner", "06", "10"),
    (3, "Street life", "11", "15"),
    (4, "Game loop", "16", "20"),
    (5, "The press", "21", "25"),
    (6, "Ship", "26", "30"),
];

/// Repo root: the Python scripts derive it from their own file
/// location (tools/ -> parent). The Rust bin derives it at compile
/// time from CARGO_MANIFEST_DIR (tools/rust/ -> parent -> parent).
fn repo_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .and_then(|p| p.parent())
        .expect("tools/rust must live two levels below the repo root")
        .to_path_buf()
}

/// router-call.py's local_bearer(): first non-empty trimmed key
/// from the keyman file, then the legacy file beside router-call.
/// (Its third source — the vault surrogate — needs the Python
/// authd bridge and is deliberately not replicated; see the port
/// notes. Both key files exist on this box.)
fn router_key() -> Option<String> {
    let home = PathBuf::from(env::var_os("HOME")?);
    let candidates = [
        home.join("workspace/keys/ROUTER_KEY"),
        home.join("workspace/custom-skills/local-ai-router/bin/.router_key"),
    ];
    for path in &candidates {
        if let Ok(text) = fs::read_to_string(path) {
            let key = text.trim().to_string();
            if !key.is_empty() {
                return Some(key);
            }
        }
    }
    None
}

/// POST the request file to the ai-router via curl and return the
/// raw response body. Returns None on any transport failure —
/// mirroring the Python pair, where a failed router-call left
/// stdout empty and the caller reported FAIL / PARSE FAIL.
fn router_call(req_path: &Path, key: &str) -> Option<String> {
    let out = Command::new("curl")
        .arg("-sS")
        .arg("--max-time")
        .arg(CURL_MAX_TIME)
        .arg("-X")
        .arg("POST")
        .arg(ROUTER_URL)
        .arg("-H")
        .arg(format!("Authorization: Bearer {key}"))
        .arg("-H")
        .arg("Content-Type: application/json")
        .arg("-H")
        .arg(format!("User-Agent: {USER_AGENT}"))
        .arg("--data-binary")
        .arg(format!("@{}", req_path.display()))
        .output()
        .ok()?;
    if !out.status.success() {
        return None;
    }
    Some(String::from_utf8_lossy(&out.stdout).into_owned())
}

/// Pull (content, model) out of a chat-completions response body.
/// Any missing piece is None, as a KeyError/TypeError was in
/// Python. model defaults to "?" (payload.get("model", "?")).
fn parse_response(body: &str) -> Option<(String, String)> {
    let payload: Value = serde_json::from_str(body).ok()?;
    let content = payload["choices"][0]["message"]["content"]
        .as_str()?
        .to_string();
    let model = payload["model"].as_str().unwrap_or("?").to_string();
    Some((content, model))
}

/// Count lines matching the Python regex ^U-\d{3}  (multiline):
/// a line starting with 'U', '-', three ASCII digits, a space.
/// Hand-rolled; no regex dependency needed.
fn count_units(text: &str) -> usize {
    text.lines()
        .filter(|line| {
            let b = line.as_bytes();
            b.len() >= 6
                && b[0] == b'U'
                && b[1] == b'-'
                && b[2].is_ascii_digit()
                && b[3].is_ascii_digit()
                && b[4].is_ascii_digit()
                && b[5] == b' '
        })
        .count()
}

fn build_request(content: String, max_tokens: u32) -> Value {
    json!({
        "model": MODEL,
        "messages": [{ "role": "user", "content": content }],
        "max_tokens": max_tokens,
        "temperature": 0.3,
    })
}

/// `nim-package wo` — port of nim_package_wo.py.
fn run_wo(pkg: &Path, digest: &str) {
    let wo_dir = pkg.join("wo");
    fs::create_dir_all(&wo_dir).expect("create docs/production-package/wo");
    let key = router_key();

    for (wo, title) in WOS {
        let tag = format!("WO-{wo:02}");
        let md_path = wo_dir.join(format!("{tag}.md"));
        // Python done(): file exists and >= 5 unit lines.
        if md_path.exists()
            && count_units(&fs::read_to_string(&md_path).unwrap_or_default()) >= 5
        {
            println!("{tag}: on disk, skip");
            continue;
        }
        let lo = 5 * wo - 4;
        let hi = 5 * wo;
        let instr = WO_INSTR
            .replace("{wo:02d}", &format!("{wo:02}"))
            .replace("{title}", title)
            .replace("{lo:03d}", &format!("{lo:03}"))
            .replace("{hi:03d}", &format!("{hi:03}"));
        let req = build_request(format!("{digest}{LAYOUT}{instr}"), 2200);
        let req_path = wo_dir.join(format!("{tag}-request.json"));
        if fs::write(&req_path, serde_json::to_string(&req).unwrap_or_default()).is_err() {
            println!("{tag}: FAIL request file write failed");
            continue;
        }
        let result = key
            .as_ref()
            .and_then(|k| router_call(&req_path, k))
            .and_then(|body| parse_response(&body));
        match result {
            Some((content, model)) => {
                // Python: content.strip().strip("`") — whitespace
                // first, then backticks, no second whitespace pass.
                let cleaned = content.trim().trim_matches('`');
                let _ = fs::write(&md_path, format!("{cleaned}\n"));
                let n = count_units(cleaned);
                println!("{tag}: OK model={model} units={n}");
            }
            None => println!("{tag}: FAIL router call or response parse failed"),
        }
    }
    println!("wo runner done");
}

/// `nim-package chunks` — port of nim_package_chunks.py.
fn run_chunks(pkg: &Path, digest: &str) {
    let key = router_key();

    for (wave, name, lo, hi) in WAVES {
        let chunk_path = pkg.join(format!("chunk-{wave}.md"));
        // Python chunk_done(): file exists and size > 500 bytes.
        let done = fs::metadata(&chunk_path)
            .map(|m| m.len() > 500)
            .unwrap_or(false);
        if done {
            println!("wave {wave}: already on disk, skip");
            continue;
        }
        let instr = CHUNK_INSTR
            .replace("{wave}", &wave.to_string())
            .replace("{name}", name)
            .replace("{lo}", lo)
            .replace("{hi}", hi);
        let req = build_request(format!("{digest}{instr}"), 4500);
        let req_path = pkg.join(format!("chunk-{wave}-request.json"));
        if fs::write(&req_path, serde_json::to_string(&req).unwrap_or_default()).is_err() {
            println!("wave {wave}: PARSE FAIL request file write failed :: \"\"");
            continue;
        }
        let body = key
            .as_ref()
            .and_then(|k| router_call(&req_path, k))
            .unwrap_or_default();
        match parse_response(&body) {
            Some((content, model)) => {
                // Python writes the content verbatim (no strip,
                // no added newline) and reports len() in chars.
                let _ = fs::write(&chunk_path, &content);
                println!(
                    "wave {wave}: OK model={model} chars={}",
                    content.chars().count()
                );
            }
            None => {
                // Python: PARSE FAIL {e} :: {body[:200]!r}. The
                // exception text is Python-specific; the excerpt
                // is kept, debug-formatted like repr for strings.
                let excerpt: String = body.chars().take(200).collect();
                println!("wave {wave}: PARSE FAIL :: {excerpt:?}");
            }
        }
    }
    println!("runner done");
}

fn main() {
    let root = repo_root();
    let pkg = root.join("docs/production-package");
    // Both Python scripts read DIGEST.md at startup and die if it
    // is unreadable; same here.
    let digest = match fs::read_to_string(pkg.join("DIGEST.md")) {
        Ok(d) => d,
        Err(e) => {
            eprintln!("nim-package: cannot read docs/production-package/DIGEST.md: {e}");
            exit(1);
        }
    };
    match env::args().nth(1).as_deref() {
        Some("wo") => run_wo(&pkg, &digest),
        Some("chunks") => run_chunks(&pkg, &digest),
        _ => {
            eprintln!("usage: nim-package <wo|chunks>");
            exit(2);
        }
    }
}
