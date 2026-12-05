//! percyphon-rs-forge: the pure deterministic derivation core (Tier A native).
//!
//! Two ReadOnly ops:
//!   generate    {seed, env?, index?} -> full Persona (128 slots, VUUID)
//!   fingerprint {seed, env?, index?} -> stealth fingerprint
//!
//! Same (seed, index, env) => same persona, always: pure sha256/xxh3
//! arithmetic, zero VRAM, no randomness, no network. The fingerprint is a pure
//! projection of the same derivation — one organelle, two ops.
//!
//! This is the long-002 PALANTOUR pt-percyphon rebuild (rust/percyphon); the
//! sibling percyphonai crate is migrated separately as percyphon-forge (`pf`).
//!
//! Execution personality: pure computation, no fs, no network, no secrets.
//! Stateless: suspend = no-op, kill = drop in-flight.
//! Resource envelope: 1 cpu, 256 MB, 30 s wall-time.

use organelle_host::{CallContext, HostRef, Organelle, OrganelleError};
use organelle_manifest::{
    Authority, Contract, MutationClass, OrganelleManifest, ReceiptPolicy, Transport, Valence,
    MANIFEST_SCHEMA_VERSION, RECEIPT_ALGORITHM,
};
use serde_json::Value;
use std::sync::Arc;

use crate::engine::PersonaGenerator;
use crate::fingerprint::Fingerprint;

fn req_str(input: &Value, key: &str) -> Result<String, OrganelleError> {
    input
        .get(key)
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
        .ok_or_else(|| OrganelleError::failed(format!("missing required input: {key}")))
}

fn generator(input: &Value) -> Result<(PersonaGenerator, u32), OrganelleError> {
    let seed = req_str(input, "seed")?;
    let env = input
        .get("env")
        .and_then(|v| v.as_str())
        .unwrap_or("organelle");
    let index = input
        .get("index")
        .and_then(|v| v.as_u64())
        .unwrap_or(0) as u32;
    Ok((PersonaGenerator::new(&seed, env), index))
}

fn manifest() -> OrganelleManifest {
    let seed_schema = serde_json::json!({
        "type": "object",
        "required": ["seed"],
        "properties": {
            "seed": {"type": "string"},
            "env": {"type": "string"},
            "index": {"type": "integer", "minimum": 0}
        }
    });
    OrganelleManifest {
        schema_version: MANIFEST_SCHEMA_VERSION.to_string(),
        name: "percyphon-rs-forge".to_string(),
        codon: "pg".to_string(),
        version: "1.0.0".to_string(),
        description: "deterministic persona derivation, long-002 rebuild: (seed, env, index) -> 128-slot persona + stealth fingerprint".to_string(),
        contracts: vec![
            Contract {
                op: "generate".to_string(),
                description: "derive the full 128-slot persona for (seed, env, index)".to_string(),
                input_schema: seed_schema.clone(),
                mutation_class: None, // organelle-level ReadOnly
                required_capability: None,
            },
            Contract {
                op: "fingerprint".to_string(),
                description: "derive the stealth fingerprint for a persona".to_string(),
                input_schema: seed_schema,
                mutation_class: None,
                required_capability: None,
            },
        ],
        authority: Authority {
            mutation_class: MutationClass::ReadOnly,
            declared_valence: Valence::Proven, // pure hash arithmetic, reproducible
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

pub struct Forge {
    manifest: OrganelleManifest,
}

pub fn organelle() -> Arc<dyn Organelle> {
    Arc::new(Forge { manifest: manifest() })
}

impl Organelle for Forge {
    fn manifest(&self) -> OrganelleManifest {
        self.manifest.clone()
    }

    fn handle(
        &self,
        _ctx: &CallContext,
        _host: &dyn HostRef,
        op: &str,
        input: Value,
    ) -> Result<Value, OrganelleError> {
        match op {
            "generate" => {
                let (g, index) = generator(&input)?;
                let persona = g.generate(index);
                serde_json::to_value(&persona)
                    .map_err(|e| OrganelleError::failed(format!("serialize persona: {e}")))
            }
            "fingerprint" => {
                let (g, index) = generator(&input)?;
                let persona = g.generate(index);
                let fp = Fingerprint::from_persona(&persona);
                serde_json::to_value(&fp)
                    .map_err(|e| OrganelleError::failed(format!("serialize fingerprint: {e}")))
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
        let txt = include_str!("../../organelles/percyphon-rs-forge.manifest.json");
        serde_json::from_str(txt).expect("manifest JSON parses")
    }

    #[test]
    fn static_manifest_validates() {
        let v = manifest_json();
        let m = validate_manifest_json(&v).expect("static manifest must validate");
        assert_eq!(m.name, "percyphon-rs-forge");
        assert_eq!(m.codon, "pg");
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
        let ctx = CallContext::new("wave3-test", vec![]);
        let input = serde_json::json!({"seed": "wave3-test-seed", "env": "test", "index": 7});

        let p1 = host.call(&ctx, "pg", "generate", input.clone()).expect("generate");
        assert!(p1.output.get("vuuid").and_then(|v| v.as_str()).map(|s| !s.is_empty()).unwrap_or(false));
        let p2 = host.call(&ctx, "pg", "generate", input.clone()).expect("generate again");
        assert_eq!(p1.output, p2.output, "generation must be deterministic");

        let fp = host.call(&ctx, "pg", "fingerprint", input).expect("fingerprint");
        assert!(fp.output.is_object());

        assert!(host.call(&ctx, "pg", "bogus", serde_json::json!({})).is_err());

        let n = host.verify_chain().expect("receipt chain must verify");
        assert!(n >= 5, "register + 4 calls = >=5 receipts, got {n}");
    }
}

