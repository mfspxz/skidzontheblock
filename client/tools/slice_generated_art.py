#!/usr/bin/env python3
"""Slice/copy SKIDZ generated art into game-ready sprites + registry.

Stdlib-only PNG codec (zlib/struct). No PIL.

Pipeline:
  1. Inventory every PNG under the extracted art dir (IHDR parse).
  2. Classify by filename prefix into vehicles / people / pigs / sheets / other.
  3. Copy standalone sprites into assets/sprites/generated/<kind>/<key>.png.
  4. Sheets: attempt SAFE slicing via connected-component extraction of
     non-background pixels. A sheet is only sliced when the component count
     and bbox-size multiset exactly match verification.json's expectations
     for that sheet; frames are named by pixel-hash match against the
     standalone sprites when possible. Otherwise the sheet is registered whole.
  5. Emit data/generated-art-registry.json: entries of {key,kind,url,w,h,source}.

Run from anywhere:  python client/tools/slice_generated_art.py
"""
import hashlib
import json
import struct
import sys
import zlib
from collections import Counter, deque
from datetime import datetime, timezone
from pathlib import Path

CLIENT = Path(__file__).resolve().parent.parent
SRC = CLIENT / "assets/drive/extracted/SKIDZ-GENERATED-ART-DEC5/skidz-art-gen"
OUT = CLIENT / "assets/sprites/generated"
REGISTRY = CLIENT / "data/generated-art-registry.json"


# ---------------------------------------------------------------- PNG codec
def read_png(path):
    """Return (w, h, bytearray RGBA). Supports 8-bit RGB/RGBA/palette/gray(+A)."""
    data = Path(path).read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"not a PNG: {path}")
    pos = 8
    w = h = bitdepth = colortype = None
    palette = None
    trns = None
    idat = []
    while pos < len(data):
        (ln,) = struct.unpack(">I", data[pos : pos + 4])
        typ = data[pos + 4 : pos + 8]
        chunk = data[pos + 8 : pos + 8 + ln]
        pos += 12 + ln
        if typ == b"IHDR":
            w, h, bitdepth, colortype, comp, filt, interlace = struct.unpack(">IIBBBBB", chunk)
            if bitdepth != 8 or interlace != 0:
                raise ValueError(f"unsupported PNG (depth={bitdepth}, interlace={interlace}): {path}")
        elif typ == b"PLTE":
            palette = chunk
        elif typ == b"tRNS":
            trns = chunk
        elif typ == b"IDAT":
            idat.append(chunk)
        elif typ == b"IEND":
            break
    channels = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[colortype]
    raw = zlib.decompress(b"".join(idat))
    stride = w * channels
    out = bytearray(w * h * 4)
    prev = bytearray(stride)
    p = 0
    for y in range(h):
        f = raw[p]
        p += 1
        line = bytearray(raw[p : p + stride])
        p += stride
        if f == 1:
            for i in range(channels, stride):
                line[i] = (line[i] + line[i - channels]) & 255
        elif f == 2:
            for i in range(stride):
                line[i] = (line[i] + prev[i]) & 255
        elif f == 3:
            for i in range(stride):
                a = line[i - channels] if i >= channels else 0
                line[i] = (line[i] + ((a + prev[i]) >> 1)) & 255
        elif f == 4:
            for i in range(stride):
                a = line[i - channels] if i >= channels else 0
                b = prev[i]
                c = prev[i - channels] if i >= channels else 0
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[i] = (line[i] + pr) & 255
        elif f != 0:
            raise ValueError(f"bad filter {f}: {path}")
        # expand to RGBA
        row = y * w * 4
        if colortype == 6:
            out[row : row + w * 4] = line
        elif colortype == 2:
            for x in range(w):
                o = row + x * 4
                i = x * 3
                out[o] = line[i]
                out[o + 1] = line[i + 1]
                out[o + 2] = line[i + 2]
                out[o + 3] = 255
        elif colortype == 3:
            for x in range(w):
                o = row + x * 4
                idx = line[x]
                out[o] = palette[idx * 3]
                out[o + 1] = palette[idx * 3 + 1]
                out[o + 2] = palette[idx * 3 + 2]
                out[o + 3] = trns[idx] if trns and idx < len(trns) else 255
        elif colortype == 0:
            for x in range(w):
                o = row + x * 4
                g = line[x]
                out[o] = out[o + 1] = out[o + 2] = g
                out[o + 3] = 255
        elif colortype == 4:
            for x in range(w):
                o = row + x * 4
                g = line[x * 2]
                out[o] = out[o + 1] = out[o + 2] = g
                out[o + 3] = line[x * 2 + 1]
        prev = line
    return w, h, out


