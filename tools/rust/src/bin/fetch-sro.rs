//! fetch-sro — SRO + nightlife candidate fetch from OpenStreetMap.
//!
//! Rust port of `tools/fetch_sro.py` (Zack's order: all dev
//! tooling is Rust, no Python at runtime). Queries Overpass for
//! hotels / social facilities / named pubs & venues inside the
//! DTES core bbox, saves the raw response, and prints the sorted
//! candidate list plus FOUND / NOT FOUND lines for the ten
//! canonical corner targets.
//!
//! Usage: `fetch-sro [OUTPUT_PATH]`
//! Default output: `data/osm-sro-nightlife-raw.json` (the Python
//! script's hardcoded path). The optional argument exists so the
//! owner can smoke-test against a scratch file WITHOUT
//! overwriting the frozen extract; the Python took no arguments.
//!
//! HTTP: the estate's https-transport organelle
//! (`ref-https-transport`, org-026) in-process — it replaced the
//! `curl` subprocess this bin originally used (adoption proof for
//! GAP-01, 2026-11-22). POSTs the same form-encoded `data=<query>`
//! body urllib sent. Mirrors are tried in the Python's order —
//! overpass.kumi.systems, then overpass-api.de — and any failure
//! falls through to the next.
//! See tools/rust/PORT-NOTES-fetch-sro.md for parity notes.

use std::env;
use std::fs;
use std::path::PathBuf;
use std::process::exit;

use ref_https_transport::{HttpsRequest, Method};
use serde_json::Value;

/// Verbatim from fetch_sro.py.
const BBOX: &str = "(49.276,-123.112,49.2845,-123.075)";

/// Same User-Agent the Python sent.
const USER_AGENT: &str = "skidzontheblock-factory/1.0";

/// fetch_sro.py's mirror order.
const URLS: [&str; 2] = [
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass-api.de/api/interpreter",
];

/// urllib's timeout was 110s (per socket operation; the
/// transport's timeout is a whole-transfer cap, as curl's
/// --max-time was — see the port notes).
const TIMEOUT_MS: u64 = 110_000;

/// fetch_sro.py's `targets` list, in its order.
const TARGETS: [&str; 10] = [
    "Funky",
    "Metropole",
    "Lamplighter",
    "Greta",
    "Dugout",
    "Brandiz",
    "West Pub",
    "Carnegie",
    "The Local",
    "The 44",
];

/// Repo root: derived at compile time from CARGO_MANIFEST_DIR
/// (tools/rust -> parent -> parent), the same pattern the
/// sibling ports use. The Python hardcoded the absolute path;
/// in place, this resolves to the same file.
fn repo_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .and_then(|p| p.parent())
        .expect("tools/rust must live two levels below the repo root")
        .to_path_buf()
}

/// The Overpass query, byte-identical to the Python f-string
/// with BBOX interpolated at its four sites. No trailing
/// newline (the Python's triple-quoted string ends at `;`).
fn build_query() -> String {
    format!(
        r#"[out:json][timeout:60];
(
  nwr["tourism"~"hotel|guest_house|hostel"]{bbox};
  nwr["amenity"="social_facility"]{bbox};
  nwr["name"~"Funky|Metropole|Lamplighter|Greta|Dugout|Brandiz|West Pub|Carnegie|The Local",i]{bbox};
  way["building"]["name"~"Hotel",i]{bbox};
);
out center tags;"#,
        bbox = BBOX
    )
}

/// Python's urllib.parse.quote_plus with its default safe set:
/// ASCII letters, digits and `_.-~` pass through, space becomes
/// `+`, every other byte is %XX (uppercase hex, UTF-8).
fn quote_plus(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for &b in s.as_bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'_' | b'.' | b'-' | b'~' => {
                out.push(b as char)
            }
            b' ' => out.push('+'),
            _ => out.push_str(&format!("%{b:02X}")),
        }
    }
    out
}

