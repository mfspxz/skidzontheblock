//! U-004 corner layouts: Main & Hastings as data overlays.
//!
//! Originally a port of `tools/build_corners.py` compiling
//! zones from `data/world.json` (see
//! `tools/rust/PORT-NOTES-build-corners.md`). Wave 10
//! (ZONE-FRAME, receipts/ZONE-FRAME-laneC.md) found that the
//! compiled frame is not the frame the shipped client plays
//! in: read as playable coordinates, the compiled blanket
//! zone covered building ground while the blanket row stood
//! outside it. The compiler now compiles the same zones —
//! same rules, same metre depths and spans — from the
//! PLAYABLE frame's anchors instead:
//! `data/playable-anchors.json`, measured from the shipped
//! client by `tools/measure-playable-frame.mjs` (Map street
//! rects, the DTES_ALLEYS mid-block lane, the merch-block
//! stall row). Nothing is hand-placed here either: every
//! number comes from the anchors file.
//!
//! Two derivation adjustments vs the compiled record, both
//! forced by measured evidence (full table in the receipt):
//! 1. merch_block_south's east edge is the blanket row's
//!    defined east limit (merch-block.json hastings-south
//!    maximumAlong 0.5 of Main→Gore), not the mid-block
//!    alley: the alley edge never contained the shipped row
//!    in either frame (alley at along 0.352 compiled / 0.245
//!    playable; the row runs to along 0.49). The alley
//!    remains native_block's east edge, as compiled.
//! 2. merch_block_main_east starts at the south blanket
//!    band's south edge, not at Hastings' centreline: in the
//!    playable frame the strip (128 × 592) would be SMALLER
//!    than the south zone (720 × 128) and U-026's
//!    smallest-zone-wins precedence would hand the Hastings
//!    sidewalk stall blanket-main-01 to the Main strip. The
//!    compiled record gave the corner square to the south
//!    zone; starting the strip where the south band ends
//!    keeps that ownership and removes the overlap.
//!
//! Reads `data/playable-anchors.json`, writes
//! `data/corners.json`, both relative to the current
//! working directory.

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

/// Python `round()` on a float: round-half-to-even on the
/// exact double value, returned as an int. (Kept from the
/// original port: anchor values pass through the same
/// rounding the compiled record used.)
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

fn rect(x0: f64, y0: f64, x1: f64, y1: f64) -> Vec<[i64; 2]> {
    vec![
        [py_round(x0), py_round(y0)],
        [py_round(x1), py_round(y0)],
        [py_round(x1), py_round(y1)],
        [py_round(x0), py_round(y1)],
    ]
}

/// Ray-casting point-in-polygon, same formulation as the
/// original port.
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

struct Zone {
    zone: &'static str,
    poly: Vec<[i64; 2]>,
    rules: Vec<&'static str>,
}

fn anchor_f64(a: &Value, key: &str) -> f64 {
    a[key]
        .as_f64()
        .unwrap_or_else(|| panic!("playable anchor {key} must be a number"))
}

