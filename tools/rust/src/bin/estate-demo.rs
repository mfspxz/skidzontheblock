//! Estate dogfood demo for SkidZ on the Block — Rust port.
//!
//! Port of `tools/estate-demo/estate_demo.py` (see
//! `tools/rust/PORT-NOTES-estate-demo.md` for parity notes).
//! Proves the same three Lucidota estate integrations against the
//! real game repo:
//!
//! 1. proof-ledger wsign — sign a game content file
//!    (production-package chunk-1) with `pl wsign` and verify it.
//! 2. Noter-style signed federation envelope — build a JSON
//!    envelope (content hash, author key id, version vector,
//!    timestamp) for a sample newspaper issue, sign the envelope
//!    with wsign, and validate hash / version vector / timestamp /
//!    signature inside this program.
//! 3. ai-router — one POST /v1/chat/completions call (via curl)
//!    for a one-line NPC barker line; raw response saved verbatim.
//!
//! Every step records what ACTUALLY happened (real command output,
//! real model name returned, failures stated plainly) into
//! `tools/estate-demo/RESULTS.md`, in the same format as the
//! Python. Exit code 0 only if all three steps pass.

use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, ExitCode, Stdio};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

// ------------------------------------------------------------------
// Constants (mirroring the Python module)

const STEP1: &str = "1. proof-ledger wsign sign + verify (game content file)";
const STEP2: &str = "2. Noter-style signed federation envelope (sample newspaper issue)";
const STEP3: &str = "3. ai-router chat completion (one-line NPC barker line)";

const SAMPLE_PAPER: &str = "THE CUTE CITY RAG";
const SAMPLE_HEADLINE: &str =
    "OWL DRUGS STILL 26 METRES FROM THE CORNER, STILL JUDGING YOU";
const SAMPLE_STORIES: [&str; 3] = [
    "Merch block blankets restocked; alley east of Main reports record foot traffic.",
    "Cop pigs seen patrolling in full glam. Nobody is fooled. Everybody is impressed.",
    "Local man trades three bikes for one bike. Economists baffled, block approves.",
];

const ROUTER_URL: &str = "https://ai-router.cutecity.workers.dev/v1/chat/completions";
const ROUTER_MODEL: &str = "nim/google/gemma-4-31b-it";
const ROUTER_UA: &str = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 \
                         (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
const BARKER_PROMPT: &str = "Write ONE line of dialogue (max 15 words) for a \
    street-market barker NPC in a pixel-art game set at Main & Hastings, \
    Vancouver: loud, funny, rude-but-charming, trying to sell a \
    questionable bike. Reply with only the line.";

// ------------------------------------------------------------------
// sha256 (sha2 crate — full dependency closure is in the local
// cargo registry cache, so this resolves offline)

fn sha256_hex(data: &[u8]) -> String {
    use sha2::Digest;
    let mut h = sha2::Sha256::new();
    h.update(data);
    let digest = h.finalize();
    let mut s = String::with_capacity(64);
    for b in digest.iter() {
        s.push_str(&format!("{b:02x}"));
    }
    s
}

// ------------------------------------------------------------------
// UTC time (std has no calendar formatting; civil-from-days after
// Howard Hinnant's algorithm)

fn civil_from_days(z: i64) -> (i64, i64, i64) {
    let z = z + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = z - era * 146_097; // [0, 146096]
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146_096) / 365; // [0, 399]
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100); // [0, 365]
    let mp = (5 * doy + 2) / 153; // [0, 11]
    let d = doy - (153 * mp + 2) / 5 + 1; // [1, 31]
    let m = if mp < 10 { mp + 3 } else { mp - 9 }; // [1, 12]
    (if m <= 2 { y + 1 } else { y }, m, d)
}

fn now_iso() -> String {
    let secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0);
    let days = secs.div_euclid(86_400);
    let rem = secs.rem_euclid(86_400);
    let (y, m, d) = civil_from_days(days);
    format!(
        "{y:04}-{m:02}-{d:02}T{:02}:{:02}:{:02}Z",
        rem / 3600,
        (rem % 3600) / 60,
        rem % 60
    )
}

fn days_in_month(y: i64, m: i64) -> i64 {
    match m {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 => {
            if (y % 4 == 0 && y % 100 != 0) || y % 400 == 0 {
                29
            } else {
                28
            }
        }
        _ => 0,
    }
}

