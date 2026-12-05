//! compile-world — U-003 world compiler: frozen OSM extract -> game
//! world data. Rust port of `tools/compile_world.py` (Zack's order:
//! all dev tooling is Rust). The Python file remains the reference
//! implementation until the owner verifies parity and retires it.
//!
//! Byte-identical outputs are the contract. The parity-critical
//! decisions (custom CPython-compatible JSON writer, round-half-even,
//! int() truncation, float evaluation order) are documented in
//! tools/rust/PORT-NOTES-compile-world.md.
//!
//! Run from the repo root, exactly like the Python:
//!   compile-world            (reads data/osm-dtes-core-raw.json,
//!                             writes data/world.json + data/collision.bin)

use serde_json::Value;
use sha2::{Digest, Sha256};
use std::fs;

const RAW: &str = "data/osm-dtes-core-raw.json";
const OUT_JSON: &str = "data/world.json";
const OUT_BIN: &str = "data/collision.bin";

const LAT0: f64 = 49.276; // SW corner of the V1 box
const LON0: f64 = -123.112;
const LAT1: f64 = 49.2845; // NE corner
const LON1: f64 = -123.075;
const PX: f64 = 8.0; // pixels per metre (Kimi V1 render scale)

const ROOF_PALETTE: [&str; 10] = [
    "#6b4a3a", "#59504c", "#715c46", "#4e4a52", "#7a4f42", "#5d6650", "#66584a", "#54423e",
    "#707a80", "#826550",
];

fn road_w(hw: &str) -> i64 {
    match hw {
        "motorway" => 14,
        "trunk" => 12,
        "primary" => 12,
        "secondary" => 10,
        "tertiary" => 9,
        "residential" => 8,
        "unclassified" => 8,
        "service" => 5,
        "footway" => 2,
        "path" => 2,
        "cycleway" => 2,
        "pedestrian" => 6,
        "steps" => 2,
        "living_street" => 7,
        "corridor" => 2,
        _ => 6, // Python: ROAD_W.get(hw, 6)
    }
}

/// Projection constants, computed with the same float operations in
/// the same order as the Python module level.
struct Proj {
    m_per_deg_lat: f64,
    m_per_deg_lon: f64,
    w_m: f64,
    h_m: f64,
}

impl Proj {
    fn new() -> Proj {
        let phi = ((LAT0 + LAT1) / 2.0).to_radians();
        let m_per_deg_lat =
            111132.92 - 559.82 * (2.0 * phi).cos() + 1.175 * (4.0 * phi).cos();
        let m_per_deg_lon = 111412.84 * phi.cos() - 93.5 * (3.0 * phi).cos();
        Proj {
            m_per_deg_lat,
            m_per_deg_lon,
            w_m: (LON1 - LON0) * m_per_deg_lon,
            h_m: (LAT1 - LAT0) * m_per_deg_lat,
        }
    }

    fn to_m(&self, lon: f64, lat: f64) -> (f64, f64) {
        (
            (lon - LON0) * self.m_per_deg_lon,
            (LAT1 - lat) * self.m_per_deg_lat,
        )
    }

    fn to_px(&self, lon: f64, lat: f64) -> [i64; 2] {
        let (x, y) = self.to_m(lon, lat);
        // Python round() on a float: round-half-even on the exact
        // binary value, returns int. f64::round_ties_even is the
        // same rule (requires rustc >= 1.77).
        [
            (x * PX).round_ties_even() as i64,
            (y * PX).round_ties_even() as i64,
        ]
    }
}

/// Python hashlib.sha256(f"osm-way-{id}") -> palette + detail seed.
fn roof_for(osm_id: i64) -> (&'static str, u32) {
    let h = Sha256::digest(format!("osm-way-{osm_id}").as_bytes());
    (
        ROOF_PALETTE[(h[0] as usize) % ROOF_PALETTE.len()],
        u32::from_be_bytes([h[1], h[2], h[3], h[4]]),
    )
}

// ----------------------------------------------------------------
// CPython-compatible JSON writing.
//
// The Python writes with json.dump(world, sort_keys=True,
// separators=(",", ":")) and the default ensure_ascii=True. serde_json's
// own serializer would emit non-ASCII names as raw UTF-8; the golden
// world.json escapes them as \uXXXX (34 escapes, CJK names), so the
// writer below reproduces CPython's escaping exactly and emits object
// keys in sort_keys order (hard-coded per struct — see PORT-NOTES).
// ----------------------------------------------------------------

