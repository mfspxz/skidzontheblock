//! U-004 corner layouts: Main & Hastings as data overlays.
//!
//! Originally a port of `tools/build_corners.py` (retired to
//! `tools/python-legacy/build_corners.py` on 2026-11-23; the
//! retirement note is `tools/python-legacy/RETIRED.md`) compiling
//! zones from `data/world.json` (see
//! `tools/rust/PORT-NOTES-build-corners.md`). That parity claim is
//! the port's history, not this binary's contract: the tool no
//! longer reads `data/world.json` at all. Wave 10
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
//!
//! Wave 13 (POPULATION PASS) extends this compiler with the
//! DERIVED layer and a second output. The six zones above
//! are set pieces the principal authored from memory — one
//! corner of ~40 blocks. The principal's order: populate
//! the REST of the DTES by generalizing the set pieces'
//! rules over the real data, not by hand-authoring more
//! corners. So this compiler now also reads
//! `data/derived-anchors.json` (measured from the shipped
//! client by tools/measure-derived-frame.mjs: the street
//! grid, the 895 snapped places, the 7 SRO sites, and the
//! derivation dials) and derives a zone for every block
//! face the data supports:
//!
//!   faces     every block face in the grid — both sides
//!             of every avenue segment between cross
//!             streets, both sides of every cross segment
//!             between avenues — running from the street
//!             edge to the block's midline (the depth cap
//!             is a dial, for the grid's deep fringes).
//!   members   each place is dealt to its NEAREST face
//!             (point-to-rect distance, ties to the
//!             earliest face in grid order) inside the
//!             membership band; beyond it, the place is
//!             open street and the record says why. SRO
//!             sites are dealt the same way and mark their
//!             face as SRO frontage.
//!   classify  by the set pieces' vocabulary, in priority
//!             order (thresholds are dials in the anchors):
//!             R1 a pharmacy member anchors the face
//!                (anchored-retail — the NW corner's rule:
//!                vendors + pharmacy security, no crowd);
//!             R2 a pub cluster makes bar frontage (the
//!                Lamplighter pattern: evening crowd, door
//!                security, late trade);
//!             R3 SRO frontage makes doorway ground
//!                (residents on the stoop);
//!             R4 a services/civic cluster makes service
//!                ground (Carnegie's rule: queues,
//!                outreach, community);
//!             R5 a food/convenience cluster makes retail
//!                frontage (the blanket's rule: vendors
//!                and crowd);
//!             R6 park-flagged or unnamed-place clusters
//!                make bench ground (the benches' rule:
//!                dealers and crowd).
//!             A face under the member minimum with no
//!             anchor (R1/R3) stays open street.
//!   supremacy the set pieces win: derived faces are
//!             clipped against the six set-piece polygons,
//!             and cross-street faces are clipped against
//!             avenue faces (the avenue owns its corner
//!             squares — the same resolution as Wave 10's
//!             adjustment 2). Slivers under the dial
//!             minimums are dropped, not emitted.
//!
//! Second output: `client/data/corners.json` — the runtime
//! record. It carries the six set pieces WITH their
//! presentation layer (label/kind/style literals below,
//! verbatim from the U-026 record this compiler now owns),
//! the derived zones under `derivedZones` (each with its
//! derivation trace: face, rule, member places, kind
//! counts, SROs), and `openStreets`: every place no zone
//! covers, with its reason. The compiler asserts the
//! coverage ledger is exact: every one of the 895 places
//! is inside some zone or in openStreets, never both
//! silently, and no derived piece touches a set piece.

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
    // Presentation for the runtime record (client/data/
    // corners.json), verbatim from the U-026 record. The
    // data/corners.json writer below does not emit these.
    label: &'static str,
    kind: &'static str,
    style: Style,
}

struct Style {
    fill: &'static str,
    edge: &'static str,
    pattern: &'static str,
    pattern_color: Option<&'static str>,
    pattern_step_px: i64,
    edge_width_px: i64,
    label_color: &'static str,
}

