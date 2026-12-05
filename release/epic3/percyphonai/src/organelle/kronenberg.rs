//! percyphon-rs-kronenberg: cross-VUUID component borrowing (Tier A native).
//!
//! Two ReadOnly ops:
//!   wear        {base, borrows: [{source, component}]} -> {persona, links} composite
//!   verify_link {link, source} -> {ok} (drift detection)
//!
//! Copy-on-borrow: sources are NEVER mutated. Each borrow records the exact
//! slot values taken + a component hash for cascade-taint bookkeeping.
//!
//! Sibling: percyphonai's percyphon-kronenberg (`pk`).
//!
//! Execution personality: pure computation over persona JSON (no fs, no
//! network, no secrets). Stateless: suspend = no-op, kill = drop in-flight.
//! Resource envelope: 1 cpu, 256 MB, 30 s wall-time.

use organelle_host::{CallContext, HostRef, Organelle, OrganelleError};
use organelle_manifest::{
    Authority, Contract, MutationClass, OrganelleManifest, ReceiptPolicy, Transport, Valence,
    MANIFEST_SCHEMA_VERSION, RECEIPT_ALGORITHM,
};
use serde_json::Value;
use std::sync::Arc;

use crate::engine::Persona;
use crate::kronenberg::{BorrowLink, ComponentType, KronenbergEngine};

fn parse_persona(raw: &Value, what: &str) -> Result<Persona, OrganelleError> {
    serde_json::from_value(raw.clone())
        .map_err(|e| OrganelleError::failed(format!("{what} malformed: {e}")))
}

fn manifest() -> OrganelleManifest {
    OrganelleManifest {
        schema_version: MANIFEST_SCHEMA_VERSION.to_string(),
        name: "percyphon-rs-kronenberg".to_string(),
        codon: "pq".to_string(),
        version: "1.0.0".to_string(),
        description: "Kronenberg protocol, long-002 rebuild: copy-on-borrow identity components + drift detection".to_string(),
        contracts: vec![
            Contract {
                op: "wear".to_string(),
                description: "build a composite: copy base, overlay borrowed components; sources never mutated".to_string(),
                input_schema: serde_json::json!({
                    "type": "object",
                    "required": ["base", "borrows"],
                    "properties": {
                        "base": {"type": "object"},
                        "borrows": {"type": "array", "items": {"type": "object",
                            "required": ["source", "component"],
                            "properties": {
                                "source": {"type": "object"},
                                "component": {"type": "string", "description": "FACE|VOICE|WORDS|STYLE|HANDS|MIND"}
                            }}}
                    }
                }),
                mutation_class: None, // organelle-level ReadOnly
                required_capability: None,
            },
            Contract {
                op: "verify_link".to_string(),
                description: "drift detection: does the source still match the borrowed slots?".to_string(),
                input_schema: serde_json::json!({
                    "type": "object",
                    "required": ["link", "source"],
                    "properties": {
                        "link": {"type": "object"},
                        "source": {"type": "object"}
                    }
                }),
                mutation_class: None,
                required_capability: None,
            },
        ],
        authority: Authority {
            mutation_class: MutationClass::ReadOnly,
            declared_valence: Valence::Proven, // pure slot arithmetic, reproducible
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

pub struct Kronenberg {
    manifest: OrganelleManifest,
}

pub fn organelle() -> Arc<dyn Organelle> {
    Arc::new(Kronenberg { manifest: manifest() })
}

impl Organelle for Kronenberg {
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
            "wear" => {
                let base = parse_persona(
                    input.get("base").ok_or_else(|| OrganelleError::failed("missing required input: base"))?,
                    "base",
                )?;
                let borrows_in = input
                    .get("borrows")
                    .and_then(|v| v.as_array())
                    .ok_or_else(|| OrganelleError::failed("missing required input: borrows"))?;
                let mut owned: Vec<(Persona, ComponentType)> = Vec::with_capacity(borrows_in.len());
                for b in borrows_in {
                    let source = parse_persona(
                        b.get("source").ok_or_else(|| OrganelleError::failed("borrow missing source"))?,
                        "borrow.source",
                    )?;
                    let component = ComponentType::parse(
                        b.get("component").and_then(|v| v.as_str()).unwrap_or(""),
                    )
                    .ok_or_else(|| OrganelleError::failed("borrow has invalid component"))?;
                    owned.push((source, component));
                }
                let borrows: Vec<(&Persona, ComponentType)> =
                    owned.iter().map(|(s, c)| (s, *c)).collect();
                let composite = KronenbergEngine::wear(&base, &borrows);
                serde_json::to_value(&composite)
                    .map_err(|e| OrganelleError::failed(format!("serialize composite: {e}")))
            }
            "verify_link" => {
                let link: BorrowLink = serde_json::from_value(
                    input.get("link").cloned().ok_or_else(|| OrganelleError::failed("missing required input: link"))?,
                )
                .map_err(|e| OrganelleError::failed(format!("link malformed: {e}")))?;
                let source = parse_persona(
                    input.get("source").ok_or_else(|| OrganelleError::failed("missing required input: source"))?,
                    "source",
                )?;
                Ok(serde_json::json!({"ok": KronenbergEngine::verify_link(&link, &source)}))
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
        let txt = include_str!("../../organelles/percyphon-rs-kronenberg.manifest.json");
        serde_json::from_str(txt).expect("manifest JSON parses")
    }

    fn persona(seed: &str, index: u32) -> Value {
        let g = crate::engine::PersonaGenerator::new(seed, "test");
        serde_json::to_value(g.generate(index)).unwrap()
    }

    #[test]
    fn static_manifest_validates() {
        let v = manifest_json();
        let m = validate_manifest_json(&v).expect("static manifest must validate");
        assert_eq!(m.name, "percyphon-rs-kronenberg");
        assert_eq!(m.codon, "pq");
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
        let base = persona("base-seed", 1);
        let src = persona("src-seed", 2);

        let worn = host
            .call(
                &ctx,
                "pq",
                "wear",
                serde_json::json!({"base": base, "borrows": [{"source": src, "component": "FACE"}]}),
            )
            .expect("wear");
        let persona_out = worn.output.get("persona").expect("persona");
        let links = worn.output.get("links").and_then(|v| v.as_array()).expect("links");
        assert_eq!(links.len(), 1);
        assert_eq!(links[0].get("component_type").and_then(|v| v.as_str()), Some("FACE"));
        let cslots = persona_out.get("slots").and_then(|s| s.as_array()).unwrap();
        let sslots = src.get("slots").and_then(|s| s.as_array()).unwrap();
        assert_eq!(cslots[1], sslots[1]);
        assert_eq!(cslots[3], sslots[3]);

        let v = host
            .call(&ctx, "pq", "verify_link", serde_json::json!({"link": links[0], "source": src}))
            .expect("verify_link");
        assert_eq!(v.output.get("ok"), Some(&Value::Bool(true)));

        assert!(host
            .call(&ctx, "pq", "wear", serde_json::json!({"base": base, "borrows": [{"source": src, "component": "NOSE"}]}))
            .is_err());

        assert!(host.call(&ctx, "pq", "bogus", serde_json::json!({})).is_err());

        let n = host.verify_chain().expect("receipt chain must verify");
        assert!(n >= 5, "register + 4 calls = >=5 receipts, got {n}");
    }
}

