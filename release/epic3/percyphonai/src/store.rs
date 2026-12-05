//! Persona persistence + lifecycle state machine (redb-backed).
//!
//! Lifecycle: Active -> Borrowed -> Deprecated -> Archived (Valhalla).
//! Hydration REFUSES archived personas — a burned persona never walks back in.
//! Archived is TERMINAL: `set_state` cannot revive it (explicit audited
//! `restore` path exists instead). Integrity hash covers ALL slot fields.

use crate::engine::Persona;
use crate::epigenome::Epigenome;
use redb::{Database, ReadableTable, ReadableTableMetadata, TableDefinition};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::path::Path;

/// Current on-disk schema version. Hydration of a mismatched row is refused.
pub const SCHEMA_VERSION: &str = "1";

const PERSONAS: TableDefinition<&str, &str> = TableDefinition::new("personas"); // vuuid -> StoredPersona JSON
const VALHALLA: TableDefinition<&str, &str> = TableDefinition::new("valhalla"); // "vuuid:version" -> snapshot JSON
const META: TableDefinition<&str, &str> = TableDefinition::new("meta"); // "schema_version" -> value

/// Persona lifecycle state.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum PersonaState {
    Active,
    Borrowed,
    Deprecated,
    Archived,
}

/// A persona as persisted: vector + lifecycle + epigenome + integrity hash.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StoredPersona {
    pub persona: Persona,
    pub state: PersonaState,
    /// 16-byte active-slot bitmask (hex).
    pub epigenome_hex: String,
    pub schema_version: String,
    pub slot_data_hash: String,
    pub created_at: String,
    pub updated_at: String,
}

fn now_iso() -> String {
    let t = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();
    format!("{t}")
}

impl StoredPersona {
    fn integrity_hash(persona: &Persona) -> String {
        let mut h = Sha256::new();
        h.update(persona.vuuid.as_bytes());
        h.update(persona.anchor.as_bytes());
        h.update(persona.index.to_le_bytes());
        for s in &persona.slots {
            h.update([s.index]);
            h.update(s.coord.as_bytes());
            // F-4: cover ALL security-relevant fields; 0xff separator defeats
            // concatenation ambiguity.
            h.update(format!("{:?}", s.valence).as_bytes());
            h.update(s.role.as_bytes());
            h.update(s.anchor.as_deref().unwrap_or("").as_bytes());
            h.update([0xff]);
        }
        hex::encode(h.finalize())
    }

    fn new(persona: Persona, epigenome: &Epigenome) -> Self {
        let now = now_iso();
        let slot_data_hash = Self::integrity_hash(&persona);
        Self {
            persona,
            state: PersonaState::Active,
            epigenome_hex: hex::encode(epigenome.as_bytes()),
            schema_version: SCHEMA_VERSION.to_string(),
            slot_data_hash,
            created_at: now.clone(),
            updated_at: now,
        }
    }

    /// Verify the stored vector matches its integrity hash.
    pub fn verify_integrity(&self) -> bool {
        Self::integrity_hash(&self.persona) == self.slot_data_hash
    }

    /// The epigenome bitmask decoded.
    pub fn epigenome(&self) -> Epigenome {
        let bytes = hex::decode(&self.epigenome_hex).unwrap_or_default();
        let mut arr = [0u8; 16];
        for (i, b) in bytes.iter().take(16).enumerate() {
            arr[i] = *b;
        }
        Epigenome::from_bytes(arr)
    }
}

#[derive(Debug)]
pub enum StoreError {
    ReDb(String),
    Json(serde_json::Error),
    Refused(String),
}

impl std::fmt::Display for StoreError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            StoreError::ReDb(e) => write!(f, "redb: {e}"),
            StoreError::Json(e) => write!(f, "json: {e}"),
            StoreError::Refused(s) => write!(f, "refused: {s}"),
        }
    }
}

// redb 2.x has distinct error types; map them all into ReDb(String).
macro_rules! impl_redb_from {
    ($t:ty) => {
        impl From<$t> for StoreError {
            fn from(e: $t) -> Self {
                StoreError::ReDb(e.to_string())
            }
        }
    };
}
impl_redb_from!(redb::DatabaseError);
impl_redb_from!(redb::TransactionError);
impl_redb_from!(redb::TableError);
impl_redb_from!(redb::StorageError);
impl_redb_from!(redb::CommitError);
impl From<serde_json::Error> for StoreError {
    fn from(e: serde_json::Error) -> Self {
        StoreError::Json(e)
    }
}

