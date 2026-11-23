//! U-004 corner layouts: Main & Hastings as data overlays.
//!
//! Port of `tools/build_corners.py` (see
//! `tools/rust/PORT-NOTES-build-corners.md` for parity notes).
//! All anchor geometry is FOUND in the compiled world (street
//! polylines, the alley between Main and Gore, the Carnegie POI,
//! the nearest NW pharmacy) — nothing is hand-placed. Zones are
//! emitted in world pixels with the behaviour rules from
//! docs/KIMI-V1-SCOPE.md (corners section).
//!
//! Reads `data/world.json`, writes `data/corners.json`, both
//! relative to the current working directory — same as the Python.

use serde_json::{Map, Value};
use std::fs;

type Pt = [f64; 2];

fn as_pt(v: &Value) -> Pt {
    let a = v.as_array().expect("point must be an array");
    [
        a[0].as_f64().expect("point x must be a number"),
        a[1].as_f64().expect("point y must be a number"),
    ]
}

fn line_of(road: &Value) -> Vec<Pt> {
    road["line"]
        .as_array()
        .expect("road line must be an array")
        .iter()
        .map(as_pt)
        .collect()
}

/// Python `round()` on a float: round-half-to-even on the exact
/// double value, returned as an int. (`f64::round` would be
/// half-away-from-zero — NOT equivalent, e.g. round(2.5) == 2.)
fn py_round(x: f64) -> i64 {
    let f = x.floor();
    let d = x - f;
    if d < 0.5 {
        f as i64
    } else if d > 0.5 {
        (f + 1.0) as i64
    } else if f.rem_euclid(2.0) == 0.0 {
        f as i64
    } else {
        (f + 1.0) as i64
    }
}

fn seg_int(p1: Pt, p2: Pt, p3: Pt, p4: Pt) -> Option<Pt> {
    let d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
    if d == 0.0 {
        return None;
    }
    let t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
    let u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
    if (0.0..=1.0).contains(&t) && (0.0..=1.0).contains(&u) {
        Some([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])])
    } else {
        None
    }
}

fn lines_intersect(a_lines: &[Vec<Pt>], b_lines: &[Vec<Pt>]) -> Option<Pt> {
    for a in a_lines {
        for i in 0..a.len().saturating_sub(1) {
            for b in b_lines {
                for j in 0..b.len().saturating_sub(1) {
                    if let Some(p) = seg_int(a[i], a[i + 1], b[j], b[j + 1]) {
                        return Some(p);
                    }
                }
            }
        }
    }
    None
}

fn rect(x0: f64, y0: f64, x1: f64, y1: f64) -> Vec<[i64; 2]> {
    vec![
        [py_round(x0), py_round(y0)],
        [py_round(x1), py_round(y0)],
        [py_round(x1), py_round(y1)],
        [py_round(x0), py_round(y1)],
    ]
}

/// Ray-casting point-in-polygon, same formulation as the Python.
fn inside(pt: Pt, poly: &[[i64; 2]]) -> bool {
    let (x, y) = (pt[0], pt[1]);
    let mut ok = false;
    let n = poly.len();
    for i in 0..n {
        let (x1, y1) = (poly[i][0] as f64, poly[i][1] as f64);
        let (x2, y2) = (poly[(i + 1) % n][0] as f64, poly[(i + 1) % n][1] as f64);
        if (y1 > y) != (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 {
            ok = !ok;
        }
    }
    ok
}

/// Euclidean distance. (Python `math.dist` uses a scaled
/// algorithm; results can differ by 1 ulp. Only feeds the
/// pharmacy sort + stdout print — never the output file.)
fn dist(a: Pt, b: Pt) -> f64 {
    let dx = a[0] - b[0];
    let dy = a[1] - b[1];
    (dx * dx + dy * dy).sqrt()
}

/// Approximation of Python's `repr()` for a string, for the
/// stdout pharmacy list only: single quotes unless the string
/// contains a single quote and no double quote.
fn py_repr(s: &str) -> String {
    let quote = if s.contains('\'') && !s.contains('"') {
        '"'
    } else {
        '\''
    };
    let mut out = String::new();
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
            c => out.push(c),
        }
    }
    out.push(quote);
    out
}

struct Zone {
    zone: &'static str,
    poly: Vec<[i64; 2]>,
    rules: Vec<&'static str>,
}

