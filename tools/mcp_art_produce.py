#!/usr/bin/env python3
"""SkidZ MCP art production — RFC-004 orders 081-100 / 161-180 / 061-080
stock, drawn end-to-end through the wired pixelart-mcp server
(custom.pixelart-local). Deterministic: re-running redraws the same
sprites byte-identically (modulo PNG metadata).

Inventory this fills (client/js/assets.js registry expected ALL of
these and NONE existed on disk):
  sprites/player_{down,up,left,right}_{0,1}.png   96x128 (RFC-004
    detailed frame; RENDERER-SPEC §4.2 display 48x64)
  sprites/{grandma,cop,rock,down,side}_{dir}_0.png 64x96 (standard
    body; display 32x48)
  sprites/{bus_R5,bus_16,bus_20}.png 512x256, cps_van.png 256x128,
    {bag,phone,acid,weed,spray_paint}.png 64x64 icons
  tiles/{asphalt,sidewalk,pigeon_grass,shop_hotel,shop_bar,
    shop_pharmacy,shop_bodega,alley}.png 64x64 (TILE=32, 0.5x)
Plus production stock for consumer lanes (no registry slot yet):
  sprites/{car_sedan,car_taxi}.png 256x128, bike.png 128x128
  layers/ PercyphonAI composable clothing layers at 64x96
  furniture/ the benchmark street-props set as individual sprites
  landmarks/gate-*.png Millennium Gate detail pieces (WO-3 stock)

Run: ~/workspace/custom-connectors/custom.pixelart-local/.venv/bin/python \
       tools/mcp_art_produce.py
"""
import json
import os
import random
import sys

sys.path.insert(0, os.path.expanduser(
    "~/workspace/custom-connectors/custom.pixelart-local/bin"))
from client import McpStdio, DEFAULT_CMD, SERVER_DIR, summarize  # noqa: E402

REPO = os.path.expanduser("~/workspace/skidzontheblock")
SPRITES = os.path.join(REPO, "client/assets/sprites")
TILES = os.path.join(REPO, "client/assets/tiles")
LAYERS = os.path.join(REPO, "client/assets/layers")
FURN = os.path.join(REPO, "client/assets/furniture")
LAND = os.path.join(REPO, "client/assets/landmarks")
OUTLINE = "#1d1712"

FONT = {
    "E": ["###", "#..", "##.", "#..", "###"],
    "V": ["#.#", "#.#", "#.#", "#.#", ".#."],
    "R": ["##.", "#.#", "##.", "#.#", "#.#"],
    "5": ["###", "#..", "##.", "..#", "##."],
    "1": [".#.", "##.", ".#.", ".#.", "###"],
    "6": [".##", "#..", "##.", "#.#", ".#."],
    "2": ["##.", "..#", ".#.", "#..", "###"],
    "0": ["###", "#.#", "#.#", "#.#", "###"],
    "T": ["###", ".#.", ".#.", ".#.", ".#."],
    "A": [".#.", "#.#", "###", "#.#", "#.#"],
    "X": ["#.#", "#.#", ".#.", "#.#", "#.#"],
    "I": ["###", ".#.", ".#.", ".#.", "###"],
    "C": [".##", "#..", "#..", "#..", ".##"],
    "P": ["##.", "#.#", "##.", "#..", "#.."],
    "S": [".##", "#..", ".#.", "..#", "##."],
    "N": ["#.#", "###", "###", "#.#", "#.#"],
    "9": [".#.", "#.#", ".##", "..#", "##."],
    " ": ["...", "...", "...", "...", "..."],
}


class Painter:
    def __init__(self, client):
        self.c = client

    def call(self, name, args):
        r = self.c.call_tool(name, {"params": args})
        if isinstance(r, dict) and r.get("isError"):
            raise RuntimeError(f"{name} failed: {json.dumps(summarize(r))[:600]}")
        return r

    def canvas(self, path, w, h):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        self.call("pixel_create_canvas", {"path": path, "width": w, "height": h,
                                          "background": "transparent", "overwrite": True})

    def rect(self, p, x, y, w, h, color):
        self.call("pixel_draw_rect", {"path": p, "x": x, "y": y, "width": w,
                                      "height": h, "color": color, "filled": True})

    def orect(self, p, x, y, w, h, color, t=2, outline=OUTLINE):
        self.rect(p, x, y, w, h, outline)
        self.rect(p, x + t, y + t, w - 2 * t, h - 2 * t, color)

    def ellipse(self, p, x, y, w, h, color):
        self.call("pixel_draw_ellipse", {"path": p, "x": x, "y": y, "width": w,
                                         "height": h, "color": color, "filled": True})

    def line(self, p, x0, y0, x1, y1, color, width=1):
        self.call("pixel_draw_line", {"path": p, "x0": x0, "y0": y0, "x1": x1,
                                      "y1": y1, "color": color})

    def pixels(self, p, pts, color):
        if pts:
            self.call("pixel_draw_pixels",
                      {"path": p, "pixels": [{"x": x, "y": y} for x, y in pts],
                       "color": color})

    def trap(self, p, x_top, x_bot, y0, y1, color):
        # trapezoid as stacked rects widening from x_top span to x_bot span
        rows = y1 - y0
        for i in range(rows):
            t = i / max(1, rows - 1)
            cx = 32  # sprites here are centred on x=32
            half_top = x_top / 2
            half_bot = x_bot / 2
            half = half_top + (half_bot - half_top) * t
            self.rect(p, round(cx - half), y0 + i, round(half * 2), 1, color)

    def text(self, p, x, y, s, color, scale=1):
        cx = x
        for ch in s.upper():
            glyph = FONT.get(ch, FONT[" "])
            pts = []
            for gy, row in enumerate(glyph):
                for gx, cell in enumerate(row):
                    if cell == "#":
                        for sx in range(scale):
                            for sy in range(scale):
                                pts.append((cx + gx * scale + sx, y + gy * scale + sy))
            self.pixels(p, pts, color)
            cx += 4 * scale

    def shade(self, p, mode="form"):
        self.call("pixel_shade_region", {"path": p, "mode": mode, "light": "top_left"})

    def outline(self, p):
        self.call("pixel_outline_sprite", {"path": p, "mode": "selective", "corners": True})

    def finish(self, p):
        self.shade(p)
        self.outline(p)

    def dup(self, src, dst):
        self.call("pixel_duplicate_canvas", {"path": src, "dest_path": dst, "overwrite": True})

    def mirror(self, p):
        # enum verified live: 'left_to_right' flips across the vertical axis
        self.call("pixel_mirror_canvas", {"path": p, "direction": "left_to_right"})

    def speckle(self, p, w, h, colors, n, seed, region=None):
        rng = random.Random(seed)
        x0, y0, x1, y1 = region or (0, 0, w, h)
        by_color = {}
        for _ in range(n):
            col = rng.choice(colors)
            by_color.setdefault(col, []).append(
                (rng.randrange(x0, x1), rng.randrange(y0, y1)))
        for col, pts in by_color.items():
            self.pixels(p, pts, col)


