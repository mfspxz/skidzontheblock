//! percyphon organelles (Tier A native migration) — see organelles/MAPPING.md.
//!
//! The long-002 PALANTOUR pt-percyphon rebuild, decomposed into three
//! organelles (not a single facade):
//!   forge      — pure deterministic derivation (seed, env, index) -> persona + fingerprint
//!   kronenberg — copy-on-borrow identity components + drift detection
//!   custody    — redb lifecycle + hash-chained receipt log + auto-mint dispatch
//!
//! Sibling: the percyphonai crate (SPEC-PERCY reconstruction) is migrated
//! separately as percyphon-forge/kronenberg/custody (`pf`/`pk`/`pu`); this
//! crate's organelles are percyphon-rs-* (`pg`/`pq`/`pv`).
//!
//! The CLI and MCP server binaries are transport surfaces over these same
//! organelles, not separate capabilities.

pub mod custody;
pub mod forge;
pub mod kronenberg;
