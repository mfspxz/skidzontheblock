//! Kronenberg protocol — cross-VUUID component borrowing.
//!
//! A persona can WEAR components (slots) from other personas without
//! regenerating its whole vector. Copy-on-borrow: source personas are NEVER
//! mutated. Each borrow records exact slot values + a component hash, so a
//! deprecated source can cascade-taint the specific borrowed slots.

use crate::engine::{Persona, Slot};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

/// The 6 component types and which slots they borrow.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ComponentType {
    /// Name + Voice signature (slots 1, 3).
    Face,
    /// Stylography profile (slot 2).
    Voice,
    /// Anchor word (slot 0).
    Words,
    /// Stylography + Role (slots 2, 4).
    Style,
    /// Aliases + Communication channels (slots 5, 6).
    Hands,
    /// Anchor + Role + Case associations (slots 0, 4, 7).
    Mind,
}

impl ComponentType {
    /// The slot indices this component borrows.
    pub fn slots(&self) -> &'static [usize] {
        match self {
            ComponentType::Face => &[1, 3],
            ComponentType::Voice => &[2],
            ComponentType::Words => &[0],
            ComponentType::Style => &[2, 4],
            ComponentType::Hands => &[5, 6],
            ComponentType::Mind => &[0, 4, 7],
        }
    }

    pub fn name(&self) -> &'static str {
        match self {
            ComponentType::Face => "FACE",
            ComponentType::Voice => "VOICE",
            ComponentType::Words => "WORDS",
            ComponentType::Style => "STYLE",
            ComponentType::Hands => "HANDS",
            ComponentType::Mind => "MIND",
        }
    }

    pub fn parse(s: &str) -> Option<Self> {
        match s.to_ascii_uppercase().as_str() {
            "FACE" => Some(Self::Face),
            "VOICE" => Some(Self::Voice),
            "WORDS" => Some(Self::Words),
            "STYLE" => Some(Self::Style),
            "HANDS" => Some(Self::Hands),
            "MIND" => Some(Self::Mind),
            _ => None,
        }
    }
}

/// A record of one borrow — for cascade-taint bookkeeping.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BorrowLink {
    pub source_vuuid: String,
    pub target_vuuid: String,
    pub component_type: String,
    /// SHA-256 of the borrowed slot coords at borrow time (drift detection).
    pub component_hash: String,
    /// Borrowed slot indices + coords.
    pub borrowed_slots: Vec<(u8, String)>,
    pub active: bool,
}

/// A composite persona plus the provenance of everything it borrowed.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Composite {
    pub persona: Persona,
    pub links: Vec<BorrowLink>,
}

/// Copy-on-borrow engine.
pub struct KronenbergEngine;

impl KronenbergEngine {
    /// Build a composite: copy `base`, overlay components from source personas.
    pub fn wear(base: &Persona, borrows: &[(&Persona, ComponentType)]) -> Composite {
        let mut composite = base.clone();
        let mut links = Vec::new();

        for (source, component) in borrows {
            let mut borrowed_slots = Vec::new();
            for &slot_idx in component.slots() {
                if slot_idx < source.slots.len() && slot_idx < composite.slots.len() {
                    let src_slot: Slot = source.slots[slot_idx].clone();
                    borrowed_slots.push((src_slot.index, src_slot.coord.clone()));
                    composite.slots[slot_idx] = src_slot;
                }
            }
            let component_hash = Self::hash_slots(&borrowed_slots);
            links.push(BorrowLink {
                source_vuuid: source.vuuid.clone(),
                target_vuuid: composite.vuuid.clone(),
                component_type: component.name().to_string(),
                component_hash,
                borrowed_slots,
                active: true,
            });
        }

        Composite {
            persona: composite,
            links,
        }
    }

    /// Re-hash a source's current slots and compare to a link's stored hash —
    /// detects drift (source changed since borrow).
    pub fn verify_link(link: &BorrowLink, source: &Persona) -> bool {
        let component = match link.component_type.as_str() {
            "FACE" => ComponentType::Face,
            "VOICE" => ComponentType::Voice,
            "WORDS" => ComponentType::Words,
            "STYLE" => ComponentType::Style,
            "HANDS" => ComponentType::Hands,
            "MIND" => ComponentType::Mind,
            _ => return false,
        };
        let mut current = Vec::new();
        for &slot_idx in component.slots() {
            if slot_idx < source.slots.len() {
                let s = &source.slots[slot_idx];
                current.push((s.index, s.coord.clone()));
            }
        }
        Self::hash_slots(&current) == link.component_hash
    }

