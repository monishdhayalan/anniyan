"""Make the layers Codex could not (usage limit): a tileable fog texture and a blank stone tablet.

The tablet is built from the approved stone of the Codex plates, so it keeps their carvings and moss.
Writes masters into GeneratedImages/ (fog-tile.png, stone-tablet.png); build-assets.py takes it from there.
Run: python -I scripts/make-procedural.py
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / "GeneratedImages"
rng = np.random.default_rng(1311)


def spectral_noise(size: int, beta: float, seed: int) -> np.ndarray:
    """1/f^beta noise; periodic, so it tiles seamlessly."""
    r = np.random.default_rng(seed)
    white = r.standard_normal((size, size))
    fy = np.fft.fftfreq(size)[:, None]
    fx = np.fft.fftfreq(size)[None, :]
    f = np.sqrt(fx * fx + fy * fy)
    f[0, 0] = 1
    field = np.real(np.fft.ifft2(np.fft.fft2(white) / f ** beta))
    field -= field.min()
    return field / field.max()


# ---------- fog ----------
size = 1024
n = 0.75 * spectral_noise(size, 2.3, 7) + 0.25 * spectral_noise(size, 1.7, 8)
fog = np.clip((n - 0.38) * 2.1, 0, 1) ** 1.8
tint = np.array([150, 255, 165], dtype=np.float32)
rgb = (fog[..., None] * tint * 0.85).astype(np.uint8)
Image.fromarray(rgb, "RGB").filter(ImageFilter.GaussianBlur(3)).save(GEN / "fog-tile.png")
print("fog-tile.png", size, size)

# ---------- stone tablet ----------
W, H = 1600, 900
S = 2  # supersample for clean edges
plate = Image.open(GEN / "wait-plate.png").convert("RGB")
load_plate = Image.open(GEN / "loading-plate.png").convert("RGB")

# stone texture: the carved left wall of the wait plate and the inscribed ledge of the loading plate
wall = plate.crop((0, 0, 300, 941)).resize((300 * 2, 941 * 2), Image.LANCZOS)
ledge = load_plate.crop((300, 790, 1300, 941)).resize((2000, 302), Image.LANCZOS)

base = Image.new("RGB", (W * S, H * S))
x = 0
flip = False
while x < W * S:
    tile = wall.transpose(Image.FLIP_LEFT_RIGHT) if flip else wall
    base.paste(tile, (x, 0))
    base.paste(tile.transpose(Image.FLIP_TOP_BOTTOM), (x, tile.height))
    x += tile.width
    flip = not flip
base = base.crop((0, 0, W * S, H * S))
# inscribed ledges along the top and bottom border band
band_h = 150 * S
for y, img in ((26 * S, ledge), (H * S - band_h - 26 * S, ledge.transpose(Image.FLIP_LEFT_RIGHT))):
    strip = img.resize((W * S, band_h), Image.LANCZOS)
    m = Image.new("L", strip.size, 0)
    ImageDraw.Draw(m).rectangle((0, 18, strip.width, strip.height - 18), fill=255)
    base.paste(strip, (0, y), m.filter(ImageFilter.GaussianBlur(14)))

# broken outline: a rectangle whose edge is chipped by noise, with a few deep bites
def chipped_outline(w: int, h: int, inset: int) -> list[tuple[float, float]]:
    pts: list[tuple[float, float]] = []
    def edge(p0, p1, steps):
        for i in range(steps):
            t = i / steps
            px = p0[0] + (p1[0] - p0[0]) * t
            py = p0[1] + (p1[1] - p0[1]) * t
            nx, ny = (p1[1] - p0[1]), -(p1[0] - p0[0])
            ln = (nx * nx + ny * ny) ** 0.5
            depth = rng.uniform(0, 14 * S) + (rng.uniform(18, 46) * S if rng.random() < 0.06 else 0)
            pts.append((px - nx / ln * depth, py - ny / ln * depth))
    c = [(inset, inset), (w - inset, inset), (w - inset, h - inset), (inset, h - inset)]
    for i in range(4):
        edge(c[i], c[(i + 1) % 4], 90)
    return pts

shape = Image.new("L", (W * S, H * S), 0)
ImageDraw.Draw(shape).polygon(chipped_outline(W * S, H * S, 14 * S), fill=255)
shape = shape.filter(ImageFilter.GaussianBlur(1.2 * S))

# recessed centre: darker, softer stone with an inner shadow
inner_box = (118 * S, 112 * S, W * S - 118 * S, H * S - 112 * S)
inner = Image.new("L", (W * S, H * S), 0)
ImageDraw.Draw(inner).rounded_rectangle(inner_box, radius=18 * S, fill=255)
inner_soft = inner.filter(ImageFilter.GaussianBlur(26 * S))

stone = np.asarray(base, dtype=np.float32)
grain = spectral_noise(512, 1.3, 21)
grain = np.asarray(Image.fromarray((grain * 255).astype(np.uint8)).resize((W * S, H * S), Image.BICUBIC), dtype=np.float32)[..., None] / 255
stone *= 0.8 + 0.35 * grain  # break up the repeat
in_hard = np.asarray(inner, dtype=np.float32)[..., None] / 255
in_soft = np.asarray(inner_soft, dtype=np.float32)[..., None] / 255
recess = np.asarray(base.filter(ImageFilter.GaussianBlur(14 * S)), dtype=np.float32) * 0.09 + np.array([5, 15, 8]) + grain * 14
recess *= 0.55 + 0.45 * in_soft  # inner shadow toward the edges
stone = stone * 0.95 * (1 - in_hard) + recess * in_hard

# bevel: light along the inner top edge, dark along the inner bottom edge
edge_ring = np.clip(in_soft * (1 - in_hard) * 3, 0, 1)
ys = np.linspace(0, 1, H * S)[:, None, None]
stone += edge_ring * (1 - ys) * np.array([30, 60, 36])
stone *= 1 - edge_ring * ys * 0.5

# faint green edge light on the outer rim
rim = np.asarray(shape.filter(ImageFilter.GaussianBlur(10 * S)), dtype=np.float32)[..., None] / 255
rim_line = np.clip((1 - rim) * np.asarray(shape, dtype=np.float32)[..., None] / 255 * 2, 0, 1)
stone += rim_line * np.array([10, 34, 14])

rgba = Image.fromarray(np.clip(stone, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
rgba.putalpha(shape)
rgba = rgba.resize((W, H), Image.LANCZOS)
rgba.save(GEN / "stone-tablet.png")
print("stone-tablet.png", W, H)