/// Append `s` to `out` escaped exactly as CPython's json encoder with
/// ensure_ascii=True: short escapes for " \ and \b \f \n \r \t,
/// \u00xx for other control chars, and \uXXXX (UTF-16 code units,
/// surrogate pairs for astral chars) for everything outside 0x20..=0x7E.
fn esc(out: &mut String, s: &str) {
    out.push('"');
    for c in s.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            '\u{08}' => out.push_str("\\b"),
            '\u{0c}' => out.push_str("\\f"),
            c if (c as u32) < 0x20 => {
                out.push_str(&format!("\\u{:04x}", c as u32));
            }
            c if (c as u32) < 0x7f => out.push(c),
            c => {
                let mut buf = [0u16; 2];
                for unit in c.encode_utf16(&mut buf) {
                    out.push_str(&format!("\\u{:04x}", unit));
                }
            }
        }
    }
    out.push('"');
}

/// CPython repr() of a float, as json emits it: shortest string that
/// round-trips (Rust's Display for f64 is the same shortest form),
/// with a trailing ".0" for integral values (Python prints 945.0,
/// Rust prints 945). Only used for the origin constants.
fn py_float(v: f64) -> String {
    let s = format!("{v}");
    if s.contains('.') || s.contains('e') || s.contains('E') || !v.is_finite() {
        s
    } else {
        format!("{s}.0")
    }
}

/// Python round(x, 1) followed by repr(): the double nearest the
/// 1-decimal rounding of x, printed shortest. Rust's {:.1} renders
/// the correctly-rounded 1-decimal form of the same double, which is
/// that same digit string (see PORT-NOTES).
fn py_round1(v: f64) -> String {
    format!("{v:.1}")
}

fn px_pair(out: &mut String, p: &[i64; 2]) {
    out.push_str(&format!("[{},{}]", p[0], p[1]));
}

fn px_ring(out: &mut String, ring: &[[i64; 2]]) {
    out.push('[');
    for (i, p) in ring.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        px_pair(out, p);
    }
    out.push(']');
}

// ----------------------------------------------------------------
// Output records (field emission order = Python sort_keys order).
// ----------------------------------------------------------------

struct Building {
    id: i64,
    poly: Vec<[i64; 2]>,
    roof: &'static str,
    detail_seed: u32,
    name: Option<String>,
}

struct Road {
    id: i64,
    highway: String,
    width_m: i64,
    line: Vec<[i64; 2]>,
    name: Option<String>,
    service: Option<String>,
}

struct Poi {
    id: i64,
    kind: String,
    at: [i64; 2],
    name: Option<String>,
}

struct Surface {
    surface_id: String,
    kind: &'static str,
    ref_id: i64,
}

fn write_building(out: &mut String, b: &Building) {
    // sorted keys: detail_seed, id, name, poly, roof
    out.push_str(&format!("{{\"detail_seed\":{},\"id\":{}", b.detail_seed, b.id));
    if let Some(name) = &b.name {
        out.push_str(",\"name\":");
        esc(out, name);
    }
    out.push_str(",\"poly\":");
    px_ring(out, &b.poly);
    out.push_str(",\"roof\":");
    esc(out, b.roof);
    out.push('}');
}

fn write_road(out: &mut String, r: &Road) {
    // sorted keys: highway, id, line, name, service, width_m
    out.push_str("{\"highway\":");
    esc(out, &r.highway);
    out.push_str(&format!(",\"id\":{},\"line\":", r.id));
    px_ring(out, &r.line);
    if let Some(name) = &r.name {
        out.push_str(",\"name\":");
        esc(out, name);
    }
    if let Some(service) = &r.service {
        out.push_str(",\"service\":");
        esc(out, service);
    }
    out.push_str(&format!(",\"width_m\":{}}}", r.width_m));
}

fn write_poi(out: &mut String, p: &Poi) {
    // sorted keys: at, id, kind, name
    out.push_str("{\"at\":");
    px_pair(out, &p.at);
    out.push_str(&format!(",\"id\":{},\"kind\":", p.id));
    esc(out, &p.kind);
    if let Some(name) = &p.name {
        out.push_str(",\"name\":");
        esc(out, name);
    }
    out.push('}');
}

fn write_surface(out: &mut String, s: &Surface) {
    // sorted keys: kind, ref, surface_id
    out.push_str("{\"kind\":");
    esc(out, s.kind);
    out.push_str(&format!(",\"ref\":{},\"surface_id\":", s.ref_id));
    esc(out, &s.surface_id);
    out.push('}');
}

// ----------------------------------------------------------------
// Input accessors (serde_json is used for parsing only).
// ----------------------------------------------------------------

fn el_type(e: &Value) -> &str {
    e.get("type").and_then(Value::as_str).unwrap_or("")
}

fn el_id(e: &Value) -> i64 {
    e.get("id").and_then(Value::as_i64).unwrap_or(0)
}

