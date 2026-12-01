"""Build assets/mozzie-buzz.webp, Mozzie's looping home-page motion, from the still assets/mozzie.webp.

Cuts out the white backdrop (edge-connected, plus the enclosed white pockets under his snout and
between arm and wing), then animates the one still: a gentle hover and sway, a wing buzz and a blink.
No outside services. Swap in hand-made animation frames later and this file can go.

    python tools/mozzie-motion.py
"""
from PIL import Image, ImageDraw, ImageFilter
from collections import deque
from scipy import ndimage
import numpy as np, math, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = Image.open(os.path.join(ROOT, 'assets', 'mozzie.webp')).convert('RGB')
a = np.asarray(src).astype(int); H, W, _ = a.shape
mn, mx = a.min(2), a.max(2)
light = (mn >= 238) & ((mx - mn) < 14)
bg = np.zeros((H, W), bool); q = deque()
for y in range(H):
    for x in range(W):
        if (y in (0, H - 1) or x in (0, W - 1)) and light[y, x]:
            bg[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and light[ny, nx] and not bg[ny, nx]:
            bg[ny, nx] = True; q.append((ny, nx))
# Enclosed pure-white pockets of backdrop (big ones only, so the gloves and eyes stay).
pockets, n = ndimage.label((mn >= 240) & ((mx - mn) < 20) & ~bg)
for i in range(1, n + 1):
    ys, xs = np.where(pockets == i)
    if len(ys) > 150 and ys.min() > 270:  # under the snout, between arm and wing
        bg[pockets == i] = True
bg |= (np.arange(H)[:, None] >= H - 34) & light  # the strip between his feet
alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
cut = src.convert('RGBA'); cut.putalpha(alpha)

a = np.asarray(cut).copy(); al = a[:, :, 3]
Y, X = np.mgrid[0:H, 0:W]
wing = (X >= 312) & (Y >= 222) & (Y <= 338) & (al > 0) & ~((X < 330) & (Y > 300))
wl = a.copy(); wl[~wing, 3] = 0; wingL = Image.fromarray(wl)
base = a.copy(); base[wing, 3] = 0; baseL = Image.fromarray(base)

def blink(img, amount):
    if amount <= 0: return img
    lid = Image.new('RGBA', img.size, (0, 0, 0, 0))
    for cx, cy, rx, ry in [(172, 205, 27, 37), (249, 203, 33, 36)]:
        top = cy - ry - 2; bottom = top + (2 * ry + 4) * amount
        m = Image.new('L', img.size, 0); ImageDraw.Draw(m).ellipse([cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2], fill=255)
        r = Image.new('L', img.size, 0); ImageDraw.Draw(r).rectangle([0, top, W, bottom], fill=255)
        lid.paste(Image.new('RGBA', img.size, (92, 60, 42, 255)), (0, 0), Image.fromarray(np.minimum(np.asarray(m), np.asarray(r))))
        if amount >= 0.95: ImageDraw.Draw(lid).arc([cx - rx, cy - ry * 0.3, cx + rx, cy + ry * 0.5], 200, 340, fill=(40, 22, 12, 255), width=3)
    out = img.copy(); out.alpha_composite(lid.filter(ImageFilter.GaussianBlur(0.6))); return out

pad, N, OW, frames = 40, 24, 260, []
for i in range(N):
    t = i / N
    canvas = Image.new('RGBA', (W + 2 * pad, H + 2 * pad), (0, 0, 0, 0)); fig = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    fig.alpha_composite(wingL.rotate(8 * math.sin(2 * math.pi * 6 * t), resample=Image.BICUBIC, center=(312, 335)))
    fig.alpha_composite(baseL)
    fig = blink(fig, {15: 0.6, 16: 1.0, 17: 0.6}.get(i, 0))
    fig = fig.rotate(2 * math.sin(2 * math.pi * t + 0.6), resample=Image.BICUBIC, center=(W / 2, H * 0.9))
    canvas.alpha_composite(fig, (pad, int(round(pad + 8 * math.sin(2 * math.pi * t)))))
    frames.append(canvas.resize((OW, int(OW * (H + 2 * pad) / (W + 2 * pad))), Image.LANCZOS))
frames[0].save(os.path.join(ROOT, 'assets', 'mozzie-buzz.webp'), save_all=True, append_images=frames[1:], duration=70, loop=0, quality=76, method=6)
print('assets/mozzie-buzz.webp', frames[0].size, N, 'frames')
