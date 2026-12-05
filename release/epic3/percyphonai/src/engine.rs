//! Deterministic persona generation. Pure hash arithmetic.
//!
//! Pipeline: seed + index -> sha256 salt -> slot0 anchor word (1 of N x 25
//! permutations); slot0 + idx + env -> sha256 slot_data -> { coord: xxh3-128,
//! ternary valence: -1/0/+1, role }. `env` is explicit: stable env =>
//! reproducible lineage; rotating env => deliberately fresh lineage.

use crate::{IDENTITY_TRUNK_END, PERSONA_ROLES, SLOT_COUNT};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

/// Ternary valence for a slot: -1 / 0 / +1.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[repr(i8)]
pub enum SlotValence {
    Minus = -1,
    Zero = 0,
    Plus = 1,
}

impl SlotValence {
    fn from_bytes(b: &[u8]) -> Self {
        // int(slot_data) % 3 - 1, first 8 bytes as big-endian u64.
        let mut n: u64 = 0;
        for &byte in b.iter().take(8) {
            n = n.wrapping_shl(8) | byte as u64;
        }
        match (n % 3) as i8 - 1 {
            -1 => SlotValence::Minus,
            0 => SlotValence::Zero,
            _ => SlotValence::Plus,
        }
    }
}

/// One of the 128 slots in a persona.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Slot {
    /// Slot index 0..=127.
    pub index: u8,
    /// 128-bit coordinate (xxh3-128 of slot data), hex. Locates external content
    /// (skill / memory block / comms template) in a DB.
    pub coord: String,
    /// Ternary valence.
    pub valence: SlotValence,
    /// Procedural persona role (one of the 18).
    pub role: String,
    /// The anchor word (slot 0 only); None elsewhere.
    pub anchor: Option<String>,
}

/// A fully-derived persona: a VUUID + 128 slots.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Persona {
    /// Unique persona id: "0x" + 16 hex chars.
    pub vuuid: String,
    /// Human-readable anchor word (slot 0).
    pub anchor: String,
    /// The persona index it was derived from.
    pub index: u32,
    /// All 128 slots.
    pub slots: Vec<Slot>,
}

/// The deterministic generator. Holds master seed + environment tag.
pub struct PersonaGenerator {
    seed: [u8; 32],
    env: String,
    wordlist: Vec<String>,
}

impl PersonaGenerator {
    /// Build from a master seed phrase and a reproducibility env tag.
    pub fn new(seed_phrase: &str, env: &str) -> Self {
        let seed: [u8; 32] = Sha256::digest(seed_phrase.as_bytes()).into();
        Self {
            seed,
            env: env.to_string(),
            wordlist: crate::wordlist::builtin(),
        }
    }

    /// Override the wordlist (e.g. BOOKS/percyphon_wordlist.txt).
    pub fn with_wordlist(mut self, words: Vec<String>) -> Self {
        if !words.is_empty() {
            self.wordlist = words;
        }
        self
    }

    /// The wordlist in use (for receipt/logging).
    pub fn wordlist_hash(&self) -> String {
        crate::wordlist::wordlist_hash(&self.wordlist)
    }

    fn derive_salt(&self, index: u32) -> [u8; 16] {
        let mut h = Sha256::new();
        h.update(self.seed);
        h.update(index.to_be_bytes());
        let full: [u8; 32] = h.finalize().into();
        let mut salt = [0u8; 16];
        salt.copy_from_slice(&full[..16]);
        salt
    }

    /// The VUUID + anchor word for an index. Deterministic: seed-derived, index
    /// + env only — NO wall clock (the Python original's time.time() bug is gone).
    fn vuuid_and_anchor(&self, index: u32) -> (String, String) {
        let salt = self.derive_salt(index);
        let mut h = Sha256::new();
        h.update(hex::encode(salt).as_bytes());
        h.update(b"|");
        h.update(self.env.as_bytes());
        h.update(b"|");
        h.update(index.to_be_bytes());
        let digest: [u8; 32] = h.finalize().into();
        let hex_digest = hex::encode(digest);
        let vuuid = format!("0x{}", &hex_digest[..16]);
        let word_idx = (u32::from_be_bytes([digest[0], digest[1], digest[2], digest[3]]) as usize)
            % self.wordlist.len();
        let base = &self.wordlist[word_idx];
        let anchor = crate::wordlist::permute(base, (index % 25) as usize);
        (vuuid, anchor)
    }