    /// Cascade-taint: given a deprecated source vuuid, find which borrowed slots
    /// in a composite came from it.
    pub fn cascade_taint(composite: &Composite, source_vuuid: &str) -> Vec<(u8, String)> {
        composite
            .links
            .iter()
            .filter(|l| l.source_vuuid == source_vuuid && l.active)
            .flat_map(|l| l.borrowed_slots.clone())
            .collect()
    }

    fn hash_slots(slots: &[(u8, String)]) -> String {
        let mut h = Sha256::new();
        for (idx, coord) in slots {
            h.update([*idx]);
            h.update(b":");
            h.update(coord.as_bytes());
            h.update(b"|");
        }
        hex::encode(h.finalize())
    }
}

#[cfg(test)]
mod tests {
    // TEST-CLASS: PROPERTY (R-7). Invariants stated without implementation terms (determinism, roundtrips, refusal/acceptance behavior). Not golden snapshots: a failure means the invariant broke, not that output drifted. Never rewrite an expectation to match a behavior change without adversarial sign-off.
    use super::*;
    use crate::engine::PersonaGenerator;

    #[test]
    fn wear_overlays_borrowed_slots_without_mutating_source() {
        let g = PersonaGenerator::new("seed", "prod");
        let base = g.generate(1);
        let source = g.generate(2);
        let before = source.slots[1].coord.clone();

        let comp = KronenbergEngine::wear(&base, &[(&source, ComponentType::Face)]);

        assert_eq!(comp.persona.slots[1].coord, source.slots[1].coord);
        assert_eq!(comp.persona.slots[3].coord, source.slots[3].coord);
        assert_eq!(source.slots[1].coord, before);
        assert_eq!(comp.links.len(), 1);
        assert_eq!(comp.links[0].component_type, "FACE");
        assert_eq!(comp.links[0].borrowed_slots.len(), 2);
    }

    #[test]
    fn verify_link_detects_no_drift_on_stable_source() {
        let g = PersonaGenerator::new("seed", "prod");
        let base = g.generate(1);
        let source = g.generate(2);
        let comp = KronenbergEngine::wear(&base, &[(&source, ComponentType::Mind)]);
        let again = g.generate(2);
        assert!(KronenbergEngine::verify_link(&comp.links[0], &again));
    }

    #[test]
    fn verify_link_detects_drift() {
        let g = PersonaGenerator::new("seed", "prod");
        let base = g.generate(1);
        let source = g.generate(2);
        let comp = KronenbergEngine::wear(&base, &[(&source, ComponentType::Face)]);
        let impostor = g.generate(999);
        assert!(!KronenbergEngine::verify_link(&comp.links[0], &impostor));
    }

    #[test]
    fn cascade_taint_finds_borrowed_slots() {
        let g = PersonaGenerator::new("seed", "prod");
        let base = g.generate(1);
        let source = g.generate(2);
        let comp = KronenbergEngine::wear(&base, &[(&source, ComponentType::Hands)]);
        let tainted = KronenbergEngine::cascade_taint(&comp, &source.vuuid);
        assert_eq!(tainted.len(), 2);
        assert!(tainted.iter().any(|(i, _)| *i == 5));
        assert!(KronenbergEngine::cascade_taint(&comp, "0xdeadbeefdeadbeef").is_empty());
    }

    #[test]
    fn component_slot_maps_match_rfc() {
        assert_eq!(ComponentType::Face.slots(), &[1, 3]);
        assert_eq!(ComponentType::Voice.slots(), &[2]);
        assert_eq!(ComponentType::Words.slots(), &[0]);
        assert_eq!(ComponentType::Style.slots(), &[2, 4]);
        assert_eq!(ComponentType::Hands.slots(), &[5, 6]);
        assert_eq!(ComponentType::Mind.slots(), &[0, 4, 7]);
    }
}
