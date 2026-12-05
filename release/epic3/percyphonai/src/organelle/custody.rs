//! percyphon-rs-custody: persona lifecycle + receipt log (Tier A native).
//!
//! Eight ops over the redb-backed PersonaStore + hash-chained ReceiptLog:
//!   mint           {db_path, receipts_path, seed_phrase, env?, index?} -> persist + "mint" receipt
//!   mint_for_run   {db_path, receipts_path, seed_phrase, env, run_id} -> auto-mint dispatch (index derived from run_id)
//!   hydrate        {db_path, receipts_path, vuuid, actor?} -> persona (REFUSES archived) + "hydrate" receipt
//!   set_state      {db_path, receipts_path, vuuid, state, actor?} -> "transition" receipt
//!   deprecate_slot {db_path, receipts_path, vuuid, slot, actor?} -> "transition" receipt
//!   archive        {db_path, receipts_path, vuuid, reason, actor?} -> Valhalla + "archive" receipt
//!   restore        {db_path, receipts_path, vuuid, version, audit_note, actor?} -> audited restore + "restore" receipt
//!   verify_receipts {receipts_path} -> {ok, count} (read-only)
//!
//! Lifecycle: Active -> Borrowed -> Deprecated -> Archived (Valhalla, terminal;
//! archived can only come back via audited `restore`). Hydration REFUSES
//! archived personas.
//!
//! Sibling: percyphonai's percyphon-custody (`pu`). The capability name is
//! shared (`percyphon.custody.write`) — same product trust domain; the codon
//! (pu vs pv) selects which store.
//!
//! Execution personality: redb + JSONL under caller-supplied paths (fs
//! allowlist, `..` rejected). No network; the seed phrase is an input, never
//! written to receipts (detail carries index/env/wordlist_hash only).
//! Suspend-first: redb is crash-safe; suspend = finish current op, kill =
//! drop in-flight (redb rolls back; the receipt log is append-only).
//! Resource envelope: 1 cpu, 512 MB, 60 s wall-time.

use organelle_host::{CallContext, HostRef, Organelle, OrganelleError};
use organelle_manifest::{
    Authority, Contract, MutationClass, OrganelleManifest, ReceiptPolicy, Transport, Valence,
    MANIFEST_SCHEMA_VERSION, RECEIPT_ALGORITHM,
};
use serde_json::Value;
use std::sync::Arc;

use crate::dispatch::mint_for_run;
use crate::engine::PersonaGenerator;
use crate::epigenome::Epigenome;
use crate::receipt::ReceiptLog;
use crate::store::{PersonaState, PersonaStore, StoreError};

const CUSTODY_WRITE_CAP: &str = "percyphon.custody.write";

fn req_str(input: &Value, key: &str) -> Result<String, OrganelleError> {
    input
        .get(key)
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
        .ok_or_else(|| OrganelleError::failed(format!("missing required input: {key}")))
}

/// Caller-supplied path, confined (no "..").
fn confined_path(input: &Value, key: &str) -> Result<String, OrganelleError> {
    let p = req_str(input, key)?;
    if p.contains("..") {
        return Err(OrganelleError::denied(format!("{key} must not contain ..")));
    }
    Ok(p)
}

fn store_err(e: StoreError) -> OrganelleError {
    OrganelleError::failed(format!("{e}"))
}

fn parse_state(raw: &str) -> Result<PersonaState, OrganelleError> {
    serde_json::from_value(Value::String(raw.to_string()))
        .map_err(|_| OrganelleError::failed(format!("invalid state {raw:?} (active|borrowed|deprecated|archived)")))
}

fn write_op(op: &str, desc: &str, schema: Value) -> Contract {
    Contract {
        op: op.to_string(),
        description: desc.to_string(),
        input_schema: schema,
        mutation_class: Some(MutationClass::Write),
        required_capability: Some(CUSTODY_WRITE_CAP.to_string()),
    }
}

