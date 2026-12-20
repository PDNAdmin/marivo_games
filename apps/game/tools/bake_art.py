"""Turns the source art into small web files in apps/game/src/assets. Run from the repo root:
uv run --with pillow --with numpy --with opencv-python-headless --with fonttools python apps/game/tools/bake_art.py <folder with room.hdr, wood_diff.jpg, wood_nor_gl.jpg>
The source art folders are not in git. The room light and the wood are CC0 from Poly Haven (lebombo, wood_table_001).
"""
import glob, math, os, struct, sys
import cv2, numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFilter

OUT = 'apps/game/src/assets/'
DL = sys.argv[1]

# Room light
hdr = cv2.imread(DL + '/room.hdr', cv2.IMREAD_UNCHANGED)
cv2.imwrite(OUT + 'room.hdr', cv2.resize(hdr, (512, 256), interpolation=cv2.INTER_AREA))

# The same room as a soft golden backdrop: windows calmed down, warmed up and blurred, with the seam wrapped
soft = cv2.resize(hdr, (512, 256), interpolation=cv2.INTER_AREA)
lum = soft.mean(2, keepdims=True); soft = soft / (lum + 1e-4) * (lum / (lum + 0.55)) * np.array([0.42, 0.68, 1.0])
soft = cv2.GaussianBlur(np.hstack([soft[:, -64:], soft, soft[:, :64]]).astype(np.float32), (0, 0), 5)[:, 64:-64]
cv2.imwrite(OUT + 'backdrop.webp', (np.clip(soft * 0.95, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])

# Table
for a, b, q in (('wood_diff.jpg', 'wood.webp', 82), ('wood_nor_gl.jpg', 'wood-normal.webp', 85)):
    Image.open(f'{DL}/{a}').save(OUT + b, quality=q)

# Figurines: 4 cells of 512 x 1024, standing on the bottom edge, all at the same scale
PIECES = ['groom-agbada-stripes', 'bride-gele-stripes', 'bride-blue-gold-veil', 'groom-suit-ankara']
sheet = Image.new('RGBA', (2048, 1024))
for i, name in enumerate(PIECES):
    im = Image.open(f'marivo-handoff/art/characters/{name}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox())
    s = min(1012 / im.height, 500 / im.width)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    print(name, im.size)
    sheet.paste(im, (i * 512 + (512 - im.width) // 2, 1020 - im.height), im)
# Bleed the edge colours outwards under the transparent part, so there is no halo when it is shown small
rgb = np.array(sheet).astype(np.float32); a = (rgb[..., 3:] > 200).astype(np.float32); fill = rgb[..., :3] * a; w = a[..., 0].copy()
for k in (5, 15, 41):
    bw = cv2.blur(w, (k, k)); bc = cv2.blur(fill, (k, k)); need = (w == 0) & (bw > 0.001)
    fill[need] = bc[need] / bw[need][:, None]; w[need] = 1
rgb[..., :3] = np.where(a > 0, rgb[..., :3], fill)
Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).save(OUT + 'figurines.webp', quality=86, exact=True)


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


# The picture on each space: original art where we have it, the printed board where we do not.
ART = {4: '19', 6: '21_2', 7: '22', 9: '23', 13: '0.1', 14: '1', 16: '2', 18: '3', 20: '4', 21: '6', 24: '25_1', 26: '5', 27: '27',
       30: '28', 31: '29', 40: '9'}
PRINT = [1, 2, 3, 8, 19, 25]
C = 256
K = 4
board = Image.open('img/board.webp').convert('RGB').resize((1400, 1400))


def printed(i):
    side, k = divmod(i, 11)
    t = board.rotate(-90 * side) if side else board
    x = 214 + (k - 1) * 97.2
    im = t.crop((round(x + 14), 1284, round(x + 84), 1344)).resize((280 * 3, 240 * 3), Image.LANCZOS).filter(ImageFilter.UnsharpMask(8, 140, 2))
    # White paper becomes transparent
    n = np.array(im).astype(np.float32); alpha = np.clip((250 - n.min(2)) * 8, 0, 255)
    return Image.fromarray(np.dstack([n, alpha]).clip(0, 255).astype(np.uint8))


def drawn(i):
    im = Image.new('RGBA', (C * K, C * K)); d = ImageDraw.Draw(im); p = lambda *v: [round(x * K) for x in v]; ink = '#1d1033'; lw = 6 * K
    if i == 28:
        pts = [(128 + 5.6 * 16 * math.sin(a) ** 3, 118 - 5.6 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))) for a in (math.tau * n / 90 for n in range(90))]
        d.polygon([(x * K, y * K) for x, y in pts], '#E8242F', ink, lw)
    elif i == 36:
        d.arc(p(78, 20, 178, 120), 190, 70, '#E8242F', 30 * K); d.line(p(141, 108, 128, 160), '#E8242F', 30 * K); d.ellipse(p(110, 184, 146, 220), '#E8242F')
    elif i == 39:
        d.rounded_rectangle(p(14, 60, 242, 196), 20 * K, '#1B2638', ink, lw); d.rounded_rectangle(p(34, 80, 222, 176), 10 * K, '#0B111C')
        seg = {'4': 'bcfg', '3': 'abcdg', '0': 'abcdef'}; L = dict(a=(0, 0, 26, 0), b=(26, 0, 26, 28), c=(26, 28, 26, 56), d=(0, 56, 26, 56), e=(0, 28, 0, 56), f=(0, 0, 0, 28), g=(0, 28, 26, 28))
        for ch, x in (('4', 54), ('3', 118), ('0', 170)):
            for s in seg[ch]: a, b, c, e = L[s]; d.line(p(x + a, 100 + b, x + c, 100 + e), '#FF6A2B', 8 * K)
        for y in (116, 140): d.ellipse(p(94, y, 104, y + 10), '#FF6A2B')
        for x in (50, 186): d.rectangle(p(x, 196, x + 20, 212), ink)
    elif i == 43:
        d.polygon(p(128, 96, 246, 142, 246, 154, 128, 138, 10, 154, 10, 142), '#3A4358'); d.ellipse(p(98, 84, 158, 156), '#F7F7F6', ink, lw)
        d.polygon(p(128, 34, 136, 92, 120, 92), '#F67A37', ink, 4 * K); d.rectangle(p(110, 102, 146, 114), '#3FC2F3')
        for x in (52, 184): d.ellipse(p(x, 138, x + 22, 160), ink)
    elif i == 34:
        d.rounded_rectangle(p(72, 14, 184, 242), 18 * K, '#F67A37', ink, lw); d.ellipse(p(94, 34, 162, 102), '#FFFFFF', ink, lw); d.rectangle(p(60, 60, 96, 76), '#FFFFFF')
        for y, w in ((126, 70), (152, 56), (178, 70)): d.rounded_rectangle(p(128 - w / 2, y, 128 + w / 2, y + 12), 6 * K, '#FFFFFF')
    elif i == 38:
        d.pieslice(p(48, 50, 208, 210), 180, 360, '#FFCE3A', ink, lw)
        for a in range(0, 181, 30):
            r = math.radians(a); d.line([round((128 + math.cos(r) * q) * K) for q in ()] or p(128 + math.cos(r) * 92, 130 - math.sin(r) * 92, 128 + math.cos(r) * 116, 130 - math.sin(r) * 116), '#F67A37', 10 * K)
        for y, c in ((136, '#3FC2F3'), (166, '#1F8FC4')): d.rounded_rectangle(p(16, y, 240, y + 26), 13 * K, c, ink, 4 * K)
    elif i == 42:
        d.arc(p(92, 18, 164, 96), 180, 360, ink, 10 * K); d.rounded_rectangle(p(34, 62, 222, 220), 22 * K, '#F67A37', ink, lw)
        for x in (70, 170): d.rectangle(p(x, 64, x + 16, 218), '#FFCE3A')
    return im


grid = Image.new('RGBA', (C * 8, C * 6))
for i in range(44):
    if i in ART: im = eps(ART[i])
    elif i in PRINT: im = printed(i)
    elif i in (28, 34, 36, 38, 39, 42, 43): im = drawn(i)
    else: continue
    im.thumbnail((C - 8, C - 8), Image.LANCZOS)
    grid.paste(im, (i % 8 * C + (C - im.width) // 2, i // 8 * C + C - 4 - im.height), im)
grid.save(OUT + 'spaces.webp', quality=85)

# A fixed bold weight: the 3D text renderer ignores variable axes
font = instantiateVariableFont(TTFont('fonts/Quicksand-VariableFont_wght.ttf'), {'wght': 700})
font.save(OUT + 'quicksand-bold.ttf')
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(OUT + f) // 1024, 'KB')
bg = Image.new('RGB', (2048, 2560), '#eee'); bg.paste(sheet.resize((2048, 1024)), (0, 0), Image.open(OUT + 'figurines.webp')); bg.paste(grid, (0, 1024), grid)
bg.resize((1024, 1280)).save(DL + '/baked.png')
