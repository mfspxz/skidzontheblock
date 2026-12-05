//! percyphon-mcp — minimal stdio JSON-RPC tool server.
//!
//! Speaks a small JSON-RPC 2.0 subset over stdio (one request per line):
//!   {"jsonrpc":"2.0","id":1,"method":"tools/list"}
//!   {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"mint","arguments":{"index":3}}}
//! Tools: mint, mint_run, hydrate, fingerprint, wear, archive, verify_receipts.
//! Configure via env: PERCYPHON_STORE, PERCYPHON_RECEIPTS, PERCYPHON_SEED, PERCYPHON_ENV.

use percyphon::*;
use std::io::{BufRead, Write};

fn env_or(k: &str, d: &str) -> String {
    std::env::var(k).unwrap_or_else(|_| d.to_string())
}

fn err(id: &serde_json::Value, code: i32, msg: &str) -> String {
    serde_json::json!({"jsonrpc":"2.0","id":id,"error":{"code":code,"message":msg}}).to_string()
}

fn ok(id: &serde_json::Value, result: serde_json::Value) -> String {
    serde_json::json!({"jsonrpc":"2.0","id":id,"result":result}).to_string()
}

fn main() {
    let store_path = env_or("PERCYPHON_STORE", "/tmp/percyphon.redb");
    let receipts_path = env_or("PERCYPHON_RECEIPTS", "/tmp/percyphon-receipts.jsonl");
    let seed = env_or("PERCYPHON_SEED", "PERCYPHON_DEFAULT_SEED");
    let env_tag = env_or("PERCYPHON_ENV", "prod");

    let stdin = std::io::stdin();
    let mut stdout = std::io::stdout();

    for line in stdin.lock().lines() {
        let line = match line {
            Ok(l) => l,
            Err(_) => break,
        };
        if line.trim().is_empty() {
            continue;
        }
        let req: serde_json::Value = match serde_json::from_str(&line) {
            Ok(v) => v,
            Err(e) => {
                let _ = writeln!(stdout, "{}", err(&serde_json::Value::Null, -32700, &format!("parse: {e}")));
                continue;
            }
        };
        let id = req.get("id").cloned().unwrap_or(serde_json::Value::Null);
        let method = req.get("method").and_then(|m| m.as_str()).unwrap_or("");
        let resp = match method {
            "initialize" => ok(&id, serde_json::json!({"protocolVersion":"2024-11-05","serverInfo":{"name":"percyphon-mcp","version":"1.0.0"}})),
            "tools/list" => ok(&id, serde_json::json!({"tools":[
                {"name":"mint","description":"Generate and persist a persona by index","inputSchema":{"type":"object","properties":{"index":{"type":"integer"}},"required":["index"]}},
                {"name":"mint_run","description":"Auto-mint the persona for a run id (dispatch)","inputSchema":{"type":"object","properties":{"run_id":{"type":"string"}},"required":["run_id"]}},
                {"name":"hydrate","description":"Hydrate a persona (refuses archived)","inputSchema":{"type":"object","properties":{"vuuid":{"type":"string"}},"required":["vuuid"]}},
                {"name":"fingerprint","description":"Derive the browser fingerprint for a persona","inputSchema":{"type":"object","properties":{"vuuid":{"type":"string"}},"required":["vuuid"]}},
                {"name":"wear","description":"Kronenberg copy-on-borrow","inputSchema":{"type":"object","properties":{"base":{"type":"string"},"src":{"type":"string"},"component":{"type":"string"}},"required":["base","src","component"]}},
                {"name":"archive","description":"Archive a persona to Valhalla","inputSchema":{"type":"object","properties":{"vuuid":{"type":"string"},"reason":{"type":"string"}},"required":["vuuid","reason"]}},
                {"name":"verify_receipts","description":"Verify the receipt hash chain","inputSchema":{"type":"object","properties":{}}}
            ]})),
            "tools/call" => {
                let name = req.pointer("/params/name").and_then(|n| n.as_str()).unwrap_or("");
                let args = req.pointer("/params/arguments").cloned().unwrap_or(serde_json::json!({}));
                match call_tool(name, &args, &store_path, &receipts_path, &seed, &env_tag) {
                    Ok(v) => ok(&id, serde_json::json!({"content":[{"type":"text","text":v}]})),
                    Err(e) => err(&id, -32000, &e),
                }
            }
            _ => err(&id, -32601, &format!("unknown method: {method}")),
        };
        let _ = writeln!(stdout, "{resp}");
        let _ = stdout.flush();
    }
}