impl Style {
    fn to_json(&self) -> Value {
        let mut m = Map::new();
        m.insert("fill".to_string(), Value::from(self.fill));
        m.insert("edge".to_string(), Value::from(self.edge));
        m.insert("pattern".to_string(), Value::from(self.pattern));
        m.insert(
            "patternColor".to_string(),
            self.pattern_color.map(Value::from).unwrap_or(Value::Null),
        );
        m.insert("patternStepPx".to_string(), Value::from(self.pattern_step_px));
        m.insert("edgeWidthPx".to_string(), Value::from(self.edge_width_px));
        m.insert("labelColor".to_string(), Value::from(self.label_color));
        Value::Object(m)
    }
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
            label: "Merch Blanket — Hastings, south side",
            kind: "merch-blanket",
            style: Style { fill: "rgba(198,64,44,0.20)", edge: "#e2725b", pattern: "checker", pattern_color: Some("rgba(255,190,120,0.35)"), pattern_step_px: 16, edge_width_px: 2, label_color: "#ffb59a" },
        },
        Zone {
            // Starts where the south band ends (adjustment 2,
            // header): the corner square stays the south
            // zone's, exactly as the compiled record resolved
            // it, and the two blanket strips share an edge.
            zone: "merch_block_main_east",
            poly: rect(main_east_x, hast_south_y + depth, main_east_x + depth, pend_y),
            rules: vec!["merch setups continue down the east side of Main to Pender"],
            label: "Merch Blanket — Main, east side",
            kind: "merch-blanket",
            style: Style { fill: "rgba(198,64,44,0.14)", edge: "#d1603d", pattern: "checker", pattern_color: Some("rgba(255,190,120,0.28)"), pattern_step_px: 16, edge_width_px: 2, label_color: "#ffb59a" },
        },
        Zone {
            zone: "native_block",
            poly: rect(ix, hast_north_y - depth, alley_x, hast_north_y),
            rules: vec!["Indigenous smoke vendors", "no generic hangout crowd"],
            label: "Native Block",
            kind: "native-block",
            style: Style { fill: "rgba(38,120,113,0.22)", edge: "#39a08f", pattern: "stripes", pattern_color: Some("rgba(240,220,160,0.40)"), pattern_step_px: 12, edge_width_px: 2, label_color: "#bfe8dc" },
        },
        Zone {
            zone: "benches_south",
            poly: rect(ix - 60.0 * px, hast_south_y, ix, hast_south_y + 8.0 * px),
            rules: vec!["benches, very busy always", "dealer concentration"],
            label: "The Benches",
            kind: "benches",
            style: Style { fill: "rgba(96,84,60,0.25)", edge: "#a98f5f", pattern: "planks", pattern_color: Some("rgba(220,200,150,0.35)"), pattern_step_px: 14, edge_width_px: 2, label_color: "#e6d3a3" },
        },
        Zone {
            zone: "carnegie_sw",
            poly: rect(main_west_x - 90.0 * px, hast_south_y, main_west_x, pend_y),
            rules: vec![
                "Carnegie Community Centre quadrant",
                "steady community population",
            ],
            label: "Carnegie SW",
            kind: "carnegie",
            style: Style { fill: "rgba(70,80,110,0.20)", edge: "#7d8db0", pattern: "solid", pattern_color: None, pattern_step_px: 0, edge_width_px: 2, label_color: "#c3cfe8" },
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
            label: "NW Corner — the big pharmacy",
            kind: "nw-corner",
            style: Style { fill: "rgba(180,180,160,0.16)", edge: "#cfd0b8", pattern: "cross", pattern_color: Some("rgba(240,240,220,0.40)"), pattern_step_px: 28, edge_width_px: 2, label_color: "#eeeed8" },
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

    // ---- Wave 13: the derived layer + the runtime record ----
    let derived = derive_zones(&zones);

    let mut client_meta = Map::new();
    client_meta.insert(
        "alley_east_edge_px".to_string(),
        Value::from(py_round(alley_x)),
    );
    client_meta.insert(
        "blanket_row_east_edge_px".to_string(),
        Value::from(py_round(row_east_x)),
    );
    client_meta.insert("frame".to_string(), Value::from("playable"));
    client_meta.insert(
        "intersection_px".to_string(),
        Value::Array(vec![Value::from(py_round(ix)), Value::from(py_round(iy))]),
    );
    client_meta.insert(
        "runtime".to_string(),
        Value::from("client/js/v1-corners.js"),
    );
    client_meta.insert("scale_px_per_m".to_string(), a["scale_px_per_m"].clone());
    client_meta.insert(
        "source".to_string(),
        Value::from("U-004 corner layouts recompiled in the playable frame (Lane C Wave 10, ZONE-FRAME): build-corners over data/playable-anchors.json, measured from the shipped client by tools/measure-playable-frame.mjs; geometry and rules are the compiled record, style is runtime presentation. Wave 13 (POPULATION PASS): the derived layer — build-corners over data/derived-anchors.json (tools/measure-derived-frame.mjs), generalizing the set pieces' rules over all 895 DTES places; set pieces stay authoritative, derivedZones carry their derivation trace, openStreets names every uncovered place with its reason"),
    );
    client_meta.insert("derived".to_string(), derived.summary.clone());

    let client_zones: Vec<Value> = zones
        .iter()
        .map(|z| {
            let mut m = Map::new();
            m.insert("kind".to_string(), Value::from(z.kind));
            m.insert("label".to_string(), Value::from(z.label));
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
            m.insert("style".to_string(), z.style.to_json());
            m.insert("zone".to_string(), Value::from(z.zone));
            Value::Object(m)
        })
        .collect();

    let mut client = Map::new();
    client.insert("derivedZones".to_string(), Value::Array(derived.zones_json));
    client.insert("meta".to_string(), Value::Object(client_meta));
    client.insert("openStreets".to_string(), Value::Array(derived.open_json));
    client.insert("zones".to_string(), Value::Array(client_zones));

    let mut cbuf: Vec<u8> = Vec::new();
    let cformatter = serde_json::ser::PrettyFormatter::with_indent(b" ");
    let mut cser = serde_json::Serializer::with_formatter(&mut cbuf, cformatter);
    serde::Serialize::serialize(&Value::Object(client), &mut cser).expect("serialize client corners");
    fs::write("client/data/corners.json", &cbuf).expect("write client/data/corners.json");
    println!(
        "client/data/corners.json: {} set pieces + {} derived zones + {} open-street places",
        zones.len(),
        derived.zone_count,
        derived.open_count
    );
}

