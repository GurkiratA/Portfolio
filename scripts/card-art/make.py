"""Sculpts the ability card's gold frame. Every ornament is drawn here from curves.

The frame is modelled as a height map: each scroll is a string of overlapping domes, so
the gold has real relief. It is then lit like metal and saved with a clear window.

    pip install numpy pillow scipy
    python scripts/card-art/make.py
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

W, H = 1500, 2100
OUT = Path(__file__).resolve().parents[2] / 'public/images/card'
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
rng = np.random.default_rng(9)


class Relief:
    """Gold heights, gem heights, and the ivory plates underneath."""

    def __init__(self):
        self.gold = np.zeros((H, W), np.float32)
        self.gem = np.zeros((H, W), np.float32)
        self.plate = np.zeros((H, W), np.float32)
        self.window = np.zeros((H, W), bool)

    def dome(self, x, y, r, lift=0.0, layer=None):
        a = self.gold if layer is None else layer
        x0, x1, y0, y1 = int(max(0, x - r - 1)), int(min(W, x + r + 2)), int(max(0, y - r - 1)), int(min(H, y + r + 2))
        if x0 >= x1 or y0 >= y1:
            return
        h2 = r * r - (X[y0:y1, x0:x1] - x) ** 2 - (Y[y0:y1, x0:x1] - y) ** 2
        h = np.sqrt(np.maximum(h2, 0)) + np.where(h2 > 0, lift, 0)
        a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], h)

    def path(self, pts, radii, lift=0.0):
        pts, radii = np.asarray(pts, float), np.asarray(radii, float)
        for (p, q, r, s) in zip(pts[:-1], pts[1:], radii[:-1], radii[1:]):
            n = max(1, int(np.hypot(*(q - p)) / max(0.8, min(r, s) * 0.22)))
            for t in np.linspace(0, 1, n, endpoint=False):
                self.dome(*(p + (q - p) * t), r + (s - r) * t, lift)


def turn(a):
    return np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])


def scroll(size, turns=1.55, n=110):
    """A volute: a stem that leaves the origin along +x and curls up into an eye."""
    t = np.linspace(0, 1, n)
    curve = (t ** 1.12) * turns * 2 * np.pi
    step = size * (1 - t) ** 1.05 * 0.056 + size * 0.0035
    x = np.cumsum(np.cos(curve) * step)
    y = -np.cumsum(np.sin(curve) * step)
    return np.stack([x - x[0], y - y[0]], 1), np.interp(t, [0, 0.12, 0.55, 0.92, 1], [0.35, 0.62, 1, 0.5, 0.95])


def leaf(size, bend=0.5, n=26):
    t = np.linspace(0, 1, n)
    a = bend * t ** 1.4
    x, y = np.cumsum(np.cos(a)) * size / n, -np.cumsum(np.sin(a)) * size / n
    return np.stack([x, y], 1), np.sin(np.pi * np.clip(t * 0.93 + 0.05, 0, 1)) ** 0.8


class Hand:
    """Places ornaments, with mirroring, on a relief."""

    def __init__(self, relief):
        self.r = relief

    def put(self, shape, at, angle, thick, flip=1, sx=1, sy=1):
        pts, rad = shape
        pts = (pts * [1, flip]) @ turn(angle).T
        self.r.path(pts * [sx, sy] + at, np.maximum(rad * thick, 1.4))

    def spray(self, at, angle, size, thick, sx=1, sy=1, flip=1):
        """One branch: a main scroll, a counter-scroll and three leaves off its back."""
        at = np.asarray(at, float)
        d = turn(angle)

        def go(shape, offset, a, th, f):
            o = (np.array(offset) * size * [1, flip]) @ d.T
            self.put(shape, at + o * [sx, sy], angle + a * flip, th, f * flip, sx, sy)

        go(scroll(size), (0, 0), 0, thick, 1)
        go(scroll(size * 0.62, 1.2), (0.2, 0.02), 0.25, thick * 0.8, -1)
        go(scroll(size * 0.46, 1.3), (0.62, -0.02), -0.15, thick * 0.72, 1)
        for x, y, a, s, f in [(0.3, -0.02, 0.75, 0.3, -1), (0.5, -0.05, 0.6, 0.34, -1), (0.72, -0.16, 0.2, 0.28, -1), (0.12, 0.0, -0.8, 0.26, 1), (0.95, 0.0, 0.1, 0.3, 1), (0.8, 0.02, 0.45, 0.2, -1)]:
            go(leaf(size * s, 0.8), (x, y), a, thick * 0.92, f)

    def gem(self, x, y, r, points=8):
        self.r.path([(x + np.cos(a) * r * 1.34, y + np.sin(a) * r * 1.34) for a in np.linspace(0, 2 * np.pi, 60)], [r * 0.24] * 60)
        for a in np.arange(points) / points * 2 * np.pi:
            self.r.dome(x + np.cos(a) * r * 1.72, y + np.sin(a) * r * 1.72, r * 0.26)
        self.r.dome(x, y, r * 1.12, layer=self.r.gem)

    def diamond(self, x, y, s):
        for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
            self.r.path([(x, y), (x + dx * s * 1.5, y + dy * s * 1.5)], [s * 0.5, 1.6])
        m = np.maximum(s * 1.25 - np.abs(X - x) - np.abs(Y - y), 0)
        self.r.gold = np.where(m > 0, 8 + m * 0.9, self.r.gold)


def rounded(x0, y0, x1, y1, r):
    qx = np.abs(X - (x0 + x1) / 2) - (x1 - x0) / 2 + r
    qy = np.abs(Y - (y0 + y1) / 2) - (y1 - y0) / 2 + r
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r


def bead(d, at, r, lift=0.0):
    h2 = r * r - (d - at) ** 2
    return np.where(h2 > 0, np.sqrt(np.maximum(h2, 0)) + lift, 0)


def framed(rel, box, r, tube=9):
    d = rounded(*box, r)
    rel.gold = np.maximum(rel.gold, np.maximum(bead(d, 0, tube), bead(d, tube * 1.9, tube * 0.42)))
    rel.gold = np.maximum(rel.gold, bead(d, -tube * 1.8, tube * 0.36))
    return d


def plate(rel, box, r, tube=9):
    d = framed(rel, box, r, tube)
    rel.plate = np.maximum(rel.plate, (d < 0).astype(np.float32))


def corners(hand, box, size, thick, gem):
    x0, y0, x1, y1 = box
    for x, y, sx, sy in [(x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)]:
        # Along the top edge, and its mirror down the side.
        hand.spray((x + gem * sx, y - 4 * sy), -0.1, size, thick, sx, sy)
        hand.spray((x - 4 * sx, y + gem * sy), np.pi / 2 + 0.1, size, thick, sx, sy, -1)
        hand.gem(x, y, gem)


def rim(rel, hand):
    d = rounded(0, 0, W - 1, H - 1, 62)
    for at, r, lift in [(-13, 13, 5), (-33, 8, 3), (-49, 4.5, 2)]:
        rel.gold = np.maximum(rel.gold, bead(d, at, r, lift))
    corners(hand, (74, 74, W - 74, H - 74), 124, 11.5, 20)
    return d


def light(rel, d):
    """Turn relief into metal, stone and enamel."""
    h = gaussian_filter(rel.gold, 0.9)
    gold = np.clip(rel.gold / 2.2, 0, 1)
    gy, gx = np.gradient(h)
    n = np.stack([-gx, -gy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    # A dark room with a wide lamp above, a strip to the left and a cool floor.
    up = -n[..., 1]
    left = -n[..., 0]
    tone = 0.47 + 0.44 * up + 0.18 * left + 0.10 * np.sin(up * 7 + left * 3)
    grain = gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), 1.1) * 0.05
    tone = np.clip(tone + grain + 0.10 * gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), 60) * 60, 0, 1)
    stops = np.array([0, 0.18, 0.42, 0.66, 0.86, 1.0])
    ramp = np.array([[52, 26, 6], [122, 74, 18], [204, 146, 48], [244, 200, 102], [255, 234, 168], [255, 250, 226]], float)
    metal = np.stack([np.interp(tone, stops, ramp[:, c]) for c in range(3)], -1)
    spec = np.clip(n @ np.array([-0.38, -0.62, 0.69]), 0, 1) ** 26
    metal += spec[..., None] * np.array([120, 108, 78])
    crease = np.clip(gaussian_filter(h, 7) - h, 0, 12) / 12
    metal *= (1 - 0.55 * crease)[..., None]

    # Enamel: midnight blue, slightly hammered, like a shirt under floodlights.
    weave = 0.5 + 0.5 * np.sin((X + Y) * 0.62) * np.sin((X - Y) * 0.62)
    cloud = gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), 9)
    cloud /= cloud.std()
    glow = np.exp(-(((X - W * 0.5) / 820) ** 2 + ((Y - H * 0.36) / 1050) ** 2))
    base = np.array([7, 14, 36])[None, None] + glow[..., None] * np.array([12, 30, 72])
    base = base * (0.86 + 0.16 * weave + 0.02 * cloud)[..., None]

    # Ivory plates, darker toward their edges.
    inside = distance_transform_edt(rel.plate > 0)
    edge = np.exp(-inside / 26)
    paper = np.array([240, 231, 208])[None, None] * (1 - 0.34 * edge + 0.005 * cloud)[..., None]
    paper = paper * (1 - edge[..., None] * np.array([0.0, 0.08, 0.22]))

    img = np.where(rel.plate[..., None] > 0, paper, base)
    # Shadows the gold throws on whatever is behind it.
    shade = gaussian_filter(np.roll(gold, (9, 5), (0, 1)), 8)
    img = img * (1 - 0.62 * np.clip(shade, 0, 1))[..., None]
    a = gaussian_filter(gold, 0.6)[..., None]
    img = img * (1 - a) + metal * a

    # Sapphires.
    g = rel.gem
    if g.max() > 0:
        gy, gx = np.gradient(gaussian_filter(g, 1))
        m = np.clip(g / 2, 0, 1)[..., None]
        k = np.clip(0.5 + 0.55 * gy + 0.25 * gx, 0, 1)
        stone = np.array([8, 22, 74])[None, None] + k[..., None] ** 2 * np.array([50, 120, 235])
        hot = np.exp(-((gx - 0.42) ** 2 + (gy - 0.5) ** 2) / 0.018)
        img = img * (1 - m) + (stone + hot[..., None] * 230) * m

    alpha = np.clip(0.5 - d, 0, 1)
    if rel.window.any():
        clear = gaussian_filter(rel.window.astype(np.float32), 0.7)
        # Keep a soft inner shadow on the glass, just inside the frame.
        inner = distance_transform_edt(rel.window)
        shadow = np.exp(-inner / 15) * 0.75
        solid = np.clip(a[..., 0], 0, 1)
        keep = np.maximum(solid, shadow * (1 - solid))
        tint = img * solid[..., None] / np.maximum(keep, 1e-3)[..., None]
        img = img * (1 - clear[..., None]) + tint * clear[..., None]
        alpha = alpha * (1 - clear) + alpha * clear * keep
    return Image.fromarray(np.dstack([np.clip(img, 0, 255), alpha * 255]).astype('uint8'), 'RGBA')


def caps(hand, box, size, thick, gem):
    """Scrolls and a stone at each end of a name plate."""
    x0, y0, x1, y1 = box
    y = (y0 + y1) / 2
    for x, sx in [(x0, 1), (x1, -1)]:
        for sy in (1, -1):
            hand.spray((x - 6 * sx, y + gem * 1.2 * sy), np.pi / 2 - 0.25, size, thick, -sx, sy, 1)
            hand.spray((x + 30 * sx, y + ((y1 - y0) / 2 + 4) * sy), 0.0, size * 0.62, thick * 0.78, sx, sy, -1)
        hand.gem(x - 8 * sx, y, gem)


def front():
    r = Relief()
    hand = Hand(r)
    d = rim(r, hand)
    name = (300, 118, W - 300, 254)
    plate(r, name, 34, 9)
    caps(hand, name, 84, 9, 15)
    window = (146, 330, W - 146, 1098)
    dw = framed(r, window, 10, 11)
    r.window = dw < 0
    corners(hand, window, 100, 10, 19)
    line = (330, 1158, W - 330, 1222)
    plate(r, line, 20, 7)
    caps(hand, line, 44, 5.5, 9)
    stats = (150, 1290, W - 150, 1772)
    plate(r, stats, 26, 10)
    corners(hand, stats, 88, 9.5, 18)
    foot = (180, 1838, W - 180, 1938)
    plate(r, foot, 24, 8)
    caps(hand, foot, 56, 7, 12)
    for x, y, s in [(W / 2, 330, 20), (W / 2, 1098, 20), (W / 2, 1290, 17), (W / 2, 1772, 17), (W / 2, 118, 15), (W / 2, 254, 15), (150, 1531, 15), (W - 150, 1531, 15), (146, 714, 17), (W - 146, 714, 17), (W / 2, 1531, 13)]:
        hand.diamond(x, y, s)
    for s in (1, -1):
        r.path([(W / 2 + s * 40, 1531), (W / 2 + s * 480, 1531)], [3.2, 1.6])
        hand.put(scroll(34, 1.1), (W / 2 + s * 30, 1531), 0, 3.4, 1, s, 1)
    return light(r, d)


def back():
    r = Relief()
    hand = Hand(r)
    d = rim(r, hand)
    name = (300, 118, W - 300, 254)
    plate(r, name, 34, 9)
    caps(hand, name, 84, 9, 15)
    body = (150, 350, W - 150, 1772)
    plate(r, body, 26, 11)
    corners(hand, body, 112, 10.5, 20)
    foot = (180, 1838, W - 180, 1938)
    plate(r, foot, 24, 8)
    caps(hand, foot, 56, 7, 12)
    for x, y, s in [(W / 2, 350, 20), (W / 2, 1772, 20), (150, 1061, 17), (W - 150, 1061, 17), (W / 2, 118, 15), (W / 2, 254, 15)]:
        hand.diamond(x, y, s)
    return light(r, d)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for name, make in [('front', front), ('back', back)]:
        if len(sys.argv) > 1 and name not in sys.argv[1:]:
            continue
        img = make().resize((1000, 1400), Image.LANCZOS)
        img.save(OUT / f'{name}.webp', quality=88, method=6)
        print(name, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')
