//! Receipt emission — the 90%->100% gap closer.
//!
//! The original crate emitted no receipts ("read_only generation +
//! custody_writer"). This module makes every Percyphon mutation *evidenced*:
//! each mint/hydrate/wear/archive/deprecate/restore appends one JSONL receipt
//! line. Receipts are evidence, not truth (SLOP-LAWS: receipts over claims).
//!
//! ## R-3/R-8 honesty declaration (2026-10-10 brutal audit)
//!
//! - Receipts are **unsigned**: `this_hash` is sha256, not a signature.
//!   `verification_power: NONE` — a verifier can confirm the log is internally
//!   consistent, never that the events described are true.
//! - The hash chain is **not tamper-evident on this VM**: anything with write
//!   access to the log file can rewrite the whole chain (verify_chain() stays
//!   green). This module NEVER claims tamper-evidence.
//! - The ONLY integrity upgrade is an **out-of-band head copy**: a store this
//!   crate never writes to. [`ReceiptLog::head_snapshot`] returns
//!   `(seq, head_hash)` for that purpose. Publish after every seal to
//!   `~/workspace/dogfood/audit/oob-heads/percyphon.json`:
//!   `{"repo": "percyphon", "seq": N, "head_hash": "...", "ts": "...",
//!   "publisher": "..."}`. Until such a copy exists for a log, that log's
//!   integrity status is UNKNOWN — never PROVEN.

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::fs::OpenOptions;
use std::io::Write;
use std::path::PathBuf;

/// One receipt: a witnessed state transition.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Receipt {
    /// Monotonic-ish wall clock (unix secs). Receipts are evidence, not a clock.
    pub ts: u64,
    /// Operation: mint | hydrate | wear | deprecate_slot | set_state | archive | restore.
    pub op: String,
    /// Persona vuuid this concerns (or "n/a").
    pub vuuid: String,
    /// Free-form detail (JSON string).
    pub detail: String,
    /// Domain-separated hash chaining this receipt to the previous one.
    pub prev_hash: String,
    /// Hash of this receipt's canonical content (excl. this_hash).
    pub this_hash: String,
}

impl Receipt {
    fn canonical(&self) -> String {
        format!(
            "{}|{}|{}|{}|{}",
            self.ts, self.op, self.vuuid, self.detail, self.prev_hash
        )
    }

    fn compute_hash(&self) -> String {
        let mut h = Sha256::new();
        h.update(b"percyphon-receipt-v1|");
        h.update(self.canonical().as_bytes());
        hex::encode(h.finalize())
    }
}

/// Append-only JSONL receipt log with hash chaining.
pub struct ReceiptLog {
    path: PathBuf,
    prev_hash: String,
}

impl ReceiptLog {
    /// Open (or create) the log. Reads the tail to continue the hash chain.
    pub fn open(path: impl Into<PathBuf>) -> std::io::Result<Self> {
        let path = path.into();
        let mut prev_hash = "GENESIS".to_string();
        if path.exists() {
            if let Ok(text) = std::fs::read_to_string(&path) {
                for line in text.lines().rev().take(1) {
                    if let Ok(r) = serde_json::from_str::<Receipt>(line) {
                        prev_hash = r.this_hash;
                        break;
                    }
                }
            }
        }
        Ok(Self { path, prev_hash })
    }

    /// Append one receipt.
    pub fn emit(&mut self, op: &str, vuuid: &str, detail: &str) -> std::io::Result<Receipt> {
        let ts = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();
        let mut r = Receipt {
            ts,
            op: op.to_string(),
            vuuid: vuuid.to_string(),
            detail: detail.to_string(),
            prev_hash: self.prev_hash.clone(),
            this_hash: String::new(),
        };
        r.this_hash = r.compute_hash();
        let line = serde_json::to_string(&r).unwrap();
        let mut f = OpenOptions::new().create(true).append(true).open(&self.path)?;
        writeln!(f, "{line}")?;
        self.prev_hash = r.this_hash.clone();
        Ok(r)
    }

