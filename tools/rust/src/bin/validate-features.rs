//! Validator for the SkidZ feature dossiers (Zack: receipts or it
//! didn't happen). Deterministic checks only:
//!
//! - all 32 dossiers from docs/features/INDEX.md exist
//! - each has the 6 required sections
//! - each records an answering model (or a FAILED call) in its header
//! - each implementation plan references >=1 production-package unit
//!   and every U-<nnn> reference is within U-001..U-150
//! - each names the suite it proves (or breaks)
//!
//! Exit 0 = PASS with a summary table; exit 1 = FAIL with the gaps.
//!
//! Rust port of tools/validate_features.py — identical semantics.
//! See tools/rust/PORT-NOTES-validate-features.md for parity notes.
//! Std-only: the Python version's two regexes are simple enough to
//! replicate by hand (substring search + a U-<3 digits> scanner).

use std::path::PathBuf;
use std::process::exit;

const EXPECTED: [(&str, &str); 32] = [
    ("F01", "real-osm-world"), ("F02", "persistent-clock"), ("F03", "live-weather"),
    ("F04", "live-transit"), ("F05", "corner-zones"), ("F06", "npc-population"),
    ("F07", "dialogue-writing"), ("F08", "sros-nightlife"), ("F09", "merch-economy"),
    ("F10", "respect-ladder"), ("F11", "rides-roster"), ("F12", "traffic-fleet"),
    ("F13", "cop-pigs"), ("F14", "service-vehicles"), ("F15", "spray-system"),
    ("F16", "sleep-and-dug"), ("F17", "death-tithe-locker"), ("F18", "haunting"),
    ("F19", "fairy-phone"), ("F20", "shop"), ("F21", "the-rag"),
    ("F22", "open-publishing"), ("F23", "the-books"), ("F24", "credits-alley"),
    ("F25", "exchange-brains"), ("F26", "federation"), ("F27", "offline-sync"),
    ("F28", "ownership-ledger"), ("F29", "juice"), ("F30", "sound"),
    ("F31", "mobile-perf"), ("F32", "saves-eventbus"),
];

const SECTIONS: [&str; 6] = [
    "## What it is", "## Done right", "## Done wrong",
    "## The golden standard", "## Suite it proves (or breaks)",
    "## Implementation plan",
];

const PLAN_HEADER: &str = "## Implementation plan";

/// Repo root: the Python validator derives it from its own file
/// location (tools/ -> parent). The Rust bin derives it at compile
/// time from CARGO_MANIFEST_DIR (tools/rust/ -> parent -> parent).
fn repo_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .and_then(|p| p.parent())
        .expect("tools/rust must live two levels below the repo root")
        .to_path_buf()
}

/// Owner spec correction 2026-11-23: the original check searched
/// for the word "model", but dossiers record the honesty invariant
/// as requested-vs-answered model IDs. The invariant is: the header
/// names the requested 550B (or records a FAILED call). Check:
/// case-insensitive substring "550b" or "failed".
/// Lowercasing the haystack and searching both needles is equivalent
/// for the ASCII headers this checks.
fn head_has_model_record(head: &str) -> bool {
    let lower = head.to_lowercase();
    lower.contains("550b") || lower.contains("failed")
}

/// Python: re.findall(r"U-(\d{3})", plan) — left-to-right,
/// non-overlapping scan for "U-" followed by exactly 3 digits
/// (a 4th digit is left for the next scan position, exactly like
/// the regex). Returns the parsed numbers in order.
fn find_unit_refs(plan: &str) -> Vec<u32> {
    let b = plan.as_bytes();
    let mut units = Vec::new();
    let mut i = 0;
    while i + 5 <= b.len() {
        if b[i] == b'U'
            && b[i + 1] == b'-'
            && b[i + 2].is_ascii_digit()
            && b[i + 3].is_ascii_digit()
            && b[i + 4].is_ascii_digit()
        {
            let n = (b[i + 2] - b'0') as u32 * 100
                + (b[i + 3] - b'0') as u32 * 10
                + (b[i + 4] - b'0') as u32;
            units.push(n);
            i += 5;
        } else {
            i += 1;
        }
    }
    units
}

fn main() {
    let fdir = repo_root().join("docs").join("features");

    let mut fails: Vec<String> = Vec::new();
    // (fid, slug, char count, refs label) — the Python prints
    // len(text), which counts characters, not bytes, despite the
    // "bytes" column header. Parity keeps the character count.
    let mut rows: Vec<(&str, &str, usize, String)> = Vec::new();

    for (fid, slug) in EXPECTED {
        let p = fdir.join(format!("{fid}-{slug}.md"));
        if !p.exists() {
            fails.push(format!("{fid}-{slug}: MISSING"));
            rows.push((fid, slug, 0, "MISSING".to_string()));
            continue;
        }
        // Python read_text() raises on unreadable/invalid-UTF-8
        // files and the script dies with exit 1; mirror that.
        let text = match std::fs::read_to_string(&p) {
            Ok(t) => t,
            Err(e) => {
                eprintln!("validate-features: cannot read {}: {e}", p.display());
                exit(1);
            }
        };
        for s in SECTIONS {
            if !text.contains(s) {
                fails.push(format!("{fid}-{slug}: missing section '{s}'"));
            }
        }
        // Python: head = text[:600] — the first 600 *characters*.
        let head: String = text.chars().take(600).collect();
        if !head_has_model_record(&head) {
            fails.push(format!("{fid}-{slug}: no model/FAILED record in header"));
        }
        // Python: text.split("## Implementation plan")[-1] — the
        // text after the LAST occurrence, or the whole text if the
        // header never appears.
        let plan = match text.rfind(PLAN_HEADER) {
            Some(idx) => &text[idx + PLAN_HEADER.len()..],
            None => &text[..],
        };
        let units = find_unit_refs(plan);
        if units.is_empty() {
            fails.push(format!(
                "{fid}-{slug}: implementation plan cites no package units"
            ));
        }
        for u in &units {
            if !(1..=150).contains(u) {
                fails.push(format!("{fid}-{slug}: unit ref U-{u:03} out of range"));
            }
        }
        rows.push((fid, slug, text.chars().count(), format!("{} units", units.len())));
    }

    println!("{:<5}{:<22}{:>7}  plan refs", "ID", "slug", "bytes");
    for (fid, slug, size, refs) in &rows {
        println!("{fid:<5}{slug:<22}{size:>7}  {refs}");
    }
    println!();
    if !fails.is_empty() {
        println!("VALIDATOR: FAIL");
        for f in &fails {
            println!(" - {f}");
        }
        exit(1);
    }
    println!("VALIDATOR: PASS — 32/32 dossiers, all sections, all unit refs in range");
}
