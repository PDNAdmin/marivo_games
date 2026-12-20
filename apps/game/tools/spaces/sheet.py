"""Makes apps/game/src/assets/spaces.webp: the designer's pictures, plus the drawn ones from draw.mjs. Run from the repo root:
uv run --with pillow --with numpy python apps/game/tools/spaces/sheet.py <folder with the drawn pictures>"""
import glob, struct, sys
from PIL import Image
ART = {4: '19', 6: '21_2', 7: '22', 9: '23', 13: '0.1', 14: '1', 16: '2', 18: '3', 20: '4', 21: '6', 24: '25_1', 26: '5', 27: '27', 30: '28', 31: '29', 40: '9'}
DRAWN = [1, 2, 3, 8, 19, 25, 28, 34, 36, 38, 39, 42, 43]
C = 384


def eps(name):
    """The preview inside an Illustrator EPS: an uncompressed palette TIFF with alpha."""
    with open(glob.glob(f'IMAN*/IMAN/EPS/{name}.eps')[0], 'rb') as f:
        h = f.read(32); o, l = struct.unpack('<II', h[20:28]); f.seek(o); t = f.read(l)
    i = struct.unpack('<I', t[4:8])[0]; T = {}
    for k in range(struct.unpack('<H', t[i:i + 2])[0]):
        tag, ty, c, v = struct.unpack('<HHII', t[i + 2 + k * 12:i + 14 + k * 12]); T[tag] = (c, v & 0xffff if ty == 3 and c == 1 else v)
    w, h = T[256][1], T[257][1]; d = t[T[273][1]:][:w * h * 2]; n = T[320][0] // 3
    cm = struct.unpack(f'<{n * 3}H', t[T[320][1]:T[320][1] + n * 6])
    im = Image.frombytes('P', (w, h), d[0::2])
    im.putpalette(b''.join(bytes((cm[j] >> 8, cm[n + j] >> 8, cm[2 * n + j] >> 8)) for j in range(n)))
    im = im.convert('RGBA'); im.putalpha(Image.frombytes('L', (w, h), d[1::2]))
    return im.crop(im.getchannel('A').getbbox())


grid = Image.new('RGBA', (C * 8, C * 6))
for i in [*ART, *DRAWN]:
    im = eps(ART[i]) if i in ART else Image.open(f'{sys.argv[1]}/{i}.png').convert('RGBA')
    if i in DRAWN: im = im.crop(im.getchannel('A').getbbox())
    print(i, im.size, end='  ')
    s = min((C - 12) / im.width, (C - 12) / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    grid.paste(im, (i % 8 * C + (C - im.width) // 2, i // 8 * C + C - 6 - im.height), im)
grid.save('apps/game/src/assets/spaces.webp', quality=78, method=6)
