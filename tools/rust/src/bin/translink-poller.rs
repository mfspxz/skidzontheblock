//! translink-poller — the residential-IP fallback feeder for the
//! TransLink repeater.
//!
//! The repeater Worker (~/workspace/translink-repeater/) normally
//! polls TransLink's GTFS-RT V3 API itself and caches decoded
//! snapshots in KV (binding SNAP, key `snap:<feed>`). Whether
//! TransLink's gateway accepts Cloudflare egress IPs is unproven
//! (it 403'd this VM's datacenter IP during the Nov 21 jam). If it
//! refuses the Worker too, this poller runs on a host whose IP the
//! gateway accepts (the M75q server box, residential IP), polls the
//! same feeds, decodes them with the same field maps, and writes
//! byte-identical snapshots to the same KV namespace — the serving
//! layer does not change. See the repeater README's "Known
//! unknown".
//!
//! Fidelity contract: the snapshot bytes are the contract. The
//! Worker does JSON.parse(KV value) and re-serves with
//! JSON.stringify, so this binary reproduces, exactly:
//!   - gtfsrt.js's protobuf field maps (field numbers are NOT in
//!     declaration order — TripDescriptor.route_id is 5,
//!     VehiclePosition.vehicle is 8 / position is 2 / timestamp
//!     is 5, TripUpdate.vehicle is 3 / stop_time_update is 2,
//!     Alert.informed_entity is 5 / header_text 10 /
//!     description_text 11), including its JS truthiness quirks
//!     (`|| null` drops empty strings; varints are read unsigned
//!     and surfaced as JS Numbers, so a sign-extended negative
//!     int32 delay prints as the huge double, exactly as the
//!     Worker prints it);
//!   - the snapshot object shape and key order refresh() writes:
//!     {"feed","feed_ts","fetched_at","count",<feed>:[items]};
//!   - JS JSON.stringify byte formatting (shortest-round-trip
//!     numbers with JS exponent rules, JS string escaping).
//! The crate test suite pins the parity on synthetic payloads
//! whose goldens were produced by gtfsrt.js itself; the build
//! receipt records a byte-for-byte cmp against gtfsrt.js on a
//! full live MBTA capture.
//!
//! HTTP is a curl subprocess (the fetch-osm pattern): curl rides
//! the system proxy config, which this estate's in-process HTTP
//! stacks have repeatedly failed to do.
//!
//! Configuration is environment only:
//!   POLLER_FEED_BASE        default https://gtfsapi.translink.ca/v3/
//!   POLLER_PATH_VEHICLES    default gtfsposition
//!   POLLER_PATH_TRIPS       default gtfsrealtime
//!   POLLER_PATH_ALERTS      default gtfsalerts
//!   TRANSLINK_API_KEY       optional; appended as lowercase
//!                           ?apikey= (the Worker's secret name).
//!                           NEVER logged — log lines carry feed
//!                           names and counts, and any error text
//!                           is scrubbed of the key before print.
//!   POLLER_INTERVAL_S       default 5 (the Worker's REFRESH_MS)
//!   POLLER_MODE             dry-run (default) | kv
//!   POLLER_OUT_DIR          dry-run output dir, default snapshots
//!   POLLER_INPUT_DIR        if set, read <feed>.pb from this dir
//!                           instead of fetching (feed replay /
//!                           parity testing); no HTTP happens.
//!   POLLER_FIXED_FETCHED_AT_MS  test hook: pin fetched_at.
//!   POLLER_ONCE             "1" = one cycle, exit 0/1 by success.
//!   CF_ACCOUNT_ID           kv mode: Cloudflare account id.
//!   CF_API_TOKEN            kv mode: token with KV write access.
//!   CF_KV_NAMESPACE_ID      kv mode: default the repeater's
//!                           namespace afd887dd573b405d8f2897c673568cc6.

use std::env;
use std::fs;
use std::io::Write;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::time::{SystemTime, UNIX_EPOCH};

const USER_AGENT: &str = "translink-poller/1.0 (Cute City)";
const DEFAULT_BASE: &str = "https://gtfsapi.translink.ca/v3/";
const DEFAULT_NAMESPACE: &str = "afd887dd573b405d8f2897c673568cc6";
const FEEDS: [(&str, &str); 3] = [
    ("vehicles", "POLLER_PATH_VEHICLES"),
    ("trips", "POLLER_PATH_TRIPS"),
    ("alerts", "POLLER_PATH_ALERTS"),
];
const DEFAULT_PATHS: [&str; 3] = ["gtfsposition", "gtfsrealtime", "gtfsalerts"];

// ---------------------------------------------------------------------------
// Protobuf wire parsing — a port of gtfsrt.js's parseFields.
// ---------------------------------------------------------------------------

#[derive(Clone, Debug)]
enum WireVal {
    Varint(u128),
    Bytes(Vec<u8>),
    F32(f32),
    F64(f64),
}

#[derive(Clone, Debug, Default)]
struct Fields(Vec<(u32, WireVal)>);

/// gtfsrt.js readVarint: BigInt accumulation; a shift beyond 70
/// bits is "varint too long"; running off the end is "truncated".
fn read_varint(buf: &[u8], pos: &mut usize) -> Result<u128, String> {
    let mut result: u128 = 0;
    let mut shift: u32 = 0;
    while *pos < buf.len() {
        let b = buf[*pos];
        *pos += 1;
        result |= ((b & 0x7f) as u128) << shift;
        if b & 0x80 == 0 {
            return Ok(result);
        }
        shift += 7;
        if shift > 70 {
            return Err("varint too long".into());
        }
    }
    Err("truncated varint".into())
}