/// POST the form body to one mirror via the https-transport
/// organelle; Ok(raw response bytes) or Err(a plain error string).
/// HTTP error statuses are an Err here — the `--fail` semantics the
/// curl version had, mirroring urllib raising on HTTP errors (the
/// transport itself returns statuses as data; this caller checks).
/// Redirects follow the transport default, mirroring `-L`.
fn fetch(url: &str, body: &str) -> Result<Vec<u8>, String> {
    let req = HttpsRequest::new(Method::Post, url)
        .header("User-Agent", USER_AGENT)
        .header("Content-Type", "application/x-www-form-urlencoded")
        .body(body.as_bytes().to_vec())
        .timeout_ms(TIMEOUT_MS)
        // Overpass replies for this bbox are well under 1 MiB in
        // practice; the cap exists so a pathological response is an
        // error, never a silently truncated parse.
        .max_bytes(64 * 1024 * 1024);
    let resp = ref_https_transport::send_blocking(&req).map_err(|e| e.to_string())?;
    if resp.truncated {
        return Err("response exceeded the 64 MiB cap".to_string());
    }
    if resp.status >= 400 {
        return Err(format!("HTTP {}", resp.status));
    }
    Ok(resp.body)
}

/// Python truthiness for JSON values: None / False / 0 / "" /
/// empty list / empty dict are falsy, everything else truthy.
fn py_truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().map(|f| f != 0.0).unwrap_or(false),
        Value::String(s) => !s.is_empty(),
        Value::Array(a) => !a.is_empty(),
        Value::Object(m) => !m.is_empty(),
    }
}

/// Python's str.isprintable(), approximated: ASCII space is
/// printable; control characters and the common Unicode
/// separator / format characters are not. OSM names in
/// practice are plain text, where this matches exactly.
fn is_py_printable(c: char) -> bool {
    if c == ' ' {
        return true;
    }
    if c.is_control() {
        return false;
    }
    !matches!(c,
        '\u{00a0}' | '\u{1680}' | '\u{2000}'..='\u{200f}' | '\u{2028}' | '\u{2029}'
        | '\u{202a}'..='\u{202e}' | '\u{205f}' | '\u{2060}'..='\u{2064}'
        | '\u{3000}' | '\u{feff}')
}

/// Python repr() of a string: single quotes unless the string
/// contains a single quote and no double quote; backslash, the
/// quote char and \n \r \t escaped; non-printables as \xXX /
/// \uXXXX / \UXXXXXXXX.
fn py_str_repr(s: &str) -> String {
    let quote = if s.contains('\'') && !s.contains('"') {
        '"'
    } else {
        '\''
    };
    let mut out = String::with_capacity(s.len() + 2);
    out.push(quote);
    for c in s.chars() {
        match c {
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if c == quote => {
                out.push('\\');
                out.push(c);
            }
            c if is_py_printable(c) => out.push(c),
            c => {
                let n = c as u32;
                if n < 0x100 {
                    out.push_str(&format!("\\x{n:02x}"));
                } else if n < 0x10000 {
                    out.push_str(&format!("\\u{n:04x}"));
                } else {
                    out.push_str(&format!("\\U{n:08x}"));
                }
            }
        }
    }
    out.push(quote);
    out
}

/// Python repr() of a JSON scalar, as it appears inside the
/// printed row tuples. Floats use Rust's Debug formatting,
/// which — like Python's repr — is shortest-round-trip and
/// keeps the trailing `.0` on integral values; that covers
/// every realistic lat/lon. Arrays/objects never occur in row
/// fields; they fall back to compact JSON.
fn py_repr(v: &Value) -> String {
    match v {
        Value::Null => "None".to_string(),
        Value::Bool(b) => {
            if *b {
                "True".to_string()
            } else {
                "False".to_string()
            }
        }
        Value::Number(n) => {
            if n.is_i64() || n.is_u64() {
                n.to_string()
            } else {
                format!("{:?}", n.as_f64().unwrap_or(0.0))
            }
        }
        Value::String(s) => py_str_repr(s),
        other => other.to_string(),
    }
}

/// One output row, mirroring the Python tuple
/// (name, kind, lat, lon, type, id). `name_key` is the
/// lowercased name Python sorted and substring-matched on.
struct Row {
    name: Value,
    kind: Value,
    lat: Option<Value>,
    lon: Option<Value>,
    typ: Value,
    id: Value,
    name_key: String,
}

/// Python's str() of the row tuple: `(a, b, c, d, e, f)` with
/// repr() of each field and None for missing lat/lon.
fn row_repr(r: &Row) -> String {
    let lat = r
        .lat
        .as_ref()
        .map(py_repr)
        .unwrap_or_else(|| "None".to_string());
    let lon = r
        .lon
        .as_ref()
        .map(py_repr)
        .unwrap_or_else(|| "None".to_string());
    format!(
        "({}, {}, {}, {}, {}, {})",
        py_repr(&r.name),
        py_repr(&r.kind),
        lat,
        lon,
        py_repr(&r.typ),
        py_repr(&r.id)
    )
}