/// Mirror of the Python validation: `datetime.strptime(ts,
/// "%Y-%m-%dT%H:%M:%SZ")` must succeed (the datetime constructor
/// rejects out-of-range fields, so ranges are checked here,
/// including the day-of-month for the specific month/year).
fn valid_timestamp(s: &str) -> bool {
    let b = s.as_bytes();
    if b.len() != 20 {
        return false;
    }
    if b[4] != b'-' || b[7] != b'-' || b[10] != b'T' || b[13] != b':' || b[16] != b':' || b[19] != b'Z'
    {
        return false;
    }
    let num = |from: usize, len: usize| -> Option<i64> {
        let mut v: i64 = 0;
        for i in from..from + len {
            let c = b[i];
            if !c.is_ascii_digit() {
                return None;
            }
            v = v * 10 + (c - b'0') as i64;
        }
        Some(v)
    };
    let (y, mo, d, h, mi, sec) = match (
        num(0, 4),
        num(5, 2),
        num(8, 2),
        num(11, 2),
        num(14, 2),
        num(17, 2),
    ) {
        (Some(a), Some(b), Some(c), Some(d), Some(e), Some(f)) => (a, b, c, d, e, f),
        _ => return false,
    };
    if !(1..=9999).contains(&y) || !(1..=12).contains(&mo) {
        return false;
    }
    if d < 1 || d > days_in_month(y, mo) {
        return false;
    }
    h <= 23 && mi <= 59 && sec <= 59
}

// ------------------------------------------------------------------
// Minimal ordered JSON (std has none). Object key order is
// preserved (insertion order), because Python dicts preserve it
// and both the envelope file format and the RESULTS.md version-
// vector line depend on it. Numbers keep their raw lexeme.

#[derive(Clone, Debug)]
enum Json {
    Null,
    Bool(bool),
    Num(String),
    Str(String),
    Arr(Vec<Json>),
    Obj(Vec<(String, Json)>),
}

impl Json {
    fn get(&self, key: &str) -> Option<&Json> {
        match self {
            Json::Obj(pairs) => pairs
                .iter()
                .find(|(k, _)| k.as_str() == key)
                .map(|(_, v)| v),
            _ => None,
        }
    }
    fn as_str(&self) -> Option<&str> {
        match self {
            Json::Str(s) => Some(s),
            _ => None,
        }
    }
}

struct JsonParser<'a> {
    bytes: &'a [u8],
    pos: usize,
}

impl<'a> JsonParser<'a> {
    fn new(s: &'a str) -> Self {
        JsonParser {
            bytes: s.as_bytes(),
            pos: 0,
        }
    }

    fn parse(&mut self) -> Result<Json, String> {
        self.skip_ws();
        let v = self.value()?;
        self.skip_ws();
        if self.pos != self.bytes.len() {
            return Err(format!("trailing data at byte {}", self.pos));
        }
        Ok(v)
    }

    fn skip_ws(&mut self) {
        while self.pos < self.bytes.len()
            && matches!(self.bytes[self.pos], b' ' | b'\t' | b'\n' | b'\r')
        {
            self.pos += 1;
        }
    }

    fn peek(&self) -> Option<u8> {
        self.bytes.get(self.pos).copied()
    }

    fn value(&mut self) -> Result<Json, String> {
        self.skip_ws();
        match self.peek() {
            Some(b'{') => {
                self.pos += 1;
                let mut pairs: Vec<(String, Json)> = Vec::new();
                self.skip_ws();
                if self.peek() == Some(b'}') {
                    self.pos += 1;
                    return Ok(Json::Obj(pairs));
                }
                loop {
                    self.skip_ws();
                    let key = self.string()?;
                    self.skip_ws();
                    if self.peek() != Some(b':') {
                        return Err(format!("expected ':' at byte {}", self.pos));
                    }
                    self.pos += 1;
                    let val = self.value()?;
                    // Python json.loads: a later duplicate key
                    // replaces the earlier value.
                    if let Some(slot) = pairs.iter_mut().find(|(k, _)| k.as_str() == key) {
                        slot.1 = val;
                    } else {
                        pairs.push((key, val));
                    }
                    self.skip_ws();
                    match self.peek() {
                        Some(b',') => {
                            self.pos += 1;
                        }
                        Some(b'}') => {
                            self.pos += 1;
                            return Ok(Json::Obj(pairs));
                        }
                        _ => return Err(format!("expected ',' or '}}' at byte {}", self.pos)),
                    }
                }
            }
            Some(b'[') => {
                self.pos += 1;
                let mut items: Vec<Json> = Vec::new();
                self.skip_ws();
                if self.peek() == Some(b']') {
                    self.pos += 1;
                    return Ok(Json::Arr(items));
                }
                loop {
                    let val = self.value()?;
                    items.push(val);
                    self.skip_ws();
                    match self.peek() {
                        Some(b',') => {
                            self.pos += 1;
                        }
                        Some(b']') => {
                            self.pos += 1;
                            return Ok(Json::Arr(items));
                        }
                        _ => return Err(format!("expected ',' or ']' at byte {}", self.pos)),
                    }
                }
            }
            Some(b'"') => Ok(Json::Str(self.string()?)),
            Some(b't') => {
                self.lit("true")?;
                Ok(Json::Bool(true))
            }
            Some(b'f') => {
                self.lit("false")?;
                Ok(Json::Bool(false))
            }
            Some(b'n') => {
                self.lit("null")?;
                Ok(Json::Null)
            }
            Some(c) if c == b'-' || c.is_ascii_digit() => self.number(),
            _ => Err(format!("unexpected character at byte {}", self.pos)),
        }
    }