def write_png(path, w, h, rgba):
    """Write 8-bit RGBA PNG, filter 0."""
    stride = w * 4
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        raw += rgba[y * stride : (y + 1) * stride]

    def chunk(typ, payload):
        return (
            struct.pack(">I", len(payload))
            + typ
            + payload
            + struct.pack(">I", zlib.crc32(typ + payload) & 0xFFFFFFFF)
        )

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    blob = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_bytes(blob)


def crop(rgba, sw, x0, y0, cw, ch):
    out = bytearray(cw * ch * 4)
    for y in range(ch):
        s = ((y0 + y) * sw + x0) * 4
        out[y * cw * 4 : (y + 1) * cw * 4] = rgba[s : s + cw * 4]
    return out


def png_size(path):
    with open(path, "rb") as fh:
        head = fh.read(24)
    return struct.unpack(">II", head[16:24])


# ------------------------------------------------------------ classification
def classify(rel):
    name = rel.name
    if rel.parent.name == "sheets":
        return "sheets"
    stem = name[:-4]
    if stem.startswith(("vehicle_", "ride_")):
        return "vehicles"
    if stem.startswith("people_"):
        return "people"
    if stem.startswith("enemy_"):
        return "pigs" if "pig" in stem else "people"
    if stem.startswith("cop_street"):
        return "people"
    if stem == "critter_pig_literal":
        return "pigs"
    return "other"


# ------------------------------------------------------- sheet component scan
def components(w, h, rgba):
    """Bounding boxes of 4-connected non-background regions.

    Background = alpha 0, or the opaque corner colour (Figma bakes #e5e5e5).
    """
    corner = tuple(rgba[0:4])
    bg_opaque = corner if corner[3] == 255 else None

    def is_fg(i):
        o = i * 4
        if rgba[o + 3] == 0:
            return False
        if bg_opaque and rgba[o] == corner[0] and rgba[o + 1] == corner[1] and rgba[o + 2] == corner[2]:
            return False
        return True

    seen = bytearray(w * h)
    boxes = []
    for start in range(w * h):
        if seen[start] or not is_fg(start):
            seen[start] = 1
            continue
        q = deque([start])
        seen[start] = 1
        x0 = y0 = 10**9
        x1 = y1 = -1
        while q:
            i = q.popleft()
            x, y = i % w, i // w
            if x < x0: x0 = x
            if x > x1: x1 = x
            if y < y0: y0 = y
            if y > y1: y1 = y
            if x > 0 and not seen[i - 1] and is_fg(i - 1):
                seen[i - 1] = 1
                q.append(i - 1)
            if x < w - 1 and not seen[i + 1] and is_fg(i + 1):
                seen[i + 1] = 1
                q.append(i + 1)
            if y > 0 and not seen[i - w] and is_fg(i - w):
                seen[i - w] = 1
                q.append(i - w)
            if y < h - 1 and not seen[i + w] and is_fg(i + w):
                seen[i + w] = 1
                q.append(i + w)
        boxes.append((x0, y0, x1 - x0 + 1, y1 - y0 + 1))
    return boxes, bg_opaque