fn main() {
    // Optional output-path argument (the one deliberate
    // addition to the Python's interface — see header). Extra
    // arguments are ignored, as the Python ignored argv.
    let out_path: PathBuf = env::args_os()
        .nth(1)
        .map(PathBuf::from)
        .unwrap_or_else(|| repo_root().join("data/osm-sro-nightlife-raw.json"));

    let body = format!("data={}", quote_plus(&build_query()));

    // Mirror loop: first success wins; if both fail, print
    // FETCH FAILED with the last error and exit 1, as Python.
    let mut last_err = String::new();
    let mut raw: Option<Vec<u8>> = None;
    for url in URLS {
        match fetch(url, &body) {
            Ok(bytes) => {
                raw = Some(bytes);
                break;
            }
            Err(e) => last_err = e,
        }
    }
    let raw = match raw {
        Some(r) => r,
        None => {
            println!("FETCH FAILED: {last_err}");
            exit(1);
        }
    };

    // The Python wrote the raw bytes BEFORE parsing; same
    // order here, so a malformed response still lands on disk.
    if let Err(e) = fs::write(&out_path, &raw) {
        eprintln!(
            "fetch-sro: cannot write {}: {e}",
            out_path.display()
        );
        exit(1);
    }
    let doc: Value = match serde_json::from_slice(&raw) {
        Ok(v) => v,
        Err(e) => {
            eprintln!("fetch-sro: response is not valid JSON: {e}");
            exit(1);
        }
    };

    let empty_obj = Value::Object(serde_json::Map::new());
    let elements = doc
        .get("elements")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();

    let mut rows: Vec<Row> = Vec::with_capacity(elements.len());
    for e in &elements {
        let tags = e.get("tags").unwrap_or(&empty_obj);
        // name: t.get("name", "(unnamed)") — the default
        // applies only when the key is absent.
        let name = tags
            .get("name")
            .cloned()
            .unwrap_or_else(|| Value::String("(unnamed)".to_string()));
        // kind: t.get("tourism") or t.get("amenity") or
        // t.get("building", "") — first truthy wins; the
        // building expression is the fallback even when falsy.
        let kind = [tags.get("tourism"), tags.get("amenity")]
            .into_iter()
            .flatten()
            .find(|v| py_truthy(v))
            .cloned()
            .unwrap_or_else(|| {
                tags.get("building")
                    .cloned()
                    .unwrap_or_else(|| Value::String(String::new()))
            });
        // center: e.get("center") or (the element's own
        // lat/lon if it has "lat", else {}).
        let center = e.get("center").filter(|c| py_truthy(c));
        let (lat, lon) = match center {
            Some(c) => (c.get("lat").cloned(), c.get("lon").cloned()),
            None if e.get("lat").is_some() => {
                (e.get("lat").cloned(), e.get("lon").cloned())
            }
            None => (None, None),
        };
        // type / id: e["type"], e["id"] — required keys; the
        // Python died with a KeyError traceback if absent.
        let typ = match e.get("type") {
            Some(v) => v.clone(),
            None => {
                eprintln!("fetch-sro: element without 'type'");
                exit(1);
            }
        };
        let id = match e.get("id") {
            Some(v) => v.clone(),
            None => {
                eprintln!("fetch-sro: element without 'id'");
                exit(1);
            }
        };
        // The sort/match key is the name lowercased; the
        // Python called .lower() on the raw tag value, which
        // crashes on a non-string — OSM names are strings.
        let name_key = match &name {
            Value::String(s) => s.to_lowercase(),
            _ => String::new(),
        };
        rows.push(Row {
            name,
            kind,
            lat,
            lon,
            typ,
            id,
            name_key,
        });
    }
    // Python's sort is stable; sort_by is stable too.
    rows.sort_by(|a, b| a.name_key.cmp(&b.name_key));

    println!("elements={}", rows.len());
    for t in TARGETS {
        let needle = t.to_lowercase();
        let hits: Vec<&Row> = rows
            .iter()
            .filter(|r| r.name_key.contains(&needle))
            .collect();
        if hits.is_empty() {
            println!("TARGET {t}: NOT FOUND in OSM");
        } else {
            println!("TARGET {t}: FOUND {}", hits.len());
        }
        for r in hits {
            // Python: print("   ", r) — the three-space string
            // plus print's separator space = four spaces.
            println!("    {}", row_repr(r));
        }
    }
    println!("--- all candidates ---");
    for r in &rows {
        println!("{}", row_repr(r));
    }
}