// ------------------------------------------------------------
// Wave 13 derived layer. Everything below is a pure function
// of data/derived-anchors.json + the set pieces above:
// same inputs → same record, byte for byte.

#[derive(Clone, Copy)]
struct DRect {
    x0: f64,
    y0: f64,
    x1: f64,
    y1: f64,
}

impl DRect {
    fn area(&self) -> f64 {
        (self.x1 - self.x0).max(0.0) * (self.y1 - self.y0).max(0.0)
    }
    fn poly(&self) -> Vec<[i64; 2]> {
        rect(self.x0, self.y0, self.x1, self.y1)
    }
    fn overlap(&self, o: &DRect) -> f64 {
        let w = self.x1.min(o.x1) - self.x0.max(o.x0);
        let h = self.y1.min(o.y1) - self.y0.max(o.y0);
        if w > 0.0 && h > 0.0 {
            w * h
        } else {
            0.0
        }
    }
    // Axis-aligned rect difference: self minus o, as up to
    // four strips (left/right full height, bottom/top
    // between). Deterministic order.
    fn subtract(&self, o: &DRect) -> Vec<DRect> {
        if self.overlap(o) <= 0.0 {
            return vec![*self];
        }
        let mut out = Vec::new();
        if o.x0 > self.x0 {
            out.push(DRect { x0: self.x0, y0: self.y0, x1: o.x0, y1: self.y1 });
        }
        if o.x1 < self.x1 {
            out.push(DRect { x0: o.x1, y0: self.y0, x1: self.x1, y1: self.y1 });
        }
        let mx0 = self.x0.max(o.x0);
        let mx1 = self.x1.min(o.x1);
        if o.y0 > self.y0 {
            out.push(DRect { x0: mx0, y0: self.y0, x1: mx1, y1: o.y0 });
        }
        if o.y1 < self.y1 {
            out.push(DRect { x0: mx0, y0: o.y1, x1: mx1, y1: self.y1 });
        }
        out
    }
}

fn rect_of_poly(poly: &[[i64; 2]]) -> DRect {
    let mut r = DRect { x0: f64::INFINITY, y0: f64::INFINITY, x1: f64::NEG_INFINITY, y1: f64::NEG_INFINITY };
    for p in poly {
        r.x0 = r.x0.min(p[0] as f64);
        r.y0 = r.y0.min(p[1] as f64);
        r.x1 = r.x1.max(p[0] as f64);
        r.y1 = r.y1.max(p[1] as f64);
    }
    r
}

fn dist_to_rect(x: f64, y: f64, r: &DRect) -> f64 {
    let dx = (r.x0 - x).max(x - r.x1).max(0.0);
    let dy = (r.y0 - y).max(y - r.y1).max(0.0);
    (dx * dx + dy * dy).sqrt()
}

fn slug(s: &str) -> String {
    let mut out = String::new();
    let mut last_dash = true; // trims leading separators
    for c in s.chars() {
        if c.is_ascii_alphanumeric() {
            out.push(c.to_ascii_lowercase());
            last_dash = false;
        } else if !last_dash {
            out.push('-');
            last_dash = true;
        }
    }
    while out.ends_with('-') {
        out.pop();
    }
    out
}

struct DPlace {
    name: String,
    kind: String,
    x: f64,
    y: f64,
}

struct Face {
    id: String,
    label: String,
    rect: DRect,
    avenue: bool,
    members: Vec<usize>,
    member_dist: Vec<f64>,
    sros: Vec<String>,
}

struct DerivedOut {
    zones_json: Vec<Value>,
    open_json: Vec<Value>,
    summary: Value,
    zone_count: usize,
    open_count: usize,
}

const KIND_ORDER: [&str; 7] = ["civic", "convenience", "food", "pharmacy", "place", "pub", "services"];

fn derived_style(kind: &str) -> Style {
    // The derived layer reads quieter than the set pieces
    // (thinner edges, lower fills): derived ground is the
    // general rule, the corners are the authored ground.
    match kind {
        "retail-frontage" => Style { fill: "rgba(198,120,44,0.10)", edge: "#b07a3f", pattern: "checker", pattern_color: Some("rgba(255,190,120,0.15)"), pattern_step_px: 16, edge_width_px: 1, label_color: "#d8b28a" },
        "bar-frontage" => Style { fill: "rgba(120,60,140,0.12)", edge: "#8a5f9e", pattern: "stripes", pattern_color: Some("rgba(200,150,230,0.18)"), pattern_step_px: 12, edge_width_px: 1, label_color: "#cdb0dd" },
        "service-ground" => Style { fill: "rgba(60,110,90,0.12)", edge: "#5f8a72", pattern: "solid", pattern_color: None, pattern_step_px: 0, edge_width_px: 1, label_color: "#b0d8c3" },
        "anchored-retail" => Style { fill: "rgba(180,180,160,0.10)", edge: "#a8a98f", pattern: "cross", pattern_color: Some("rgba(240,240,220,0.20)"), pattern_step_px: 28, edge_width_px: 1, label_color: "#d8d8c3" },
        "doorway-ground" => Style { fill: "rgba(90,90,130,0.12)", edge: "#6f6f9e", pattern: "planks", pattern_color: Some("rgba(160,160,210,0.16)"), pattern_step_px: 14, edge_width_px: 1, label_color: "#c3c3e0" },
        _ => Style { fill: "rgba(96,84,60,0.12)", edge: "#8a774f", pattern: "planks", pattern_color: Some("rgba(220,200,150,0.16)"), pattern_step_px: 14, edge_width_px: 1, label_color: "#d8c69a" },
    }
}