fn main() {
    let text = fs::read_to_string("data/world.json").expect("read data/world.json");
    let w: Value = serde_json::from_str(&text).expect("parse data/world.json");

    // Keep the raw JSON number for output: Python passes the
    // loaded value through, so an integer `8` in world.json is
    // written back as `8`, not `8.0`.
    let px_num = w["meta"]["scale_px_per_m"].clone();
    let px: f64 = px_num
        .as_f64()
        .expect("meta.scale_px_per_m must be a number");

    let roads = w["roads"].as_array().expect("roads must be an array");
    let pois = w["pois"].as_array().expect("pois must be an array");

    let lines_named = |name: &str| -> Vec<Vec<Pt>> {
        roads
            .iter()
            .filter(|r| r.get("name").and_then(Value::as_str) == Some(name))
            .map(line_of)
            .collect()
    };

    let main_l = lines_named("Main Street");
    let hast_l = lines_named("East Hastings Street");
    let pend_l = lines_named("East Pender Street");
    let gore_l = lines_named("Gore Avenue");
    assert!(
        !main_l.is_empty() && !hast_l.is_empty() && !pend_l.is_empty() && !gore_l.is_empty(),
        "named streets missing"
    );

    let ix_pt = lines_intersect(&main_l, &hast_l);
    assert!(ix_pt.is_some(), "Main x Hastings intersection not found");
    let ix_pt = ix_pt.unwrap();
    let (ix, iy) = (ix_pt[0], ix_pt[1]);

    // Gore Ave x position at Hastings' y (for extent reference)
    let gore_x = match lines_intersect(&gore_l, &hast_l) {
        Some(g) => g[0],
        None => ix + 100.0 * px,
    };

    // First alley east of Main crossing the Hastings line (the
    // merch block's east edge, "alley halfway towards Gore").
    let mut alley_x: Option<f64> = None;
    for r in roads {
        if r.get("service").and_then(Value::as_str) != Some("alley") {
            continue;
        }
        let line = line_of(r);
        let xs: Vec<f64> = line.iter().map(|p| p[0]).collect();
        let ys: Vec<f64> = line.iter().map(|p| p[1]).collect();
        let min_xs = xs.iter().copied().fold(f64::INFINITY, f64::min);
        let max_xs = xs.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let min_ys = ys.iter().copied().fold(f64::INFINITY, f64::min);
        let max_ys = ys.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        if min_xs > ix + 5.0 * px && max_xs < gore_x && min_ys < iy && iy < max_ys {
            let cand = xs.iter().sum::<f64>() / xs.len() as f64;
            if alley_x.is_none() || cand < alley_x.unwrap() {
                alley_x = Some(cand);
            }
        }
    }
    assert!(alley_x.is_some(), "no alley found between Main and Gore");
    let alley_x = alley_x.unwrap();

    println!(
        "intersection Main x Hastings at px ({:.0},{:.0}); alley east edge at x={:.0} ({:.0} m east of Main); Gore at {:.0} m",
        ix,
        iy,
        alley_x,
        (alley_x - ix) / px,
        (gore_x - ix) / px
    );

    let pend_y = lines_intersect(&main_l, &pend_l)
        .expect("Main x Pender intersection not found")[1];
    let main_west_x = ix - 11.0 * px; // Main St half-width ~11 m
    let main_east_x = ix + 11.0 * px;
    let hast_north_y = iy - 13.0 * px; // Hastings half-width ~13 m
    let hast_south_y = iy + 13.0 * px;
    let depth = 16.0 * px; // frontage band depth

    // Zone rules carry Zack's corner descriptions verbatim —
    // do not paraphrase.
    let zones: Vec<Zone> = vec![
        Zone {
            zone: "merch_block_south",
            poly: rect(ix, hast_south_y, alley_x, hast_south_y + depth),
            rules: vec![
                "vendors lay out cardboard/bag/blanket merch setups, purchasable",
                "dense hanging-out population at all hours",
            ],
        },
        Zone {
            zone: "merch_block_main_east",
            poly: rect(main_east_x, iy, main_east_x + depth, pend_y),
            rules: vec!["merch setups continue down the east side of Main to Pender"],
        },
        Zone {
            zone: "native_block",
            poly: rect(ix, hast_north_y - depth, alley_x, hast_north_y),
            rules: vec!["Indigenous smoke vendors", "no generic hangout crowd"],
        },
        Zone {
            zone: "benches_south",
            poly: rect(ix - 60.0 * px, hast_south_y, ix, hast_south_y + 8.0 * px),
            rules: vec!["benches, very busy always", "dealer concentration"],
        },
        Zone {
            zone: "carnegie_sw",
            poly: rect(main_west_x - 90.0 * px, hast_south_y, main_west_x, pend_y),
            rules: vec![
                "Carnegie Community Centre quadrant",
                "steady community population",
            ],
        },
        Zone {
            zone: "nw_corner",
            poly: rect(
                main_west_x - 90.0 * px,
                hast_north_y - depth,
                main_west_x,
                hast_north_y,
            ),
            rules: vec!["no hanging-out crowd", "smoke vendors + the big pharmacy"],
        },
    ];

    // Verification anchors: Carnegie POI inside carnegie_sw;
    // nearest pharmacy NW of the intersection.
    let carn: Vec<&Value> = pois
        .iter()
        .filter(|p| p.get("name").and_then(Value::as_str) == Some("Carnegie Community Centre"))
        .collect();
    assert!(
        !carn.is_empty() && inside(as_pt(&carn[0]["at"]), &zones[4].poly),
        "Carnegie POI not in SW zone"
    );

    let mut pharm: Vec<&Value> = pois
        .iter()
        .filter(|p| {
            p.get("kind").and_then(Value::as_str) == Some("pharmacy") && {
                let at = as_pt(&p["at"]);
                at[0] < ix && at[1] < iy
            }
        })
        .collect();
    pharm.sort_by(|a, b| {
        dist(as_pt(&a["at"]), ix_pt)
            .partial_cmp(&dist(as_pt(&b["at"]), ix_pt))
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    println!("Carnegie POI verified inside carnegie_sw zone");
    let shown: Vec<String> = pharm
        .iter()
        .take(3)
        .map(|p| {
            let name = match p.get("name") {
                Some(Value::String(s)) => py_repr(s),
                _ => "None".to_string(),
            };
            format!(
                "({}, {})",
                name,
                py_round(dist(as_pt(&p["at"]), ix_pt) / px)
            )
        })
        .collect();
    println!(
        "NW pharmacies found: [{}] (name, metres from corner)",
        shown.join(", ")
    );

    // Output object. serde_json::Map (default features, no
    // preserve_order) is a BTreeMap, so keys serialize sorted —
    // matching Python's json.dump(sort_keys=True).
    let mut meta = Map::new();
    meta.insert(
        "intersection_px".to_string(),
        Value::Array(vec![Value::from(py_round(ix)), Value::from(py_round(iy))]),
    );
    meta.insert(
        "alley_east_edge_px".to_string(),
        Value::from(py_round(alley_x)),
    );
    meta.insert("scale_px_per_m".to_string(), px_num);

    let zones_json: Vec<Value> = zones
        .iter()
        .map(|z| {
            let mut m = Map::new();
            m.insert(
                "poly".to_string(),
                Value::Array(
                    z.poly
                        .iter()
                        .map(|p| Value::Array(vec![Value::from(p[0]), Value::from(p[1])]))
                        .collect(),
                ),
            );
            m.insert(
                "rules".to_string(),
                Value::Array(z.rules.iter().map(|r| Value::from(*r)).collect()),
            );
            m.insert("zone".to_string(), Value::from(z.zone));
            Value::Object(m)
        })
        .collect();

    let mut out = Map::new();
    out.insert("meta".to_string(), Value::Object(meta));
    out.insert("zones".to_string(), Value::Array(zones_json));

    // Python: json.dump(out, f, sort_keys=True, indent=1) —
    // one-space indent, ": " after keys, no trailing newline.
    let mut buf: Vec<u8> = Vec::new();
    let formatter = serde_json::ser::PrettyFormatter::with_indent(b" ");
    let mut ser = serde_json::Serializer::with_formatter(&mut buf, formatter);
    serde::Serialize::serialize(&Value::Object(out), &mut ser).expect("serialize corners");
    fs::write("data/corners.json", &buf).expect("write data/corners.json");

    println!("corners.json: {} zones written", zones.len());
}
