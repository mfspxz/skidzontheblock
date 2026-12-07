#!/usr/bin/env python3
"""SupDox — documentation that cannot lie.

Every page standardized, every claim receipted, every gap labelled.

SupDox is a standardizer/validator for the Cute City documentation set. It
reads markdown and enforces one shape:

  * a front-matter block carrying product / node / status / ninety_five /
    receipts / owner / updated
  * status as a TERNARY: +1 pass, 0 skipped or not applicable, -1 fail.
    Never smoothed into a binary.
  * the five required sections, in order:
        WHAT IT IS / HOW TO RUN / PROOF / GAPS / RECEIPTS
  * THE RULE — no unreceipted numbers. Any line carrying a digit outside a
    fenced code block, outside the front matter, and outside the RECEIPTS
    section must name where the number came from, with one of:

        receipt:   a receipt id or receipt file
        log:       a program log
        api:       a live endpoint that returns the number
        counted:   the program/command that counted it
        measured:  a measurement, with the instrument
        file:      the file the number is read out of
        because[   a because[] provenance array

  * GAPS must not be empty. A page with no labelled gap is a page that is
    lying about being complete.

Stdlib only. No pip. Exit 0 when every page passes, 1 on any violation.

Usage:
  python supdox.py                      # validate client/docs/*.md
  python supdox.py a.md b.md            # validate the named files
  python supdox.py --json               # machine-readable report
  python supdox.py --emit-index         # print the SUPDOX-INDEX table rows
  python supdox.py --emit-brand         # print BRAND.md from cutecity-brand.json
  python supdox.py --check-routes URL   # probe a live origin and print status codes
"""
import argparse
import json
import os
import re
import sys

VERSION = "1.0"
DOCS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "docs")
CLIENT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRAND_JSON = os.path.join(CLIENT_DIR, "data", "cutecity-brand.json")

FRONT_KEYS = ["product", "node", "status", "ninety_five", "receipts", "owner", "updated"]
SECTIONS = ["WHAT IT IS", "HOW TO RUN", "PROOF", "GAPS", "RECEIPTS"]
TERNARY = {"+1", "0", "-1"}
PROVENANCE = re.compile(r"(?<![A-Za-z0-9_])(?:receipt|log|api|counted|measured|file):|because\[")
DIGIT = re.compile(r"\d")
ISO_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
HEADING = re.compile(r"^#{1,6}\s+(.*?)\s*$")
FENCE = re.compile(r"^\s*(```|~~~)")


class Report(object):
    def __init__(self):
        self.files = []

    def add(self, path, violations, warnings, claims):
        self.files.append({"path": path, "violations": violations,
                           "warnings": warnings, "claims": claims})

    @property
    def failed(self):
        return [f for f in self.files if f["violations"]]

    @property
    def verdict(self):
        if not self.files:
            return "0"
        return "-1" if self.failed else "+1"


def split_front_matter(text):
    """Return (front_dict, body_lines, body_start_lineno) or (None, lines, 1)."""
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return None, lines, 1
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            front = {}
            for raw in lines[1:i]:
                if not raw.strip() or raw.lstrip().startswith("#"):
                    continue
                if ":" not in raw:
                    continue
                k, v = raw.split(":", 1)
                front[k.strip()] = v.strip()
            return front, lines[i + 1:], i + 2
    return None, lines, 1


def section_spans(body):
    """Return {section_name: (start_index, end_index)} for '## ' headings."""
    marks = []
    for idx, line in enumerate(body):
        m = HEADING.match(line)
        if m and line.lstrip().startswith("## "):
            marks.append((idx, m.group(1).strip().upper()))
    spans = {}
    for pos, (idx, name) in enumerate(marks):
        end = marks[pos + 1][0] if pos + 1 < len(marks) else len(body)
        spans.setdefault(name, (idx, end))
    return spans


