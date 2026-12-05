"""Paint the DCTRL storefront card (328 W Hastings) as a raw PNG, stdlib only."""
import struct, zlib, random

W, H = 672, 480
rng = random.Random(328)

FONT = {
    'D': ["1110", "1001", "1001", "1001", "1001", "1001", "1110"],
    'C': ["0111", "1000", "1000", "1000", "1000", "1000", "0111"],
    'T': ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    'R': ["1110", "1001", "1001", "1110", "1010", "1001", "1001"],
    'L': ["1000", "1000", "1000", "1000", "1000", "1000", "1111"],
    '3': ["1110", "0001", "0001", "0110", "0001", "0001", "1110"],
    '2': ["0110", "1001", "0001", "0010", "0100", "1000", "1111"],
    '8': ["0110", "1001", "1001", "0110", "1001", "1001", "0110"],
    'W': ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
    'H': ["1001", "1001", "1001", "1111", "1001", "1001", "1001"],
    'A': ["0110", "1001", "1001", "1111", "1001", "1001", "1001"],
    'S': ["0111", "1000", "1000", "0110", "0001", "0001", "1110"],
    'I': ["111", "010", "010", "010", "010", "010", "111"],
    'N': ["1001", "1101", "1101", "1011", "1011", "1001", "1001"],
    'G': ["0111", "1000", "1000", "1011", "1001", "1001", "0111"],
    'O': ["0110", "1001", "1001", "1001", "1001", "1001", "0110"],
    '*': ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
    ' ': ["000", "000", "000", "000", "000", "000", "000"],
}

px = bytearray(W * H * 3)


def put(x, y, r, g, b):
    if 0 <= x < W and 0 <= y < H:
        i = (y * W + x) * 3
        px[i], px[i + 1], px[i + 2] = r, g, b


def rect(x0, y0, w, h, col):
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            put(x, y, *col)


def text(s, x0, y0, scale, col):
    x = x0
    for ch in s:
        glyph = FONT.get(ch, FONT[' '])
        for ry, row in enumerate(glyph):
            for rx, bit in enumerate(row):
                if bit == '1':
                    rect(x + rx * scale, y0 + ry * scale, scale, scale, col)
        x += (len(glyph[0]) + 1) * scale
    return x


# heritage brick body with mortar courses and per-brick tone jitter
for y in range(H):
    course = y // 12
    for x in range(W):
        mortar = (y % 12 == 0) or ((x + (course % 2) * 16) % 32 == 0)
        if mortar:
            put(x, y, 96, 88, 84)
        else:
            j = rng.randint(-14, 14)
            put(x, y, 122 + j, 62 + j // 2, 52 + j // 2)

# parapet + cornice
rect(0, 0, W, 14, (58, 50, 52))
rect(0, 14, W, 6, (150, 140, 132))
rect(0, 150, W, 8, (150, 140, 132))
rect(0, 292, W, 8, (150, 140, 132))

# upper windows: two floors, warm lit vs dark, stone sills
for fy, y0 in ((0, 40), (1, 182)):
    for wx in range(6):
        x0 = 40 + wx * 104
        rect(x0 - 4, y0 - 4, 72, 104, (168, 158, 148))
        lit = rng.random() < 0.55
        base = (255, 196, 110) if lit else (24, 26, 38)
        rect(x0, y0, 64, 96, base)
        for sy in range(y0, y0 + 96, 24):
            rect(x0, sy, 64, 3, (40, 36, 40))
        rect(x0 + 30, y0, 3, 96, (40, 36, 40))
        if lit:
            rect(x0 + 6, y0 + 60, 20, 30, (210, 150, 80))
        rect(x0 - 6, y0 + 96, 76, 8, (178, 168, 158))

# ground floor: ink glass front, door, neon sign band
rect(0, 300, W, 180, (16, 14, 22))
rect(0, 300, W, 6, (255, 46, 154))
for gx in range(0, W, 96):
    rect(gx, 306, 4, 174, (40, 36, 52))
rect(300, 330, 72, 150, (24, 22, 34))
rect(304, 334, 64, 142, (52, 48, 66))
rect(352, 400, 8, 20, (245, 232, 74))
# interior glow behind glass
for gx in (40, 140, 420, 520):
    rect(gx, 340, 60, 90, (38, 34, 52))
    rect(gx + 8, 350, 44, 30, (70, 255, 125))
    rect(gx + 8, 386, 44, 8, (255, 46, 154))

# neon DCTRL sign + address line
text('DCTRL', 60, 315, 6, (255, 46, 154))
text('DCTRL', 62, 317, 6, (255, 95, 180))
text('328 W HASTINGS', 420, 318, 3, (70, 255, 125))
text('NORTHSTAR*', 420, 345, 3, (245, 232, 74))

# sidewalk apron
rect(0, 470, W, 10, (119, 113, 123))


def chunk(tag, data):
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)


raw = b''.join(b'\x00' + bytes(px[y * W * 3:(y + 1) * W * 3]) for y in range(H))
png = (b'\x89PNG\r\n\x1a\n'
       + chunk(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 2, 0, 0, 0))
       + chunk(b'IDAT', zlib.compress(raw, 9))
       + chunk(b'IEND', b''))
out = r'C:\Users\user\northstar\data\estate-repos\skidzontheblock\client\assets\buildings\dctrl-328-w-hastings.png'
with open(out, 'wb') as f:
    f.write(png)
print('wrote', out, len(png), 'bytes')