fn parse_fields(buf: &[u8]) -> Result<Fields, String> {
    let mut out = Fields::default();
    let mut pos = 0usize;
    while pos < buf.len() {
        let tag = read_varint(buf, &mut pos)?;
        let field = (tag >> 3) as u32;
        let wire = (tag & 7) as u32;
        let val = match wire {
            0 => WireVal::Varint(read_varint(buf, &mut pos)?),
            2 => {
                let len = read_varint(buf, &mut pos)? as usize;
                if pos + len > buf.len() {
                    return Err("truncated length-delimited field".into());
                }
                let v = WireVal::Bytes(buf[pos..pos + len].to_vec());
                pos += len;
                v
            }
            5 => {
                if pos + 4 > buf.len() {
                    return Err("truncated fixed32".into());
                }
                let v = f32::from_le_bytes(buf[pos..pos + 4].try_into().unwrap());
                pos += 4;
                WireVal::F32(v)
            }
            1 => {
                if pos + 8 > buf.len() {
                    return Err("truncated fixed64".into());
                }
                let v = f64::from_le_bytes(buf[pos..pos + 8].try_into().unwrap());
                pos += 8;
                WireVal::F64(v)
            }
            other => return Err(format!("unsupported wire type {other}")),
        };
        out.0.push((field, val));
    }
    Ok(out)
}

impl Fields {
    fn entries(&self, field: u32) -> impl Iterator<Item = &WireVal> {
        self.0.iter().filter(move |(f, _)| *f == field).map(|(_, v)| v)
    }
    /// gtfsrt.js subs(): every wire-2 entry, parsed as a message.
    fn subs(&self, field: u32) -> Result<Vec<Fields>, String> {
        self.entries(field)
            .filter_map(|v| match v {
                WireVal::Bytes(b) => Some(parse_fields(b)),
                _ => None,
            })
            .collect()
    }
    /// gtfsrt.js sub(): the first submessage, or None.
    fn sub(&self, field: u32) -> Result<Option<Fields>, String> {
        Ok(self.subs(field)?.into_iter().next())
    }
    /// gtfsrt.js str(): the first wire-2 entry, lossy UTF-8.
    fn string(&self, field: u32) -> Option<String> {
        self.entries(field).find_map(|v| match v {
            WireVal::Bytes(b) => Some(String::from_utf8_lossy(b).into_owned()),
            _ => None,
        })
    }
    /// gtfsrt.js num(): the first wire-0 entry as a JS Number
    /// (unsigned BigInt -> double; sign-extended negatives surface
    /// as the huge double, exactly as in the Worker).
    fn num(&self, field: u32) -> Option<f64> {
        self.entries(field).find_map(|v| match v {
            WireVal::Varint(n) => Some(*n as f64),
            _ => None,
        })
    }
    /// gtfsrt.js flt(): the first wire-5 or wire-1 entry.
    fn float(&self, field: u32) -> Option<f64> {
        self.entries(field).find_map(|v| match v {
            WireVal::F32(f) => Some(*f as f64),
            WireVal::F64(f) => Some(*f),
            _ => None,
        })
    }
    /// (map.get(n) || []).length — all entries, any wire type.
    fn count(&self, field: u32) -> usize {
        self.entries(field).count()
    }
}

// ---------------------------------------------------------------------------
// JSON value + JS JSON.stringify byte formatting.
// ---------------------------------------------------------------------------

#[derive(Clone, Debug, PartialEq)]
enum Json {
    Null,
    Num(f64),
    Str(String),
    Arr(Vec<Json>),
    Obj(Vec<(String, Json)>),
}

/// Minimal bignum (little-endian base 2^32) for exact decimal
/// expansions of doubles — every f64 is a dyadic rational, so its
/// decimal expansion is finite and computable exactly.
struct Big(Vec<u32>);

impl Big {
    fn from_u64(mut v: u64) -> Big {
        let mut limbs = Vec::new();
        while v > 0 {
            limbs.push((v & 0xffff_ffff) as u32);
            v >>= 32;
        }
        if limbs.is_empty() {
            limbs.push(0);
        }
        Big(limbs)
    }
    fn mul_small(&mut self, m: u32) {
        let mut carry: u64 = 0;
        for limb in &mut self.0 {
            let cur = *limb as u64 * m as u64 + carry;
            *limb = (cur & 0xffff_ffff) as u32;
            carry = cur >> 32;
        }
        while carry > 0 {
            self.0.push((carry & 0xffff_ffff) as u32);
            carry >>= 32;
        }
    }
    fn to_decimal(&self) -> String {
        // Repeated division by 10^9, collecting 9-digit groups.
        let mut limbs = self.0.clone();
        while limbs.len() > 1 && *limbs.last().unwrap() == 0 {
            limbs.pop();
        }
        if limbs.iter().all(|l| *l == 0) {
            return "0".into();
        }
        let mut groups: Vec<u32> = Vec::new();
        while !(limbs.len() == 1 && limbs[0] == 0) {
            let mut rem: u64 = 0;
            for i in (0..limbs.len()).rev() {
                let cur = (rem << 32) | limbs[i] as u64;
                limbs[i] = (cur / 1_000_000_000) as u32;
                rem = cur % 1_000_000_000;
            }
            groups.push(rem as u32);
            while limbs.len() > 1 && *limbs.last().unwrap() == 0 {
                limbs.pop();
            }
        }
        let mut s = format!("{}", groups.last().unwrap());
        for g in groups.iter().rev().skip(1) {
            s.push_str(&format!("{g:09}"));
        }
        s
    }
}