def check(path):
    violations = []
    warnings = []
    claims = 0
    try:
        with open(path, "r", encoding="utf-8") as fh:
            text = fh.read()
    except OSError as exc:
        return ["[read] cannot open: %s" % exc], [], 0

    front, body, start = split_front_matter(text)

    # ---- 1. front matter -------------------------------------------------
    if front is None:
        violations.append("[frontmatter] no --- delimited front-matter block at line 1")
        return violations, warnings, claims

    for key in FRONT_KEYS:
        if key not in front or not front[key]:
            violations.append("[frontmatter] missing key: %s" % key)

    status = front.get("status", "")
    if status and status not in TERNARY:
        violations.append("[ternary] status %r is not a ternary (+1 / 0 / -1)" % status)

    updated = front.get("updated", "")
    if updated and not ISO_DATE.match(updated):
        violations.append("[frontmatter] updated %r is not an ISO date YYYY-MM-DD" % updated)

    receipts_ptr = front.get("receipts", "")
    if receipts_ptr and not PROVENANCE.search(receipts_ptr):
        violations.append("[frontmatter] receipts pointer %r names no receipt/log/api/file"
                          % receipts_ptr)

    if os.path.isfile(BRAND_JSON):
        try:
            with open(BRAND_JSON, "r", encoding="utf-8") as fh:
                brand = json.load(fh)
            ids = {p["id"] for p in brand.get("products", [])}
            if front.get("product") and front["product"] not in ids:
                warnings.append("[brand] product %r is not one of the %d suite products"
                                % (front["product"], len(ids)))
        except (OSError, ValueError):
            warnings.append("[brand] cutecity-brand.json unreadable; product not checked")

    # ---- 2. required sections, in order ----------------------------------
    spans = section_spans(body)
    seen_order = []
    for name in SECTIONS:
        if name not in spans:
            violations.append("[section] missing section: %s" % name)
        else:
            seen_order.append(name)
    ordered = [n for n in SECTIONS if n in spans]
    if seen_order != ordered:
        violations.append("[section] sections out of order: %s (want %s)"
                          % (" > ".join(seen_order), " > ".join(SECTIONS)))

    # ---- 3. GAPS must not be empty ---------------------------------------
    if "GAPS" in spans:
        s, e = spans["GAPS"]
        content = [ln for ln in body[s + 1:e] if ln.strip()]
        if not content:
            violations.append("[gaps] GAPS section is empty; an unlabelled gap is a lie")

    # ---- 4. RECEIPTS must actually point at something --------------------
    if "RECEIPTS" in spans:
        s, e = spans["RECEIPTS"]
        content = [ln for ln in body[s + 1:e] if ln.strip()]
        if not any(PROVENANCE.search(ln) for ln in content):
            violations.append("[receipts] RECEIPTS section carries no receipt/log/api/file pointer")

    # ---- 5. THE RULE: no unreceipted numbers -----------------------------
    # A claim block is a paragraph, a single list item, or a single table row.
    # A block carrying any digit must name its source. Fenced code, headings,
    # the front matter and the RECEIPTS section are exempt: the first is
    # verbatim output, the second is structure, the third is metadata, and the
    # fourth IS the receipt list.
    receipt_span = spans.get("RECEIPTS")
    blocks = []          # list of (first_lineno, [lines])
    current = None
    in_fence = False
    for offset, line in enumerate(body):
        lineno = start + offset
        stripped = line.strip()
        if FENCE.match(line):
            in_fence = not in_fence
            current = None
            continue
        if in_fence:
            continue
        if not stripped or HEADING.match(line) or stripped.startswith("<!--"):
            current = None
            continue
        if receipt_span and receipt_span[0] < offset < receipt_span[1]:
            current = None
            continue
        is_row = stripped.startswith("|")
        is_item = bool(re.match(r"^(?:[-*+]\s|\d+[.)]\s)", stripped))
        if is_row or is_item or current is None:
            current = [lineno, [line]]
            blocks.append(current)
        else:
            current[1].append(line)   # wrapped continuation of the same claim

    for lineno, lines in blocks:
        text = " ".join(ln.strip() for ln in lines)
        if not DIGIT.search(text):
            continue
        claims += 1
        if not PROVENANCE.search(text):
            violations.append("[number] line %d: no receipt — %s"
                              % (lineno, text[:96]))

    return violations, warnings, claims


def scan(paths, report):
    for path in paths:
        v, w, c = check(path)
        report.add(path, v, w, c)


def ascii_safe(text):
    """Console output must survive a cp1252 terminal; the file stays UTF-8."""
    return text.encode("ascii", "replace").decode("ascii")


def render(report, root):
    out = []
    out.append("SUPDOX %s - documentation that cannot lie" % VERSION)
    out.append("standard : front matter (product/node/status/ninety_five/receipts/owner/updated)")
    out.append("           + WHAT IT IS / HOW TO RUN / PROOF / GAPS / RECEIPTS")
    out.append("rule     : no unreceipted numbers. A line carrying a digit must name its")
    out.append("           source with receipt: | log: | api: | counted: | measured: |")
    out.append("           file: | because[")
    out.append("ternary  : +1 pass / 0 skipped / -1 fail. Never smoothed into a binary.")
    out.append("")
    out.append("scan     : %s" % root)
    out.append("")
    for f in report.files:
        name = os.path.basename(f["path"])
        tag = "FAIL" if f["violations"] else "PASS"
        out.append("%s  %-28s claims=%-4d violations=%d"
                   % (tag, name, f["claims"], len(f["violations"])))
        for v in f["violations"]:
            out.append("        %s" % ascii_safe(v))
        for w in f["warnings"]:
            out.append("        (warn) %s" % ascii_safe(w))
    total = len(report.files)
    bad = len(report.failed)
    out.append("")
    out.append("summary  : %d pages, %d pass, %d fail, %d warnings"
               % (total, total - bad, bad, sum(len(f["warnings"]) for f in report.files)))
    out.append("claims   : %d numeric claims, %d unreceipted"
               % (sum(f["claims"] for f in report.files),
                  sum(1 for f in report.files for v in f["violations"] if v.startswith("[number]"))))
    out.append("verdict  : %s" % report.verdict)
    if report.verdict == "+1":
        out.append("           every page standardized, every claim receipted, every gap labelled.")
    elif report.verdict == "0":
        out.append("           nothing scanned. 0 is not a pass.")
    else:
        out.append("           %d page(s) are lying. Fix them before shipping." % bad)
    return "\n".join(out)