# ---------------------------------------------------------------------
# Standard body geometry, 64x96 (RENDERER-SPEC §4.2). Parts are drawn
# separately so the SAME functions produce full NPC sprites and the
# PercyphonAI clothing layers (one part per transparent canvas).
# Front/back share silhouettes; side is a profile; left = mirror.
# ---------------------------------------------------------------------

def shoes_front(P, p, shoe, sole):
    P.rect(p, 20, 88, 10, 5, shoe); P.rect(p, 34, 88, 10, 5, shoe)
    P.rect(p, 20, 92, 10, 3, sole); P.rect(p, 34, 92, 10, 3, sole)


def legs_front(P, p, pants, skin, style="long"):
    if style == "shorts":
        P.rect(p, 23, 62, 8, 13, pants); P.rect(p, 33, 62, 8, 13, pants)
        P.rect(p, 23, 75, 8, 14, skin); P.rect(p, 33, 75, 8, 14, skin)
    else:
        P.rect(p, 23, 62, 8, 27, pants); P.rect(p, 33, 62, 8, 27, pants)


def arms_front(P, p, sleeve, skin, long=True):
    if long:
        P.rect(p, 14, 36, 7, 25, sleeve); P.rect(p, 43, 36, 7, 25, sleeve)
    else:
        P.rect(p, 14, 36, 7, 12, sleeve); P.rect(p, 43, 36, 7, 12, sleeve)
        P.rect(p, 15, 48, 5, 13, skin); P.rect(p, 44, 48, 5, 13, skin)
    P.rect(p, 15, 60, 5, 6, skin); P.rect(p, 44, 60, 5, 6, skin)


def torso_front(P, p, color, trim, style="tee"):
    if style == "hoodie":
        P.ellipse(p, 21, 20, 22, 14, trim)          # hood behind the head
    P.rect(p, 20, 34, 24, 30, color)
    if style == "hoodie":
        P.rect(p, 25, 52, 14, 8, trim)              # kangaroo pocket
        P.rect(p, 31, 36, 2, 15, trim)              # zipper
    elif style == "jacket":
        P.rect(p, 31, 34, 2, 30, trim)
        P.rect(p, 20, 34, 24, 4, trim)              # collar band
    elif style == "uniform":
        P.rect(p, 20, 58, 24, 3, OUTLINE)           # belt
        P.pixels(p, [(31, 40), (31, 46), (31, 52)], trim)  # buttons
    elif style == "dress":
        P.trap(p, 24, 36, 34, 76, color)
        P.rect(p, 20, 34, 24, 6, trim)              # bodice band
    elif style == "shawl":
        P.trap(p, 28, 20, 34, 52, trim)
        P.rect(p, 20, 50, 24, 14, color)


def head_front(P, p, skin, skin_shadow, hair, headwear=None, hair_color=None):
    P.rect(p, 29, 27, 6, 8, skin_shadow)            # neck
    P.ellipse(p, 23, 8, 18, 22, skin)               # head
    hc = hair_color or hair
    if headwear == "cap":
        P.rect(p, 22, 4, 20, 8, hair)
        P.rect(p, 20, 11, 24, 3, hair)
    elif headwear == "cap_ev":
        P.rect(p, 22, 4, 20, 8, "#20303c")
        P.rect(p, 20, 11, 24, 3, "#141f27")
        P.text(p, 26, 6, "EV", "#e8e4da", scale=1)
    elif headwear == "toque":
        P.rect(p, 22, 3, 20, 7, hair)
        P.rect(p, 22, 9, 20, 3, hair)
        P.ellipse(p, 29, 0, 6, 5, hair)             # pom
    elif headwear == "bun":
        P.ellipse(p, 27, 1, 10, 8, hc)
        P.rect(p, 23, 7, 18, 5, hc)
        P.rect(p, 23, 12, 3, 12, hc); P.rect(p, 38, 12, 3, 12, hc)
    elif headwear == "hood":
        P.ellipse(p, 21, 5, 22, 16, hc)
        P.ellipse(p, 24, 9, 16, 15, skin)           # face opening
    elif headwear == "long":
        P.rect(p, 22, 6, 20, 6, hc)
        P.rect(p, 21, 10, 4, 26, hc); P.rect(p, 39, 10, 4, 26, hc)
    else:  # short hair
        P.rect(p, 23, 6, 18, 6, hc)
        P.rect(p, 23, 11, 3, 6, hc); P.rect(p, 38, 11, 3, 6, hc)
    # face
    P.pixels(p, [(28, 19), (29, 19), (35, 19), (36, 19)], "#191410")
    P.pixels(p, [(30, 25), (31, 25), (32, 25), (33, 25)], "#8a5a3c")


def body_back(P, p, cfg):
    shoes_front(P, p, cfg["shoe"], cfg["sole"])
    legs_front(P, p, cfg["pants"], cfg["skin"],
               "shorts" if cfg.get("bottom_style") == "shorts" else "long")
    arms_front(P, p, cfg["torso"], cfg["skin"], long=cfg.get("sleeves", True))
    if cfg.get("torso_style") == "hoodie":
        P.ellipse(p, 21, 20, 22, 14, cfg["trim"])
    P.rect(p, 20, 34, 24, 30, cfg["torso"])
    if cfg.get("backpack"):
        P.rect(p, 23, 38, 18, 22, cfg["backpack"])
        P.rect(p, 23, 38, 18, 5, cfg["trim"])
    P.rect(p, 29, 27, 6, 8, cfg["skin_shadow"])
    P.ellipse(p, 23, 8, 18, 22, cfg.get("hair_color", cfg["hair"]))
    hw = cfg.get("headwear")
    if hw == "cap" or hw == "cap_ev":
        P.rect(p, 22, 4, 20, 8, cfg["hair"] if hw == "cap" else "#20303c")
        P.rect(p, 29, 11, 6, 3, cfg["hair"] if hw == "cap" else "#141f27")
    elif hw == "toque":
        P.rect(p, 22, 3, 20, 9, cfg["hair"])
        P.ellipse(p, 29, 0, 6, 5, cfg["hair"])
    elif hw == "bun":
        P.ellipse(p, 27, 1, 10, 8, cfg.get("hair_color", cfg["hair"]))