/// The persona store — a redb database.
pub struct PersonaStore {
    db: Database,
}

impl PersonaStore {
    /// Open (or create) the store at `path`, enforcing the schema version.
    pub fn open(path: impl AsRef<Path>) -> Result<Self, StoreError> {
        let db = Database::create(path)?;
        let wtx = db.begin_write()?;
        {
            let _ = wtx.open_table(PERSONAS)?;
            let _ = wtx.open_table(VALHALLA)?;
            let mut meta = wtx.open_table(META)?;
            let existing = meta.get("schema_version")?.map(|v| v.value().to_string());
            match existing {
                None => {
                    meta.insert("schema_version", SCHEMA_VERSION)?;
                }
                Some(v) if v != SCHEMA_VERSION => {
                    return Err(StoreError::Refused(format!(
                        "schema mismatch: on-disk {v}, code {SCHEMA_VERSION}"
                    )));
                }
                _ => {}
            }
        }
        wtx.commit()?;
        Ok(Self { db })
    }

    /// Persist a freshly-generated persona as Active. Idempotent by vuuid.
    pub fn persist(&self, persona: Persona, epigenome: &Epigenome) -> Result<(), StoreError> {
        let stored = StoredPersona::new(persona, epigenome);
        let json = serde_json::to_string(&stored)?;
        let wtx = self.db.begin_write()?;
        {
            let mut t = wtx.open_table(PERSONAS)?;
            t.insert(stored.persona.vuuid.as_str(), json.as_str())?;
        }
        wtx.commit()?;
        Ok(())
    }

    /// Load a stored persona by vuuid (raw, no state gate).
    pub fn get(&self, vuuid: &str) -> Result<Option<StoredPersona>, StoreError> {
        let rtx = self.db.begin_read()?;
        let t = rtx.open_table(PERSONAS)?;
        match t.get(vuuid)? {
            Some(v) => Ok(Some(serde_json::from_str(v.value())?)),
            None => Ok(None),
        }
    }

    /// Hydrate a persona for USE. Refuses Archived; verifies integrity and
    /// schema; prunes epigenome-deprecated slots from the returned vector.
    pub fn hydrate(&self, vuuid: &str) -> Result<Option<Persona>, StoreError> {
        let stored = match self.get(vuuid)? {
            Some(s) => s,
            None => return Ok(None),
        };
        if stored.state == PersonaState::Archived {
            return Err(StoreError::Refused(format!(
                "persona {vuuid} is ARCHIVED — refusing hydration"
            )));
        }
        if stored.schema_version != SCHEMA_VERSION {
            return Err(StoreError::Refused(format!(
                "persona {vuuid} schema {} != {SCHEMA_VERSION}",
                stored.schema_version
            )));
        }
        if !stored.verify_integrity() {
            return Err(StoreError::Refused(format!(
                "persona {vuuid} failed integrity check — possible tamper"
            )));
        }
        let epi = stored.epigenome();
        let mut persona = stored.persona;
        persona.slots.retain(|s| epi.is_active(s.index as usize));
        Ok(Some(persona))
    }

    /// Transition lifecycle state. Archived is TERMINAL — cannot be revived via
    /// this path (use the explicit audited `restore`).
    pub fn set_state(&self, vuuid: &str, state: PersonaState) -> Result<(), StoreError> {
        let mut stored = self
            .get(vuuid)?
            .ok_or_else(|| StoreError::Refused(format!("persona {vuuid} not found")))?;
        if stored.state == PersonaState::Archived && state != PersonaState::Archived {
            return Err(StoreError::Refused(format!(
                "persona {vuuid} is ARCHIVED — terminal; use audited restore"
            )));
        }
        stored.state = state;
        stored.updated_at = now_iso();
        let json = serde_json::to_string(&stored)?;
        let wtx = self.db.begin_write()?;
        {
            let mut t = wtx.open_table(PERSONAS)?;
            t.insert(vuuid, json.as_str())?;
        }
        wtx.commit()?;
        Ok(())
    }