fn manifest() -> OrganelleManifest {
    let paths = |required: Vec<&str>, mut extra: serde_json::Value| {
        let mut required_all = vec!["db_path", "receipts_path"];
        required_all.extend(required);
        let mut props = serde_json::Map::new();
        props.insert("db_path".to_string(), serde_json::json!({"type": "string"}));
        props.insert("receipts_path".to_string(), serde_json::json!({"type": "string"}));
        if let Some(e) = extra.as_object_mut() {
            for (k, v) in e.iter() {
                props.insert(k.clone(), v.clone());
            }
        }
        serde_json::json!({"type": "object", "required": required_all, "properties": Value::Object(props)})
    };
    OrganelleManifest {
        schema_version: MANIFEST_SCHEMA_VERSION.to_string(),
        name: "percyphon-rs-custody".to_string(),
        codon: "px".to_string(),
        version: "1.0.0".to_string(),
        description: "persona custody, long-002 rebuild: redb lifecycle + hash-chained receipt log + auto-mint dispatch".to_string(),
        contracts: vec![
            write_op("mint", "generate, persist (idempotent by vuuid), emit a mint receipt (seed never lands in the receipt)",
                paths(vec!["seed_phrase"], serde_json::json!({
                    "seed_phrase": {"type": "string"}, "env": {"type": "string"}, "index": {"type": "integer", "minimum": 0}
                }))),
            write_op("mint_for_run", "auto-mint dispatch: stable persona index derived from run_id (sha256 -> u32), idempotent per run",
                paths(vec!["seed_phrase", "env", "run_id"], serde_json::json!({
                    "seed_phrase": {"type": "string"}, "env": {"type": "string"}, "run_id": {"type": "string"}
                }))),
            write_op("hydrate", "hydrate a persona for use; REFUSES archived (burned) personas",
                paths(vec!["vuuid"], serde_json::json!({
                    "vuuid": {"type": "string"}, "actor": {"type": "string"}
                }))),
            write_op("set_state", "transition lifecycle state (Archived is terminal; restore is the way back)",
                paths(vec!["vuuid", "state"], serde_json::json!({
                    "vuuid": {"type": "string"},
                    "state": {"type": "string", "description": "active|borrowed|deprecated|archived"},
                    "actor": {"type": "string"}
                }))),
            write_op("deprecate_slot", "flip a slot's epigenome bit (e.g. after a WAF burn)",
                paths(vec!["vuuid", "slot"], serde_json::json!({
                    "vuuid": {"type": "string"}, "slot": {"type": "integer", "minimum": 0, "maximum": 127},
                    "actor": {"type": "string"}
                }))),
            write_op("archive", "retire a persona to Valhalla (terminal) with a reason",
                paths(vec!["vuuid", "reason"], serde_json::json!({
                    "vuuid": {"type": "string"}, "reason": {"type": "string"}, "actor": {"type": "string"}
                }))),
            write_op("restore", "audited restore of a Valhalla snapshot back to Active",
                paths(vec!["vuuid", "version", "audit_note"], serde_json::json!({
                    "vuuid": {"type": "string"}, "version": {"type": "integer", "minimum": 0},
                    "audit_note": {"type": "string"}, "actor": {"type": "string"}
                }))),
            Contract {
                op: "verify_receipts".to_string(),
                description: "verify the hash chain of the receipt log (read-only)".to_string(),
                input_schema: serde_json::json!({
                    "type": "object", "required": ["receipts_path"],
                    "properties": {"receipts_path": {"type": "string"}}
                }),
                mutation_class: Some(MutationClass::ReadOnly),
                required_capability: None,
            },
        ],
        authority: Authority {
            mutation_class: MutationClass::Write,
            declared_valence: Valence::Candidate, // redb-backed stateful custody
            required_capability: None,
            granted_capabilities: vec![],
        },
        transports: Transport::all().to_vec(),
        receipt_policy: ReceiptPolicy {
            content_addressed: true,
            algorithm: RECEIPT_ALGORITHM.to_string(),
            chain: true,
        },
    }
}

pub struct Custody {
    manifest: OrganelleManifest,
}

pub fn organelle() -> Arc<dyn Organelle> {
    Arc::new(Custody { manifest: manifest() })
}

fn detail(obj: serde_json::Value) -> String {
    serde_json::to_string(&obj).unwrap_or_default()
}

impl Organelle for Custody {
    fn manifest(&self) -> OrganelleManifest {
        self.manifest.clone()
    }

