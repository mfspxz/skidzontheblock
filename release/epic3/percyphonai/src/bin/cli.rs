//! percyphon CLI — persona lifecycle from the shell.
//!
//! Usage: percyphon --store PATH --receipts PATH --seed SEED --env ENV <cmd> [args]
//! Commands:
//!   mint <index> [--wordlist PATH]     generate + persist persona
//!   mint-run <run_id>                  auto-mint for a run id (dispatch)
//!   hydrate <vuuid>                    hydrate (refuses archived)
//!   fingerprint <vuuid>                derive browser fingerprint
//!   wear <base_vuuid> <src_vuuid> <COMPONENT>   Kronenberg copy-on-borrow
//!   deprecate-slot <vuuid> <slot>       deprecate one slot (persists)
//!   set-state <vuuid> <state>          active|borrowed|deprecated|archived
//!   archive <vuuid> <reason...>         archive to Valhalla
//!   restore <vuuid> <version> <note...> explicit audited restore
//!   verify-receipts                    verify the receipt hash chain
//!   count                              persona count

use percyphon::*;
use std::process::ExitCode;

fn usage() -> &'static str {
    "usage: percyphon --store PATH --receipts PATH --seed SEED --env ENV <cmd> [args]"
}

struct Ctx {
    store: String,
    receipts: String,
    seed: String,
    env: String,
}

fn parse_global(args: &[String]) -> Result<(Ctx, Vec<String>), String> {
    let mut store = None;
    let mut receipts = None;
    let mut seed = None;
    let mut env = None;
    let mut rest: Vec<String> = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--store" => {
                i += 1;
                store = args.get(i).cloned();
            }
            "--receipts" => {
                i += 1;
                receipts = args.get(i).cloned();
            }
            "--seed" => {
                i += 1;
                seed = args.get(i).cloned();
            }
            "--env" => {
                i += 1;
                env = args.get(i).cloned();
            }
            _ => rest.push(args[i].clone()),
        }
        i += 1;
    }
    Ok((
        Ctx {
            store: store.ok_or("--store required")?,
            receipts: receipts.ok_or("--receipts required")?,
            seed: seed.ok_or("--seed required")?,
            env: env.unwrap_or_else(|| "prod".to_string()),
        },
        rest,
    ))
}

fn main() -> ExitCode {
    let argv: Vec<String> = std::env::args().skip(1).collect();
    let (ctx, rest) = match parse_global(&argv) {
        Ok(v) => v,
        Err(e) => {
            eprintln!("{e}\n{usage}", usage = usage());
            return ExitCode::from(2);
        }
    };
    if rest.is_empty() {
        eprintln!("{}", usage());
        return ExitCode::from(2);
    }
    match run(&ctx, &rest) {
        Ok(out) => {
            println!("{out}");
            ExitCode::SUCCESS
        }
        Err(e) => {
            eprintln!("error: {e}");
            ExitCode::from(1)
        }
    }
}