def body_side(P, p, cfg):
    # right-facing profile
    dark = cfg.get("pants_dark", cfg["pants"])
    P.rect(p, 30, 88, 13, 5, cfg["shoe"]); P.rect(p, 18, 88, 11, 5, cfg["shoe"])
    P.rect(p, 30, 92, 13, 3, cfg["sole"]); P.rect(p, 18, 92, 11, 3, cfg["sole"])
    P.rect(p, 28, 62, 8, 27, cfg["pants"]); P.rect(p, 19, 62, 7, 27, dark)
    P.rect(p, 22, 34, 20, 30, cfg["torso"])
    if cfg.get("torso_style") == "hoodie":
        P.ellipse(p, 18, 20, 16, 12, cfg["trim"])
    P.rect(p, 27, 36, 7, 25, cfg["torso"])           # near arm
    P.rect(p, 28, 60, 5, 6, cfg["skin"])
    P.rect(p, 30, 27, 6, 8, cfg["skin_shadow"])
    P.ellipse(p, 24, 8, 16, 22, cfg["skin"])
    hc = cfg.get("hair_color", cfg["hair"])
    hw = cfg.get("headwear")
    if hw in ("cap", "cap_ev"):
        col = cfg["hair"] if hw == "cap" else "#20303c"
        P.rect(p, 23, 4, 18, 8, col)
        P.rect(p, 37, 11, 10, 3, col)               # brim points right
    elif hw == "toque":
        P.rect(p, 23, 3, 18, 9, cfg["hair"]); P.ellipse(p, 29, 0, 6, 5, cfg["hair"])
    elif hw == "bun":
        P.ellipse(p, 25, 1, 9, 8, hc); P.rect(p, 24, 7, 16, 5, hc)
    elif hw == "long":
        P.rect(p, 23, 6, 17, 6, hc); P.rect(p, 22, 10, 4, 26, hc)
    else:
        P.rect(p, 24, 6, 16, 6, hc)
    P.pixels(p, [(36, 19)], "#191410")              # eye
    P.pixels(p, [(40, 21), (40, 22)], cfg["skin_shadow"])  # nose shade


def body_front(P, p, cfg):
    shoes_front(P, p, cfg["shoe"], cfg["sole"])
    legs_front(P, p, cfg["pants"], cfg["skin"],
               cfg.get("bottom_style", "long"))
    arms_front(P, p, cfg["torso"], cfg["skin"], long=cfg.get("sleeves", True))
    torso_front(P, p, cfg["torso"], cfg["trim"], cfg.get("torso_style", "tee"))
    head_front(P, p, cfg["skin"], cfg["skin_shadow"], cfg["hair"],
               cfg.get("headwear"), cfg.get("hair_color"))
    for extra in cfg.get("extras", []):
        if extra == "glasses":
            P.pixels(p, [(27, 18), (28, 18), (29, 18), (30, 18),
                         (34, 18), (35, 18), (36, 18), (37, 18),
                         (27, 20), (37, 20), (31, 19), (32, 19)], "#24202a")
        elif extra == "badge":
            P.pixels(p, [(38, 40), (39, 40), (38, 41), (39, 41)], "#ffd23f")
        elif extra == "chain":
            P.pixels(p, [(27, 37), (29, 39), (31, 40), (33, 39), (36, 37)],
                     "#f0c420")


CHARACTERS = {
    "grandma": dict(skin="#d9a066", skin_shadow="#b57f4e", hair="#b8b4ac",
                    hair_color="#b8b4ac", headwear="bun", torso="#5d6e8c",
                    trim="#7a4a6e", torso_style="shawl", pants="#5d6e8c",
                    shoe="#24202a", sole="#14100e", sleeves=False,
                    extras=["glasses"]),
    "cop": dict(skin="#c68863", skin_shadow="#a96f4e", hair="#232c4f",
                headwear="cap", torso="#232c4f", trim="#ffd23f",
                torso_style="uniform", pants="#1b2140", pants_dark="#141830",
                shoe="#14100e", sole="#0d0d12", extras=["badge"]),
    "rock": dict(skin="#8d5a3a", skin_shadow="#6e4526", hair="#14100e",
                 headwear="cap", torso="#a31621", trim="#6e0f16",
                 torso_style="hoodie", pants="#17151f", pants_dark="#100e14",
                 shoe="#d8d5cc", sole="#454545", extras=["chain"]),
    "down": dict(skin="#6e4526", skin_shadow="#54331d", hair="#e07b39",
                 headwear="toque", torso="#1f6f8b", trim="#174f63",
                 torso_style="jacket", pants="#29324a", pants_dark="#1e2536",
                 shoe="#8d9299", sole="#454545"),
    "side": dict(skin="#d9a066", skin_shadow="#b57f4e", hair="#1d1712",
                 hair_color="#1d1712", headwear="long", torso="#5b2a86",
                 trim="#3f1d5e", torso_style="jacket", pants="#24202a",
                 pants_dark="#17151f", shoe="#17151f", sole="#0d0d12"),
}


def produce_characters(P):
    for name, cfg in CHARACTERS.items():
        for direction, fn in (("down", body_front), ("up", body_back),
                              ("right", body_side)):
            path = os.path.join(SPRITES, f"{name}_{direction}_0.png")
            P.canvas(path, 64, 96)
            fn(P, path, cfg)
            P.finish(path)
        P.dup(os.path.join(SPRITES, f"{name}_right_0.png"),
              os.path.join(SPRITES, f"{name}_left_0.png"))
        P.mirror(os.path.join(SPRITES, f"{name}_left_0.png"))
        print("character", name)


# ---------------------------------------------------------------------
# The player: detailed 96x128 (RENDERER-SPEC §4.2), look #1 from
# systems/appearance.js (green-runner) + the EV cap + chest emblem.
# ---------------------------------------------------------------------

PL = dict(skin="#d9a066", shadow="#b57f4e", torso="#b44b3e", trim="#d4684f",
          pants="#29324a", boots="#17151f", cap="#20303c", brim="#141f27")