    /// Deprecate a slot (persists; marks persona Deprecated). Deprecation sticks
    /// across restarts.
    pub fn deprecate_slot(&self, vuuid: &str, slot: usize) -> Result<(), StoreError> {
        let mut stored = self
            .get(vuuid)?
            .ok_or_else(|| StoreError::Refused(format!("persona {vuuid} not found")))?;
        let mut epi = stored.epigenome();
        epi.deprecate(slot);
        stored.epigenome_hex = hex::encode(epi.as_bytes());
        stored.state = PersonaState::Deprecated;
        stored.updated_at = now_iso();
        let json = serde_json::to_string(&stored)?;
        let wtx = self.db.begin_write()?;
        {
            let mut t = wtx.open_table(PERSONAS)?;
            t.insert(vuuid, json.as_str())?;
        }
        wtx.commit()?;
        Ok(())
    }

    /// Archive to Valhalla (versioned snapshot) and mark Archived.
    pub fn archive(&self, vuuid: &str, reason: &str) -> Result<(), StoreError> {
        let mut stored = self
            .get(vuuid)?
            .ok_or_else(|| StoreError::Refused(format!("persona {vuuid} not found")))?;
        let version = {
            let rtx = self.db.begin_read()?;
            let t = rtx.open_table(VALHALLA)?;
            let mut n = 0u32;
            for entry in t.iter()? {
                let (k, _) = entry?;
                if k.value().starts_with(&format!("{vuuid}:")) {
                    n += 1;
                }
            }
            n
        };
        let snapshot = serde_json::json!({
            "vuuid": vuuid,
            "version": version,
            "reason": reason,
            "archived_at": now_iso(),
            "persona": stored.persona,
            "epigenome_hex": stored.epigenome_hex,
        });
        stored.state = PersonaState::Archived;
        stored.updated_at = now_iso();
        let wtx = self.db.begin_write()?;
        {
            let mut v = wtx.open_table(VALHALLA)?;
            v.insert(
                format!("{vuuid}:{version}").as_str(),
                serde_json::to_string(&snapshot)?.as_str(),
            )?;
            let mut p = wtx.open_table(PERSONAS)?;
            p.insert(vuuid, serde_json::to_string(&stored)?.as_str())?;
        }
        wtx.commit()?;
        Ok(())
    }

    /// Audited restore from a Valhalla snapshot: explicit, versioned, NOT a
    /// silent state flip.
    pub fn restore(&self, vuuid: &str, version: u32, audit_note: &str) -> Result<(), StoreError> {
        let rtx = self.db.begin_read()?;
        let key = format!("{vuuid}:{version}");
        let snap: serde_json::Value = {
            let t = rtx.open_table(VALHALLA)?;
            match t.get(key.as_str())? {
                Some(v) => serde_json::from_str(v.value())?,
                None => {
                    return Err(StoreError::Refused(format!(
                        "no valhalla snapshot {key}"
                    )))
                }
            }
        };
        drop(rtx);
        let persona: Persona = serde_json::from_value(
            snap.get("persona")
                .cloned()
                .ok_or_else(|| StoreError::Refused("snapshot missing persona".into()))?,
        )?;
        let epi_hex = snap
            .get("epigenome_hex")
            .and_then(|v| v.as_str())
            .unwrap_or("");
        let mut stored = StoredPersona::new(persona, &Epigenome::all_active());
        stored.epigenome_hex = epi_hex.to_string();
        stored.state = PersonaState::Active;
        let wtx = self.db.begin_write()?;
        {
            let mut t = wtx.open_table(PERSONAS)?;
            t.insert(vuuid, serde_json::to_string(&stored)?.as_str())?;
            let mut a = wtx.open_table(META)?;
            a.insert(
                format!("restore_audit:{vuuid}:{version}").as_str(),
                format!("{} | {}", now_iso(), audit_note).as_str(),
            )?;
        }
        wtx.commit()?;
        Ok(())
    }

    /// Count personas.
    pub fn len(&self) -> Result<usize, StoreError> {
        let rtx = self.db.begin_read()?;
        let t = rtx.open_table(PERSONAS)?;
        Ok(t.len()? as usize)
    }

    pub fn is_empty(&self) -> Result<bool, StoreError> {
        Ok(self.len()? == 0)
    }
}

#[cfg(test)]
mod tests {
    // TEST-CLASS: PROPERTY (R-7). Invariants stated without implementation terms (determinism, roundtrips, refusal/acceptance behavior). Not golden snapshots: a failure means the invariant broke, not that output drifted. Never rewrite an expectation to match a behavior change without adversarial sign-off.
    use super::*;
    use crate::engine::PersonaGenerator;

