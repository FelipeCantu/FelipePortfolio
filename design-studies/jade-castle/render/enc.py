# encode rendered PNG frames to WebP for the page, with the text shade baked in so the
# browser never has to paint it: python3 -I enc.py SRC DST QUALITY d|p
import sys, os
from PIL import Image
src, dst, q, kind = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
os.makedirs(dst, exist_ok=True)
shade = None
def make_shade(w, h):
    a = Image.new('L', (w, h))
    px = a.load()
    for y in range(h):
        for x in range(w):
            if kind == 'd':
                u, v = x / w, 1 - y / h
                s = 0.72 * max(0.0, 1 - u / 0.6) ** 1.4 + 0.55 * max(0.0, 1 - v / 0.32) ** 1.6
            else:
                v = 1 - y / h
                s = 0.88 * max(0.0, 1 - v / 0.62) ** 1.5
            px[x, y] = int(255 * min(0.9, s))
    return a
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(src, f)).convert('RGB')
    if shade is None: shade = make_shade(*im.size)
    dark = Image.new('RGB', im.size, (10, 6, 4))
    im = Image.composite(dark, im, shade)
    im.save(os.path.join(dst, f[:-4] + '.webp'), 'WEBP', quality=q, method=6)
