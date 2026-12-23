"""Puts a real capture on the plain screen of a generated photo.

The photo is asked for with a flat magenta or green screen. This finds that screen, fits its four corners, warps the
capture onto it and keeps whatever covers the glass (fingers, bezels, round corners).

    python foto.py <photo> <capture> <out.webp> [--key magenta|green] [--crop x,y,w,h] [--width 1600] [--light 0.94]

--crop takes a part of the capture, in fractions, before fitting. --light dims the screen so it sits in the photo.
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter


def screen_mask(rgb, key):
    r, g, b = (rgb[..., i].astype(np.float32) for i in range(3))
    # How far the pixel leans to the key colour: 0 is the photo, 1 is bare screen.
    lean = np.minimum(r, b) - g if key == 'magenta' else g - np.maximum(r, b)
    return np.clip((lean - 40) / 110, 0, 1)


def biggest_blob(solid):
    """Largest 4-connected region, on a small copy: a photo may have other pink or green things."""
    h, w = solid.shape
    step = max(1, max(h, w) // 400)
    small = solid[::step, ::step]
    seen, best = np.zeros_like(small), []
    for y, x in zip(*np.nonzero(small)):
        if seen[y, x]:
            continue
        seen[y, x], stack, blob = True, [(y, x)], []
        while stack:
            cy, cx = stack.pop()
            blob.append((cy, cx))
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < small.shape[0] and 0 <= nx < small.shape[1] and small[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        if len(blob) > len(best):
            best = blob
    keep = np.zeros_like(small)
    keep[tuple(np.array(best).T)] = True
    big = np.repeat(np.repeat(keep, step, 0), step, 1)[:h, :w]
    pad = Image.fromarray((np.pad(big, ((0, h - big.shape[0]), (0, w - big.shape[1]))) * 255).astype(np.uint8))
    return np.asarray(pad.filter(ImageFilter.MaxFilter(2 * step + 1))) > 0


def corners(solid):
    """Fits a line to each side (robust to round corners and to a thumb over an edge) and crosses them."""
    inner = solid.copy()  # only the outline matters, and it is a thousand times smaller
    inner[1:-1, 1:-1] &= solid[:-2, 1:-1] & solid[2:, 1:-1] & solid[1:-1, :-2] & solid[1:-1, 2:]
    ys, xs = np.nonzero(solid & ~inner)
    pts = np.stack([xs, ys], 1).astype(float)
    centre = pts.mean(0)
    s, d = pts.sum(1), pts[:, 0] - pts[:, 1]
    rough = [pts[s.argmin()], pts[d.argmax()], pts[s.argmax()], pts[d.argmin()]]  # tl, tr, br, bl
    lines = []
    for i in range(4):
        a, b = rough[i], rough[(i + 1) % 4]
        along = (b - a) / np.linalg.norm(b - a)
        out = np.array([along[1], -along[0]])
        if (centre - a) @ out > 0:
            out = -out
        edge = []
        for t in np.linspace(0.15, 0.85, 90):  # the middle of the side: corners are round
            p = a + (b - a) * t
            near = np.abs((pts - p) @ along) < 1
            if near.any():
                edge.append(pts[near][((pts[near] - p) @ out).argmax()])
        edge = np.array(edge)
        for _ in range(6):  # drop what a finger pushed inwards
            c = edge.mean(0)
            v = np.linalg.svd(edge - c)[2][0]
            off = np.abs((edge - c) @ np.array([v[1], -v[0]]))
            good = off <= max(1.2, np.median(off) * 2)
            if good.all():
                break
            edge = edge[good]
        lines.append((edge.mean(0), v))
    def cross(l1, l2):
        (p, u), (q, v) = l1, l2
        t = np.linalg.solve(np.array([u, -v]).T, q - p)[0]
        return p + u * t
    return [cross(lines[3], lines[0]), cross(lines[0], lines[1]), cross(lines[1], lines[2]), cross(lines[2], lines[3])]


def perspective(dst, w, h):
    """Coefficients PIL wants: output pixel -> capture pixel."""
    rows, rhs = [], []
    for (x, y), (u, v) in zip(dst, [(0, 0), (w, 0), (w, h), (0, h)]):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        rhs += [u, v]
    return np.linalg.solve(np.array(rows), np.array(rhs))


def compose(photo, capture, key='magenta', crop=None, light=0.94):
    rgb = np.asarray(photo)
    alpha = screen_mask(rgb, key)
    blob = biggest_blob(alpha > 0.5)
    alpha = alpha * blob
    quad = corners(alpha > 0.5)
    if crop:
        w, h = capture.size
        x, y, cw, ch = crop
        capture = capture.crop((round(x * w), round(y * h), round((x + cw) * w), round((y + ch) * h)))
    # Shrink the capture to about twice its size on the photo first: BICUBIC alone would alias fine text.
    wide = max(np.linalg.norm(quad[1] - quad[0]), np.linalg.norm(quad[2] - quad[3]))
    if capture.width > 2 * wide:
        capture = capture.resize((round(2 * wide), round(capture.height * 2 * wide / capture.width)), Image.LANCZOS)
    # Two pixels of bleed so no key colour is left on the rim.
    mid = np.mean(quad, 0)
    bled = [p + (p - mid) / np.linalg.norm(p - mid) * 2 for p in quad]
    warped = capture.transform(photo.size, Image.PERSPECTIVE, perspective(bled, *capture.size), Image.BICUBIC)
    front = np.asarray(warped).astype(np.float32) * light
    base = rgb.astype(np.float32)
    # Take the key colour out of the soft rim, so the bezel does not glow pink or green.
    near = np.asarray(Image.fromarray((blob * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
    r, g, b = base[..., 0], base[..., 1], base[..., 2]
    if key == 'magenta':
        cap = np.where(near, g + 12, 255)
        base[..., 0], base[..., 2] = np.minimum(r, cap), np.minimum(b, cap)
    else:
        base[..., 1] = np.minimum(g, np.where(near, np.maximum(r, b) + 6, 255))
    a = alpha[..., None]
    size = [round(float(np.linalg.norm(quad[1] - quad[0]))), round(float(np.linalg.norm(quad[3] - quad[0])))]
    return Image.fromarray(np.clip(base * (1 - a) + front * a, 0, 255).astype(np.uint8)), quad, size


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('photo'); p.add_argument('capture'); p.add_argument('out')
    p.add_argument('--key', default='magenta'); p.add_argument('--crop'); p.add_argument('--width', type=int, default=1600)
    p.add_argument('--light', type=float, default=0.94)
    a = p.parse_args()
    out, quad, size = compose(Image.open(a.photo).convert('RGB'), Image.open(a.capture).convert('RGB'), a.key,
                              [float(n) for n in a.crop.split(',')] if a.crop else None, a.light)
    print('screen', size, 'ratio', round(size[0] / size[1], 3), [tuple(round(float(n)) for n in q) for q in quad])
    if out.width > a.width:
        out = out.resize((a.width, round(out.height * a.width / out.width)), Image.LANCZOS)
    out.save(a.out, quality=84, method=6)
