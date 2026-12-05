//! percyphon — deterministic persona / identity engine (PercyphonAI rebuild, long-002).
//!
//! A persona is a deterministic 128-slot vector derived from a master seed +
//! persona index + env tag via pure sha256/xxh3 arithmetic. Zero VRAM, no
//! randomness, no network. Same (seed, index, env) => same persona, always.
//!
//! Reconstructed from Zackary's `pt-percyphon` crate (PALANTOUR, via the 32MB
//! repomix pack; code-verified 2026-07-26) and Diogenes RFC-090. The rebuild
//! closes the whiteboard 90%->100% gaps:
//!  - `dispatch::mint_for_run` — auto-mint wiring (the manual's documented gap:
//!    "a scraper doesn't yet auto-mint a persona per run")
//!  - `receipt::ReceiptLog` — every mutation emits a JSONL receipt (the crate
//!    previously emitted none: "read_only generation + custody_writer")
//!  - `percyphon-mcp` stdio JSON-RPC tool server (mint/hydrate/fingerprint/wear/archive)
//!
//! Epistemic note: persona vectors are deterministic *scaffolding*, never entity
//! truth (RFC-090 / SLOP-LAWS: AUTHORITY_LEAK is slop).

mod organelle;
pub mod dispatch;
pub mod engine;
pub mod epigenome;
pub mod fingerprint;
pub mod kronenberg;
pub mod receipt;
pub mod store;
pub mod wordlist;

pub use dispatch::mint_for_run;
pub use engine::{Persona, PersonaGenerator, Slot, SlotValence};
pub use epigenome::Epigenome;
pub use fingerprint::Fingerprint;
pub use kronenberg::{BorrowLink, ComponentType, Composite, KronenbergEngine};
pub use receipt::{Receipt, ReceiptLog};
pub use store::{PersonaState, PersonaStore, StoredPersona};

/// The fixed slot count for every persona (128 slots, 0..=127).
pub const SLOT_COUNT: usize = 128;
/// Slots 0..IDENTITY_TRUNK_END are the fixed identity trunk.
pub const IDENTITY_TRUNK_END: usize = 28;
/// The 18 procedural persona roles a slot can carry.
pub const PERSONA_ROLES: [&str; 18] = [
    "ledger", "runner", "scout", "ghost", "forge", "cipher", "herald", "warden",
    "broker", "mirror", "anchor", "drift", "sentinel", "weaver", "probe", "relay",
    "vault", "oracle",
];