fn main() {
    let text = fs::read_to_string("data/playable-anchors.json")
        .expect("read data/playable-anchors.json (run tools/measure-playable-frame.mjs)");
    let a: Value = serde_json::from_str(&text).expect("parse data/playable-anchors.json");

    // Keep the raw JSON number for output: an integer `8` in
    // the anchors is written back as `8`, not `8.0`.
    let px_num = a["scale_px_per_m"].clone();
    let px: f64 = px_num
        .as_f64()
        .expect("scale_px_per_m must be a number");

    let ix_pt = as_pt(&a["intersection_px"]);
    let (ix, iy) = (ix_pt[0], ix_pt[1]);
    let hast_north_y = anchor_f64(&a, "hastings_north_y");
    let hast_south_y = anchor_f64(&a, "hastings_south_y");
    let main_west_x = anchor_f64(&a, "main_west_x");
    let main_east_x = anchor_f64(&a, "main_east_x");
    let pend_y = anchor_f64(&a, "pender_center_y");
    let alley_x = anchor_f64(&a, "alley_midblock_x");
    let row_east_x = anchor_f64(&a, "blanket_row_east_limit_px");

    println!(
        "playable frame: intersection Main x Hastings at px ({:.0},{:.0}); mid-block alley at x={:.0}; blanket row east limit {:.0}",
        ix, iy, alley_x, row_east_x
    );

    let depth = 16.0 * px; // frontage band depth, as compiled

    // Zone rules carry Zack's corner descriptions verbatim —
    // do not paraphrase. (Unchanged from the compiled record.)
    let zones: Vec<Zone> = vec![
        Zone {
            zone: "merch_block_south",
            poly: rect(ix, hast_south_y, row_east_x, hast_south_y + depth),
            rules: vec![
                "vendors lay out cardboard/bag/blanket merch setups, purchasable",
                "dense hanging-out population at all hours",
            ],
        },
        Zone {
            // Starts where the south band ends (adjustment 2,
            // header): the corner square stays the south
            // zone's, exactly as the compiled record resolved
            // it, and the two blanket strips share an edge.
            zone: "merch_block_main_east",
            poly: rect(main_east_x, hast_south_y + depth, main_east_x + depth, pend_y),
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

    // Verification anchors, all in the playable frame:
    // Carnegie POI inside carnegie_sw; the intersection in
    // NO zone (the crossing is no corner's ground, U-026);
    // every shipped stall inside a merch-blanket zone, with
    // the blanket row inside merch_block_south.
    let by_id = |id: &str| zones.iter().find(|z| z.zone == id).expect("zone exists");
    let carn = as_pt(&a["carnegie_at"]);
    assert!(
        inside(carn, &by_id("carnegie_sw").poly),
        "Carnegie POI not in carnegie_sw zone"
    );
    assert!(
        zones.iter().all(|z| !inside(ix_pt, &z.poly)),
        "the intersection must belong to no zone"
    );
    let stalls = a["stalls"].as_array().expect("anchors carry the stall row");
    for stall in stalls {
        let at = as_pt(&stall["at"]);
        let id = stall["id"].as_str().expect("stall id");
        let layout = stall["layout"].as_str().expect("stall layout");
        let home = if layout == "hastings-south" {
            assert!(
                inside(at, &by_id("merch_block_south").poly),
                "blanket row stall {id} not in merch_block_south"
            );
            "merch_block_south"
        } else if inside(at, &by_id("merch_block_main_east").poly) {
            "merch_block_main_east"
        } else {
            // bag-main-pender-06 stands on the corner square
            // (Main's east sidewalk, 74 px south of Hastings'
            // edge): the compiled record's overlap rule gave
            // that square to the south zone, and adjustment 2
            // keeps it there. Same kind, same presence.
            assert!(
                inside(at, &by_id("merch_block_south").poly),
                "main-east stall {id} in no merch zone"
            );
            "merch_block_south (corner square)"
        };
        println!("  stall {id} -> {home}");
    }

    println!("Carnegie POI verified inside carnegie_sw zone");
    println!("intersection verified as no corner's ground");

    // Output object. serde_json::Map (default features, no
    // preserve_order) is a BTreeMap, so keys serialize sorted —
    // matching the compiled record's format.
    let mut meta = Map::new();
    meta.insert(
        "intersection_px".to_string(),
        Value::Array(vec![Value::from(py_round(ix)), Value::from(py_round(iy))]),
    );
    meta.insert(
        "alley_east_edge_px".to_string(),
        Value::from(py_round(alley_x)),
    );
    meta.insert(
        "blanket_row_east_edge_px".to_string(),
        Value::from(py_round(row_east_x)),
    );
    meta.insert("frame".to_string(), Value::from("playable"));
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

    // Same format as the compiled record: one-space indent,
    // ": " after keys, no trailing newline.
    let mut buf: Vec<u8> = Vec::new();
    let formatter = serde_json::ser::PrettyFormatter::with_indent(b" ");
    let mut ser = serde_json::Serializer::with_formatter(&mut buf, formatter);
    serde::Serialize::serialize(&Value::Object(out), &mut ser).expect("serialize corners");
    fs::write("data/corners.json", &buf).expect("write data/corners.json");

    println!("corners.json: {} zones written (playable frame)", zones.len());
}