/// The exact decimal digits of a positive finite double, as
/// (digits, n) with value = 0.digits x 10^n, trailing zeros of
/// the expansion stripped.
fn exact_digits(a: f64) -> (String, i32) {
    if a == a.trunc() && a < 3.4e38 {
        // Integral and inside u128: the conversion is exact.
        let digits = format!("{}", a as u128);
        let n = digits.len() as i32;
        let stripped = digits.trim_end_matches('0');
        return (if stripped.is_empty() { "0" } else { stripped }.to_string(), n);
    }
    let bits = a.to_bits();
    let exp_field = ((bits >> 52) & 0x7ff) as i32;
    let frac = bits & ((1u64 << 52) - 1);
    let (m, e) = if exp_field == 0 {
        (frac, -1074)
    } else {
        (frac | (1u64 << 52), exp_field - 1023 - 52)
    };
    let mut big = Big::from_u64(m);
    let digits;
    let n;
    if e >= 0 {
        for _ in 0..e {
            big.mul_small(2);
        }
        let d = big.to_decimal();
        n = d.len() as i32;
        digits = d;
    } else {
        // value = m x 5^(-e) x 10^e
        for _ in 0..-e {
            big.mul_small(5);
        }
        let d = big.to_decimal();
        n = d.len() as i32 + e;
        digits = d;
    }
    let stripped = digits.trim_end_matches('0');
    (if stripped.is_empty() { "0" } else { stripped }.to_string(), n)
}

/// Decimal digit string + 1, as a digit string (may grow a digit).
fn increment(digits: &str) -> String {
    let mut bytes: Vec<u8> = digits.bytes().collect();
    let mut i = bytes.len();
    loop {
        if i == 0 {
            bytes.insert(0, b'1');
            break;
        }
        i -= 1;
        if bytes[i] == b'9' {
            bytes[i] = b'0';
        } else {
            bytes[i] += 1;
            break;
        }
    }
    String::from_utf8(bytes).unwrap()
}

/// ECMAScript Number::toString for a finite, non-zero double.
/// The shortest length k is Rust {:e}'s (shortest round-trip is
/// a property of the value, not the algorithm); the digit choice
/// at that length is made from the EXACT decimal expansion —
/// closest wins, and an exact tie goes to the even last digit.
/// (Rust's own formatter rounds ties up: on a live MBTA capture
/// that misprinted 32 of 1,281 float values in the last digit,
/// e.g. -71.057281494140625 -> ...63 where JS prints ...62.)
fn js_num(v: f64) -> String {
    if v == 0.0 {
        return "0".into(); // also -0: JSON.stringify(-0) === "0"
    }
    if !v.is_finite() {
        return "null".into(); // JSON.stringify(NaN/Infinity) === "null"
    }
    let sign = if v < 0.0 { "-" } else { "" };
    let a = v.abs();
    let sci = format!("{:e}", a);
    let (mant, _) = sci.split_once('e').expect("{:e} always has e");
    let k = mant.chars().filter(|c| *c != '.').count();
    let (exact, mut n) = exact_digits(a);
    let digits = if exact.len() <= k {
        exact
    } else {
        let low = &exact[..k];
        let rem = &exact[k..];
        let first = rem.as_bytes()[0];
        let round_up = match first {
            b'0'..=b'4' => false,
            b'6'..=b'9' => true,
            _ => {
                // first == b'5': above half if any later digit is
                // non-zero; exactly half is the tie -> even digit.
                if rem[1..].chars().any(|c| c != '0') {
                    true
                } else {
                    (low.as_bytes()[k - 1] - b'0') % 2 == 1
                }
            }
        };
        let chosen = if round_up { increment(low) } else { low.to_string() };
        if chosen.len() > k {
            // 999.. rounded up to 1000..: value is 0.1 x 10^(n+1)
            n += 1;
            "1".to_string()
        } else {
            let stripped = chosen.trim_end_matches('0');
            if stripped.is_empty() { "0" } else { stripped }.to_string()
        }
    };
    let digits = digits.as_str();
    let k = digits.len() as i32;
    let body = if k <= n && n <= 21 {
        // digits + trailing zeros
        let mut s = digits.to_string();
        for _ in 0..(n - k) {
            s.push('0');
        }
        s
    } else if 0 < n && n <= 21 {
        // decimal point inside the digits (n < k here)
        format!("{}.{}", &digits[..n as usize], &digits[n as usize..])
    } else if -6 < n && n <= 0 {
        // 0.000ddd
        let mut s = String::from("0.");
        for _ in 0..(-n) {
            s.push('0');
        }
        s + &digits
    } else {
        // scientific: d[.ddd]e±(n-1)
        let e = n - 1;
        let mantissa = if k == 1 {
            digits.to_string()
        } else {
            format!("{}.{}", &digits[..1], &digits[1..])
        };
        format!("{}e{}{}", mantissa, if e >= 0 { "+" } else { "-" }, e.abs())
    };
    format!("{sign}{body}")
}