    fn lit(&mut self, s: &str) -> Result<(), String> {
        if self.bytes.len() - self.pos >= s.len()
            && &self.bytes[self.pos..self.pos + s.len()] == s.as_bytes()
        {
            self.pos += s.len();
            Ok(())
        } else {
            Err(format!("invalid literal at byte {}", self.pos))
        }
    }

    fn number(&mut self) -> Result<Json, String> {
        let start = self.pos;
        if self.peek() == Some(b'-') {
            self.pos += 1;
        }
        while let Some(c) = self.peek() {
            if c.is_ascii_digit() || matches!(c, b'.' | b'e' | b'E' | b'+' | b'-') {
                self.pos += 1;
            } else {
                break;
            }
        }
        if self.pos == start {
            return Err(format!("invalid number at byte {start}"));
        }
        Ok(Json::Num(
            String::from_utf8_lossy(&self.bytes[start..self.pos]).into_owned(),
        ))
    }

    fn hex4(&mut self) -> Result<u32, String> {
        if self.pos + 4 > self.bytes.len() {
            return Err("truncated \\u escape".to_string());
        }
        let s = std::str::from_utf8(&self.bytes[self.pos..self.pos + 4])
            .map_err(|_| "bad \\u escape".to_string())?;
        let v = u32::from_str_radix(s, 16).map_err(|_| "bad \\u escape".to_string())?;
        self.pos += 4;
        Ok(v)
    }

    fn string(&mut self) -> Result<String, String> {
        if self.peek() != Some(b'"') {
            return Err(format!("expected string at byte {}", self.pos));
        }
        self.pos += 1;
        let mut out = String::new();
        loop {
            let c = self
                .peek()
                .ok_or_else(|| "unterminated string".to_string())?;
            self.pos += 1;
            match c {
                b'"' => return Ok(out),
                b'\\' => {
                    let e = self
                        .peek()
                        .ok_or_else(|| "unterminated escape".to_string())?;
                    self.pos += 1;
                    match e {
                        b'"' => out.push('"'),
                        b'\\' => out.push('\\'),
                        b'/' => out.push('/'),
                        b'b' => out.push('\u{0008}'),
                        b'f' => out.push('\u{000C}'),
                        b'n' => out.push('\n'),
                        b'r' => out.push('\r'),
                        b't' => out.push('\t'),
                        b'u' => {
                            let h = self.hex4()?;
                            if (0xD800..0xDC00).contains(&h) {
                                // High surrogate: expect a low one.
                                if self.peek() == Some(b'\\')
                                    && self.bytes.get(self.pos + 1) == Some(&b'u')
                                {
                                    self.pos += 2;
                                    let l = self.hex4()?;
                                    let cp =
                                        0x1_0000 + ((h - 0xD800) << 10) + (l.wrapping_sub(0xDC00));
                                    out.push(char::from_u32(cp).unwrap_or('\u{FFFD}'));
                                } else {
                                    out.push('\u{FFFD}');
                                }
                            } else if (0xDC00..0xE000).contains(&h) {
                                out.push('\u{FFFD}');
                            } else {
                                out.push(char::from_u32(h).unwrap_or('\u{FFFD}'));
                            }
                        }
                        _ => return Err(format!("bad escape at byte {}", self.pos)),
                    }
                }
                _ => {
                    // Raw byte: start of a (possibly multi-byte)
                    // UTF-8 sequence; consume it whole.
                    let mut buf = vec![c];
                    let need = if c >= 0xF0 {
                        3
                    } else if c >= 0xE0 {
                        2
                    } else if c >= 0xC0 {
                        1
                    } else {
                        0
                    };
                    for _ in 0..need {
                        let nb = self
                            .peek()
                            .ok_or_else(|| "truncated utf-8 in string".to_string())?;
                        buf.push(nb);
                        self.pos += 1;
                    }
                    out.push_str(&String::from_utf8_lossy(&buf));
                }
            }
        }
    }
}

// ------------------------------------------------------------------
// Python json.dumps-compatible writers.
//
// Python semantics reproduced here (verified against the Python
// demo's own outputs — see PORT-NOTES-estate-demo.md):
//   * string escaping = ensure_ascii: `"` and `\` backslash-escaped,
//     \n \r \t \b \f named, other control chars \u00xx, and EVERY
//     char outside 0x20..=0x7E as \uXXXX (surrogate pairs above
//     U+FFFF), lowercase hex.
//   * compact-with-spaces form (dumps default): item separator
//     ", ", key separator ": ".
//   * canonical form (the content hash): same as above plus keys
//     sorted — Python sort_keys=True sorts by code point; UTF-8
//     byte order is the same order, so str Ord matches.
//   * pretty form (dumps(indent=2)): 2-space indent per level,
//     ": " after keys, items on their own lines, empty containers
//     as {} / [], insertion order preserved.