fn tag<'a>(tags: &'a serde_json::Map<String, Value>, key: &str) -> Option<&'a str> {
    tags.get(key).and_then(Value::as_str)
}

/// Python truthiness for the tag lookups: `tags.get(k)` used in a
/// boolean context — missing and "" are both falsy.
fn truthy<'a>(v: Option<&'a str>) -> Option<&'a str> {
    v.filter(|s| !s.is_empty())
}

fn geom_of(e: &Value) -> Option<&Vec<Value>> {
    match e.get("geometry").and_then(Value::as_array) {
        // Python: `and geom` — an empty geometry list is falsy too.
        Some(g) if !g.is_empty() => Some(g),
        _ => None,
    }
}

fn geom_pt(g: &Value) -> (f64, f64) {
    (
        g.get("lon").and_then(Value::as_f64).unwrap_or(0.0),
        g.get("lat").and_then(Value::as_f64).unwrap_or(0.0),
    )
}

// ----------------------------------------------------------------
// Collision rasteriser — scanline even-odd fill, cell centres,
// building footprints only. Mirrors the Python fill_poly exactly,
// including int() truncation toward zero (Rust `as` casts on f64
// truncate the same way) and the (y1 <= yc < y2) edge rule.
// ----------------------------------------------------------------

fn fill_poly(grid: &mut [u8], gw: i64, gh: i64, pts_m: &[(f64, f64)]) {
    let mut min_y = f64::INFINITY;
    let mut max_y = f64::NEG_INFINITY;
    for p in pts_m {
        if p.1 < min_y {
            min_y = p.1;
        }
        if p.1 > max_y {
            max_y = p.1;
        }
    }
    let y0 = (min_y as i64).max(0);
    let y1 = (max_y as i64).min(gh - 1);
    let n = pts_m.len();
    for row in y0..=y1 {
        let yc = row as f64 + 0.5;
        let mut xs: Vec<f64> = Vec::new();
        for i in 0..n {
            let (x1, y1p) = pts_m[i];
            let (x2, y2p) = pts_m[(i + 1) % n];
            if (y1p <= yc && yc < y2p) || (y2p <= yc && yc < y1p) {
                xs.push(x1 + (yc - y1p) * (x2 - x1) / (y2p - y1p));
            }
        }
        xs.sort_by(|a, b| a.partial_cmp(b).unwrap());
        let mut k = 0;
        while k + 1 < xs.len() {
            let xa = (xs[k] as i64).max(0);
            let xb = (xs[k + 1] as i64).min(gw - 1);
            let base = row * gw;
            for cx in xa..=xb {
                grid[(base + cx) as usize] = 1;
            }
            k += 2;
        }
    }
}

