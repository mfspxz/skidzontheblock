"""Paint the 15 missing park tiles as raw PNGs, stdlib only."""
import struct, zlib, random, os

NAMES = ['harbour-green', 'coal-harbour', 'cathedral-square', 'devonian-harbour',
         'nelson-park', 'barclay-heritage-square', 'sunset-beach', 'alexandra-park',
         'morton-park', 'david-lam-park', 'george-wainborn-park', 'emery-barnes-park',
         'coopers-park', 'creekside-park', 'vanier-park']
W = H = 256
OUT = r'C:\Users\user\northstar\data\estate-repos\skidzontheblock\client\assets\parks'


def chunk(tag, data):
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)


for n, name in enumerate(NAMES):
    rng = random.Random(name)
    px = bytearray(W * H * 3)

    def put(x, y, r, g, b):
        if 0 <= x < W and 0 <= y < H:
            i = (y * W + x) * 3
            px[i], px[i + 1], px[i + 2] = r, g, b

    def rect(x0, y0, w, h, col):
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                put(x, y, *col)

    def disc(cx, cy, rad, col):
        for y in range(cy - rad, cy + rad):
            for x in range(cx - rad, cx + rad):
                if (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad:
                    put(x, y, *col)

    # grass base with mow bands and speckle
    for y in range(H):
        band = 8 if (y // 32) % 2 else 0
        for x in range(W):
            j = rng.randint(-10, 10)
            put(x, y, 62 + j + band, 96 + j + band, 52 + j // 2)
    # gravel path cross or diagonal
    if n % 2:
        rect(0, 118, W, 20, (150, 142, 128))
        rect(118, 0, 20, H, (150, 142, 128))
    else:
        for t in range(W):
            rect(t, int(40 + t * 0.6), 14, 14, (150, 142, 128))
    for _ in range(300):
        put(rng.randint(0, W - 1), rng.randint(118, 137), 120, 114, 102)
    # tree canopies with shadow
    for _ in range(7 + n % 4):
        cx, cy = rng.randint(20, W - 20), rng.randint(20, H - 20)
        if abs(cy - 128) < 24 or abs(cx - 128) < 24:
            continue
        r = rng.randint(12, 22)
        disc(cx + 3, cy + 4, r, (30, 44, 30))
        disc(cx, cy, r, (44 + rng.randint(-8, 8), 84 + rng.randint(-10, 10), 40))
        disc(cx - r // 3, cy - r // 3, r // 2, (66, 110, 52))
    # benches / plaza dots
    for _ in range(4):
        rect(rng.randint(10, W - 30), rng.randint(10, H - 10), 16, 5, (122, 90, 60))
    if name in ('coal-harbour', 'devonian-harbour', 'creekside-park', 'sunset-beach'):
        rect(0, 0, W, 46, (38, 74, 92))
        for x in range(0, W, 12):
            rect(x, 20 + (x // 12) % 3 * 6, 8, 2, (90, 140, 160))

    raw = b''.join(b'\x00' + bytes(px[y * W * 3:(y + 1) * W * 3]) for y in range(H))
    png = (b'\x89PNG\r\n\x1a\n'
           + chunk(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 2, 0, 0, 0))
           + chunk(b'IDAT', zlib.compress(raw, 9))
           + chunk(b'IEND', b''))
    with open(os.path.join(OUT, name + '.png'), 'wb') as f:
        f.write(png)
print('painted', len(NAMES), 'park tiles')