fn escape_json_string(s: &str, out: &mut String) {
    out.push('"');
    for ch in s.chars() {
        let n = ch as u32;
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            '\u{0008}' => out.push_str("\\b"),
            '\u{000C}' => out.push_str("\\f"),
            _ if (0x20..=0x7E).contains(&n) => out.push(ch),
            _ if n <= 0xFFFF => out.push_str(&format!("\\u{n:04x}")),
            _ => {
                let v = n - 0x1_0000;
                out.push_str(&format!(
                    "\\u{:04x}\\u{:04x}",
                    0xD800 + (v >> 10),
                    0xDC00 + (v & 0x3FF)
                ));
            }
        }
    }
    out.push('"');
}

fn dump_scalar(v: &Json, out: &mut String) {
    match v {
        Json::Null => out.push_str("null"),
        Json::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        Json::Num(n) => out.push_str(n),
        Json::Str(s) => escape_json_string(s, out),
        _ => unreachable!("dump_scalar called on a container"),
    }
}

/// dumps() with default separators; `sort_keys` toggles the
/// canonical (hash) form.
fn dump_spaced(v: &Json, out: &mut String, sort_keys: bool) {
    match v {
        Json::Arr(items) => {
            out.push('[');
            for (i, it) in items.iter().enumerate() {
                if i > 0 {
                    out.push_str(", ");
                }
                dump_spaced(it, out, sort_keys);
            }
            out.push(']');
        }
        Json::Obj(pairs) => {
            let mut refs: Vec<&(String, Json)> = pairs.iter().collect();
            if sort_keys {
                refs.sort_by(|a, b| a.0.cmp(&b.0));
            }
            out.push('{');
            for (i, (k, val)) in refs.iter().enumerate() {
                if i > 0 {
                    out.push_str(", ");
                }
                escape_json_string(k, out);
                out.push_str(": ");
                dump_spaced(val, out, sort_keys);
            }
            out.push('}');
        }
        scalar => dump_scalar(scalar, out),
    }
}

/// dumps(indent=2), insertion order preserved.
fn dump_pretty(v: &Json, level: usize, out: &mut String) {
    match v {
        Json::Arr(items) if !items.is_empty() => {
            out.push_str("[\n");
            let pad = "  ".repeat(level + 1);
            for (i, it) in items.iter().enumerate() {
                out.push_str(&pad);
                dump_pretty(it, level + 1, out);
                if i + 1 < items.len() {
                    out.push(',');
                }
                out.push('\n');
            }
            out.push_str(&"  ".repeat(level));
            out.push(']');
        }
        Json::Obj(pairs) if !pairs.is_empty() => {
            out.push_str("{\n");
            let pad = "  ".repeat(level + 1);
            for (i, (k, val)) in pairs.iter().enumerate() {
                out.push_str(&pad);
                escape_json_string(k, out);
                out.push_str(": ");
                dump_pretty(val, level + 1, out);
                if i + 1 < pairs.len() {
                    out.push(',');
                }
                out.push('\n');
            }
            out.push_str(&"  ".repeat(level));
            out.push('}');
        }
        Json::Arr(_) => out.push_str("[]"),
        Json::Obj(_) => out.push_str("{}"),
        scalar => dump_scalar(scalar, out),
    }
}

// ------------------------------------------------------------------
// Subprocess running with a timeout (std has no subprocess
// timeout; poll try_wait and kill on expiry, like the Python's
// subprocess.run(timeout=...)). Reader threads drain the pipes so
// a chatty child cannot deadlock on a full pipe buffer.

fn run_capture(
    prog: &Path,
    args: &[String],
    timeout_secs: u64,
) -> Result<(i32, String, String), String> {
    use std::io::Read;
    let mut child = Command::new(prog)
        .args(args)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| format!("OSError: {e}"))?;
    let mut out_pipe = child.stdout.take();
    let t_out = std::thread::spawn(move || {
        let mut buf: Vec<u8> = Vec::new();
        if let Some(mut p) = out_pipe {
            let _ = p.read_to_end(&mut buf);
        }
        buf
    });
    let mut err_pipe = child.stderr.take();
    let t_err = std::thread::spawn(move || {
        let mut buf: Vec<u8> = Vec::new();
        if let Some(mut p) = err_pipe {
            let _ = p.read_to_end(&mut buf);
        }
        buf
    });
    let start = Instant::now();
    let status = loop {
        match child.try_wait() {
            Ok(Some(s)) => break s,
            Ok(None) => {
                if start.elapsed() >= Duration::from_secs(timeout_secs) {
                    let _ = child.kill();
                    let _ = child.wait();
                    return Err(format!(
                        "TimeoutExpired: command timed out after {timeout_secs} seconds"
                    ));
                }
                std::thread::sleep(Duration::from_millis(25));
            }
            Err(e) => return Err(format!("OSError: {e}")),
        }
    };
    let out_bytes = t_out.join().unwrap_or_default();
    let err_bytes = t_err.join().unwrap_or_default();
    Ok((
        status.code().unwrap_or(-1),
        String::from_utf8_lossy(&out_bytes).into_owned(),
        String::from_utf8_lossy(&err_bytes).into_owned(),
    ))
}