def main():
    if not SRC.is_dir():
        sys.exit(f"missing source dir: {SRC}")
    ver_path = SRC / "verification.json"
    verification = json.loads(ver_path.read_text(encoding="utf-8")) if ver_path.exists() else []
    expected = {}
    for v in verification:
        src = v.get("source", "")
        if src.startswith("sheet sheet/"):
            expected.setdefault(src[len("sheet sheet/"):], Counter())[tuple(v["actual_size"])] += 1

    pngs = sorted(SRC.rglob("*.png"))
    entries = []
    stats = Counter()
    hash_to_key = {}
    standalone = [p for p in pngs if p.parent.name != "sheets"]
    sheets = [p for p in pngs if p.parent.name == "sheets"]

    # 1) copy standalone sprites; build pixel-hash index for sheet frame naming
    for p in standalone:
        w, h, rgba = read_png(p)
        kind = classify(p.relative_to(SRC))
        key = p.stem
        rel_out = f"assets/sprites/generated/{kind}/{key}.png"
        write_png(OUT / kind / f"{key}.png", w, h, rgba)
        hash_to_key[(w, h, hashlib.sha1(bytes(rgba)).hexdigest())] = key
        entries.append({
            "key": key, "kind": kind, "url": rel_out, "w": w, "h": h,
            "source": p.relative_to(CLIENT).as_posix(),
        })
        stats[kind] += 1

    # 2) sheets: safe slice or register whole
    sliced_sheets = 0
    whole_sheets = 0
    for p in sheets:
        w, h, rgba = read_png(p)
        stem = p.stem
        src_rel = p.relative_to(CLIENT).as_posix()
        boxes, bg = components(w, h, rgba)
        want = expected.get(stem)
        got = Counter((bw, bh) for (_, _, bw, bh) in boxes)
        safe = want is not None and got == want and len(boxes) == sum(want.values())
        if not safe:
            rel_out = f"assets/sprites/generated/sheets/{stem}.png"
            write_png(OUT / "sheets" / f"{stem}.png", w, h, rgba)
            entries.append({"key": stem, "kind": "sheets", "url": rel_out, "w": w, "h": h, "source": src_rel})
            stats["sheets"] += 1
            whole_sheets += 1
            print(f"sheet {stem}: registered whole ({len(boxes)} components vs expected {dict(want) if want else '?'})")
            continue
        sliced_sheets += 1
        boxes.sort(key=lambda b: (b[1], b[0]))
        for idx, (x0, y0, cw, ch) in enumerate(boxes):
            frame = crop(rgba, w, x0, y0, cw, ch)
            if bg:  # normalise baked background to transparency
                for o in range(0, len(frame), 4):
                    if frame[o] == bg[0] and frame[o + 1] == bg[1] and frame[o + 2] == bg[2] and frame[o + 3] == 255:
                        frame[o + 3] = 0
            match = hash_to_key.get((cw, ch, hashlib.sha1(bytes(frame)).hexdigest()))
            key = f"{stem}_f{idx:02d}" + (f"_{match}" if match else "")
            rel_out = f"assets/sprites/generated/sheets/{key}.png"
            write_png(OUT / "sheets" / f"{key}.png", cw, ch, frame)
            entries.append({"key": key, "kind": "sheets", "url": rel_out, "w": cw, "h": ch, "source": src_rel})
            stats["sheets"] += 1
        print(f"sheet {stem}: sliced {len(boxes)} frames")

    # 3) registry — verify every url exists on disk before writing
    entries = [e for e in entries if (CLIENT / e["url"]).is_file()]
    keys = [e["key"] for e in entries]
    assert len(keys) == len(set(keys)), "duplicate keys"
    registry = {
        "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source": "assets/drive/extracted/SKIDZ-GENERATED-ART-DEC5/skidz-art-gen",
        "counts": dict(stats),
        "sheets_sliced": sliced_sheets,
        "sheets_whole": whole_sheets,
        "entries": entries,
    }
    REGISTRY.parent.mkdir(parents=True, exist_ok=True)
    REGISTRY.write_text(json.dumps(registry, indent=1) + "\n", encoding="utf-8")

    on_disk = len(list(OUT.rglob("*.png")))
    print(f"source PNGs: {len(pngs)} (standalone {len(standalone)}, sheets {len(sheets)})")
    print(f"registry entries: {len(entries)} | files on disk: {on_disk} | match: {len(entries) == on_disk}")
    print(f"counts by kind: {dict(stats)}")
    print(f"sheets sliced: {sliced_sheets}, registered whole: {whole_sheets}")
    print(f"registry: {REGISTRY}")
    if len(entries) != on_disk:
        sys.exit("registry/disk mismatch")


if __name__ == "__main__":
    main()