/// JS JSON.stringify string escaping: quote, backslash, and
/// control chars (< 0x20) as \b \f \n \r \t or \u00xx (lowercase
/// hex); everything else, including non-ASCII, raw.
fn js_string(s: &str, out: &mut String) {
    out.push('"');
    for c in s.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\u{08}' => out.push_str("\\b"),
            '\u{0c}' => out.push_str("\\f"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
}

fn write_json(v: &Json, out: &mut String) {
    match v {
        Json::Null => out.push_str("null"),
        Json::Num(n) => out.push_str(&js_num(*n)),
        Json::Str(s) => js_string(s, out),
        Json::Arr(items) => {
            out.push('[');
            for (i, item) in items.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                write_json(item, out);
            }
            out.push(']');
        }
        Json::Obj(pairs) => {
            out.push('{');
            for (i, (key, val)) in pairs.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                js_string(key, out);
                out.push(':');
                write_json(val, out);
            }
            out.push('}');
        }
    }
}

fn to_json_string(v: &Json) -> String {
    let mut s = String::new();
    write_json(v, &mut s);
    s
}

// ---------------------------------------------------------------------------
// GTFS-RT decoders — ports of gtfsrt.js's decodeVehicles /
// decodeTrips / decodeAlerts, field for field.
// ---------------------------------------------------------------------------

fn num_or_null(v: Option<f64>) -> Json {
    v.map(Json::Num).unwrap_or(Json::Null)
}

/// JS `x || null`: null AND empty string collapse to null.
fn str_or_null(v: Option<String>) -> Json {
    match v {
        Some(s) if !s.is_empty() => Json::Str(s),
        _ => Json::Null,
    }
}

fn str_direct(v: Option<String>) -> Json {
    v.map(Json::Str).unwrap_or(Json::Null)
}

struct TripDesc {
    trip_id: Option<String>,
    route_id: Option<String>,
    direction_id: Option<f64>,
}

fn parse_trip_descriptor(m: &Option<Fields>) -> TripDesc {
    match m {
        None => TripDesc { trip_id: None, route_id: None, direction_id: None },
        Some(m) => TripDesc {
            trip_id: m.string(1),
            route_id: m.string(5),
            direction_id: m.num(6),
        },
    }
}

struct VehicleDesc {
    vehicle_id: Option<String>,
    label: Option<String>,
}

fn parse_vehicle_descriptor(m: &Option<Fields>) -> VehicleDesc {
    match m {
        None => VehicleDesc { vehicle_id: None, label: None },
        Some(m) => VehicleDesc { vehicle_id: m.string(1), label: m.string(2) },
    }
}

struct Position {
    lat: Option<f64>,
    lon: Option<f64>,
    bearing: Option<f64>,
    speed: Option<f64>,
}

fn parse_position(m: &Option<Fields>) -> Position {
    match m {
        None => Position { lat: None, lon: None, bearing: None, speed: None },
        Some(m) => Position {
            lat: m.float(1),
            lon: m.float(2),
            bearing: m.float(3),
            speed: m.float(5),
        },
    }
}

fn feed_ts(root: &Fields) -> Result<Option<f64>, String> {
    Ok(root.sub(1)?.and_then(|h| h.num(3)))
}

fn decode_vehicles(buf: &[u8]) -> Result<(Option<f64>, Vec<Json>), String> {
    let root = parse_fields(buf)?;
    let mut vehicles = Vec::new();
    for ent in root.subs(2)? {
        let vp = match ent.sub(4)? {
            Some(vp) => vp,
            None => continue,
        };
        let trip = parse_trip_descriptor(&vp.sub(1)?);
        let veh = parse_vehicle_descriptor(&vp.sub(8)?);
        let pos = parse_position(&vp.sub(2)?);
        vehicles.push(Json::Obj(vec![
            ("entity_id".into(), str_direct(ent.string(1))),
            ("vehicle_id".into(), str_or_null(veh.vehicle_id)),
            ("label".into(), str_or_null(veh.label)),
            ("route_id".into(), str_or_null(trip.route_id)),
            ("trip_id".into(), str_or_null(trip.trip_id)),
            ("direction_id".into(), num_or_null(trip.direction_id)),
            ("lat".into(), num_or_null(pos.lat)),
            ("lon".into(), num_or_null(pos.lon)),
            ("bearing".into(), num_or_null(pos.bearing)),
            ("speed".into(), num_or_null(pos.speed)),
            ("stop_id".into(), str_direct(vp.string(7))),
            ("ts".into(), num_or_null(vp.num(5))),
        ]));
    }
    Ok((feed_ts(&root)?, vehicles))
}

fn decode_trips(buf: &[u8]) -> Result<(Option<f64>, Vec<Json>), String> {
    let root = parse_fields(buf)?;
    let mut trips = Vec::new();
    for ent in root.subs(2)? {
        let tu = match ent.sub(3)? {
            Some(tu) => tu,
            None => continue,
        };
        let trip = parse_trip_descriptor(&tu.sub(1)?);
        let veh = parse_vehicle_descriptor(&tu.sub(3)?);
        trips.push(Json::Obj(vec![
            ("entity_id".into(), str_direct(ent.string(1))),
            ("trip_id".into(), str_or_null(trip.trip_id)),
            ("route_id".into(), str_or_null(trip.route_id)),
            ("vehicle_id".into(), str_or_null(veh.vehicle_id)),
            ("delay".into(), num_or_null(tu.num(5))),
            ("ts".into(), num_or_null(tu.num(4))),
            ("stop_updates".into(), Json::Num(tu.count(2) as f64)),
        ]));
    }
    Ok((feed_ts(&root)?, trips))
}