/// The Python `run()`: returns (rc, stdout + stderr).
fn run_merged(prog: &Path, args: &[String], timeout_secs: u64) -> Result<(i32, String), String> {
    let (rc, out, err) = run_capture(prog, args, timeout_secs)?;
    let mut combined = out;
    combined.push_str(&err);
    Ok((rc, combined))
}

// ------------------------------------------------------------------
// Small helpers mirroring the Python

fn py_bool(b: bool) -> &'static str {
    if b {
        "True"
    } else {
        "False"
    }
}

fn last_line(out: &str) -> String {
    let t = out.trim();
    if t.is_empty() {
        "(no output)".to_string()
    } else {
        t.lines().last().unwrap_or("(no output)").to_string()
    }
}

/// Python: re.search(r"key_id=([0-9a-f]+)", out)
fn extract_key_id(out: &str) -> Option<String> {
    let idx = out.find("key_id=")? + "key_id=".len();
    let id: String = out[idx..]
        .chars()
        .take_while(|c| c.is_ascii_digit() || ('a'..='f').contains(c))
        .collect();
    if id.is_empty() {
        None
    } else {
        Some(id)
    }
}

fn record(
    results: &mut Vec<(String, bool, Vec<String>)>,
    overall: &mut bool,
    step: &str,
    ok: bool,
    lines: Vec<String>,
) {
    *overall = *overall && ok;
    println!("[{}] {step}", if ok { "PASS" } else { "FAIL" });
    for ln in &lines {
        println!("       {ln}");
    }
    results.push((step.to_string(), ok, lines));
}

// ------------------------------------------------------------------
// The sample issue (same content as the Python SAMPLE_ISSUE, keys
// in the Python dict's insertion order)

fn sample_issue() -> Json {
    Json::Obj(vec![
        ("paper".to_string(), Json::Str(SAMPLE_PAPER.to_string())),
        ("issue".to_string(), Json::Num("1".to_string())),
        (
            "headline".to_string(),
            Json::Str(SAMPLE_HEADLINE.to_string()),
        ),
        (
            "stories".to_string(),
            Json::Arr(
                SAMPLE_STORIES
                    .iter()
                    .map(|s| Json::Str(s.to_string()))
                    .collect(),
            ),
        ),
        (
            "publisher".to_string(),
            Json::Str("skidZontheblock".to_string()),
        ),
    ])
}

// ------------------------------------------------------------------
// Step 1 — proof-ledger wsign sign + verify

fn step1(pl: &Path, target: &Path) -> (bool, Vec<String>, Option<String>) {
    if !target.exists() {
        return (
            false,
            vec![format!(
                "EXCEPTION: FileNotFoundError: target missing: {}",
                target.display()
            )],
            None,
        );
    }
    let bytes = match fs::read(target) {
        Ok(b) => b,
        Err(e) => {
            return (
                false,
                vec![format!("EXCEPTION: OSError: {e}")],
                None,
            )
        }
    };
    let size = bytes.len();
    let digest = sha256_hex(&bytes);
    let args: Vec<String> = vec![
        "wsign".to_string(),
        "op=sign".to_string(),
        format!("file={}", target.display()),
        "desc=estate-demo: sign production-package chunk-1".to_string(),
    ];
    let (rc, out) = match run_merged(pl, &args, 120) {
        Ok(v) => v,
        Err(e) => return (false, vec![format!("EXCEPTION: {e}")], None),
    };
    let sign_line = last_line(&out);
    let key_id = extract_key_id(&out);
    if rc != 0 || !out.contains("sign OK") {
        return (false, vec![format!("sign rc={rc}"), sign_line], key_id);
    }
    let vargs: Vec<String> = vec![
        "wsign".to_string(),
        "op=verify".to_string(),
        format!("file={}", target.display()),
    ];
    let (rc2, out2) = match run_merged(pl, &vargs, 120) {
        Ok(v) => v,
        Err(e) => return (false, vec![format!("EXCEPTION: {e}")], key_id),
    };
    let verify_line = last_line(&out2);
    let ok = rc2 == 0 && out2.contains("verify OK");
    let key_disp = key_id.clone().unwrap_or_else(|| "None".to_string());
    (
        ok,
        vec![
            format!("file: docs/production-package/chunk-1.md ({size} bytes)"),
            format!("sha256: {digest}"),
            format!("sign: {sign_line}"),
            format!("verify rc={rc2}: {verify_line}"),
            format!("author key id captured for step 2: {key_disp}"),
        ],
        key_id,
    )
}