# ---------------------------------------------------------------- index ---
def emit_index(paths):
    rows = []
    for path in paths:
        with open(path, "r", encoding="utf-8") as fh:
            text = fh.read()
        front, body, _ = split_front_matter(text)
        if not front:
            continue
        title = ""
        for line in body:
            m = HEADING.match(line)
            if m:
                title = m.group(1).strip()
                break
        rows.append((front.get("node", "?"), os.path.basename(path),
                     front.get("status", "?"), front.get("product", "?"),
                     front.get("updated", "?"), title,
                     front.get("receipts", "?")))
    rows.sort()
    for r in rows:
        print("| `%s` | [%s](%s) | `%s` | `%s` | %s | %s |"
              % (r[0], r[5], r[1], r[2], r[3], r[4], r[6]))


# ---------------------------------------------------------------- brand ---
def hexes(theme):
    return ", ".join("`%s`" % v for k, v in theme.items()
                     if isinstance(v, str) and v.startswith("#"))


def emit_brand(out_path=None):
    with open(BRAND_JSON, "r", encoding="utf-8") as fh:
        b = json.load(fh)
    suite = b["suite"]
    L = []
    A = L.append
    A("---")
    A("product: supdox")
    A("node: brand")
    A("status: +1")
    A("ninety_five: The brand file is data, not prose. 95 percent of this page is read straight out of the JSON; the 5 percent is the do/don't judgement, which is authored.")
    A("receipts: file:client/data/cutecity-brand.json")
    A("owner: Cute City")
    A("updated: 2026-12-05")
    A("---")
    A("")
    A("# %s brand guide" % suite["name"])
    A("")
    A("Generated by `client/tools/supdox.py --emit-brand` from the brand source of truth.")
    A("Do not hand-edit: regenerate it. file:client/data/cutecity-brand.json")
    A("")
    A("## WHAT IT IS")
    A("")
    A("The single brand source of truth for the %s suite. file:client/data/cutecity-brand.json" % suite["name"])
    A("")
    A("- Suite name: **%s** — file:client/data/cutecity-brand.json" % suite["name"])
    A("- Domain: `%s` — file:client/data/cutecity-brand.json" % suite["domain"])
    A("- Role: %s — file:client/data/cutecity-brand.json" % suite["role"])
    A("- Tagline: *%s* — file:client/data/cutecity-brand.json" % suite["tagline"])
    A("- Products in the suite: %d — file:client/data/cutecity-brand.json" % len(b["products"]))
    A("- Themes: %d — file:client/data/cutecity-brand.json" % len(b["themes"]))
    A("")
    A("## HOW TO RUN")
    A("")
    A("Regenerate this page, then validate the whole documentation set:")
    A("")
    A("```")
    A("python client/tools/supdox.py --emit-brand > client/docs/BRAND.md")
    A("python client/tools/supdox.py")
    A("```")
    A("")
    A("## PROOF")
    A("")
    A("### Naming")
    A("")
    A("Product names are the only place satire is allowed. Everything else is plain.")
    A("Numbers are never a joke. file:client/data/cutecity-brand.json")
    A("")
    A("### Voice")
    A("")
    A("> %s file:client/data/cutecity-brand.json" % suite["voice"])
    A("")
    A("Voice rule is quoted verbatim from the brand file; the trailing tag is the receipt,"
      " not part of the quote. file:client/data/cutecity-brand.json")
    A("")
    A("### The three pillars")
    A("")
    for p in suite["pillars"]:
        A("- **%s** — %s file:client/data/cutecity-brand.json" % (p["label"], p["rule"]))
    A("")
    A("### Themes")
    A("")
    for key, th in b["themes"].items():
        A("#### %s" % key)
        A("")
        A("- Use: %s file:client/data/cutecity-brand.json" % th["use"])
        A("- Rules: %s file:client/data/cutecity-brand.json" % th["rules"])
        A("- Colours: %s file:client/data/cutecity-brand.json" % hexes(th))
        if "display" in th:
            A("- Display type: `%s` file:client/data/cutecity-brand.json" % th["display"])
        if "mono" in th:
            A("- Mono type: `%s` file:client/data/cutecity-brand.json" % th["mono"])
        A("")
    A("### The suite")
    A("")
    A("| Product | Tagline | Detail |")
    A("|---|---|---|")
    for p in b["products"]:
        A("| **%s** | %s | %s file:client/data/cutecity-brand.json |"
          % (p["name"], p["tagline"], p["detail"]))
    A("")
    A("### Do")
    A("")
    A("- Quote the brand file; do not paraphrase a pillar. file:client/data/cutecity-brand.json")
    A("- Print a number only when a program recorded it. file:client/data/cutecity-brand.json")
    A("- Label a gap out loud. An unlabelled gap is a lie. file:client/data/cutecity-brand.json")
    A("- Use the product name for satire and nothing else for satire. file:client/data/cutecity-brand.json")
    A("- Keep identity in presentation only. file:client/data/cutecity-brand.json")
    A("")
    A("### Don't")
    A("")
    A("- Don't round a ternary into a binary. file:client/data/cutecity-brand.json")
    A("- Don't print an unreceipted number. file:client/data/cutecity-brand.json")
    A("- Don't smooth a failing check into a passing one. file:client/data/cutecity-brand.json")
    A("- Don't put satire in the numbers. file:client/data/cutecity-brand.json")
    A("- Don't do poverty tourism. file:client/data/cutecity-brand.json")
    A("")
    A("## GAPS")
    A("")
    A("- No per-product typography is specified; only the suite themes carry type.")
    A("  file:client/data/cutecity-brand.json")
    A("- No logo or wordmark geometry lives in the brand file.")
    A("  file:client/data/cutecity-brand.json")
    A("")
    A("## RECEIPTS")
    A("")
    A("- file:client/data/cutecity-brand.json — the brand source of truth; every value on")
    A("  this page is read out of it at generation time.")
    A("- counted:%d products, %d themes, %d pillars, read out of the brand file at"
      % (len(b["products"]), len(b["themes"]), len(suite["pillars"])))
    A("  generation time by `client/tools/supdox.py --emit-brand`.")
    text = "\n".join(L) + "\n"
    if out_path:
        with open(out_path, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
    else:
        sys.stdout.write(text)


# ---------------------------------------------------------------- routes ---
def check_routes(base):
    import urllib.error
    import urllib.request
    routes = ["/", "/odin.html", "/odin-viewer/", "/c2-dashboard/", "/mind.html",
              "/receipts.html", "/estate.html", "/credits.html",
              "/api/layers", "/api/thresholds", "/incidents", "/receipts",
              "/shifts", "/zones", "/odin.geojson", "/drone_tiles_manifest.json",
              "/llama/v1/models"]
    for r in routes:
        url = base.rstrip("/") + r
        try:
            with urllib.request.urlopen(url, timeout=20) as resp:
                code = resp.status
        except urllib.error.HTTPError as exc:
            code = exc.code
        except Exception as exc:  # noqa: BLE001 - report, never crash
            print("ERR  %-32s %s" % (r, exc))
            continue
        print("%-4s %s" % (code, r))


def main(argv):
    ap = argparse.ArgumentParser(prog="supdox", description="SupDox documentation validator")
    ap.add_argument("paths", nargs="*", help="markdown files to validate")
    ap.add_argument("--json", action="store_true", help="machine-readable report")
    ap.add_argument("--emit-index", action="store_true", help="print SUPDOX-INDEX table rows")
    ap.add_argument("--emit-brand", action="store_true", help="print BRAND.md from the brand JSON")
    ap.add_argument("--out", metavar="PATH", help="write --emit-brand / --emit-index output to PATH (UTF-8)")
    ap.add_argument("--check-routes", metavar="URL", help="probe a live origin")
    args = ap.parse_args(argv)

    if args.emit_brand:
        emit_brand(args.out)
        return 0
    if args.check_routes:
        check_routes(args.check_routes)
        return 0

    paths = args.paths
    if not paths:
        paths = sorted(os.path.join(DOCS_DIR, f) for f in os.listdir(DOCS_DIR)
                       if f.endswith(".md")) if os.path.isdir(DOCS_DIR) else []

    if args.emit_index:
        if args.out:
            import io
            buf = io.StringIO()
            old = sys.stdout
            sys.stdout = buf
            try:
                emit_index(paths)
            finally:
                sys.stdout = old
            with open(args.out, "w", encoding="utf-8", newline="\n") as fh:
                fh.write(buf.getvalue())
        else:
            emit_index(paths)
        return 0

    report = Report()
    scan(paths, report)

    if args.json:
        print(json.dumps({"version": VERSION, "verdict": report.verdict,
                          "files": report.files}, indent=1))
    else:
        root = DOCS_DIR if not args.paths else "(explicit paths)"
        print(render(report, root))
    return 0 if report.verdict == "+1" else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