def player_front(P, p, stride=False):
    if stride:
        P.rect(p, 35, 84, 12, 22, PL["pants"])      # front leg bent
        P.rect(p, 40, 104, 15, 7, PL["boots"])
        P.rect(p, 49, 84, 12, 34, PL["pants"])      # back leg planted
        P.rect(p, 51, 116, 15, 7, PL["boots"])
    else:
        P.rect(p, 35, 84, 12, 34, PL["pants"]); P.rect(p, 49, 84, 12, 34, PL["pants"])
        P.rect(p, 30, 116, 15, 7, PL["boots"]); P.rect(p, 51, 116, 15, 7, PL["boots"])
    P.rect(p, 21, 48, 10, 34, PL["torso"]); P.rect(p, 65, 48, 10, 34, PL["torso"])
    P.rect(p, 22, 80, 8, 8, PL["skin"]); P.rect(p, 66, 80, 8, 8, PL["skin"])
    P.ellipse(p, 33, 30, 30, 18, PL["trim"])         # hood behind head
    P.rect(p, 30, 46, 36, 40, PL["torso"])
    P.rect(p, 38, 70, 20, 10, PL["trim"])            # pocket
    P.rect(p, 47, 48, 2, 20, PL["trim"])             # zipper
    # chest emblem: gold star
    P.pixels(p, [(36, 56), (35, 58), (36, 58), (37, 58), (36, 59),
                 (34, 60), (38, 60)], "#f0c420")
    P.rect(p, 44, 38, 8, 10, PL["shadow"])
    P.ellipse(p, 34, 12, 28, 32, PL["skin"])
    P.rect(p, 34, 18, 4, 14, "#3a2528"); P.rect(p, 58, 18, 4, 14, "#3a2528")
    P.rect(p, 32, 6, 32, 12, PL["cap"]); P.rect(p, 28, 17, 40, 4, PL["brim"])
    P.text(p, 41, 8, "EV", "#e8e4da", scale=2)
    P.pixels(p, [(42, 28), (43, 28), (53, 28), (54, 28)], "#191410")
    P.pixels(p, [(45, 36), (46, 36), (47, 36), (48, 36), (49, 36), (50, 36)],
             "#8a5a3c")


def player_back(P, p, stride=False):
    if stride:
        P.rect(p, 35, 84, 12, 22, PL["pants"]); P.rect(p, 40, 104, 15, 7, PL["boots"])
        P.rect(p, 49, 84, 12, 34, PL["pants"]); P.rect(p, 51, 116, 15, 7, PL["boots"])
    else:
        P.rect(p, 35, 84, 12, 34, PL["pants"]); P.rect(p, 49, 84, 12, 34, PL["pants"])
        P.rect(p, 30, 116, 15, 7, PL["boots"]); P.rect(p, 51, 116, 15, 7, PL["boots"])
    P.rect(p, 21, 48, 10, 34, PL["torso"]); P.rect(p, 65, 48, 10, 34, PL["torso"])
    P.rect(p, 22, 80, 8, 8, PL["skin"]); P.rect(p, 66, 80, 8, 8, PL["skin"])
    P.ellipse(p, 33, 30, 30, 18, PL["trim"])
    P.rect(p, 30, 46, 36, 40, PL["torso"])
    P.rect(p, 44, 38, 8, 10, PL["shadow"])
    P.ellipse(p, 34, 12, 28, 32, "#3a2528")          # back of head
    P.rect(p, 32, 6, 32, 12, PL["cap"]); P.rect(p, 44, 17, 8, 4, PL["brim"])


def player_side(P, p, stride=False):
    if stride:
        P.rect(p, 44, 84, 12, 22, PL["pants"]); P.rect(p, 50, 104, 15, 7, PL["boots"])
        P.rect(p, 30, 84, 11, 32, "#1e2536"); P.rect(p, 24, 114, 15, 7, PL["boots"])
    else:
        P.rect(p, 42, 84, 12, 34, PL["pants"]); P.rect(p, 28, 84, 11, 34, "#1e2536")
        P.rect(p, 44, 116, 15, 7, PL["boots"]); P.rect(p, 22, 116, 15, 7, PL["boots"])
    P.rect(p, 34, 46, 30, 40, PL["torso"])
    P.ellipse(p, 28, 30, 24, 16, PL["trim"])
    P.rect(p, 42, 48, 10, 34, PL["torso"]); P.rect(p, 43, 80, 8, 8, PL["skin"])
    P.rect(p, 44, 38, 8, 10, PL["shadow"])
    P.ellipse(p, 36, 12, 24, 32, PL["skin"])
    P.rect(p, 34, 6, 28, 12, PL["cap"]); P.rect(p, 56, 17, 14, 4, PL["brim"])
    P.pixels(p, [(54, 28)], "#191410")
    P.pixels(p, [(60, 31), (60, 32)], PL["shadow"])  # nose


def produce_player(P):
    jobs = [("down", player_front), ("up", player_back), ("right", player_side)]
    for direction, fn in jobs:
        f0 = os.path.join(SPRITES, f"player_{direction}_0.png")
        P.canvas(f0, 96, 128); fn(P, f0, stride=False); P.finish(f0)
        f1 = os.path.join(SPRITES, f"player_{direction}_1.png")
        P.canvas(f1, 96, 128); fn(P, f1, stride=True); P.finish(f1)
    P.dup(os.path.join(SPRITES, "player_right_0.png"),
          os.path.join(SPRITES, "player_left_0.png"))
    P.mirror(os.path.join(SPRITES, "player_left_0.png"))
    P.dup(os.path.join(SPRITES, "player_right_1.png"),
          os.path.join(SPRITES, "player_left_1.png"))
    P.mirror(os.path.join(SPRITES, "player_left_1.png"))
    print("player done")


# ---------------------------------------------------------------------
# Vehicles — side view, flat + hand outline (benchmark style).
# ---------------------------------------------------------------------

GLASS = "#274b5c"


def bus(P, name, stripe, sign):
    p = os.path.join(SPRITES, f"{name}.png")
    P.canvas(p, 512, 256)
    P.ellipse(p, 70, 168, 64, 64, "#14161a"); P.ellipse(p, 86, 184, 32, 32, "#8d9299")
    P.ellipse(p, 368, 168, 64, 64, "#14161a"); P.ellipse(p, 384, 184, 32, 32, "#8d9299")
    P.orect(p, 8, 44, 488, 140, "#d7dde2", t=3)
    P.rect(p, 11, 47, 482, 16, "#f2f4f5")            # roof band
    P.rect(p, 11, 164, 482, 17, "#5a6068")           # skirt
    P.rect(p, 20, 72, 420, 42, GLASS)                # window band
    for x in range(62, 440, 42):
        P.rect(p, x, 72, 4, 42, "#d7dde2")           # pillars
    P.rect(p, 452, 72, 38, 42, GLASS)                # windshield
    P.line(p, 490, 72, 494, 114, "#b9c1c7")
    P.rect(p, 448, 120, 36, 61, "#b9c1c7")           # door
    P.rect(p, 452, 124, 28, 30, GLASS)
    P.rect(p, 11, 128, 482, 12, stripe)              # livery stripe
    P.rect(p, 392, 50, 88, 20, "#101216")            # destination sign
    P.text(p, 404, 55, sign, "#ffb000", scale=2)
    P.rect(p, 490, 142, 7, 16, "#ffe98a")            # headlight
    P.rect(p, 11, 142, 6, 16, "#e2483d")             # taillight
    P.rect(p, 482, 166, 14, 14, "#3a3f4a")           # bumper
    print("bus", name)