fn main() {
    let proj = Proj::new();
    let gw = proj.w_m as i64; // Python int(W_M): truncation
    let gh = proj.h_m as i64;

    let raw_text = fs::read_to_string(RAW).expect("read raw OSM extract");
    let doc: Value = serde_json::from_str(&raw_text).expect("parse raw OSM extract");
    let mut els: Vec<&Value> = doc
        .get("elements")
        .and_then(Value::as_array)
        .map(|a| a.iter().collect())
        .unwrap_or_default();
    // Python: sorted(els, key=lambda e: (e["type"], e["id"])) —
    // Vec::sort_by is stable, like Python's sort.
    els.sort_by(|a, b| el_type(a).cmp(el_type(b)).then(el_id(a).cmp(&el_id(b))));

    let empty_tags = serde_json::Map::new();
    let mut buildings: Vec<Building> = Vec::new();
    let mut roads: Vec<Road> = Vec::new();
    let mut pois: Vec<Poi> = Vec::new();
    let mut surfaces: Vec<Surface> = Vec::new();
    let mut grid = vec![0u8; (gw * gh) as usize];

    for e in &els {
        let tags = e
            .get("tags")
            .and_then(Value::as_object)
            .unwrap_or(&empty_tags);
        let geom = geom_of(e);
        let etype = el_type(e);
        let eid = el_id(e);

        if etype == "way" && tags.contains_key("building") {
            if let Some(geom) = geom {
                let ring_m: Vec<(f64, f64)> = geom
                    .iter()
                    .map(|g| {
                        let (lon, lat) = geom_pt(g);
                        proj.to_m(lon, lat)
                    })
                    .collect();
                let ring_px: Vec<[i64; 2]> = geom
                    .iter()
                    .map(|g| {
                        let (lon, lat) = geom_pt(g);
                        proj.to_px(lon, lat)
                    })
                    .collect();
                let (roof, detail_seed) = roof_for(eid);
                buildings.push(Building {
                    id: eid,
                    poly: ring_px,
                    roof,
                    detail_seed,
                    name: truthy(tag(tags, "name")).map(str::to_string),
                });
                surfaces.push(Surface {
                    surface_id: format!("surf-b{eid}"),
                    kind: "building",
                    ref_id: eid,
                });
                fill_poly(&mut grid, gw, gh, &ring_m);
            }
        } else if etype == "way" && tags.contains_key("highway") {
            if let Some(geom) = geom {
                let hw = tag(tags, "highway").unwrap_or("").to_string();
                roads.push(Road {
                    id: eid,
                    width_m: road_w(&hw),
                    highway: hw,
                    line: geom
                        .iter()
                        .map(|g| {
                            let (lon, lat) = geom_pt(g);
                            proj.to_px(lon, lat)
                        })
                        .collect(),
                    name: truthy(tag(tags, "name")).map(str::to_string),
                    service: truthy(tag(tags, "service")).map(str::to_string),
                });
                surfaces.push(Surface {
                    surface_id: format!("surf-r{eid}"),
                    kind: "street",
                    ref_id: eid,
                });
            }
        }

        // Python: kind = tags.get("amenity") or tags.get("shop")
        let kind = truthy(tag(tags, "amenity")).or_else(|| truthy(tag(tags, "shop")));
        if let Some(kind) = kind {
            if etype == "node" || geom.is_some() {
                let at = if etype == "node" {
                    let lon = e.get("lon").and_then(Value::as_f64).unwrap_or(0.0);
                    let lat = e.get("lat").and_then(Value::as_f64).unwrap_or(0.0);
                    proj.to_px(lon, lat)
                } else {
                    let geom = geom.unwrap();
                    let (mut sx, mut sy) = (0.0f64, 0.0f64);
                    for g in geom {
                        let (lon, lat) = geom_pt(g);
                        sx += lon;
                        sy += lat;
                    }
                    let n = geom.len() as f64;
                    proj.to_px(sx / n, sy / n)
                };
                pois.push(Poi {
                    id: eid,
                    kind: kind.to_string(),
                    at,
                    name: truthy(tag(tags, "name")).map(str::to_string),
                });
            }
        }
    }

    let alleys = roads
        .iter()
        .filter(|r| r.service.as_deref() == Some("alley"))
        .count();
    let blocked: u64 = grid.iter().map(|&b| b as u64).sum();
    let width_px = (proj.w_m * PX).round_ties_even() as i64;
    let height_px = (proj.h_m * PX).round_ties_even() as i64;

    // world object — sorted keys: buildings, meta, pois, roads, surfaces
    let mut out = String::new();
    out.push_str("{\"buildings\":[");
    for (i, b) in buildings.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        write_building(&mut out, b);
    }
    // meta — sorted keys: collision, height_m, height_px, origin,
    // scale_px_per_m, width_m, width_px;
    // collision — sorted keys: blocked, cell_m, file, h, w;
    // origin — sorted keys: lat, lon.
    out.push_str("],\"meta\":{\"collision\":{");
    out.push_str(&format!(
        "\"blocked\":{blocked},\"cell_m\":1,\"file\":\"collision.bin\",\"h\":{gh},\"w\":{gw}"
    ));
    out.push_str(&format!(
        "}},\"height_m\":{},\"height_px\":{},\"origin\":{{\"lat\":{},\"lon\":{}}},\"scale_px_per_m\":8,\"width_m\":{},\"width_px\":{}}},\"pois\":[",
        py_round1(proj.h_m),
        height_px,
        py_float(LAT0),
        py_float(LON0),
        py_round1(proj.w_m),
        width_px,
    ));
    for (i, p) in pois.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        write_poi(&mut out, p);
    }
    out.push_str("],\"roads\":[");
    for (i, r) in roads.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        write_road(&mut out, r);
    }
    out.push_str("],\"surfaces\":[");
    for (i, s) in surfaces.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        write_surface(&mut out, s);
    }
    out.push_str("]}");

    // Python: json.dump writes no trailing newline; grid written raw.
    fs::write(OUT_JSON, out).expect("write world.json");
    fs::write(OUT_BIN, &grid).expect("write collision.bin");

    println!(
        "world: {}x{}px ({:.0}x{:.0} m)",
        width_px, height_px, proj.w_m, proj.h_m
    );
    println!(
        "buildings={} roads={} alleys={} pois={} surfaces={}",
        buildings.len(),
        roads.len(),
        alleys,
        pois.len(),
        surfaces.len()
    );
    println!(
        "collision blocked cells={} / {} ({:.1}% built)",
        blocked,
        gw * gh,
        100.0 * blocked as f64 / (gw * gh) as f64
    );
}
