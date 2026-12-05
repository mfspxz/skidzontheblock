//! Auto-mint dispatch — closes the manual's documented 90%->100% gap.
//!
//! "No automatic wiring into scrape dispatch — a scraper doesn't yet auto-mint
//! a persona per run." `mint_for_run` derives a stable persona index from a run
//! id (sha256 -> u32), generates the persona, persists it if new, and emits a
//! receipt. Same run id => same persona (idempotent); different run => fresh.

use crate::engine::{Persona, PersonaGenerator};
use crate::epigenome::Epigenome;
use crate::receipt::ReceiptLog;
use crate::store::PersonaStore;
use sha2::{Digest, Sha256};

/// Mint (or re-mint) the persona for a run id. Returns the persona.
/// Idempotent: re-running the same run id returns the same persona and does not
/// duplicate the store row (persist is idempotent by vuuid).
pub fn mint_for_run(
    seed_phrase: &str,
    env: &str,
    run_id: &str,
    store: &PersonaStore,
    receipts: &mut ReceiptLog,
) -> Result<Persona, String> {
    // Stable index from run id: first 4 bytes of sha256(run_id) as u32.
    let digest: [u8; 32] = Sha256::digest(run_id.as_bytes()).into();
    let index = u32::from_be_bytes([digest[0], digest[1], digest[2], digest[3]]);

    let gen = PersonaGenerator::new(seed_phrase, env);
    let persona = gen.generate(index);
    let vuuid = persona.vuuid.clone();

    let existed = store
        .get(&vuuid)
        .map_err(|e| format!("store get: {e}"))?
        .is_some();
    if !existed {
        store
            .persist(persona.clone(), &Epigenome::all_active())
            .map_err(|e| format!("store persist: {e}"))?;
    }

    receipts
        .emit(
            "mint",
            &vuuid,
            &serde_json::json!({
                "run_id": run_id,
                "index": index,
                "env": env,
                "wordlist_hash": gen.wordlist_hash(),
                "reused": existed,
            })
            .to_string(),
        )
        .map_err(|e| format!("receipt: {e}"))?;

    Ok(persona)
}

#[cfg(test)]
mod tests {
    // TEST-CLASS: PROPERTY (R-7). Invariants stated without implementation terms (determinism, roundtrips, refusal/acceptance behavior). Not golden snapshots: a failure means the invariant broke, not that output drifted. Never rewrite an expectation to match a behavior change without adversarial sign-off.
    use super::*;
    use crate::receipt::ReceiptLog;

    fn tmp(base: &str) -> std::path::PathBuf {
        let mut p = std::env::temp_dir();
        p.push(format!("percyphon_dispatch_{base}_{}.tmp", std::process::id()));
        p
    }

    #[test]
    fn mint_for_run_is_idempotent_per_run_id() {
        let db = tmp("db");
        let rl = tmp("rl");
        let _ = std::fs::remove_file(&db);
        let _ = std::fs::remove_file(&rl);
        let store = PersonaStore::open(&db).unwrap();
        let mut receipts = ReceiptLog::open(&rl).unwrap();

        let a = mint_for_run("seed", "prod", "run-123", &store, &mut receipts).unwrap();
        let b = mint_for_run("seed", "prod", "run-123", &store, &mut receipts).unwrap();
        assert_eq!(a.vuuid, b.vuuid, "same run id => same persona");
        assert_eq!(store.len().unwrap(), 1, "no duplicate rows");

        let c = mint_for_run("seed", "prod", "run-456", &store, &mut receipts).unwrap();
        assert_ne!(a.vuuid, c.vuuid, "different run => fresh persona");
        assert_eq!(store.len().unwrap(), 2);
        assert_eq!(receipts.verify_chain().unwrap(), 3);

        let _ = std::fs::remove_file(&db);
        let _ = std::fs::remove_file(&rl);
    }
}