def produce_vehicles(P):
    bus(P, "bus_R5", "#005dab", "R5")
    bus(P, "bus_16", "#009e73", "16")
    bus(P, "bus_20", "#e07b39", "20")
    # CPS van, 256x128
    p = os.path.join(SPRITES, "cps_van.png")
    P.canvas(p, 256, 128)
    P.ellipse(p, 36, 84, 36, 36, "#14161a"); P.ellipse(p, 45, 93, 18, 18, "#8d9299")
    P.ellipse(p, 186, 84, 36, 36, "#14161a"); P.ellipse(p, 195, 93, 18, 18, "#8d9299")
    P.orect(p, 6, 22, 214, 74, "#eceff1", t=3)
    P.rect(p, 220, 40, 26, 56, "#eceff1")
    P.line(p, 220, 40, 246, 64, OUTLINE); P.line(p, 246, 64, 246, 96, OUTLINE)
    P.rect(p, 224, 46, 16, 22, GLASS)
    P.rect(p, 150, 34, 52, 26, GLASS)
    P.rect(p, 96, 30, 48, 63, "#d8dde0")
    P.rect(p, 9, 74, 211, 8, "#8d9299")
    P.text(p, 26, 38, "CPS", "#3a3f4a", scale=2)
    P.rect(p, 240, 78, 6, 10, "#ffe98a")
    print("cps_van")
    # sedan + taxi, 256x128
    for name, body, sign in (("car_sedan", "#7a4a6e", None),
                             ("car_taxi", "#f0c420", "TAXI")):
        p = os.path.join(SPRITES, f"{name}.png")
        P.canvas(p, 256, 128)
        P.ellipse(p, 44, 80, 38, 38, "#14161a"); P.ellipse(p, 54, 90, 18, 18, "#8d9299")
        P.ellipse(p, 176, 80, 38, 38, "#14161a"); P.ellipse(p, 186, 90, 18, 18, "#8d9299")
        P.orect(p, 56, 30, 128, 32, body, t=3)
        P.rect(p, 63, 35, 114, 19, GLASS)
        P.rect(p, 112, 35, 6, 19, body)
        P.orect(p, 8, 58, 240, 38, body, t=3)
        P.rect(p, 120, 62, 3, 30, "#1d1712")
        P.pixels(p, [(132, 74), (133, 74)], "#e8e4da")
        P.rect(p, 238, 68, 7, 10, "#ffe98a"); P.rect(p, 11, 68, 6, 10, "#e2483d")
        if sign:
            P.orect(p, 102, 14, 48, 15, "#f2f4f5", t=2)
            P.text(p, 109, 19, sign, "#14161a", scale=1)
            for i in range(6):
                P.pixels(p, [(16 + i * 8, 84)], "#14161a")
        print(name)
    # bicycle, 128x128
    p = os.path.join(SPRITES, "bike.png")
    P.canvas(p, 128, 128)
    for cx, cy in ((34, 90), (88, 90)):
        pts = []
        for r in (24, 25, 26):
            for a in range(72):
                import math
                x = round(cx + r * math.cos(a * math.pi / 36))
                y = round(cy + r * math.sin(a * math.pi / 36))
                pts.append((x, y))
        P.pixels(p, sorted(set(pts)), "#1d1712")
        P.pixels(p, [(cx, cy)], "#8d9299")
    P.line(p, 34, 90, 64, 86, "#b44b3e", 2)
    P.line(p, 64, 86, 56, 52, "#b44b3e", 2)
    P.line(p, 56, 52, 34, 90, "#b44b3e", 2)
    P.line(p, 56, 52, 84, 56, "#b44b3e", 2)
    P.line(p, 84, 56, 88, 90, "#b44b3e", 2)
    P.line(p, 64, 86, 84, 56, "#b44b3e", 2)
    P.rect(p, 47, 48, 17, 5, "#24202a")
    P.line(p, 80, 50, 93, 50, "#24202a", 2)
    print("bike")


# ---------------------------------------------------------------------
# Item icons, 64x64.
# ---------------------------------------------------------------------

def produce_items(P):
    # bag — brown paper shopping bag
    p = os.path.join(SPRITES, "bag.png"); P.canvas(p, 64, 64)
    P.orect(p, 14, 20, 36, 38, "#b08954", t=2)
    P.rect(p, 14, 20, 36, 7, "#8a6a3e")
    P.line(p, 24, 20, 28, 12, "#6e5230", 2); P.line(p, 40, 20, 36, 12, "#6e5230", 2)
    P.rect(p, 26, 36, 12, 10, "#e2483d")
    P.finish(p)
    # phone
    p = os.path.join(SPRITES, "phone.png"); P.canvas(p, 64, 64)
    P.orect(p, 20, 6, 24, 52, "#24202a", t=2)
    P.rect(p, 23, 12, 18, 36, "#56b4e9")
    P.rect(p, 23, 12, 18, 8, "#2a7ca8")
    P.pixels(p, [(30, 52), (31, 52), (32, 52), (33, 52)], "#8d9299")
    P.finish(p)
    # acid — dropper vial, hazard band
    p = os.path.join(SPRITES, "acid.png"); P.canvas(p, 64, 64)
    P.orect(p, 24, 22, 16, 34, "#7fd4c1", t=2)
    P.rect(p, 24, 38, 16, 8, "#e07b39")
    P.rect(p, 28, 12, 8, 10, "#24202a")
    P.ellipse(p, 28, 4, 8, 8, "#a31621")
    P.pixels(p, [(31, 29), (32, 29), (31, 30), (32, 30)], "#24202a")
    P.finish(p)
    # weed — green baggie
    p = os.path.join(SPRITES, "weed.png"); P.canvas(p, 64, 64)
    P.trap(p, 28, 36, 18, 54, "#3f7a34")
    P.rect(p, 16, 14, 32, 6, "#d8d5cc")
    P.speckle(p, 64, 64, ["#2e5d27", "#57a047", "#6fbf5e"], 60, 7,
              region=(18, 22, 48, 52))
    P.finish(p)
    # spray paint can
    p = os.path.join(SPRITES, "spray_paint.png"); P.canvas(p, 64, 64)
    P.orect(p, 22, 18, 20, 40, "#c0c6cc", t=2)
    P.rect(p, 22, 30, 20, 16, "#e2483d")
    P.rect(p, 24, 8, 16, 10, "#20303c")
    P.pixels(p, [(30, 4), (31, 4), (32, 4), (33, 4)], "#8d9299")
    P.text(p, 26, 35, "SKZ", "#f2f4f5", scale=1)
    P.finish(p)
    print("items done")