fn run(ctx: &Ctx, rest: &[String]) -> Result<String, String> {
    let store = PersonaStore::open(&ctx.store).map_err(|e| e.to_string())?;
    let mut receipts = ReceiptLog::open(&ctx.receipts).map_err(|e| e.to_string())?;
    let gen = PersonaGenerator::new(&ctx.seed, &ctx.env);

    match rest[0].as_str() {
        "mint" => {
            let index: u32 = rest.get(1).ok_or("mint <index>")?.parse().map_err(|_| "bad index")?;
            let mut g = gen;
            if let Some(wl) = rest.iter().position(|a| a == "--wordlist") {
                let path = rest.get(wl + 1).ok_or("--wordlist PATH")?;
                g = g.with_wordlist(wordlist::load_file(path));
            }
            let p = g.generate(index);
            let vuuid = p.vuuid.clone();
            store.persist(p, &Epigenome::all_active()).map_err(|e| e.to_string())?;
            let r = receipts.emit("mint", &vuuid, &format!("{{\"index\":{index}}}")).map_err(|e| e.to_string())?;
            Ok(format!("minted {vuuid} receipt={}", r.this_hash))
        }
        "mint-run" => {
            let run_id = rest.get(1).ok_or("mint-run <run_id>")?;
            let p = mint_for_run(&ctx.seed, &ctx.env, run_id, &store, &mut receipts)?;
            Ok(format!("run {run_id} -> {}", p.vuuid))
        }
        "hydrate" => {
            let vuuid = rest.get(1).ok_or("hydrate <vuuid>")?;
            let p = store.hydrate(vuuid).map_err(|e| e.to_string())?.ok_or("not found")?;
            receipts.emit("hydrate", vuuid, "{}").map_err(|e| e.to_string())?;
            Ok(serde_json::to_string_pretty(&p).map_err(|e| e.to_string())?)
        }
        "fingerprint" => {
            let vuuid = rest.get(1).ok_or("fingerprint <vuuid>")?;
            let p = store.hydrate(vuuid).map_err(|e| e.to_string())?.ok_or("not found")?;
            let f = Fingerprint::from_persona(&p);
            Ok(serde_json::to_string_pretty(&f).map_err(|e| e.to_string())?)
        }
        "wear" => {
            let (base_v, src_v, comp_s) = (
                rest.get(1).ok_or("wear <base> <src> <COMPONENT>")?,
                rest.get(2).ok_or("wear <base> <src> <COMPONENT>")?,
                rest.get(3).ok_or("wear <base> <src> <COMPONENT>")?,
            );
            let comp = ComponentType::parse(comp_s).ok_or("bad component: FACE|VOICE|WORDS|STYLE|HANDS|MIND")?;
            let base = store.hydrate(base_v).map_err(|e| e.to_string())?.ok_or("base not found")?;
            let src = store.hydrate(src_v).map_err(|e| e.to_string())?.ok_or("src not found")?;
            let c = KronenbergEngine::wear(&base, &[(&src, comp)]);
            receipts
                .emit("wear", &c.persona.vuuid, &format!("{{\"from\":\"{src_v}\",\"component\":\"{comp_s}\"}}"))
                .map_err(|e| e.to_string())?;
            Ok(serde_json::to_string_pretty(&c).map_err(|e| e.to_string())?)
        }
        "deprecate-slot" => {
            let vuuid = rest.get(1).ok_or("deprecate-slot <vuuid> <slot>")?;
            let slot: usize = rest.get(2).ok_or("deprecate-slot <vuuid> <slot>")?.parse().map_err(|_| "bad slot")?;
            store.deprecate_slot(vuuid, slot).map_err(|e| e.to_string())?;
            receipts.emit("deprecate_slot", vuuid, &format!("{{\"slot\":{slot}}}")).map_err(|e| e.to_string())?;
            Ok(format!("slot {slot} deprecated on {vuuid}"))
        }
        "set-state" => {
            let vuuid = rest.get(1).ok_or("set-state <vuuid> <state>")?;
            let st = match rest.get(2).map(|s| s.as_str()) {
                Some("active") => PersonaState::Active,
                Some("borrowed") => PersonaState::Borrowed,
                Some("deprecated") => PersonaState::Deprecated,
                Some("archived") => PersonaState::Archived,
                _ => return Err("state: active|borrowed|deprecated|archived".into()),
            };
            store.set_state(vuuid, st).map_err(|e| e.to_string())?;
            receipts.emit("set_state", vuuid, &format!("{{\"state\":\"{:?}\"}}", st)).map_err(|e| e.to_string())?;
            Ok(format!("{vuuid} -> {st:?}"))
        }
        "archive" => {
            let vuuid = rest.get(1).ok_or("archive <vuuid> <reason...>")?;
            let reason = rest[2..].join(" ");
            if reason.is_empty() {
                return Err("archive requires a reason".into());
            }
            store.archive(vuuid, &reason).map_err(|e| e.to_string())?;
            receipts.emit("archive", vuuid, &format!("{{\"reason\":{}}}", serde_json::to_string(&reason).unwrap())).map_err(|e| e.to_string())?;
            Ok(format!("{vuuid} archived to Valhalla"))
        }
        "restore" => {
            let vuuid = rest.get(1).ok_or("restore <vuuid> <version> <note...>")?;
            let version: u32 = rest.get(2).ok_or("restore <vuuid> <version> <note...>")?.parse().map_err(|_| "bad version")?;
            let note = rest[3..].join(" ");
            store.restore(vuuid, version, &note).map_err(|e| e.to_string())?;
            receipts.emit("restore", vuuid, &format!("{{\"version\":{version}}}")).map_err(|e| e.to_string())?;
            Ok(format!("{vuuid} restored from Valhalla v{version}"))
        }
        "verify-receipts" => {
            let n = receipts.verify_chain().map_err(|e| format!("CHAIN BROKEN: {e}"))?;
            Ok(format!("receipt chain OK: {n} receipts"))
        }
        "count" => Ok(format!("{}", store.len().map_err(|e| e.to_string())?)),
        other => Err(format!("unknown command: {other}\n{}", usage())),
    }
}