fn translated_text(m: &Option<Fields>) -> Result<Option<String>, String> {
    match m {
        None => Ok(None),
        Some(m) => Ok(m.sub(1)?.and_then(|tr| tr.string(1))),
    }
}

fn decode_alerts(buf: &[u8]) -> Result<(Option<f64>, Vec<Json>), String> {
    let root = parse_fields(buf)?;
    let mut alerts = Vec::new();
    for ent in root.subs(2)? {
        let al = match ent.sub(5)? {
            Some(al) => al,
            None => continue,
        };
        let mut routes = Vec::new();
        for ie in al.subs(5)? {
            if let Some(r) = ie.string(2) {
                if !r.is_empty() {
                    routes.push(Json::Str(r));
                }
            }
        }
        let periods = al
            .subs(1)?
            .iter()
            .map(|p| {
                Json::Obj(vec![
                    ("start".into(), num_or_null(p.num(1))),
                    ("end".into(), num_or_null(p.num(2))),
                ])
            })
            .collect();
        alerts.push(Json::Obj(vec![
            ("entity_id".into(), str_direct(ent.string(1))),
            ("routes".into(), Json::Arr(routes)),
            ("periods".into(), Json::Arr(periods)),
            ("header".into(), str_direct(translated_text(&al.sub(10)?)?)),
            ("description".into(), str_direct(translated_text(&al.sub(11)?)?)),
        ]));
    }
    Ok((feed_ts(&root)?, alerts))
}

fn decode(feed: &str, buf: &[u8]) -> Result<(Option<f64>, Vec<Json>), String> {
    match feed {
        "vehicles" => decode_vehicles(buf),
        "trips" => decode_trips(buf),
        _ => decode_alerts(buf),
    }
}

/// The snapshot object refresh() writes to KV, in its key order.
fn snapshot(feed: &str, feed_ts: Option<f64>, fetched_at_ms: i64, items: Vec<Json>) -> Json {
    Json::Obj(vec![
        ("feed".into(), Json::Str(feed.to_string())),
        ("feed_ts".into(), num_or_null(feed_ts)),
        ("fetched_at".into(), Json::Num(fetched_at_ms as f64)),
        ("count".into(), Json::Num(items.len() as f64)),
        (feed.to_string(), Json::Arr(items)),
    ])
}

// ---------------------------------------------------------------------------
// HTTP via curl subprocess (the fetch-osm pattern).
// ---------------------------------------------------------------------------

fn http_get(url: &str) -> Result<Vec<u8>, String> {
    let out = Command::new("curl")
        .arg("-sS")
        .arg("--fail")
        .arg("--max-time")
        .arg("30")
        .arg("-H")
        .arg(format!("User-Agent: {USER_AGENT}"))
        .arg(url)
        .output()
        .map_err(|e| format!("curl spawn failed: {e}"))?;
    if !out.status.success() {
        let stderr = String::from_utf8_lossy(&out.stderr).trim().to_string();
        return Err(if stderr.is_empty() {
            format!("curl exited with {}", out.status)
        } else {
            stderr
        });
    }
    Ok(out.stdout)
}

fn http_put_kv(
    account: &str,
    namespace: &str,
    token: &str,
    key: &str,
    body: &str,
) -> Result<(), String> {
    let url = format!(
        "https://api.cloudflare.com/client/v4/accounts/{account}/storage/kv/namespaces/{namespace}/values/{}",
        percent_encode(key)
    );
    let mut child = Command::new("curl")
        .arg("-sS")
        .arg("--fail")
        .arg("--max-time")
        .arg("30")
        .arg("-X")
        .arg("PUT")
        .arg("-H")
        .arg(format!("Authorization: Bearer {token}"))
        .arg("-H")
        .arg("Content-Type: application/json")
        .arg("--data-binary")
        .arg("@-")
        .arg(url)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| format!("curl spawn failed: {e}"))?;
    child
        .stdin
        .take()
        .expect("stdin piped")
        .write_all(body.as_bytes())
        .map_err(|e| format!("curl stdin write failed: {e}"))?;
    let out = child.wait_with_output().map_err(|e| format!("curl wait failed: {e}"))?;
    if !out.status.success() {
        let stderr = String::from_utf8_lossy(&out.stderr).trim().to_string();
        return Err(if stderr.is_empty() {
            format!("curl exited with {}", out.status)
        } else {
            stderr
        });
    }
    let resp = String::from_utf8_lossy(&out.stdout);
    if resp.contains("\"success\":true") {
        Ok(())
    } else {
        Err(format!("cloudflare API did not confirm success: {resp}"))
    }
}

/// encodeURIComponent, for the apikey value and the KV key.
fn percent_encode(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for &b in s.as_bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'!' | b'~' | b'*'
            | b'\'' | b'(' | b')' => out.push(b as char),
            _ => out.push_str(&format!("%{b:02X}")),
        }
    }
    out
}

// ---------------------------------------------------------------------------
// Config + main loop.
// ---------------------------------------------------------------------------

struct Config {
    base: String,
    paths: [String; 3],
    api_key: Option<String>,
    interval_s: u64,
    mode: String,
    out_dir: PathBuf,
    input_dir: Option<PathBuf>,
    fixed_fetched_at_ms: Option<i64>,
    once: bool,
    cf_account: Option<String>,
    cf_token: Option<String>,
    cf_namespace: String,
}