# ---------------------------------------------------------------------
# Ground tiles, 64x64 (displayed at TILE=32). No outline — they tile.
# ---------------------------------------------------------------------

def produce_tiles(P):
    def tile(name, base, speckles, n, seed):
        p = os.path.join(TILES, f"{name}.png")
        P.canvas(p, 64, 64)
        P.rect(p, 0, 0, 64, 64, base)
        P.speckle(p, 64, 64, speckles, n, seed)
        return p
    tile("asphalt", "#33363b", ["#3f434a", "#2b2e33", "#484d54"], 220, 11)
    p = os.path.join(TILES, "asphalt.png")
    P.line(p, 6, 40, 22, 46, "#26282c"); P.line(p, 22, 46, 34, 44, "#26282c")
    p = tile("sidewalk", "#9aa0a3", ["#aab0b3", "#878d90", "#b5babd"], 180, 12)
    P.rect(p, 0, 0, 64, 2, "#7c8287"); P.rect(p, 0, 0, 2, 64, "#7c8287")
    P.rect(p, 31, 0, 2, 64, "#878d90")
    p = tile("pigeon_grass", "#4a7c3a", ["#57a047", "#3c6630", "#6fbf5e"], 320, 13)
    P.speckle(p, 64, 64, ["#b8b4ac", "#8d9299"], 10, 14)  # feather flecks
    p = tile("shop_hotel", "#6e1423", ["#7d1a2b", "#5d101e"], 120, 15)
    for gy in range(0, 64, 16):
        for gx in range(0, 64, 16):
            P.pixels(p, [(gx + 8, gy + 6), (gx + 6, gy + 8), (gx + 8, gy + 8),
                         (gx + 10, gy + 8), (gx + 8, gy + 10)], "#c9a227")
    p = tile("shop_bar", "#4a3220", ["#543a26", "#3e2a1a"], 100, 16)
    for y in (0, 16, 32, 48):
        P.rect(p, 0, y, 64, 2, "#33241a")
    P.rect(p, 20, 2, 2, 14, "#33241a"); P.rect(p, 44, 34, 2, 14, "#33241a")
    p = os.path.join(TILES, "shop_pharmacy.png"); P.canvas(p, 64, 64)
    for gy in range(8):
        for gx in range(8):
            col = "#e8e8e4" if (gx + gy) % 2 == 0 else "#bfe3dd"
            P.rect(p, gx * 8, gy * 8, 8, 8, col)
    P.speckle(p, 64, 64, ["#d4d8d2"], 40, 17)
    p = os.path.join(TILES, "shop_bodega.png"); P.canvas(p, 64, 64)
    for gy in range(4):
        for gx in range(4):
            col = "#d9a441" if (gx + gy) % 2 == 0 else "#c75146"
            P.rect(p, gx * 16, gy * 16, 16, 16, col)
    P.speckle(p, 64, 64, ["#b57f4e", "#8a6a3e"], 60, 18)
    p = tile("alley", "#55504a", ["#615a52", "#494440", "#6b655c"], 240, 19)
    P.ellipse(p, 34, 36, 24, 14, "#3a4a56")
    P.ellipse(p, 36, 38, 20, 10, "#46586a")
    P.ellipse(p, 6, 8, 16, 10, "#423d38")
    print("tiles done")


# ---------------------------------------------------------------------
# PercyphonAI layers, 64x96 — one garment part per transparent canvas,
# aligned to the standard body geometry above. Composite order:
# base -> bottom -> top -> feet -> head -> accessory.
# ---------------------------------------------------------------------

BASE = dict(skin="#c68863", skin_shadow="#a96f4e", hair="#3a2528")


def produce_layers(P):
    # base bodies (skin + white undershirt + grey shorts + bare feet)
    cfg = dict(skin=BASE["skin"], skin_shadow=BASE["skin_shadow"],
               hair=BASE["hair"], hair_color=BASE["hair"], headwear=None,
               torso="#e8e4da", trim="#c9c4b8", torso_style="tee",
               pants="#5a5566", bottom_style="shorts", shoe=BASE["skin"],
               sole=BASE["skin_shadow"], sleeves=False)
    for direction, fn in (("down", body_front), ("up", body_back),
                          ("right", body_side)):
        p = os.path.join(LAYERS, f"base_{direction}.png")
        P.canvas(p, 64, 96); fn(P, p, cfg); P.outline(p)
    P.dup(os.path.join(LAYERS, "base_right.png"), os.path.join(LAYERS, "base_left.png"))
    P.mirror(os.path.join(LAYERS, "base_left.png"))

    tops = {"top_hoodie_rust": ("#8c3b2e", "#6e2d23", "hoodie"),
            "top_slicker_yellow": ("#d9a514", "#b5850f", "jacket"),
            "top_parka_green": ("#2e5d3a", "#009e73", "jacket"),
            "top_tee_white": ("#e8e4da", "#b44b3e", "tee"),
            "top_jacket_black": ("#24202a", "#3a3f4a", "jacket")}
    for name, (col, trim, style) in tops.items():
        for direction in ("down", "up"):
            p = os.path.join(LAYERS, f"{name}_{direction}.png")
            P.canvas(p, 64, 96)
            arms_front(P, p, col, BASE["skin"], long=True)
            if direction == "down":
                torso_front(P, p, col, trim, style)
            else:
                if style == "hoodie":
                    P.ellipse(p, 21, 20, 22, 14, trim)
                P.rect(p, 20, 34, 24, 30, col)
            P.outline(p)
    bottoms = {"bottom_jeans": ("#2e4057", "long"),
               "bottom_pants_black": ("#17151f", "long"),
               "bottom_shorts_khaki": ("#9c8a5e", "shorts"),
               "bottom_track_grey": ("#5a5566", "long")}
    for name, (col, style) in bottoms.items():
        for direction in ("down", "up"):
            p = os.path.join(LAYERS, f"{name}_{direction}.png")
            P.canvas(p, 64, 96)
            legs_front(P, p, col, BASE["skin"], style)
            P.outline(p)
    heads = {"head_cap_ev": "cap_ev", "head_toque_red": "toque",
             "head_hair_long": "long", "head_hair_bun_grey": "bun",
             "head_hood_grey": "hood"}
    head_colors = {"head_cap_ev": "#20303c", "head_toque_red": "#a31621",
                   "head_hair_long": "#1d1712", "head_hair_bun_grey": "#b8b4ac",
                   "head_hood_grey": "#5a5566"}
    for name, hw in heads.items():
        for direction in ("down", "up"):
            p = os.path.join(LAYERS, f"{name}_{direction}.png")
            P.canvas(p, 64, 96)
            if direction == "down":
                # hair/hat only — draw headwear over a bare head zone by
                # stamping the wear shapes directly (no skin: the base
                # head shows through everywhere else).
                if hw == "cap_ev":
                    P.rect(p, 22, 4, 20, 8, "#20303c")
                    P.rect(p, 20, 11, 24, 3, "#141f27")
                    P.text(p, 26, 6, "EV", "#e8e4da", scale=1)
                elif hw == "toque":
                    P.rect(p, 22, 3, 20, 7, "#a31621")
                    P.rect(p, 22, 9, 20, 3, "#a31621")
                    P.ellipse(p, 29, 0, 6, 5, "#a31621")
                elif hw == "long":
                    P.rect(p, 22, 6, 20, 6, "#1d1712")
                    P.rect(p, 21, 10, 4, 26, "#1d1712")
                    P.rect(p, 39, 10, 4, 26, "#1d1712")
                elif hw == "bun":
                    P.ellipse(p, 27, 1, 10, 8, "#b8b4ac")
                    P.rect(p, 23, 7, 18, 5, "#b8b4ac")
                elif hw == "hood":
                    # hood rim only — the base head shows through the opening
                    P.rect(p, 21, 5, 22, 7, "#5a5566")
                    P.rect(p, 21, 10, 4, 15, "#5a5566")
                    P.rect(p, 39, 10, 4, 15, "#5a5566")
            else:
                col = head_colors[name]
                P.ellipse(p, 23, 8, 18, 22, col)
                if hw == "cap_ev":
                    P.rect(p, 22, 4, 20, 8, "#20303c")
                    P.rect(p, 29, 11, 6, 3, "#141f27")
                elif hw == "bun":
                    P.ellipse(p, 27, 1, 10, 8, col)
            P.outline(p)
    feet = {"feet_boots_brown": "#4a2f22", "feet_runners_white": "#d8d5cc",
            "feet_shoes_black": "#17151f"}
    for name, col in feet.items():
        for direction in ("down", "up"):
            p = os.path.join(LAYERS, f"{name}_{direction}.png")
            P.canvas(p, 64, 96)
            shoes_front(P, p, col, "#454545")
            P.outline(p)
    for name, col in (("acc_backpack_grey", "#3a3f4a"),
                      ("acc_backpack_red", "#a31621")):
        p = os.path.join(LAYERS, f"{name}_up.png")
        P.canvas(p, 64, 96)
        P.rect(p, 23, 38, 18, 22, col); P.rect(p, 23, 38, 18, 5, "#24202a")
        P.rect(p, 26, 48, 12, 8, "#24202a")
        P.outline(p)
        p = os.path.join(LAYERS, f"{name}_down.png")
        P.canvas(p, 64, 96)
        P.rect(p, 24, 36, 3, 26, col); P.rect(p, 37, 36, 3, 26, col)
        P.outline(p)
    # shoulder bag, front only
    p = os.path.join(LAYERS, "acc_bag_shoulder_down.png")
    P.canvas(p, 64, 96)
    for i in range(20):
        P.pixels(p, [(24 + i, 36 + i)], "#6e5230")
    P.orect(p, 38, 54, 14, 12, "#b08954", t=2)
    P.outline(p)
    print("layers done")


