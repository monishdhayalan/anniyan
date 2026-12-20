"""Texture helpers for images made with codex-image.ps1.  Run with:  python -I texture-prep.py <command> ...

  check  <png>                         size, power-of-two, alpha stats, seam score; writes preview JPGs to %TEMP%
  offset <png> -o <out.png>            shift by half both ways, so the seams meet in a cross in the middle
  merge  <offset.png> <repaired.png> -o <out.png> [--band 0.10]
                                       paste only the middle cross of the repaired image onto the offset one:
                                       the edges stay the offset image's own pixels, so the result tiles exactly
  alpha  <png> -o <out.png> [--lo 8 --hi 245]
                                       snap nearly-solid alpha to 255 and nearly-clear alpha to 0
                                       (Codex icons come out with the subject at alpha ~252, slightly see-through)
  resize <png> -o <out.png> (--size N | --pot) [--tileable]
                                       --size N: N x N (centre-cropped to square first if needed)
                                       --pot: each side to the nearest power of two
                                       --tileable: wrap the edges while resampling so the result still tiles

Seam score: how much the left/right (top/bottom) edges differ, divided by how much neighbouring
columns (rows) differ inside the image. Below 1.3 clean, 1.3-2 borderline (look at the tiled preview), above 2 a seam shows.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image


def load(path):
    im = Image.open(path)
    im.load()
    return im


def seam_scores(a):
    a = a[..., :3].astype(np.float32)
    inner_x = np.abs(np.diff(a, axis=1)).mean()
    inner_y = np.abs(np.diff(a, axis=0)).mean()
    lr = np.abs(a[:, 0] - a[:, -1]).mean()
    tb = np.abs(a[0, :] - a[-1, :]).mean()
    return round(float(lr / max(inner_x, 1e-6)), 2), round(float(tb / max(inner_y, 1e-6)), 2)


def is_pot(n):
    return n > 0 and (n & (n - 1)) == 0


def nearest_pot(n):
    lo = 1 << (n.bit_length() - 1)
    hi = lo << 1
    return lo if n - lo <= hi - n else hi


def preview_dir():
    d = os.path.join(os.environ.get("TEMP", "."), "texture-prep")
    os.makedirs(d, exist_ok=True)
    return d


def cmd_check(args):
    im = load(args.png)
    w, h = im.size
    has_alpha = im.mode in ("RGBA", "LA") or "transparency" in im.info
    rgba = np.asarray(im.convert("RGBA"))
    out = {"file": args.png, "width": w, "height": h, "mode": im.mode,
           "power_of_two": is_pot(w) and is_pot(h), "nearest_pot": [nearest_pot(w), nearest_pot(h)]}
    alpha = rgba[..., 3]
    out["alpha"] = {
        "channel": has_alpha,
        "transparent_pct": round(float((alpha == 0).mean() * 100), 1),
        "partial_pct": round(float(((alpha > 0) & (alpha < 255)).mean() * 100), 1),
        "opaque_pct": round(float((alpha == 255).mean() * 100), 1),
        "corners": [int(alpha[0, 0]), int(alpha[0, -1]), int(alpha[-1, 0]), int(alpha[-1, -1])],
    }
    lr, tb = seam_scores(rgba)
    worst = max(lr, tb)
    verdict = "clean" if worst < 1.3 else ("borderline: look at preview_tiled" if worst < 2.0 else "visible seam: repair it")
    out["seam"] = {"left_right": lr, "top_bottom": tb, "verdict": verdict,
                   "note": "only meaningful for full-frame textures; flat or transparent edges always score near 0"}

    name = os.path.splitext(os.path.basename(args.png))[0]
    half = im.convert("RGBA").resize((max(w // 2, 1), max(h // 2, 1)), Image.LANCZOS)
    tiled = Image.new("RGBA", (half.width * 2, half.height * 2))
    for x in (0, half.width):
        for y in (0, half.height):
            tiled.paste(half, (x, y))
    p = os.path.join(preview_dir(), f"{name}-tiled.jpg")
    flatten(tiled).save(p, quality=85)
    out["preview_tiled"] = p
    if has_alpha:
        p = os.path.join(preview_dir(), f"{name}-on-checker.jpg")
        flatten(half).save(p, quality=85)
        out["preview_alpha"] = p
    print(json.dumps(out, indent=2))


def flatten(rgba, cell=32):
    w, h = rgba.size
    yy, xx = np.mgrid[0:h, 0:w]
    board = np.where(((xx // cell + yy // cell) % 2)[..., None] == 1, 200, 255).astype(np.uint8)
    bg = Image.fromarray(np.repeat(board, 3, axis=2), "RGB").convert("RGBA")
    bg.alpha_composite(rgba)
    return bg.convert("RGB")


def cmd_offset(args):
    im = load(args.png)
    a = np.asarray(im)
    h, w = a.shape[:2]
    Image.fromarray(np.roll(a, (h // 2, w // 2), axis=(0, 1)), im.mode).save(args.o)
    print(json.dumps({"out": args.o, "width": w, "height": h}))


def cmd_merge(args):
    base = load(args.offset)
    mode = "RGBA" if base.mode in ("RGBA", "LA") else "RGB"
    base = base.convert(mode)
    rep = load(args.repaired).convert(mode)
    if rep.size != base.size:
        rep = rep.resize(base.size, Image.LANCZOS)
    w, h = base.size
    b = np.asarray(base).astype(np.float32)
    r = np.asarray(rep).astype(np.float32)
    # weight 1 on the middle cross, fading to 0 over `band` of the size on each side
    def ramp(n, band):
        d = np.abs(np.arange(n) - (n - 1) / 2) / (band * n)
        t = np.clip(1 - d, 0, 1)
        return t * t * (3 - 2 * t)
    wx = ramp(w, args.band)[None, :]
    wy = ramp(h, args.band)[:, None]
    m = np.maximum(wx, wy)[..., None]
    out = (r * m + b * (1 - m)).round().clip(0, 255).astype(np.uint8)
    res = Image.fromarray(out, mode)
    res.save(args.o)
    lr, tb = seam_scores(np.asarray(res.convert("RGBA")))
    print(json.dumps({"out": args.o, "seam": {"left_right": lr, "top_bottom": tb}}))


def cmd_alpha(args):
    im = load(args.png).convert("RGBA")
    a = np.asarray(im).copy()
    al = a[..., 3]
    before = {"opaque_pct": round(float((al == 255).mean() * 100), 1), "transparent_pct": round(float((al == 0).mean() * 100), 1)}
    al[al >= args.hi] = 255
    al[al <= args.lo] = 0
    a[..., 3] = al
    a[al == 0, :3] = 0  # no stray colour hidden under fully transparent pixels
    Image.fromarray(a, "RGBA").save(args.o)
    after = {"opaque_pct": round(float((al == 255).mean() * 100), 1), "transparent_pct": round(float((al == 0).mean() * 100), 1)}
    print(json.dumps({"out": args.o, "before": before, "after": after}))


def cmd_resize(args):
    im = load(args.png)
    mode = "RGBA" if im.mode in ("RGBA", "LA") or "transparency" in im.info else "RGB"
    im = im.convert(mode)
    w, h = im.size
    if args.size:
        if w != h:
            s = min(w, h)
            l, t = (w - s) // 2, (h - s) // 2
            im = im.crop((l, t, l + s, t + s))
            w = h = s
        tw = th = args.size
    else:
        tw, th = nearest_pot(w), nearest_pot(h)
    if args.tileable:
        # 3x3 tile, resize to exactly 3x the target, keep the middle tile: edges resample across the wrap
        a = np.tile(np.asarray(im), (3, 3, 1))
        big = Image.fromarray(a, mode).resize((tw * 3, th * 3), Image.LANCZOS)
        im = big.crop((tw, th, tw * 2, th * 2))
    else:
        im = im.resize((tw, th), Image.LANCZOS)
    im.save(args.o)
    lr, tb = seam_scores(np.asarray(im.convert("RGBA")))
    print(json.dumps({"out": args.o, "width": tw, "height": th, "seam": {"left_right": lr, "top_bottom": tb}}))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check"); c.add_argument("png"); c.set_defaults(f=cmd_check)
    c = sub.add_parser("offset"); c.add_argument("png"); c.add_argument("-o", required=True); c.set_defaults(f=cmd_offset)
    c = sub.add_parser("merge"); c.add_argument("offset"); c.add_argument("repaired"); c.add_argument("-o", required=True)
    c.add_argument("--band", type=float, default=0.10); c.set_defaults(f=cmd_merge)
    c = sub.add_parser("alpha"); c.add_argument("png"); c.add_argument("-o", required=True)
    c.add_argument("--lo", type=int, default=8); c.add_argument("--hi", type=int, default=245); c.set_defaults(f=cmd_alpha)
    c = sub.add_parser("resize"); c.add_argument("png"); c.add_argument("-o", required=True)
    g = c.add_mutually_exclusive_group(required=True); g.add_argument("--size", type=int); g.add_argument("--pot", action="store_true")
    c.add_argument("--tileable", action="store_true"); c.set_defaults(f=cmd_resize)
    args = p.parse_args()
    args.f(args)


if __name__ == "__main__":
    main()