    fn tmp_path(name: &str) -> std::path::PathBuf {
        let mut p = std::env::temp_dir();
        p.push(format!("percyphon_test_{name}_{}.redb", std::process::id()));
        let _ = std::fs::remove_file(&p);
        p
    }

    #[test]
    fn persist_and_hydrate_roundtrip() {
        let path = tmp_path("roundtrip");
        let store = PersonaStore::open(&path).unwrap();
        let g = PersonaGenerator::new("seed", "prod");
        let p = g.generate(1);
        let vuuid = p.vuuid.clone();
        store.persist(p, &Epigenome::all_active()).unwrap();
        let hydrated = store.hydrate(&vuuid).unwrap().unwrap();
        assert_eq!(hydrated.vuuid, vuuid);
        assert_eq!(hydrated.slots.len(), 128);
        let _ = std::fs::remove_file(&path);
    }

    #[test]
    fn archived_persona_refuses_hydration() {
        let path = tmp_path("archived");
        let store = PersonaStore::open(&path).unwrap();
        let g = PersonaGenerator::new("seed", "prod");
        let p = g.generate(2);
        let vuuid = p.vuuid.clone();
        store.persist(p, &Epigenome::all_active()).unwrap();
        store.archive(&vuuid, "WAF block").unwrap();
        assert!(store.hydrate(&vuuid).is_err());
        assert_eq!(
            store.get(&vuuid).unwrap().unwrap().state,
            PersonaState::Archived
        );
        let _ = std::fs::remove_file(&path);
    }

    #[test]
    fn slot_deprecation_persists_and_prunes_on_hydration() {
        let path = tmp_path("deprecate");
        let store = PersonaStore::open(&path).unwrap();
        let g = PersonaGenerator::new("seed", "prod");
        let p = g.generate(3);
        let vuuid = p.vuuid.clone();
        store.persist(p, &Epigenome::all_active()).unwrap();
        store.deprecate_slot(&vuuid, 5).unwrap();
        let hydrated = store.hydrate(&vuuid).unwrap().unwrap();
        assert!(!hydrated.slots.iter().any(|s| s.index == 5));
        assert_eq!(hydrated.slots.len(), 127);
        let _ = std::fs::remove_file(&path);
    }

    #[test]
    fn integrity_check_catches_coord_and_role_tamper() {
        let g = PersonaGenerator::new("seed", "prod");
        let p = g.generate(4);
        let mut stored = StoredPersona::new(p, &Epigenome::all_active());
        assert!(stored.verify_integrity());
        stored.persona.slots[0].coord = "deadbeef".to_string();
        assert!(!stored.verify_integrity());
        let p2 = g.generate(4);
        let mut stored2 = StoredPersona::new(p2, &Epigenome::all_active());
        stored2.persona.slots[0].role = "tampered".to_string();
        assert!(!stored2.verify_integrity());
    }

    #[test]
    fn archived_is_terminal_set_state_cannot_revive() {
        let path = tmp_path("terminal");
        let store = PersonaStore::open(&path).unwrap();
        let g = PersonaGenerator::new("seed", "prod");
        let p = g.generate(8);
        let vuuid = p.vuuid.clone();
        store.persist(p, &Epigenome::all_active()).unwrap();
        store.archive(&vuuid, "WAF block").unwrap();
        assert!(store.set_state(&vuuid, PersonaState::Active).is_err());
        assert!(store.hydrate(&vuuid).is_err());
        // Explicit audited restore DOES work.
        store
            .restore(&vuuid, 0, "operator audit: false positive WAF")
            .unwrap();
        assert!(store.hydrate(&vuuid).is_ok());
        let _ = std::fs::remove_file(&path);
    }

    #[test]
    fn state_transitions_work() {
        let path = tmp_path("states");
        let store = PersonaStore::open(&path).unwrap();
        let g = PersonaGenerator::new("seed", "prod");
        let p = g.generate(9);
        let vuuid = p.vuuid.clone();
        store.persist(p, &Epigenome::all_active()).unwrap();
        store.set_state(&vuuid, PersonaState::Borrowed).unwrap();
        assert_eq!(
            store.get(&vuuid).unwrap().unwrap().state,
            PersonaState::Borrowed
        );
        assert_eq!(store.len().unwrap(), 1);
        let _ = std::fs::remove_file(&path);
    }
}