# ---------------------------------------------------------------------
# Street furniture — the benchmark street-props set as single sprites.
# ---------------------------------------------------------------------

def produce_furniture(P):
    def save(name, w, h, draw):
        p = os.path.join(FURN, f"{name}.png")
        P.canvas(p, w, h); draw(p); print("furniture", name)

    def bench(p):
        P.orect(p, 8, 14, 112, 14, "#8a6a3e")
        P.orect(p, 8, 34, 112, 12, "#a87f4c")
        P.rect(p, 14, 46, 6, 14, "#24202a"); P.rect(p, 108, 46, 6, 14, "#24202a")
        P.rect(p, 14, 28, 6, 6, "#24202a"); P.rect(p, 108, 28, 6, 6, "#24202a")
    save("bench", 128, 64, bench)

    def dumpster(p):
        P.orect(p, 8, 26, 144, 74, "#4a6741", t=3)
        P.orect(p, 4, 12, 152, 16, "#3c5636", t=3)
        P.rect(p, 60, 44, 40, 34, "#e2483d")
        P.ellipse(p, 24, 96, 16, 16, "#14161a"); P.ellipse(p, 120, 96, 16, 16, "#14161a")
        P.speckle(p, 160, 112, ["#5d7d54", "#425c3a"], 60, 21, region=(12, 30, 148, 96))
    save("dumpster", 160, 112, dumpster)

    def fence(p):
        P.rect(p, 4, 6, 5, 84, "#8d9299"); P.rect(p, 119, 6, 5, 84, "#8d9299")
        P.rect(p, 4, 6, 120, 4, "#8d9299"); P.rect(p, 4, 86, 120, 4, "#8d9299")
        for i in range(6):
            P.line(p, 8 + i * 20, 10, 28 + i * 20, 86, "#6e747a")
            P.line(p, 28 + i * 20, 10, 8 + i * 20, 86, "#6e747a")
    save("fence", 128, 96, fence)

    def hydrant(p):
        P.orect(p, 22, 26, 20, 44, "#c22f27", t=2)
        P.ellipse(p, 22, 16, 20, 14, "#e07b39")
        P.rect(p, 16, 40, 6, 10, "#e07b39"); P.rect(p, 42, 40, 6, 10, "#e07b39")
        P.ellipse(p, 28, 34, 8, 8, "#f0c420")
        P.rect(p, 18, 70, 28, 6, "#8d2320")
    save("hydrant", 64, 96, hydrant)

    def pole(p):
        P.rect(p, 28, 20, 8, 140, "#5d4a33")
        P.rect(p, 8, 26, 48, 6, "#5d4a33")
        P.ellipse(p, 12, 34, 10, 12, "#7fd4c1")
        P.line(p, 12, 28, 0, 44, "#24202a"); P.line(p, 52, 28, 64, 44, "#24202a")
        P.orect(p, 24, 58, 16, 22, "#8d9299", t=2)
    save("pole", 64, 160, pole)

    def barricade(p):
        P.orect(p, 8, 22, 112, 22, "#e8e4da", t=2)
        P.rect(p, 12, 28, 30, 10, "#e07b39"); P.rect(p, 52, 28, 30, 10, "#e07b39")
        P.rect(p, 92, 28, 24, 10, "#e07b39")
        P.rect(p, 14, 44, 6, 30, "#8d9299"); P.rect(p, 108, 44, 6, 30, "#8d9299")
        P.ellipse(p, 58, 8, 12, 12, "#ffb000")
    save("barricade", 128, 80, barricade)

    def cart(p):
        P.line(p, 18, 24, 82, 24, "#8d9299", 2)
        P.line(p, 22, 24, 30, 62, "#8d9299", 2); P.line(p, 82, 24, 74, 62, "#8d9299", 2)
        P.line(p, 30, 62, 74, 62, "#8d9299", 2)
        for x in (34, 46, 58, 70):
            P.line(p, x - 4, 26, x, 60, "#6e747a")
        P.line(p, 26, 42, 78, 42, "#6e747a")
        P.rect(p, 40, 34, 22, 16, "#4a6741")
        P.ellipse(p, 32, 66, 10, 10, "#24202a"); P.ellipse(p, 64, 66, 10, 10, "#24202a")
        P.line(p, 82, 24, 92, 16, "#c22f27", 2)
    save("cart", 96, 96, cart)

    def newsbox(p):
        P.orect(p, 10, 14, 60, 84, "#d96f1e", t=3)
        P.orect(p, 18, 24, 44, 26, "#2a2356", t=2)
        P.rect(p, 20, 58, 40, 5, "#8d9299"); P.rect(p, 20, 68, 40, 5, "#8d9299")
        P.rect(p, 16, 98, 6, 10, "#24202a"); P.rect(p, 58, 98, 6, 10, "#24202a")
    save("newsbox", 80, 112, newsbox)

    def vending(p):
        P.orect(p, 14, 8, 68, 128, "#a31621", t=3)
        P.orect(p, 22, 18, 34, 60, "#274b5c", t=2)
        for y in (30, 46, 62):
            P.rect(p, 24, y, 30, 3, "#8d9299")
        P.rect(p, 62, 22, 12, 16, "#24202a")
        P.ellipse(p, 68, 48, 7, 7, "#f0c420")
        P.rect(p, 22, 88, 52, 20, "#6e0f16")
        P.text(p, 26, 118, "POP", "#f2f4f5", scale=1)
    save("vending", 96, 144, vending)

    def lamp(p):
        P.rect(p, 29, 40, 6, 120, "#3a3f4a")
        P.orect(p, 16, 14, 32, 16, "#24202a", t=2)
        P.rect(p, 19, 18, 26, 8, "#ffe98a")
        P.rect(p, 22, 152, 20, 8, "#24202a")
    save("lamp", 64, 160, lamp)

    def tires(p):
        for cx, cy in ((28, 44), (70, 44), (49, 24)):
            pts = []
            import math
            for r in (13, 16, 19):
                for a in range(60):
                    pts.append((round(cx + r * math.cos(a * math.pi / 30)),
                                round(cy + r * math.sin(a * math.pi / 30))))
            P.pixels(p, sorted(set(pts)), "#24202a")
        P.rect(p, 8, 66, 96, 5, "#4a6741")
    save("tires", 112, 80, tires)

    def cone(p):
        for i, y in enumerate(range(8, 62)):
            half = 1 + i * 0.22
            P.rect(p, round(32 - half), y, round(half * 2), 1, "#e07b39")
        P.rect(p, 25, 34, 14, 8, "#f2f4f5")
        P.orect(p, 12, 62, 40, 10, "#c25e22", t=2)
    save("cone", 64, 96, cone)
    print("furniture done")