// ------------------------------------------------------------------
// Step 2 — Noter-style signed federation envelope

fn is_nonneg_int(v: &Json) -> bool {
    match v {
        Json::Num(n) => {
            let digits = n.strip_prefix('-').unwrap_or(n);
            !digits.is_empty()
                && digits.chars().all(|c| c.is_ascii_digit())
                && n.parse::<i64>().map(|x| x >= 0).unwrap_or(false)
        }
        _ => false,
    }
}

fn step2(pl: &Path, here: &Path, key_id: &Option<String>) -> (bool, Vec<String>) {
    match step2_inner(pl, here, key_id) {
        Ok(v) => v,
        Err(line) => (false, vec![line]),
    }
}

fn step2_inner(
    pl: &Path,
    here: &Path,
    key_id: &Option<String>,
) -> Result<(bool, Vec<String>), String> {
    let envelope_path = here.join("sample-issue-envelope.json");
    let content = sample_issue();
    let mut canon = String::new();
    dump_spaced(&content, &mut canon, true);
    let content_hash = sha256_hex(canon.as_bytes());
    let author_key_id = key_id
        .clone()
        .unwrap_or_else(|| "unknown (step 1 did not yield a key id)".to_string());
    let vv = Json::Obj(vec![
        ("lucidota".to_string(), Json::Num("1".to_string())),
        (
            "skidzontheblock-press".to_string(),
            Json::Num("1".to_string()),
        ),
    ]);
    let envelope = Json::Obj(vec![
        (
            "envelope".to_string(),
            Json::Str("noter-federation/1".to_string()),
        ),
        (
            "kind".to_string(),
            Json::Str("newspaper-issue".to_string()),
        ),
        (
            "content_hash_alg".to_string(),
            Json::Str("sha256".to_string()),
        ),
        (
            "content_hash".to_string(),
            Json::Str(content_hash.clone()),
        ),
        ("author_key_id".to_string(), Json::Str(author_key_id)),
        (
            "author".to_string(),
            Json::Str("lucidota/skidzontheblock".to_string()),
        ),
        ("version_vector".to_string(), vv),
        ("timestamp".to_string(), Json::Str(now_iso())),
        ("content".to_string(), content),
    ]);
    let mut pretty = String::new();
    dump_pretty(&envelope, 0, &mut pretty);
    pretty.push('\n');
    fs::write(&envelope_path, &pretty).map_err(|e| format!("EXCEPTION: OSError: {e}"))?;

    // Validate: re-read from disk, recompute hash, check vv +
    // timestamp (same as the Python).
    let text = fs::read_to_string(&envelope_path).map_err(|e| format!("EXCEPTION: OSError: {e}"))?;
    let loaded = JsonParser::new(&text)
        .parse()
        .map_err(|e| format!("EXCEPTION: JSONDecodeError: {e}"))?;
    let loaded_content = loaded
        .get("content")
        .ok_or_else(|| "EXCEPTION: KeyError: 'content'".to_string())?;
    let mut recanon = String::new();
    dump_spaced(loaded_content, &mut recanon, true);
    let recomputed = sha256_hex(recanon.as_bytes());
    let loaded_hash = loaded
        .get("content_hash")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let hash_ok = recomputed == loaded_hash;
    let loaded_vv = loaded.get("version_vector").cloned().unwrap_or(Json::Null);
    let vv_ok = match &loaded_vv {
        Json::Obj(pairs) => pairs.iter().all(|(_, v)| is_nonneg_int(v)),
        _ => false,
    };
    let loaded_ts = loaded
        .get("timestamp")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_string();
    let ts_ok = valid_timestamp(&loaded_ts);
    let loaded_author = loaded
        .get("author_key_id")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_string();

    // Sign the envelope itself with the estate key, then verify.
    let sargs: Vec<String> = vec![
        "wsign".to_string(),
        "op=sign".to_string(),
        format!("file={}", envelope_path.display()),
        "desc=estate-demo: federation envelope for sample RAG issue 1".to_string(),
    ];
    let (rc, out) = run_merged(pl, &sargs, 120).map_err(|e| format!("EXCEPTION: {e}"))?;
    let mut sig_ok = rc == 0 && out.contains("sign OK");
    let vargs: Vec<String> = vec![
        "wsign".to_string(),
        "op=verify".to_string(),
        format!("file={}", envelope_path.display()),
    ];
    let (rc2, out2) = run_merged(pl, &vargs, 120).map_err(|e| format!("EXCEPTION: {e}"))?;
    sig_ok = sig_ok && rc2 == 0 && out2.contains("verify OK");

    let ok = hash_ok && vv_ok && ts_ok && sig_ok;
    let mut vv_dump = String::new();
    dump_spaced(&loaded_vv, &mut vv_dump, false);
    Ok((
        ok,
        vec![
            "envelope file: tools/estate-demo/sample-issue-envelope.json".to_string(),
            format!("content: {SAMPLE_PAPER} issue #1 - \"{SAMPLE_HEADLINE}\""),
            format!("content_hash (sha256, canonical JSON): {content_hash}"),
            format!("hash re-validated from disk: {}", py_bool(hash_ok)),
            format!("author_key_id: {loaded_author}"),
            format!(
                "version_vector: {vv_dump} (well-formed: {})",
                py_bool(vv_ok)
            ),
            format!("timestamp: {loaded_ts} (parses: {})", py_bool(ts_ok)),
            format!(
                "wsign over envelope: sign rc={rc}, verify rc={rc2} -> {}",
                py_bool(sig_ok)
            ),
        ],
    ))
}

