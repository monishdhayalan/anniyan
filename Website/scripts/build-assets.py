"""Turn the raw Codex layers in GeneratedImages/ into web-ready WebP files in public/assets/.

Raw PNGs stay untouched as masters. Run with:  npm run assets   (python -I scripts/build-assets.py)
Missing inputs are skipped, so this can be re-run as new layers arrive.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "GeneratedImages"
REF = ROOT / ".claude" / "skills" / "anniyan-design" / "assets"
OUT = ROOT / "public" / "assets"
OUT.mkdir(parents=True, exist_ok=True)

manifest: dict[str, dict] = {}


def clean_alpha(img: Image.Image) -> Image.Image:
    """Snap near-opaque to opaque and near-clear to clear (Codex leaves subjects at ~252)."""
    a = np.asarray(img.getchannel("A"), dtype=np.uint8).copy()
    a[a >= 245] = 255
    a[a <= 8] = 0
    img = img.copy()
    img.putalpha(Image.fromarray(a))
    return img


def soften_edge(img: Image.Image, radius: float) -> Image.Image:
    """Fade the outer edge of the visible area over ~radius px, so cut-out halos end softly."""
    a = np.asarray(img.getchannel("A"), dtype=np.float32) / 255.0
    mask = Image.fromarray(((a > 0.03) * 255).astype(np.uint8))
    blurred = np.asarray(mask.filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32) / 255.0
    falloff = np.clip((blurred - 0.5) * 2.0, 0.0, 1.0)
    img = img.copy()
    img.putalpha(Image.fromarray((a * falloff * 255).astype(np.uint8)))
    return img


def crop_to_content(img: Image.Image, pad: int = 8) -> Image.Image:
    bbox = img.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox()
    if not bbox:
        return img
    l, t, r, b = bbox
    return img.crop((max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad)))


def fit(img: Image.Image, width: int | None = None, height: int | None = None) -> Image.Image:
    if width and img.width != width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    elif height and img.height != height:
        img = img.resize((round(img.width * height / img.height), height), Image.LANCZOS)
    return img


def save(img: Image.Image, name: str, quality: int = 84) -> None:
    path = OUT / f"{name}.webp"
    if img.mode == "RGBA":
        img.save(path, "WEBP", quality=quality, alpha_quality=95, method=6)
    else:
        img.convert("RGB").save(path, "WEBP", quality=quality, method=6)
    manifest[name] = {"width": img.width, "height": img.height, "kb": round(path.stat().st_size / 1024)}
    print(f"  {name}.webp  {img.width}x{img.height}  {manifest[name]['kb']} KB")


def load(name: str, folder: Path = SRC) -> Image.Image | None:
    p = folder / name
    if not p.exists():
        print(f"  (skip: {name} not generated yet)")
        return None
    return Image.open(p)


# Background plates: full-frame, 1920 wide, plus a tiny copy for the blurred page backdrop.
for plate in ("wait-plate", "loading-plate", "talk-plate"):
    img = load(f"{plate}.png")
    if img:
        img = img.convert("RGB")
        save(fit(img, width=1920), plate, 82)
        save(fit(img, width=480), f"{plate}-small", 70)

# The hell realm comes straight from the approved reference.
hell = load("reaper-hell-realm.png", REF)
if hell:
    save(fit(hell.convert("RGB"), height=1080), "hell-realm", 82)
    save(fit(hell.convert("RGB"), width=480), "hell-realm-small", 70)

# Logo: its glow halo was cut with a ragged edge, so fade the halo out softly.
img = load("logo-wordmark.png")
if img:
    img = crop_to_content(soften_edge(clean_alpha(img.convert("RGBA")), 22), pad=24)
    save(fit(img, width=1400), "logo", 88)

# Characters and UI cut-outs.
for name, width, soft in (
    ("reaper-buffalo", 1000, 2.5),
    ("reaper-pointing", 1000, 2.5),
    ("talkbox-frame", 1400, 1.5),
    ("loader-symbol", 640, 2.0),
    ("stone-tablet", 1600, 2.0),
):
    img = load(f"{name}.png")
    if img:
        img = crop_to_content(soften_edge(clean_alpha(img.convert("RGBA")), soft))
        save(fit(img, width=min(width, img.width)), name, 86)

for name in ("icon-welcome", "icon-laws", "icon-punishments", "icon-complaints"):
    img = load(f"{name}.png")
    if img:
        img = crop_to_content(clean_alpha(img.convert("RGBA")), pad=2)
        save(fit(img, width=160), name, 88)

# Fog: screen-blended overlay, so no alpha needed.
img = load("fog-tile.png")
if img:
    save(img.convert("RGB").resize((1024, 1024), Image.LANCZOS), "fog", 80)

# Bats: split the sprite row into single bats at the empty columns between them.
img = load("bats.png")
if img:
    img = clean_alpha(img.convert("RGBA"))
    cols = (np.asarray(img.getchannel("A")) > 20).any(axis=0)
    runs, start = [], None
    for x, filled in enumerate(cols):
        if filled and start is None:
            start = x
        elif not filled and start is not None:
            if x - start > 20:
                runs.append((start, x))
            start = None
    if start is not None:
        runs.append((start, len(cols)))
    for i, (x0, x1) in enumerate(runs, 1):
        bat = crop_to_content(img.crop((x0, 0, x1, img.height)), pad=2)
        save(fit(bat, width=min(160, bat.width)), f"bat-{i}", 86)

# Stone tile for buttons and small controls: a patch of the carved wall from the wait plate.
img = load("wait-plate.png")
if img:
    tile = img.convert("RGB").crop((24, 420, 280, 676)).resize((256, 256), Image.LANCZOS)
    save(tile, "stone-tile", 80)

# Favicon: the circular N emblem cut from the supplied wordmark, never redrawn.
logo = OUT / "logo.webp"
if logo.exists():
    mark = Image.open(logo).convert("RGBA")
    w, h = mark.size
    side = int(h * 0.80)
    box = (int(w * 0.615), int(h * 0.08), int(w * 0.615) + side, int(h * 0.08) + side)
    icon = mark.crop(box)
    bg = Image.new("RGBA", icon.size, (2, 8, 3, 255))
    bg.alpha_composite(icon)
    bg.resize((180, 180), Image.LANCZOS).save(ROOT / "public" / "apple-touch-icon.png")
    bg.resize((64, 64), Image.LANCZOS).save(ROOT / "public" / "favicon.png")
    print("  favicon.png, apple-touch-icon.png from the logo emblem")

(OUT / "manifest.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")
print(f"wrote {len(manifest)} assets to {OUT}")