fn env_or(name: &str, default: &str) -> String {
    env::var(name).unwrap_or_else(|_| default.to_string())
}

fn load_config() -> Result<Config, String> {
    let mode = env_or("POLLER_MODE", "dry-run");
    if mode != "dry-run" && mode != "kv" {
        return Err(format!("POLLER_MODE must be dry-run or kv, got {mode:?}"));
    }
    let interval_s = env_or("POLLER_INTERVAL_S", "5")
        .parse::<u64>()
        .map_err(|_| "POLLER_INTERVAL_S must be a non-negative integer".to_string())?;
    let fixed_fetched_at_ms = match env::var("POLLER_FIXED_FETCHED_AT_MS") {
        Ok(v) => Some(
            v.parse::<i64>()
                .map_err(|_| "POLLER_FIXED_FETCHED_AT_MS must be an integer".to_string())?,
        ),
        Err(_) => None,
    };
    Ok(Config {
        base: env_or("POLLER_FEED_BASE", DEFAULT_BASE),
        paths: [
            env_or(FEEDS[0].1, DEFAULT_PATHS[0]),
            env_or(FEEDS[1].1, DEFAULT_PATHS[1]),
            env_or(FEEDS[2].1, DEFAULT_PATHS[2]),
        ],
        api_key: env::var("TRANSLINK_API_KEY").ok().filter(|k| !k.is_empty()),
        interval_s,
        mode,
        out_dir: PathBuf::from(env_or("POLLER_OUT_DIR", "snapshots")),
        input_dir: env::var("POLLER_INPUT_DIR").ok().filter(|d| !d.is_empty()).map(PathBuf::from),
        fixed_fetched_at_ms,
        once: env::var("POLLER_ONCE").map(|v| v == "1").unwrap_or(false),
        cf_account: env::var("CF_ACCOUNT_ID").ok().filter(|v| !v.is_empty()),
        cf_token: env::var("CF_API_TOKEN").ok().filter(|v| !v.is_empty()),
        cf_namespace: env_or("CF_KV_NAMESPACE_ID", DEFAULT_NAMESPACE),
    })
}

/// Remove the API key from any text before it reaches a log line.
fn scrub(text: &str, cfg: &Config) -> String {
    match &cfg.api_key {
        Some(key) => text.replace(key.as_str(), "***"),
        None => text.to_string(),
    }
}

fn feed_url(cfg: &Config, path: &str) -> String {
    let mut url = if cfg.base.ends_with('/') {
        format!("{}{}", cfg.base, path)
    } else {
        format!("{}/{}", cfg.base, path)
    };
    if let Some(key) = &cfg.api_key {
        url.push(if url.contains('?') { '&' } else { '?' });
        url.push_str("apikey=");
        url.push_str(&percent_encode(key));
    }
    url
}

fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

/// One feed, one cycle: fetch (or read), decode, snapshot, emit.
/// Returns the item count on success.
fn run_feed(cfg: &Config, feed: &str, path: &str) -> Result<usize, String> {
    let buf = match &cfg.input_dir {
        Some(dir) => {
            let file = dir.join(format!("{feed}.pb"));
            fs::read(&file).map_err(|e| format!("read {}: {e}", file.display()))?
        }
        None => http_get(&feed_url(cfg, path)).map_err(|e| scrub(&e, cfg))?,
    };
    let (ts, items) = decode(feed, &buf)?;
    let count = items.len();
    let fetched_at = cfg.fixed_fetched_at_ms.unwrap_or_else(now_ms);
    let snap = to_json_string(&snapshot(feed, ts, fetched_at, items));
    match cfg.mode.as_str() {
        "kv" => {
            let account = cfg.cf_account.as_deref().ok_or("CF_ACCOUNT_ID is not set")?;
            let token = cfg.cf_token.as_deref().ok_or("CF_API_TOKEN is not set")?;
            http_put_kv(account, &cfg.cf_namespace, token, &format!("snap:{feed}"), &snap)
                .map_err(|e| scrub(&e, cfg))?;
        }
        _ => {
            fs::create_dir_all(&cfg.out_dir)
                .map_err(|e| format!("create {}: {e}", cfg.out_dir.display()))?;
            let file = cfg.out_dir.join(format!("snap-{feed}.json"));
            fs::write(&file, snap).map_err(|e| format!("write {}: {e}", file.display()))?;
        }
    }
    Ok(count)
}

fn main() {
    let cfg = match load_config() {
        Ok(c) => c,
        Err(e) => {
            eprintln!("translink-poller: config error: {e}");
            std::process::exit(2);
        }
    };
    println!(
        "translink-poller: mode={} source={} interval={}s once={}",
        cfg.mode,
        if cfg.input_dir.is_some() { "input-dir" } else { "http" },
        cfg.interval_s,
        cfg.once
    );
    loop {
        let mut all_ok = true;
        for (i, (feed, _)) in FEEDS.iter().enumerate() {
            match run_feed(&cfg, feed, &cfg.paths[i]) {
                Ok(count) => println!("{feed}: ok count={count}"),
                Err(e) => {
                    all_ok = false;
                    println!("{feed}: ERROR {}", scrub(&e, &cfg));
                }
            }
        }
        if cfg.once {
            std::process::exit(if all_ok { 0 } else { 1 });
        }
        std::thread::sleep(std::time::Duration::from_secs(cfg.interval_s));
    }
}