// ------------------------------------------------------------------
// Step 3 — ai-router chat completion via curl
//
// The Python shells out to router-call.py (urllib + vault
// credential). The Rust port calls the same endpoint with curl
// directly, using the same key lookup order as router-call.py's
// local_bearer(): ~/workspace/keys/ROUTER_KEY first, then the
// .router_key file beside router-call.py. (The vault-surrogate
// fallback is not available to the port — see PORT-NOTES.)

fn router_key(home: &Path) -> Option<String> {
    let candidates = [
        home.join("workspace/keys/ROUTER_KEY"),
        home.join("workspace/custom-skills/local-ai-router/bin/.router_key"),
    ];
    for p in candidates {
        if let Ok(txt) = fs::read_to_string(&p) {
            let k = txt.trim().to_string();
            if !k.is_empty() {
                return Some(k);
            }
        }
    }
    None
}

/// Split curl's stdout: body + "\n" + status code (from
/// -w "\n%{http_code}"). Returns (code, body).
fn split_curl_stdout(stdout: &str) -> Option<(u32, String)> {
    let idx = stdout.rfind('\n')?;
    let code: u32 = stdout[idx + 1..].trim().parse().ok()?;
    Some((code, stdout[..idx].to_string()))
}

fn step3(home: &Path, here: &Path) -> (bool, Vec<String>) {
    match step3_inner(home, here) {
        Ok(v) => v,
        Err(line) => (false, vec![line]),
    }
}

fn step3_inner(home: &Path, here: &Path) -> Result<(bool, Vec<String>), String> {
    let raw_path = here.join("router-response-raw.txt");
    let req_path = here.join("router-request.json");
    let request = Json::Obj(vec![
        ("model".to_string(), Json::Str(ROUTER_MODEL.to_string())),
        (
            "messages".to_string(),
            Json::Arr(vec![Json::Obj(vec![
                ("role".to_string(), Json::Str("user".to_string())),
                (
                    "content".to_string(),
                    Json::Str(BARKER_PROMPT.to_string()),
                ),
            ])]),
        ),
        ("max_tokens".to_string(), Json::Num("120".to_string())),
        ("temperature".to_string(), Json::Num("0.9".to_string())),
    ]);
    let mut pretty = String::new();
    dump_pretty(&request, 0, &mut pretty);
    pretty.push('\n');
    fs::write(&req_path, &pretty).map_err(|e| format!("EXCEPTION: OSError: {e}"))?;

    let key = match router_key(home) {
        Some(k) => k,
        None => {
            return Ok((
                false,
                vec![
                    "router key not found (~/workspace/keys/ROUTER_KEY or \
                     local-ai-router/bin/.router_key); the vault-surrogate \
                     fallback of router-call.py is not available to the Rust port"
                        .to_string(),
                ],
            ))
        }
    };
    let args: Vec<String> = vec![
        "-sS".to_string(),
        "-X".to_string(),
        "POST".to_string(),
        ROUTER_URL.to_string(),
        "-H".to_string(),
        format!("Authorization: Bearer {key}"),
        "-H".to_string(),
        "Content-Type: application/json".to_string(),
        "-H".to_string(),
        format!("User-Agent: {ROUTER_UA}"),
        "--data".to_string(),
        format!("@{}", req_path.display()),
        "-w".to_string(),
        "\n%{http_code}".to_string(),
    ];
    let (rc, stdout, stderr) = run_capture(Path::new("curl"), &args, 240)
        .map_err(|e| format!("EXCEPTION: {e}"))?;

    // Assemble the raw record in router-call.py's output shape:
    // "HTTP <code>" line, then the body, then a trailing newline
    // (its two print() calls), with stderr appended — the Python
    // run() concatenates stdout + stderr the same way.
    let (raw, status_line, body) = match split_curl_stdout(&stdout) {
        Some((code, body)) => (
            format!("HTTP {code}\n{body}\n{stderr}"),
            format!("HTTP {code}"),
            body,
        ),
        None => {
            let raw = format!("{stdout}{stderr}");
            let status_line = match raw.find('\n') {
                Some(n) if n > 0 => raw[..n].trim().to_string(),
                _ => "(no status line)".to_string(),
            };
            let body = match raw.find('\n') {
                Some(n) => raw[n + 1..].to_string(),
                None => raw.clone(),
            };
            (raw, status_line, body)
        }
    };
    fs::write(&raw_path, &raw).map_err(|e| format!("EXCEPTION: OSError: {e}"))?;
    let n_chars = raw.chars().count();

    let payload = match JsonParser::new(&body).parse() {
        Ok(p) => p,
        Err(e) => {
            return Ok((
                false,
                vec![
                    format!("router rc={rc}, {status_line}"),
                    format!(
                        "response saved raw to tools/estate-demo/router-response-raw.txt ({n_chars} chars)"
                    ),
                    format!("JSON parse failed: {e}"),
                ],
            ))
        }
    };
    let model_returned = payload
        .get("model")
        .and_then(|m| m.as_str())
        .unwrap_or("?")
        .to_string();
    let line = payload
        .get("choices")
        .and_then(|c| match c {
            Json::Arr(a) => a.first(),
            _ => None,
        })
        .and_then(|first| first.get("message"))
        .and_then(|m| m.get("content"))
        .and_then(|c| c.as_str())
        .map(|s| s.trim().to_string());
    match line {
        Some(line) => Ok((
            rc == 0 && !line.is_empty(),
            vec![
                format!("requested model: {ROUTER_MODEL}"),
                format!("model actually returned: {model_returned}"),
                format!("router rc={rc}, {status_line}"),
                format!("barker line: \"{line}\""),
                format!(
                    "raw response: tools/estate-demo/router-response-raw.txt ({n_chars} chars)"
                ),
            ],
        )),
        None => Ok((
            false,
            vec![
                format!("router rc={rc}, {status_line}"),
                format!(
                    "response saved raw to tools/estate-demo/router-response-raw.txt ({n_chars} chars)"
                ),
                "JSON parse failed: response has no choices[0].message.content".to_string(),
            ],
        )),
    }
}

