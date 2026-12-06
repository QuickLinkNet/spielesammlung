"""Erzeugt die App-Icons (PWA, iPad/Android-Homescreen) aus Formen – keine fremden Grafiken.
Aufruf: python scripts/make-icons.py  → public/icons/*.png
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "icons"
S = 2048  # Arbeitsgröße, am Ende sauber verkleinert


def gradient(size, top, bottom):
    img = Image.new("RGB", (size, size))
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        d.line([(0, y), (size, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(top, bottom)))
    return img


def shadowed(base, shape_fn, offset=(0, 40), blur=40, alpha=90):
    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    shape_fn(ImageDraw.Draw(shadow), (30, 20, 60, alpha), offset)
    base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(blur)))
    shape_fn(ImageDraw.Draw(base), None, (0, 0))


def art(scale):
    """Motiv: Spielkarte, Würfel und Stern. scale < 1 = kleiner (Sicherheitszone für maskable)."""
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    c = S / 2
    k = scale

    def card(d, fill, off):
        w, h = 720 * k, 960 * k
        box = Image.new("RGBA", (int(w), int(h)), (0, 0, 0, 0))
        bd = ImageDraw.Draw(box)
        bd.rounded_rectangle([0, 0, w - 1, h - 1], radius=110 * k, fill=fill or (255, 107, 154, 255))
        if not fill:
            bd.ellipse([w * 0.3, h * 0.33, w * 0.7, h * 0.63], fill=(255, 255, 255, 230))
        rot = box.rotate(14, expand=True, resample=Image.BICUBIC)
        layer.alpha_composite(rot, (int(c - 120 * k - rot.width / 2 + off[0]), int(c - 140 * k - rot.height / 2 + off[1])))

    def die(d, fill, off):
        w = 800 * k
        box = Image.new("RGBA", (int(w), int(w)), (0, 0, 0, 0))
        bd = ImageDraw.Draw(box)
        bd.rounded_rectangle([0, 0, w - 1, w - 1], radius=170 * k, fill=fill or (255, 255, 255, 255))
        if not fill:
            r = 70 * k
            for px, py in [(0.25, 0.25), (0.75, 0.25), (0.5, 0.5), (0.25, 0.75), (0.75, 0.75)]:
                bd.ellipse([w * px - r, w * py - r, w * px + r, w * py + r], fill=(43, 34, 80, 255))
        rot = box.rotate(-12, expand=True, resample=Image.BICUBIC)
        layer.alpha_composite(rot, (int(c + 170 * k - rot.width / 2 + off[0]), int(c + 170 * k - rot.height / 2 + off[1])))

    def star(d, fill, off):
        import math
        cx, cy, ro, ri = c - 420 * k + off[0], c + 470 * k + off[1], 300 * k, 130 * k
        pts = [(cx + (ro if i % 2 == 0 else ri) * math.sin(i * math.pi / 5), cy - (ro if i % 2 == 0 else ri) * math.cos(i * math.pi / 5)) for i in range(10)]
        d.polygon(pts, fill=fill or (255, 210, 63, 255))

    for fn in (card, die, star):
        shadowed(layer, fn)
    return layer


def icon(size, scale, rounded):
    bg = gradient(S, (139, 108, 255), (84, 52, 196)).convert("RGBA")
    if rounded:  # "any"-Icon: eigene runde Ecken; maskable: volle Fläche, das System schneidet zu
        mask = Image.new("L", (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=255)
        bg.putalpha(mask)
    bg.alpha_composite(art(scale))
    return bg.resize((size, size), Image.LANCZOS)


OUT.mkdir(parents=True, exist_ok=True)
icon(512, 1.0, True).save(OUT / "icon-512.png", optimize=True)
icon(192, 1.0, True).save(OUT / "icon-192.png", optimize=True)
icon(512, 0.78, False).save(OUT / "maskable-512.png", optimize=True)
icon(192, 0.78, False).save(OUT / "maskable-192.png", optimize=True)
# iPad/iPhone: ohne Transparenz, iOS rundet selbst ab.
icon(180, 0.9, False).convert("RGB").save(OUT / "apple-touch-icon.png", optimize=True)
icon(48, 1.0, True).save(OUT / "favicon-48.png", optimize=True)
print("Icons:", ", ".join(p.name for p in sorted(OUT.glob("*.png"))))