# ---------------------------------------------------------------------
# Millennium Gate detail pieces (WO-3 stock; the gate portrait itself
# is the WO-3 lane's — these are the composable ornaments).
# ---------------------------------------------------------------------

def produce_gate_details(P):
    p = os.path.join(LAND, "gate-medallion.png"); P.canvas(p, 128, 128)
    P.ellipse(p, 8, 8, 112, 112, "#c9a227")
    P.ellipse(p, 18, 18, 92, 92, "#a31621")
    P.ellipse(p, 30, 30, 68, 68, "#c9a227")
    P.ellipse(p, 40, 40, 48, 48, "#7d1a2b")
    import math
    pts = []
    for a in range(90):
        r = 6 + a * 0.22
        t = a * math.pi / 14
        pts.append((round(64 + r * math.cos(t)), round(64 + r * math.sin(t))))
    P.pixels(p, pts, "#f0c420")
    P.finish(p)
    p = os.path.join(LAND, "gate-lantern.png"); P.canvas(p, 64, 96)
    P.rect(p, 24, 2, 16, 6, "#c9a227")
    P.ellipse(p, 14, 10, 36, 44, "#c22f27")
    for x in (22, 31, 40):
        P.line(p, x, 12, x, 52, "#8d2320")
    P.rect(p, 14, 30, 36, 5, "#c9a227")
    P.rect(p, 24, 54, 16, 6, "#c9a227")
    for i in range(5):
        P.line(p, 26 + i * 3, 60, 26 + i * 3, 74, "#e07b39")
    P.finish(p)
    p = os.path.join(LAND, "gate-roof-strip.png"); P.canvas(p, 256, 64)
    P.rect(p, 0, 40, 256, 10, "#8a6a3e")
    for row, y in enumerate((26, 12)):
        col = "#1f6f5c" if row == 0 else "#27876e"
        for x in range(0, 256, 16):
            P.ellipse(p, x, y, 16, 18, col)
        P.rect(p, 0, y + 12, 256, 4, "#174f43")
    P.rect(p, 0, 0, 256, 6, "#c9a227")
    P.outline(p)
    p = os.path.join(LAND, "gate-panel.png"); P.canvas(p, 96, 192)
    P.orect(p, 6, 6, 84, 180, "#a31621", t=4, outline="#c9a227")
    for gy in (30, 82, 134):
        P.rect(p, 34, gy, 28, 5, "#f0c420")
        P.rect(p, 46, gy - 8, 4, 40, "#f0c420")
        P.rect(p, 30, gy + 16, 36, 5, "#f0c420")
        P.rect(p, 34, gy + 26, 20, 4, "#f0c420")
    P.finish(p)
    print("gate details done")


def main():
    # Optional section filter: mcp_art_produce.py [tiles|characters|
    # player|vehicles|items|layers|furniture|gate ...] — default all.
    # Every section is deterministic + overwrite, so re-runs are safe.
    wanted = sys.argv[1:]
    sections = [("tiles", produce_tiles), ("characters", produce_characters),
                ("player", produce_player), ("vehicles", produce_vehicles),
                ("items", produce_items), ("layers", produce_layers),
                ("furniture", produce_furniture), ("gate", produce_gate_details)]
    client = McpStdio(DEFAULT_CMD, SERVER_DIR)
    try:
        info = client.handshake()
        print("server:", json.dumps(info.get("serverInfo", {})), flush=True)
        P = Painter(client)
        for name, fn in sections:
            if wanted and name not in wanted:
                continue
            fn(P)
        print("ALL PRODUCTION DONE", flush=True)
    finally:
        client.close()


if __name__ == "__main__":
    main()