// ------------------------------------------------------------------
// main + report (RESULTS.md format identical to the Python)

fn main() -> ExitCode {
    // Repo root from the crate location (tools/rust -> tools ->
    // repo), the same anchor the Python gets from __file__
    // (tools/estate-demo -> tools -> repo).
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let repo = manifest_dir
        .parent()
        .and_then(|p| p.parent())
        .map(|p| p.to_path_buf())
        .unwrap_or_default();
    let here = repo.join("tools").join("estate-demo");
    let home = std::env::var_os("HOME")
        .map(PathBuf::from)
        .unwrap_or_default();
    let pl = home.join("workspace").join("proof-ledger").join("pl");
    let target = repo
        .join("docs")
        .join("production-package")
        .join("chunk-1.md");

    let mut results: Vec<(String, bool, Vec<String>)> = Vec::new();
    let mut overall = true;

    let (ok1, lines1, key_id) = step1(&pl, &target);
    record(&mut results, &mut overall, STEP1, ok1, lines1);
    let (ok2, lines2) = step2(&pl, &here, &key_id);
    record(&mut results, &mut overall, STEP2, ok2, lines2);
    let (ok3, lines3) = step3(&home, &here);
    record(&mut results, &mut overall, STEP3, ok3, lines3);

    let stamp = now_iso();
    let mut md = String::new();
    md.push_str("# Estate Demo — RESULTS\n\n");
    md.push_str(&format!(
        "Run: {stamp} (script: `estate-demo`, Rust port of `tools/estate-demo/estate_demo.py`)\n"
    ));
    md.push_str(&format!(
        "Overall: **{}**\n\n",
        if overall {
            "ALL 3 STEPS PASSED"
        } else {
            "FAILURES PRESENT — see steps below"
        }
    ));
    for (name, ok, lines) in &results {
        md.push_str(&format!(
            "## {name} — {}\n\n",
            if *ok { "PASS" } else { "FAIL" }
        ));
        for ln in lines {
            md.push_str(&format!("- {ln}\n"));
        }
        md.push('\n');
    }
    md.push_str("Artifacts: `sample-issue-envelope.json` (+ `.sig`), `router-request.json`, `router-response-raw.txt`, this file. The chunk-1.md signature from step 1 lives in the proof-ledger manifest with its `.sig` sidecar beside the file.\n");
    match fs::write(here.join("RESULTS.md"), &md) {
        Ok(()) => println!(
            "\nRESULTS.md written. Overall: {}",
            if overall { "PASS" } else { "FAIL" }
        ),
        Err(e) => eprintln!("\nRESULTS.md write failed: {e}"),
    }
    ExitCode::from(if overall { 0 } else { 1 })
}