    /// Verify the whole chain: every this_hash recomputes and every prev_hash
    /// links. Returns the count of verified receipts.
    pub fn verify_chain(&self) -> Result<usize, String> {
        let text =
            std::fs::read_to_string(&self.path).map_err(|e| format!("read: {e}"))?;
        let mut prev = "GENESIS".to_string();
        let mut n = 0;
        for (i, line) in text.lines().enumerate() {
            if line.trim().is_empty() {
                continue;
            }
            let r: Receipt =
                serde_json::from_str(line).map_err(|e| format!("line {i}: {e}"))?;
            if r.prev_hash != prev {
                return Err(format!("line {i}: chain break (prev_hash mismatch)"));
            }
            if r.this_hash != r.compute_hash() {
                return Err(format!("line {i}: this_hash mismatch — tampered"));
            }
            prev = r.this_hash.clone();
            n += 1;
        }
        Ok(n)
    }

    /// Head snapshot for the out-of-band checkpoint (R-3).
    ///
    /// Returns `(seq, head_hash)`: walks the log file fresh (does NOT trust
    /// the in-memory tip — another process may have appended), `seq` =
    /// receipts verified, `head_hash` = the last receipt's `this_hash`
    /// ("GENESIS" when the log is empty or missing). Copy to a store this
    /// crate never writes to
    /// (`~/workspace/dogfood/audit/oob-heads/percyphon.json`); a later
    /// verify_chain() success is only meaningful if the live head still
    /// matches the published one.
    pub fn head_snapshot(&self) -> Result<(u64, String), String> {
        if !self.path.exists() {
            // No log yet: the honest snapshot is (0, GENESIS).
            return Ok((0, "GENESIS".to_string()));
        }
        let n = self.verify_chain()?;
        let text = std::fs::read_to_string(&self.path).unwrap_or_default();
        let mut head = "GENESIS".to_string();
        for line in text.lines().rev() {
            if line.trim().is_empty() {
                continue;
            }
            if let Ok(r) = serde_json::from_str::<Receipt>(line) {
                head = r.this_hash;
                break;
            }
        }
        Ok((n as u64, head))
    }
}

#[cfg(test)]
mod tests {
    // TEST-CLASS: PROPERTY (R-7). Invariants stated without implementation terms (determinism, roundtrips, refusal/acceptance behavior). Not golden snapshots: a failure means the invariant broke, not that output drifted. Never rewrite an expectation to match a behavior change without adversarial sign-off.
    use super::*;

    #[test]
    fn chain_verifies_and_detects_tamper() {
        let mut p = std::env::temp_dir();
        p.push(format!("percyphon_receipts_{}.jsonl", std::process::id()));
        let _ = std::fs::remove_file(&p);
        let mut log = ReceiptLog::open(&p).unwrap();
        log.emit("mint", "0xabc", "{\"index\":1}").unwrap();
        log.emit("hydrate", "0xabc", "{}").unwrap();
        assert_eq!(log.verify_chain().unwrap(), 2);
        // Tamper: flip a byte in the file.
        let mut text = std::fs::read_to_string(&p).unwrap();
        text = text.replacen("hydrate", "hydratX", 1);
        std::fs::write(&p, text).unwrap();
        assert!(log.verify_chain().is_err());
        let _ = std::fs::remove_file(&p);
    }

    #[test]
    fn chain_continues_across_reopens() {
        let mut p = std::env::temp_dir();
        p.push(format!("percyphon_receipts2_{}.jsonl", std::process::id()));
        let _ = std::fs::remove_file(&p);
        {
            let mut log = ReceiptLog::open(&p).unwrap();
            log.emit("mint", "0x1", "{}").unwrap();
        }
        {
            let log = ReceiptLog::open(&p).unwrap();
            assert_eq!(log.verify_chain().unwrap(), 1);
            assert_ne!(log.prev_hash, "GENESIS");
        }
        let _ = std::fs::remove_file(&p);
    }

    #[test]
    fn head_snapshot_reports_seq_and_tip() {
        let mut p = std::env::temp_dir();
        p.push(format!("percyphon_receipts3_{}.jsonl", std::process::id()));
        let _ = std::fs::remove_file(&p);
        // Missing log: (0, GENESIS), not an error.
        let log = ReceiptLog::open(&p).unwrap();
        assert_eq!(log.head_snapshot().unwrap(), (0, "GENESIS".to_string()));
        // After emits: seq counts receipts, head is the live tip.
        let mut log = ReceiptLog::open(&p).unwrap();
        log.emit("mint", "0x1", "{}").unwrap();
        log.emit("hydrate", "0x1", "{}").unwrap();
        let (seq, head) = log.head_snapshot().unwrap();
        assert_eq!(seq, 2);
        assert_eq!(head, log.prev_hash);
        let _ = std::fs::remove_file(&p);
    }
}