    fn handle(
        &self,
        ctx: &CallContext,
        _host: &dyn HostRef,
        op: &str,
        input: Value,
    ) -> Result<Value, OrganelleError> {
        if op == "verify_receipts" {
            let rp = confined_path(&input, "receipts_path")?;
            let log = ReceiptLog::open(&rp)
                .map_err(|e| OrganelleError::failed(format!("open receipt log: {e}")))?;
            return match log.verify_chain() {
                Ok(n) => Ok(serde_json::json!({"ok": true, "count": n})),
                Err(e) => Ok(serde_json::json!({"ok": false, "error": e})),
            };
        }
        let db_path = confined_path(&input, "db_path")?;
        let rp = confined_path(&input, "receipts_path")?;
        let store = PersonaStore::open(&db_path).map_err(store_err)?;
        let mut receipts = ReceiptLog::open(&rp)
            .map_err(|e| OrganelleError::failed(format!("open receipt log: {e}")))?;
        let actor = input
            .get("actor")
            .and_then(|v| v.as_str())
            .unwrap_or(&ctx.caller)
            .to_string();
        let emit = |receipts: &mut ReceiptLog, op: &str, vuuid: &str, d: serde_json::Value| {
            receipts
                .emit(op, vuuid, &detail(d))
                .map_err(|e| OrganelleError::failed(format!("emit receipt: {e}")))
        };
        match op {
            "mint" => {
                let seed = req_str(&input, "seed_phrase")?;
                let env = input.get("env").and_then(|v| v.as_str()).unwrap_or("organelle");
                let index = input.get("index").and_then(|v| v.as_u64()).unwrap_or(0) as u32;
                let gen = PersonaGenerator::new(&seed, env);
                let persona = gen.generate(index);
                let vuuid = persona.vuuid.clone();
                if store.get(&vuuid).map_err(store_err)?.is_none() {
                    store.persist(persona.clone(), &Epigenome::all_active()).map_err(store_err)?;
                    emit(&mut receipts, "mint", &vuuid, serde_json::json!({
                        "index": index, "env": env, "wordlist_hash": gen.wordlist_hash(), "actor": actor
                    }))?;
                }
                Ok(serde_json::json!({"persona": serde_json::to_value(&persona).unwrap_or(Value::Null)}))
            }
            "mint_for_run" => {
                let seed = req_str(&input, "seed_phrase")?;
                let env = req_str(&input, "env")?;
                let run_id = req_str(&input, "run_id")?;
                let persona = mint_for_run(&seed, &env, &run_id, &store, &mut receipts)
                    .map_err(OrganelleError::failed)?;
                Ok(serde_json::json!({"persona": serde_json::to_value(&persona).unwrap_or(Value::Null)}))
            }
            "hydrate" => {
                let vuuid = req_str(&input, "vuuid")?;
                let persona = store.hydrate(&vuuid).map_err(store_err)?.ok_or_else(|| {
                    OrganelleError::failed(format!("unknown persona {vuuid}"))
                })?;
                emit(&mut receipts, "hydrate", &vuuid, serde_json::json!({"actor": actor}))?;
                Ok(serde_json::json!({"persona": serde_json::to_value(&persona).unwrap_or(Value::Null)}))
            }
            "set_state" => {
                let vuuid = req_str(&input, "vuuid")?;
                let state_raw = req_str(&input, "state")?;
                let state = parse_state(&state_raw)?;
                store.set_state(&vuuid, state).map_err(store_err)?;
                emit(&mut receipts, "transition", &vuuid, serde_json::json!({"to": state_raw, "actor": actor}))?;
                Ok(serde_json::json!({"vuuid": vuuid, "state": state_raw}))
            }
            "deprecate_slot" => {
                let vuuid = req_str(&input, "vuuid")?;
                let slot = input.get("slot").and_then(|v| v.as_u64()).unwrap_or(999) as usize;
                if slot >= 128 {
                    return Err(OrganelleError::failed("slot must be 0..=127"));
                }
                store.deprecate_slot(&vuuid, slot).map_err(store_err)?;
                emit(&mut receipts, "transition", &vuuid, serde_json::json!({"slot": slot, "actor": actor}))?;
                Ok(serde_json::json!({"vuuid": vuuid, "slot": slot}))
            }
            "archive" => {
                let vuuid = req_str(&input, "vuuid")?;
                let reason = req_str(&input, "reason")?;
                store.archive(&vuuid, &reason).map_err(store_err)?;
                emit(&mut receipts, "archive", &vuuid, serde_json::json!({"reason": reason, "actor": actor}))?;
                Ok(serde_json::json!({"vuuid": vuuid, "archived": true}))
            }
            "restore" => {
                let vuuid = req_str(&input, "vuuid")?;
                let version = input.get("version").and_then(|v| v.as_u64()).unwrap_or(0) as u32;
                let note = req_str(&input, "audit_note")?;
                store.restore(&vuuid, version, &note).map_err(store_err)?;
                emit(&mut receipts, "restore", &vuuid, serde_json::json!({"version": version, "audit_note": note, "actor": actor}))?;
                Ok(serde_json::json!({"vuuid": vuuid, "restored": true}))
            }
            _ => Err(OrganelleError::not_found(format!("unknown op {op}"))),
        }
    }
}

#[cfg(test)]
mod tests {
    // TEST-CLASS: MIXED (R-7). Property: registration/serving behavior through the organelle host. Change-detection: static_manifest_validates pins the manifest JSON to the Rust code — expect breakage on manifest edits, not behavior changes. Never rewrite a property expectation to match a behavior change without adversarial sign-off.
    use super::*;
    use organelle_host::Host;
    use organelle_manifest::validate_manifest_json;