    fn slot_data(&self, slot0: &str, slot_idx: usize) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(slot0.as_bytes());
        h.update(b"|");
        h.update(slot_idx.to_string().as_bytes());
        h.update(b"|");
        h.update(self.env.as_bytes());
        h.finalize().into()
    }

    /// Generate a full persona for the given index. Deterministic + reproducible.
    pub fn generate(&self, index: u32) -> Persona {
        let (vuuid, anchor) = self.vuuid_and_anchor(index);
        let mut slots = Vec::with_capacity(SLOT_COUNT);

        let d0 = self.slot_data(&anchor, 0);
        slots.push(Slot {
            index: 0,
            coord: format!("{:032x}", xxhash_rust::xxh3::xxh3_128(&d0)),
            valence: SlotValence::from_bytes(&d0),
            role: self.pick_role(&d0).to_string(),
            anchor: Some(anchor.clone()),
        });

        for idx in 1..SLOT_COUNT {
            let d = self.slot_data(&anchor, idx);
            slots.push(Slot {
                index: idx as u8,
                coord: format!("{:032x}", xxhash_rust::xxh3::xxh3_128(&d)),
                valence: SlotValence::from_bytes(&d),
                role: self.pick_role(&d).to_string(),
                anchor: None,
            });
        }

        Persona {
            vuuid,
            anchor,
            index,
            slots,
        }
    }

    /// Whether a slot index is in the fixed identity trunk.
    pub fn is_identity_trunk(slot_idx: usize) -> bool {
        slot_idx < IDENTITY_TRUNK_END
    }

    fn pick_role(&self, data: &[u8]) -> &'static str {
        let n = u32::from_be_bytes([data[0], data[1], data[2], data[3]]) as usize;
        PERSONA_ROLES[n % PERSONA_ROLES.len()]
    }
}

#[cfg(test)]
mod tests {
    // TEST-CLASS: PROPERTY (R-7). Invariants stated without implementation terms (determinism, roundtrips, refusal/acceptance behavior). Not golden snapshots: a failure means the invariant broke, not that output drifted. Never rewrite an expectation to match a behavior change without adversarial sign-off.
    use super::*;

    #[test]
    fn generation_is_deterministic() {
        let g1 = PersonaGenerator::new("LUCIDOTA_PERCYPHON_V1", "prod");
        let g2 = PersonaGenerator::new("LUCIDOTA_PERCYPHON_V1", "prod");
        let p1 = g1.generate(42);
        let p2 = g2.generate(42);
        assert_eq!(p1.vuuid, p2.vuuid);
        assert_eq!(p1.anchor, p2.anchor);
        assert_eq!(p1.slots, p2.slots);
    }

    #[test]
    fn different_index_different_persona() {
        let g = PersonaGenerator::new("seed", "prod");
        assert_ne!(g.generate(1).vuuid, g.generate(2).vuuid);
    }

    #[test]
    fn different_env_different_lineage() {
        let a = PersonaGenerator::new("seed", "envA").generate(1);
        let b = PersonaGenerator::new("seed", "envB").generate(1);
        assert_ne!(a.slots[5].coord, b.slots[5].coord);
    }

    #[test]
    fn persona_shape_is_correct() {
        let p = PersonaGenerator::new("seed", "prod").generate(0);
        assert_eq!(p.slots.len(), SLOT_COUNT);
        assert!(p.vuuid.starts_with("0x"));
        assert_eq!(p.vuuid.len(), 18);
        assert_eq!(p.slots[0].anchor.as_deref(), Some(p.anchor.as_str()));
        assert_eq!(p.slots[0].coord.len(), 32);
    }

    #[test]
    fn ternary_valence_in_range() {
        let p = PersonaGenerator::new("seed", "prod").generate(7);
        for s in &p.slots {
            assert!(matches!(
                s.valence,
                SlotValence::Minus | SlotValence::Zero | SlotValence::Plus
            ));
        }
    }

    #[test]
    fn identity_trunk_boundary() {
        assert!(PersonaGenerator::is_identity_trunk(0));
        assert!(PersonaGenerator::is_identity_trunk(27));
        assert!(!PersonaGenerator::is_identity_trunk(28));
    }
}