fn derive_zones(set_pieces: &[Zone]) -> DerivedOut {
    let text = fs::read_to_string("data/derived-anchors.json")
        .expect("read data/derived-anchors.json (run tools/measure-derived-frame.mjs)");
    let a: Value = serde_json::from_str(&text).expect("parse data/derived-anchors.json");
    let dials = &a["dials"];
    let dial = |k: &str| dials[k].as_f64().unwrap_or_else(|| panic!("derived dial {k} must be a number"));
    let max_depth = dial("maxFaceDepthPx");
    let block_gap_max = dial("blockGapMaxPx");
    let world_w = a["world"]["width"].as_f64().expect("world width");
    let world_h = a["world"]["height"].as_f64().expect("world height");
    // Face depth across a gap (street edge to the next
    // street's edge): a block gap's faces meet at its
    // midline; an open-lands gap's faces cap at the dial
    // depth. A fringe gap (to the world edge) has no
    // opposing face: the fringe face extends to the
    // fringe dial depth instead.
    let face_depth = |gap: f64| if gap <= block_gap_max { gap / 2.0 } else { max_depth };
    let fringe_max = dial("fringeDepthPx");
    let fringe_depth = |gap: f64| gap.min(fringe_max);
    let max_dist = dial("memberMaxDistancePx");
    let min_members = dial("minFaceMembers") as usize;
    let service_min = dial("serviceMin") as i64;
    let retail_min = dial("retailMin") as i64;
    let mixed_min = dial("mixedRetailMin") as i64;
    let mixed_members = dial("mixedRetailMembers") as i64;
    let bench_place_min = dial("benchPlaceMin") as i64;
    let min_span = dial("minPieceSpanPx");
    let min_area = dial("minPieceAreaPx");
    let park_words: Vec<String> = dials["parkNameWords"]
        .as_array()
        .expect("parkNameWords")
        .iter()
        .map(|w| w.as_str().expect("park word").to_string())
        .collect();
    let park_kinds: Vec<String> = dials["parkKinds"]
        .as_array()
        .expect("parkKinds")
        .iter()
        .map(|w| w.as_str().expect("park kind").to_string())
        .collect();

    let places: Vec<DPlace> = a["places"]
        .as_array()
        .expect("derived anchors carry places")
        .iter()
        .map(|p| DPlace {
            name: p["name"].as_str().expect("place name").to_string(),
            kind: p["kind"].as_str().expect("place kind").to_string(),
            x: p["x"].as_f64().expect("place x"),
            y: p["y"].as_f64().expect("place y"),
        })
        .collect();
    let sros: Vec<(String, String, f64, f64)> = a["sros"]
        .as_array()
        .expect("derived anchors carry sros")
        .iter()
        .map(|s| (
            s["id"].as_str().expect("sro id").to_string(),
            s["name"].as_str().expect("sro name").to_string(),
            s["x"].as_f64().expect("sro x"),
            s["y"].as_f64().expect("sro y"),
        ))
        .collect();

    // ---- faces: every frontage band in the grid ----
    let avenues = a["avenues"].as_array().expect("avenues");
    let crosses = a["crossStreets"].as_array().expect("crossStreets");
    let ave = |i: usize| -> (String, f64, f64) {
        let s = &avenues[i];
        (
            s["name"].as_str().expect("avenue name").to_string(),
            s["y"].as_f64().expect("avenue y"),
            s["height"].as_f64().expect("avenue height"),
        )
    };
    let cross = |i: usize| -> (String, f64, f64) {
        let s = &crosses[i];
        (
            s["name"].as_str().expect("cross name").to_string(),
            s["x"].as_f64().expect("cross x"),
            s["width"].as_f64().expect("cross width"),
        )
    };
    let mut faces: Vec<Face> = Vec::new();
    for i in 0..avenues.len() {
        let (aname, ay, ah) = ave(i);
        // the face runs from the street edge to the block's
        // midline (or the dial cap across open lands)
        let north_depth = if i == 0 {
            fringe_depth(ay)
        } else {
            let (_, py, ph) = ave(i - 1);
            face_depth(ay - (py + ph))
        };
        let south_depth = if i == avenues.len() - 1 {
            fringe_depth(world_h - (ay + ah))
        } else {
            let (_, ny, _nh) = ave(i + 1);
            face_depth(ny - (ay + ah))
        };
        for j in 0..crosses.len() - 1 {
            let (wname, wx, _ww) = cross(j);
            let (ename, ex, ew) = cross(j + 1);
            // The face spans the block frontage AND the two
            // cross streets' roadway strips at its ends:
            // the corner squares are its ground (cross
            // faces span between avenues and never cover
            // them; a place snapped to an avenue's sidewalk
            // over a cross street's span stands here).
            // Where two segments of the same avenue reach
            // into the shared strip, the earlier (western)
            // piece wins it at clipping time.
            let x0 = wx;
            let x1 = ex + ew;
            if x1 - x0 < min_span {
                continue;
            }
            for (side, r) in [
                ("n", DRect { x0, y0: ay - north_depth, x1, y1: ay }),
                ("s", DRect { x0, y0: ay + ah, x1, y1: ay + ah + south_depth }),
            ] {
                faces.push(Face {
                    id: format!("{}_{}_{}-{}", slug(&aname), side, slug(&wname), slug(&ename)),
                    label: format!(
                        "{} — {} side, {} to {}",
                        aname,
                        if side == "n" { "north" } else { "south" },
                        wname,
                        ename
                    ),
                    rect: r,
                    avenue: true,
                    members: Vec::new(),
                    member_dist: Vec::new(),
                    sros: Vec::new(),
                });
            }
        }
    }
    for j in 0..crosses.len() {
        let (cname, cx, cw) = cross(j);
        let west_depth = if j == 0 {
            fringe_depth(cx)
        } else {
            let (_, px, pw) = cross(j - 1);
            face_depth(cx - (px + pw))
        };
        let east_depth = if j == crosses.len() - 1 {
            fringe_depth(world_w - (cx + cw))
        } else {
            let (_, nx, _nw) = cross(j + 1);
            face_depth(nx - (cx + cw))
        };
        for i in 0..avenues.len() - 1 {
            let (nname, ny, _nh) = ave(i);
            let (sname, sy, sh) = ave(i + 1);
            // The face spans the block height AND the two
            // avenues' roadway strips at its ends: the
            // corner squares are its ground (avenue faces
            // span between cross streets and never cover
            // them; a place snapped to a cross street's
            // sidewalk at an avenue's latitude — Owl Drugs
            // at Main × Hastings — stands here). Where two
            // segments of the same street reach into the
            // shared strip, the earlier (northern) piece
            // wins it at clipping time.
            let y0 = ny;
            let y1 = sy + sh;
            if y1 - y0 < min_span {
                continue;
            }
            for (side, r) in [
                ("w", DRect { x0: cx - west_depth, y0, x1: cx, y1 }),
                ("e", DRect { x0: cx + cw, y0, x1: cx + cw + east_depth, y1 }),
            ] {
                faces.push(Face {
                    id: format!("{}_{}_{}-{}", slug(&cname), side, slug(&nname), slug(&sname)),
                    label: format!(
                        "{} — {} side, {} to {}",
                        cname,
                        if side == "w" { "west" } else { "east" },
                        nname,
                        sname
                    ),
                    rect: r,
                    avenue: false,
                    members: Vec::new(),
                    member_dist: Vec::new(),
                    sros: Vec::new(),
                });
            }
        }
    }

    // ---- membership: nearest face inside the band ----
    fn nearest_face(faces: &[Face], x: f64, y: f64) -> (usize, f64) {
        let mut best = (usize::MAX, f64::INFINITY);
        for (i, f) in faces.iter().enumerate() {
            let d = dist_to_rect(x, y, &f.rect);
            if d < best.1 {
                best = (i, d);
            }
        }
        best
    }
    let mut place_face: Vec<Option<usize>> = vec![None; places.len()];
    let mut place_dist: Vec<f64> = vec![f64::INFINITY; places.len()];
    for (pi, p) in places.iter().enumerate() {
        let (fi, d) = nearest_face(&faces, p.x, p.y);
        place_dist[pi] = d;
        if d <= max_dist {
            place_face[pi] = Some(fi);
            faces[fi].members.push(pi);
            faces[fi].member_dist.push(d);
        }
    }
    let mut sro_face: Vec<Option<usize>> = vec![None; sros.len()];
    for (si, s) in sros.iter().enumerate() {
        let (fi, d) = nearest_face(&faces, s.2, s.3);
        if d <= max_dist {
            sro_face[si] = Some(fi);
            faces[fi].sros.push(s.0.clone());
        }
    }

    // ---- classification: the set pieces' vocabulary ----
    let set_rects: Vec<DRect> = set_pieces.iter().map(|z| rect_of_poly(&z.poly)).collect();
    let classify = |f: &Face| -> Option<(&'static str, &'static str, String)> {
        let mut counts: [i64; 7] = [0; 7];
        let mut pharmacy_name: Option<String> = None;
        let mut park_name: Option<String> = None;
        for &pi in &f.members {
            let p = &places[pi];
            if let Some(k) = KIND_ORDER.iter().position(|k| *k == p.kind) {
                counts[k] += 1;
            }
            if p.kind == "pharmacy" && pharmacy_name.is_none() {
                pharmacy_name = Some(p.name.clone());
            }
            if park_kinds.iter().any(|k| *k == p.kind) {
                let words: Vec<String> = p
                    .name
                    .to_lowercase()
                    .split(|c: char| !c.is_ascii_alphabetic())
                    .filter(|w| !w.is_empty())
                    .map(|w| w.to_string())
                    .collect();
                if park_name.is_none() && words.iter().any(|w| park_words.contains(w)) {
                    park_name = Some(p.name.clone());
                }
            }
        }
        let (civic, convenience, food, pharmacy, place, pub_n, services) = (
            counts[0], counts[1], counts[2], counts[3], counts[4], counts[5], counts[6],
        );
        let anchored = pharmacy >= 1 || !f.sros.is_empty();
        if f.members.len() < min_members && !anchored {
            return None;
        }
        if pharmacy >= 1 {
            return Some((
                "anchored-retail",
                "R1",
                format!(
                    "derived: a pharmacy anchors this face ({}) — the NW corner's rule generalized: vendors + pharmacy security, no hangout crowd",
                    pharmacy_name.unwrap_or_default()
                ),
            ));
        }
        if pub_n >= 2 || (pub_n >= 1 && pub_n >= food) {
            return Some((
                "bar-frontage",
                "R2",
                format!(
                    "derived: pub cluster ({pub_n} pubs) — the Lamplighter pattern generalized: evening crowd, door security, late trade"
                ),
            ));
        }
        if !f.sros.is_empty() {
            return Some((
                "doorway-ground",
                "R3",
                format!(
                    "derived: SRO frontage ({}) — doorway ground: residents on the stoop, outreach by day, trade after dark",
                    f.sros.join(", ")
                ),
            ));
        }
        if services + civic >= service_min && services + civic >= food + convenience {
            return Some((
                "service-ground",
                "R4",
                format!(
                    "derived: service cluster ({} services/civic places) — Carnegie's rule generalized: morning queues, outreach, community",
                    services + civic
                ),
            ));
        }
        if food + convenience >= retail_min {
            return Some((
                "retail-frontage",
                "R5",
                format!(
                    "derived: food cluster ({} food/convenience places) — the blanket's rule generalized: vendors and crowd",
                    food + convenience
                ),
            ));
        }
        if food + convenience >= mixed_min && (f.members.len() as i64) >= mixed_members {
            return Some((
                "retail-frontage",
                "R5b",
                format!(
                    "derived: mixed frontage ({} food/convenience among {} member places) — a real strip is shops among other ground: vendors and crowd",
                    food + convenience,
                    f.members.len()
                ),
            ));
        }
        if let Some(name) = park_name {
            return Some((
                "bench-ground",
                "R6",
                format!(
                    "derived: park ground ({name}) — the benches' rule generalized: dealers and crowd"
                ),
            ));
        }
        if place >= bench_place_min {
            return Some((
                "bench-ground",
                "R6",
                format!(
                    "derived: unnamed-place cluster ({place} places, no defining kind) — bench ground: dealers and crowd"
                ),
            ));
        }
        None
    };

    // ---- clipping + emission ----
    struct Emitted {
        id: String,
        kind: String,
        poly: Vec<[i64; 2]>,
        json: Value,
    }
    let mut emitted: Vec<Emitted> = Vec::new();
    let mut avenue_pieces: Vec<DRect> = Vec::new();
    let mut cross_pieces: Vec<DRect> = Vec::new();
    let mut faces_classified = 0usize;
    // members claimed by a kept piece, per place
    let mut place_zone: Vec<Option<String>> = vec![None; places.len()];

    for f in &faces {
        let Some((kind, rule, sentence)) = classify(f) else {
            continue;
        };
        faces_classified += 1;
        // clip: set pieces first (they win), then — for
        // cross faces — the avenue pieces (avenues own the
        // corner squares).
        let mut pieces = vec![f.rect];
        for sr in &set_rects {
            pieces = pieces.iter().flat_map(|p| p.subtract(sr)).collect();
        }
        if f.avenue {
            // the shared roadway strips at segment ends:
            // the earlier (western) avenue piece owns them
            for ap in &avenue_pieces {
                pieces = pieces.iter().flat_map(|p| p.subtract(ap)).collect();
            }
        } else {
            for ap in &avenue_pieces {
                pieces = pieces.iter().flat_map(|p| p.subtract(ap)).collect();
            }
            // the shared roadway strips: the earlier cross
            // piece (northern segment first) owns them
            for cp in &cross_pieces {
                pieces = pieces.iter().flat_map(|p| p.subtract(cp)).collect();
            }
        }
        // round to the shipped grid and keep real ground only
        let mut kept: Vec<DRect> = pieces
            .iter()
            .map(|p| rect_of_poly(&p.poly()))
            .filter(|r| {
                (r.x1 - r.x0) >= min_span && (r.y1 - r.y0) >= min_span && r.area() >= min_area
            })
            .collect();
        kept.sort_by(|a, b| {
            a.y0.partial_cmp(&b.y0)
                .unwrap_or(std::cmp::Ordering::Equal)
                .then(a.x0.partial_cmp(&b.x0).unwrap_or(std::cmp::Ordering::Equal))
        });
        kept.dedup_by(|a, b| {
            (a.x0 - b.x0).abs() < 0.5
                && (a.y0 - b.y0).abs() < 0.5
                && (a.x1 - b.x1).abs() < 0.5
                && (a.y1 - b.y1).abs() < 0.5
        });
        if f.avenue {
            avenue_pieces.extend(kept.iter().copied());
        } else {
            cross_pieces.extend(kept.iter().copied());
        }
        // split the face's members across its kept pieces;
        // a piece holding no member place and no SRO is not
        // emitted — a zone exists to hold its population,
        // and empty ground stays open street. An SRO alone
        // keeps its piece live: an SRO with no POIs on its
        // face is still a doorway (the Astoria's case)
        let mut piece_members: Vec<Vec<usize>> = vec![Vec::new(); kept.len()];
        for &pi in &f.members {
            let p = &places[pi];
            for (k, r) in kept.iter().enumerate() {
                if inside([p.x, p.y], &r.poly()) {
                    piece_members[k].push(pi);
                    break;
                }
            }
        }
        let mut piece_sros: Vec<Vec<String>> = vec![Vec::new(); kept.len()];
        for id in &f.sros {
            if let Some(s) = sros.iter().find(|s| &s.0 == id) {
                for (k, r) in kept.iter().enumerate() {
                    if inside([s.2, s.3], &r.poly()) {
                        piece_sros[k].push(id.clone());
                        break;
                    }
                }
            }
        }
        let live: Vec<(&DRect, &Vec<usize>, &Vec<String>)> = kept
            .iter()
            .zip(piece_members.iter())
            .zip(piece_sros.iter())
            .filter(|((_, members), sros_here)| !members.is_empty() || !sros_here.is_empty())
            .map(|((r, members), sros_here)| (r, members, sros_here))
            .collect();
        let mut kinds_obj = Map::new();
        for k in KIND_ORDER {
            let n = f.members.iter().filter(|&&pi| places[pi].kind == k).count();
            kinds_obj.insert(k.to_string(), Value::from(n));
        }
        for (k, (r, members_here, sros_here)) in live.iter().enumerate() {
            let id = if k == 0 {
                f.id.clone()
            } else {
                format!("{}-{}", f.id, k + 1)
            };
            let members_here: &Vec<usize> = members_here;
            for &pi in members_here {
                place_zone[pi] = Some(id.clone());
            }
            let mut derived_obj = Map::new();
            derived_obj.insert("face".to_string(), Value::from(f.id.clone()));
            derived_obj.insert("kinds".to_string(), Value::Object(kinds_obj.clone()));
            derived_obj.insert("memberCount".to_string(), Value::from(members_here.len()));
            derived_obj.insert(
                "members".to_string(),
                Value::Array(
                    members_here
                        .iter()
                        .map(|&pi| Value::from(places[pi].name.clone()))
                        .collect(),
                ),
            );
            derived_obj.insert("rule".to_string(), Value::from(rule));
            derived_obj.insert(
                "sro".to_string(),
                Value::Array(sros_here.iter().map(|s| Value::from(s.clone())).collect()),
            );
            derived_obj.insert(
                "trace".to_string(),
                Value::from(format!(
                    "face {} ({}): {} member places dealt by nearest-face inside {}px; rule {} fired; clipped against the set pieces{} → piece {} of {}",
                    f.id,
                    f.label,
                    f.members.len(),
                    max_dist as i64,
                    rule,
                    if f.avenue { "" } else { " and avenue precedence" },
                    k + 1,
                    live.len()
                )),
            );
            let mut m = Map::new();
            m.insert("derived".to_string(), Value::Object(derived_obj));
            m.insert("kind".to_string(), Value::from(kind));
            m.insert("label".to_string(), Value::from(f.label.clone()));
            m.insert(
                "poly".to_string(),
                Value::Array(
                    r.poly()
                        .iter()
                        .map(|p| Value::Array(vec![Value::from(p[0]), Value::from(p[1])]))
                        .collect(),
                ),
            );
            m.insert(
                "rules".to_string(),
                Value::Array(vec![Value::from(sentence.clone())]),
            );
            m.insert("style".to_string(), derived_style(kind).to_json());
            m.insert("zone".to_string(), Value::from(id.clone()));
            emitted.push(Emitted {
                id: id.clone(),
                kind: kind.to_string(),
                poly: r.poly(),
                json: Value::Object(m),
            });
            println!(
                "  derived {} [{}] — {} members, {}×{} px",
                id,
                kind,
                members_here.len(),
                (r.x1 - r.x0) as i64,
                (r.y1 - r.y0) as i64
            );
        }
    }

    // ---- coverage: the ledger must be exact ----
    let mut open_json: Vec<Value> = Vec::new();
    let mut covered = 0usize;
    for (pi, p) in places.iter().enumerate() {
        let pt = [p.x, p.y];
        let in_set = set_pieces.iter().find(|z| inside(pt, &z.poly)).map(|z| z.zone);
        let in_derived = if in_set.is_none() {
            emitted.iter().find(|e| inside(pt, &e.poly)).map(|e| e.id.clone())
        } else {
            None
        };
        if in_set.is_some() || in_derived.is_some() {
            covered += 1;
            continue;
        }
        let reason = match place_face[pi] {
            None => format!(
                "isolated: {}px from the nearest block face, beyond the {}px membership band",
                place_dist[pi].round() as i64,
                max_dist as i64
            ),
            Some(fi) => {
                let f = &faces[fi];
                let mut counts: [i64; 7] = [0; 7];
                for &mi in &f.members {
                    if let Some(k) = KIND_ORDER.iter().position(|k| *k == places[mi].kind) {
                        counts[k] += 1;
                    }
                }
                let summary = KIND_ORDER
                    .iter()
                    .zip(counts.iter())
                    .filter(|(_, n)| **n > 0)
                    .map(|(k, n)| format!("{k} {n}"))
                    .collect::<Vec<_>>()
                    .join(", ");
                let anchored = counts[3] >= 1 || !f.sros.is_empty();
                if f.members.len() < min_members && !anchored {
                    format!(
                        "below the cluster minimum on {}: {} member place(s) ({}), no anchor (pharmacy/SRO) to define the ground",
                        f.id,
                        f.members.len(),
                        summary
                    )
                } else if classify(f).is_none() {
                    format!(
                        "no defining cluster on {}: {} member place(s) ({}) — no derivation rule fired",
                        f.id,
                        f.members.len(),
                        summary
                    )
                } else {
                    format!(
                        "dealt to {} but stands outside its kept ground — roadway span, ground clipped by set-piece/avenue precedence, or a member dealt across the band edge",
                        f.id
                    )
                }
            }
        };
        let mut m = Map::new();
        m.insert("kind".to_string(), Value::from(p.kind.clone()));
        m.insert("name".to_string(), Value::from(p.name.clone()));
        m.insert("reason".to_string(), Value::from(reason));
        m.insert("x".to_string(), Value::from(p.x));
        m.insert("y".to_string(), Value::from(p.y));
        open_json.push(Value::Object(m));
    }
    assert_eq!(
        covered + open_json.len(),
        places.len(),
        "coverage ledger must account for every place exactly once"
    );

    // no derived piece touches a set piece or another
    // derived piece (shared edges are fine — area must be 0)
    for (i, e) in emitted.iter().enumerate() {
        let er = rect_of_poly(&e.poly);
        for z in set_pieces {
            assert!(
                er.overlap(&rect_of_poly(&z.poly)) <= 0.0,
                "derived zone {} overlaps set piece {}",
                e.id,
                z.zone
            );
        }
        for o in emitted.iter().skip(i + 1) {
            assert!(
                er.overlap(&rect_of_poly(&o.poly)) <= 0.0,
                "derived zones {} and {} overlap",
                e.id,
                o.id
            );
        }
    }

    // SRO disposition: set-piece ground, derived ground, or
    // open street — named either way.
    let mut sro_disp: Vec<Value> = Vec::new();
    for (si, s) in sros.iter().enumerate() {
        let pt = [s.2, s.3];
        let ground = if let Some(z) = set_pieces.iter().find(|z| inside(pt, &z.poly)) {
            format!("set piece {}", z.zone)
        } else if let Some(e) = emitted.iter().find(|e| inside(pt, &e.poly)) {
            format!("derived zone {}", e.id)
        } else if let Some(fi) = sro_face[si] {
            format!("open street (dealt to face {})", faces[fi].id)
        } else {
            "open street (beyond the membership band)".to_string()
        };
        let mut m = Map::new();
        m.insert("ground".to_string(), Value::from(ground));
        m.insert("id".to_string(), Value::from(s.0.clone()));
        m.insert("name".to_string(), Value::from(s.1.clone()));
        sro_disp.push(Value::Object(m));
    }

    let mut summary = Map::new();
    summary.insert("derivedZones".to_string(), Value::from(emitted.len()));
    summary.insert("facesBuilt".to_string(), Value::from(faces.len()));
    summary.insert("facesClassified".to_string(), Value::from(faces_classified));
    summary.insert("openStreet".to_string(), Value::from(open_json.len()));
    summary.insert("placesCovered".to_string(), Value::from(covered));
    summary.insert("placesTotal".to_string(), Value::from(places.len()));
    summary.insert("sroDisposition".to_string(), Value::Array(sro_disp));

    println!(
        "derived layer: {} faces built, {} classified, {} zones emitted, {}/{} places covered",
        faces.len(),
        faces_classified,
        emitted.len(),
        covered,
        places.len()
    );

    DerivedOut {
        zone_count: emitted.len(),
        open_count: open_json.len(),
        zones_json: emitted.into_iter().map(|e| e.json).collect(),
        open_json,
        summary: Value::Object(summary),
    }
}