    fn manifest_json() -> Value {
        let txt = include_str!("../../organelles/percyphon-rs-custody.manifest.json");
        serde_json::from_str(txt).expect("manifest JSON parses")
    }

    fn tmp(tag: &str, ext: &str) -> String {
        let p = std::env::temp_dir().join(format!("percyphon-rs-custody-wave3-{tag}-{}.{ext}", std::process::id()));
        let _ = std::fs::remove_file(&p);
        p.to_string_lossy().into_owned()
    }

    #[test]
    fn static_manifest_validates() {
        let v = manifest_json();
        let m = validate_manifest_json(&v).expect("static manifest must validate");
        assert_eq!(m.name, "percyphon-rs-custody");
        assert_eq!(m.codon, "px");
    }

    #[test]
    fn rust_manifest_matches_static_json() {
        let from_rust = serde_json::to_value(manifest()).unwrap();
        let from_file = manifest_json();
        assert_eq!(from_rust, from_file, "Rust manifest() and organelles/*.json must agree");
    }

    #[test]
    fn registers_and_serves_through_host_with_receipts() {
        let host = Host::new();
        host.register(organelle()).expect("registration must succeed");
        let ctx = CallContext::new("wave3-test", vec![CUSTODY_WRITE_CAP.to_string()]);
        let db = tmp("db", "redb");
        let log = tmp("log", "jsonl");

        // mint -> hydrate -> archive: lifecycle with receipts
        let minted = host
            .call(&ctx, "px", "mint",
                serde_json::json!({"db_path": db, "receipts_path": log, "seed_phrase": "s", "env": "test", "index": 5}))
            .expect("mint");
        let vuuid = minted.output.get("persona").and_then(|p| p.get("vuuid")).and_then(|v| v.as_str())
            .expect("mint returns persona").to_string();

        // mint_for_run: same run id -> same persona (idempotent), index derived from run_id
        let r1 = host
            .call(&ctx, "px", "mint_for_run",
                serde_json::json!({"db_path": db, "receipts_path": log, "seed_phrase": "s", "env": "test", "run_id": "run-9"}))
            .expect("mint_for_run");
        let r2 = host
            .call(&ctx, "px", "mint_for_run",
                serde_json::json!({"db_path": db, "receipts_path": log, "seed_phrase": "s", "env": "test", "run_id": "run-9"}))
            .expect("mint_for_run again");
        assert_eq!(
            r1.output.get("persona").and_then(|p| p.get("vuuid")),
            r2.output.get("persona").and_then(|p| p.get("vuuid")),
            "same run id -> same persona"
        );

        let hyd = host
            .call(&ctx, "px", "hydrate", serde_json::json!({"db_path": db, "receipts_path": log, "vuuid": vuuid}))
            .expect("hydrate");
        assert!(hyd.output.get("persona").and_then(|p| p.get("vuuid")).and_then(|v| v.as_str()).is_some());

        let arch = host
            .call(&ctx, "px", "archive",
                serde_json::json!({"db_path": db, "receipts_path": log, "vuuid": vuuid, "reason": "waf-burn test"}))
            .expect("archive");
        assert_eq!(arch.output.get("archived"), Some(&Value::Bool(true)));

        // hydration REFUSES archived personas
        assert!(host
            .call(&ctx, "px", "hydrate", serde_json::json!({"db_path": db, "receipts_path": log, "vuuid": vuuid}))
            .is_err());

        // receipt chain verifies
        let vr = host
            .call(&ctx, "px", "verify_receipts", serde_json::json!({"receipts_path": log}))
            .expect("verify_receipts");
        assert_eq!(vr.output.get("ok"), Some(&Value::Bool(true)));
        assert!(vr.output.get("count").and_then(|v| v.as_u64()).unwrap_or(0) >= 4);

        // write op without the capability is denied
        let ro_ctx = CallContext::new("wave3-ro", vec![]);
        assert!(host
            .call(&ro_ctx, "px", "mint", serde_json::json!({"db_path": db, "receipts_path": log, "seed_phrase": "s", "index": 6}))
            .is_err());

        assert!(host.call(&ctx, "px", "bogus", serde_json::json!({})).is_err());
        let _ = std::fs::remove_file(&db);
        let _ = std::fs::remove_file(&log);

        let n = host.verify_chain().expect("receipt chain must verify");
        assert!(n >= 9, "register + 8 calls = >=9 receipts, got {n}");
    }
}