fn call_tool(
    name: &str,
    args: &serde_json::Value,
    store_path: &str,
    receipts_path: &str,
    seed: &str,
    env_tag: &str,
) -> Result<String, String> {
    let store = PersonaStore::open(store_path).map_err(|e| e.to_string())?;
    let mut receipts = ReceiptLog::open(receipts_path).map_err(|e| e.to_string())?;
    let gen = PersonaGenerator::new(seed, env_tag);
    let s = |k: &str| args.get(k).and_then(|v| v.as_str()).unwrap_or("").to_string();

    match name {
        "mint" => {
            let index = args.get("index").and_then(|v| v.as_u64()).ok_or("index required")? as u32;
            let p = gen.generate(index);
            let vuuid = p.vuuid.clone();
            store.persist(p, &Epigenome::all_active()).map_err(|e| e.to_string())?;
            receipts.emit("mint", &vuuid, &format!("{{\"index\":{index}}}")).map_err(|e| e.to_string())?;
            Ok(serde_json::to_string(&serde_json::json!({"vuuid": vuuid})).unwrap())
        }
        "mint_run" => {
            let run_id = s("run_id");
            if run_id.is_empty() { return Err("run_id required".into()); }
            let p = mint_for_run(seed, env_tag, &run_id, &store, &mut receipts)?;
            Ok(serde_json::to_string(&serde_json::json!({"vuuid": p.vuuid, "anchor": p.anchor})).unwrap())
        }
        "hydrate" => {
            let vuuid = s("vuuid");
            let p = store.hydrate(&vuuid).map_err(|e| e.to_string())?.ok_or("not found")?;
            receipts.emit("hydrate", &vuuid, "{}").map_err(|e| e.to_string())?;
            Ok(serde_json::to_string(&p).map_err(|e| e.to_string())?)
        }
        "fingerprint" => {
            let vuuid = s("vuuid");
            let p = store.hydrate(&vuuid).map_err(|e| e.to_string())?.ok_or("not found")?;
            Ok(serde_json::to_string(&Fingerprint::from_persona(&p)).map_err(|e| e.to_string())?)
        }
        "wear" => {
            let (base_v, src_v, comp_s) = (s("base"), s("src"), s("component"));
            let comp = ComponentType::parse(&comp_s).ok_or("bad component")?;
            let base = store.hydrate(&base_v).map_err(|e| e.to_string())?.ok_or("base not found")?;
            let src = store.hydrate(&src_v).map_err(|e| e.to_string())?.ok_or("src not found")?;
            let c = KronenbergEngine::wear(&base, &[(&src, comp)]);
            Ok(serde_json::to_string(&c).map_err(|e| e.to_string())?)
        }
        "archive" => {
            let (vuuid, reason) = (s("vuuid"), s("reason"));
            if reason.is_empty() { return Err("reason required".into()); }
            store.archive(&vuuid, &reason).map_err(|e| e.to_string())?;
            Ok(format!("{{\"archived\":\"{vuuid}\"}}"))
        }
        "verify_receipts" => {
            let n = receipts.verify_chain().map_err(|e| format!("CHAIN BROKEN: {e}"))?;
            Ok(format!("{{\"ok\":true,\"receipts\":{n}}}"))
        }
        _ => Err(format!("unknown tool: {name}")),
    }
}