// ---------------------------------------------------------------------------
// Tests — parity goldens produced by gtfsrt.js on the same
// synthetic payloads (see receipts/POLLER-laneA.md).
// ---------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    // -- a tiny protobuf encoder for fixtures --
    fn varint(mut v: u128, out: &mut Vec<u8>) {
        loop {
            let b = (v & 0x7f) as u8;
            v >>= 7;
            if v == 0 {
                out.push(b);
                return;
            }
            out.push(b | 0x80);
        }
    }
    fn tag(field: u32, wire: u32, out: &mut Vec<u8>) {
        varint(((field << 3) | wire) as u128, out);
    }
    fn field_varint(field: u32, v: u128, out: &mut Vec<u8>) {
        tag(field, 0, out);
        varint(v, out);
    }
    fn field_bytes(field: u32, bytes: &[u8], out: &mut Vec<u8>) {
        tag(field, 2, out);
        varint(bytes.len() as u128, out);
        out.extend_from_slice(bytes);
    }
    fn field_str(field: u32, s: &str, out: &mut Vec<u8>) {
        field_bytes(field, s.as_bytes(), out);
    }
    fn field_f32(field: u32, v: f32, out: &mut Vec<u8>) {
        tag(field, 5, out);
        out.extend_from_slice(&v.to_le_bytes());
    }
    fn header(ts: u128) -> Vec<u8> {
        let mut h = Vec::new();
        field_varint(3, ts, &mut h);
        let mut root = Vec::new();
        field_bytes(1, &h, &mut root);
        root
    }

    fn vehicles_payload() -> Vec<u8> {
        // TripDescriptor { trip_id: "T-9", route_id(5): "R5", direction_id(6): 1 }
        let mut trip = Vec::new();
        field_str(1, "T-9", &mut trip);
        field_str(5, "R5", &mut trip);
        field_varint(6, 1, &mut trip);
        // Position { lat(1): 49.2827, lon(2): -123.1207, bearing(3): 90, speed(5): 8.5 }
        let mut pos = Vec::new();
        field_f32(1, 49.2827, &mut pos);
        field_f32(2, -123.1207, &mut pos);
        field_f32(3, 90.0, &mut pos);
        field_f32(5, 8.5, &mut pos);
        // VehicleDescriptor { id(1): "veh-9", label(2): "1701" }
        let mut veh = Vec::new();
        field_str(1, "veh-9", &mut veh);
        field_str(2, "1701", &mut veh);
        // VehiclePosition { trip(1), position(2), stop_id(7), timestamp(5), vehicle(8) }
        let mut vp = Vec::new();
        field_bytes(1, &trip, &mut vp);
        field_bytes(2, &pos, &mut vp);
        field_varint(5, 1_699_999_999, &mut vp);
        field_str(7, "51234", &mut vp);
        field_bytes(8, &veh, &mut vp);
        // FeedEntity { id(1): "V1", vehicle(4) }
        let mut ent = Vec::new();
        field_str(1, "V1", &mut ent);
        field_bytes(4, &vp, &mut ent);
        let mut root = header(1_700_000_000);
        field_bytes(2, &ent, &mut root);
        root
    }

    fn trips_payload() -> Vec<u8> {
        let mut trip = Vec::new();
        field_str(1, "T-9", &mut trip);
        field_str(5, "R5", &mut trip);
        let mut veh = Vec::new();
        field_str(1, "veh-9", &mut veh);
        // TripUpdate { trip(1), stop_time_update(2) x2, vehicle(3),
        // timestamp(4), delay(5) = -90 as a sign-extended int32 }
        let mut tu = Vec::new();
        field_bytes(1, &trip, &mut tu);
        field_bytes(2, &[], &mut tu);
        field_bytes(2, &[], &mut tu);
        field_bytes(3, &veh, &mut tu);
        field_varint(4, 1_699_999_998, &mut tu);
        field_varint(5, (1u128 << 64) - 90, &mut tu);
        let mut ent = Vec::new();
        field_str(1, "E1", &mut ent);
        field_bytes(3, &tu, &mut ent);
        let mut root = header(1_700_000_000);
        field_bytes(2, &ent, &mut root);
        root
    }

    fn alerts_payload() -> Vec<u8> {
        // TimeRange { start(1) } — no end: end must print null.
        let mut period = Vec::new();
        field_varint(1, 1_699_000_000, &mut period);
        // EntitySelector { route_id(2): "R5" }
        let mut ie = Vec::new();
        field_str(2, "R5", &mut ie);
        // TranslatedString { translation(1): { text(1) } }
        let mk_text = |text: &str| {
            let mut tr = Vec::new();
            field_str(1, text, &mut tr);
            let mut ts = Vec::new();
            field_bytes(1, &tr, &mut ts);
            ts
        };
        // Alert { active_period(1), informed_entity(5), header_text(10), description_text(11) }
        let mut al = Vec::new();
        field_bytes(1, &period, &mut al);
        field_bytes(5, &ie, &mut al);
        field_bytes(10, &mk_text("Bridge closure"), &mut al);
        field_bytes(11, &mk_text("Buses detour via Main"), &mut al);
        let mut ent = Vec::new();
        field_str(1, "A1", &mut ent);
        field_bytes(5, &al, &mut ent);
        let mut root = header(1_700_000_000);
        field_bytes(2, &ent, &mut root);
        root
    }

    const FETCHED: i64 = 1_700_000_000_000;

    #[test]
    fn js_number_formatting() {
        assert_eq!(js_num(0.0), "0");
        assert_eq!(js_num(-0.0), "0");
        assert_eq!(js_num(90.0), "90");
        assert_eq!(js_num(0.5), "0.5");
        assert_eq!(js_num(-123.1207f32 as f64), "-123.12069702148438");
        assert_eq!(js_num(49.2827f32 as f64), "49.28269958496094");
        assert_eq!(js_num(42.29376220703125), "42.29376220703125");
        assert_eq!(js_num(1e21), "1e+21");
        assert_eq!(js_num(1e-7), "1e-7");
        assert_eq!(js_num(0.000001), "0.000001");
        assert_eq!(js_num(1_700_000_000_000.0), "1700000000000");
        // the sign-extended negative int32 quirk, as JS prints it
        assert_eq!(js_num(((1u128 << 64) - 90) as f64), "18446744073709552000");
        // exact ties at the shortest length go to the EVEN last
        // digit (real MBTA values; Rust's own formatter prints
        // ...63 for the first of these)
        assert_eq!(js_num(-71.057281494140625f32 as f64), "-71.05728149414062");
        assert_eq!(js_num(-70.992218017578125f32 as f64), "-70.99221801757812");
        assert_eq!(js_num(-71.031890869140625f32 as f64), "-71.03189086914062");
        assert_eq!(js_num(42.330318450927734f32 as f64), "42.330318450927734");
        assert_eq!(js_num(f64::NAN), "null");
        assert_eq!(js_num(f64::INFINITY), "null");
    }

    #[test]
    fn js_string_escaping() {
        assert_eq!(to_json_string(&Json::Str("a\u{1}b".into())), "\"a\\u0001b\"");
        assert_eq!(
            to_json_string(&Json::Str("x\r\ny\t\"z\\".into())),
            "\"x\\r\\ny\\t\\\"z\\\\\""
        );
        assert_eq!(to_json_string(&Json::Str("café".into())), "\"café\"");
    }

    #[test]
    fn vehicles_snapshot_matches_js() {
        let (ts, items) = decode_vehicles(&vehicles_payload()).unwrap();
        let snap = to_json_string(&snapshot("vehicles", ts, FETCHED, items));
        assert_eq!(
            snap,
            "{\"feed\":\"vehicles\",\"feed_ts\":1700000000,\"fetched_at\":1700000000000,\"count\":1,\"vehicles\":[{\"entity_id\":\"V1\",\"vehicle_id\":\"veh-9\",\"label\":\"1701\",\"route_id\":\"R5\",\"trip_id\":\"T-9\",\"direction_id\":1,\"lat\":49.28269958496094,\"lon\":-123.12069702148438,\"bearing\":90,\"speed\":8.5,\"stop_id\":\"51234\",\"ts\":1699999999}]}"
        );
    }

    #[test]
    fn trips_snapshot_matches_js() {
        let (ts, items) = decode_trips(&trips_payload()).unwrap();
        let snap = to_json_string(&snapshot("trips", ts, FETCHED, items));
        assert_eq!(
            snap,
            "{\"feed\":\"trips\",\"feed_ts\":1700000000,\"fetched_at\":1700000000000,\"count\":1,\"trips\":[{\"entity_id\":\"E1\",\"trip_id\":\"T-9\",\"route_id\":\"R5\",\"vehicle_id\":\"veh-9\",\"delay\":18446744073709552000,\"ts\":1699999998,\"stop_updates\":2}]}"
        );
    }

    #[test]
    fn alerts_snapshot_matches_js() {
        let (ts, items) = decode_alerts(&alerts_payload()).unwrap();
        let snap = to_json_string(&snapshot("alerts", ts, FETCHED, items));
        assert_eq!(
            snap,
            "{\"feed\":\"alerts\",\"feed_ts\":1700000000,\"fetched_at\":1700000000000,\"count\":1,\"alerts\":[{\"entity_id\":\"A1\",\"routes\":[\"R5\"],\"periods\":[{\"start\":1699000000,\"end\":null}],\"header\":\"Bridge closure\",\"description\":\"Buses detour via Main\"}]}"
        );
    }

    #[test]
    fn wire_errors_are_errors() {
        assert!(parse_fields(&[0x0a, 0x05, 0x01]).is_err()); // truncated bytes
        assert!(parse_fields(&[0x0b]).is_err()); // wire type 3 unsupported
        assert!(read_varint(&[0x80], &mut 0).is_err()); // truncated varint
    }

    #[test]
    fn empty_string_drops_to_null_only_where_js_uses_or() {
        // entity_id is read direct (stays ""), vehicle_id uses ||.
        let mut veh = Vec::new();
        field_str(1, "", &mut veh);
        let mut vp = Vec::new();
        field_bytes(8, &veh, &mut vp);
        let mut ent = Vec::new();
        field_str(1, "", &mut ent);
        field_bytes(4, &vp, &mut ent);
        let mut root = header(7);
        field_bytes(2, &ent, &mut root);
        let (_, items) = decode_vehicles(&root).unwrap();
        let s = to_json_string(&items[0]);
        assert!(s.contains("\"entity_id\":\"\""), "{s}");
        assert!(s.contains("\"vehicle_id\":null"), "{s}");
    }
}
