"""
The 3D molar of the opening experience (src/components/intro). Our own model, not a downloaded one:
the shape is written here as a formula, turned into a mesh, and saved as public/models/molar.bin.

It is a lower first molar, in millimetres, y up: a rounded-square crown about 11 wide and 7.5 tall
with four main cusps, the smaller fifth one, the fissures between them, and two roots that part
below the neck and lean back towards their tips. Every surface is a "signed distance": negative
inside the tooth, positive outside, so the mesh, the normals, the shading in the grooves and the
thickness of the enamel all come from the same formula and always agree.

File layout (gzip, little endian), read by src/components/intro/molar.ts:
  uint32 vertex count, uint32 index count, float32 scale, float32 centre y (mm)
  uint8  open sky (1 = nothing nearby), uint8 thickness (1 = thick), per vertex, as steps
  int16  x, then y, then z of every vertex   (position = value * 4 / 32767 * scale)
  int16  octahedral normal, first then second (value * 8 / 32767)
  uint16 indices
The 16-bit runs hold the step from one number to the next, all low bytes first, then all high
bytes: neighbours are alike, so this packs to about a third.

Needs: numpy, scipy. Run from the IdeaDental folder: python scripts/tooth-model.py
"""

import gzip
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "models" / "molar.bin"
STEP = 0.23  # mm between grid points: the size of the mesh's triangles


def smooth_min(a, b, r):
    h = np.clip(0.5 + 0.5 * (b - a) / r, 0, 1)
    return b + (a - b) * h - r * h * (1 - h)


def smooth_max(a, b, r):
    return -smooth_min(-a, -b, r)


def step(lo, hi, x):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def curve(y, points):
    """A smooth value along the tooth's height, through (y, value) points."""
    ys, vs = np.array(points, float).T
    from scipy.interpolate import PchipInterpolator

    return PchipInterpolator(ys, vs, extrapolate=True)(np.clip(y, ys[0], ys[-1]))


def to_path(x, z, path):
    """Distance in the xz plane to a bent line, and how far along it (0..1) the nearest point is."""
    best = np.full(x.shape, 1e9)
    along = np.zeros(x.shape)
    n = len(path) - 1
    for i in range(n):
        (ax, az), (bx, bz) = path[i], path[i + 1]
        dx, dz = bx - ax, bz - az
        t = np.clip(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1)
        d = np.hypot(x - ax - t * dx, z - az - t * dz)
        near = d < best
        best = np.where(near, d, best)
        along = np.where(near, (i + t) / n, along)
    return best, along


# Cusp tips: x (towards the front of the mouth), z (towards the cheek), height, spread.
CUSPS = [
    (2.75, 2.45, 7.15, 1.75),
    (-0.95, 2.75, 7.0, 1.6),
    (-3.45, 1.15, 6.35, 1.35),
    (2.6, -2.4, 7.55, 1.75),
    (-2.05, -2.45, 7.35, 1.8),
]
# The fissures: path, depth, width.
GROOVES = [
    ([(-3.5, -0.35), (-2.3, 0.15), (-1.1, -0.15), (0.35, 0.25), (1.6, -0.1), (3.3, 0.2)], 1.0, 0.5),
    ([(0.45, 0.2), (0.75, 1.5), (0.95, 2.7), (0.95, 4.6)], 0.85, 0.46),
    ([(0.1, 0.1), (0.3, -1.4), (0.25, -2.6), (0.3, -4.6)], 0.8, 0.46),
    ([(-1.7, 0.1), (-2.35, 1.3), (-2.75, 2.4), (-3.1, 3.8)], 0.65, 0.4),
    ([(3.0, 0.15), (3.55, 0.95)], 0.3, 0.32),
    ([(3.0, 0.15), (3.5, -0.85)], 0.3, 0.32),
    ([(-3.2, -0.2), (-3.75, -1.15)], 0.3, 0.32),
    # The finer lines that run down each cusp towards the middle.
    ([(1.2, 0.2), (1.75, 1.35), (1.85, 2.1)], 0.22, 0.26),
    ([(1.3, 0.0), (1.55, -1.2), (1.6, -2.0)], 0.22, 0.26),
    ([(-1.0, -0.1), (-0.95, -1.2), (-0.85, -2.0)], 0.2, 0.26),
]


def occlusal(x, z):
    """Height of the chewing surface over the xz plane."""
    base = 4.55
    total = np.zeros(x.shape)
    for cx, cz, h, s in CUSPS:
        d2 = (x - cx) ** 2 + (z - cz) ** 2
        # Rounder than a bell curve near the tip, so the cusps are domes and not points.
        total += ((h - base) * np.exp(-((d2 / (2 * s * s)) ** 0.92))) ** 3
    y = base + np.cbrt(total)
    # The ridge that runs round the edge and joins the cusps.
    rho = ((np.abs(x) / 5.3) ** 2.8 + (np.abs(z) / 4.8) ** 2.8) ** (1 / 2.8)
    y += 0.75 * step(0.42, 0.8, rho) * np.exp(-((y - 5.0).clip(0) / 1.3) ** 2)
    for path, depth, width in GROOVES:
        d, along = to_path(x, z, path)
        fade = step(0.0, 0.08, along + 0.04) * (1 - 0.35 * step(0.6, 1.0, along))
        y -= 0.92 * depth * fade * np.exp(-((np.sqrt(d * d + 0.03) / (1.12 * width)) ** 1.3))
    return y


def crown(x, y, z):
    a = curve(y, [(-1.5, 4.2), (0, 4.55), (1.6, 5.2), (3.4, 5.62), (5.2, 5.35), (7, 4.6), (8.5, 3.7)])
    b = curve(y, [(-1.5, 3.9), (0, 4.3), (1.6, 4.95), (3.1, 5.2), (5.2, 4.75), (7, 3.95), (8.5, 3.0)])
    # The cheek and tongue sides dip where the two side fissures come over the edge.
    high = step(1.2, 5.6, y)
    dip = 0.72 * np.exp(-(((x - 0.95) / 0.75) ** 2)) * high * (z > 0)
    dip += 0.5 * np.exp(-(((x + 3.0) / 0.6) ** 2)) * high * (z > 0)
    dip += 0.55 * np.exp(-(((x - 0.3) / 0.75) ** 2)) * high * (z <= 0)
    n = 2.75
    rho = ((np.abs(x) / a) ** n + (np.abs(z) / b) ** n) ** (1 / n)
    side = (rho - 1) * np.minimum(a, b) + dip
    top = (y - occlusal(x, z)) * 0.72
    return smooth_max(side, top, 1.35)


def root(x, y, z, path, wide, deep, tip):
    """One root: an oval that shrinks towards its tip, following a gentle bend."""
    t = np.clip(-y / -tip, 0, 1.2)
    cx = curve(y, path)
    size = np.sqrt(np.clip(1 - np.clip(t, 0, 1) ** 2.6, 0, 1)) * (1 - 0.34 * np.clip(t, 0, 1))
    w = np.maximum(wide * size, 1e-3)
    d = np.maximum(deep * size, 1e-3)
    # A shallow furrow runs down the flat sides, as on a real root.
    w = w * (1 - 0.17 * np.exp(-((z / (0.42 * d + 0.05)) ** 2)))
    q = np.sqrt(((x - cx) / w) ** 2 + (z / d) ** 2)
    side = (q - 1) * np.minimum(w, d)
    return smooth_max(side, (tip - y) * 0.9, 0.6)


def tooth(x, y, z):
    front = root(x, y, z, [(-12.5, 1.75), (-9, 2.75), (-5.5, 3.05), (-2.5, 2.6), (0, 2.1)], 1.95, 3.75, -12.0)
    back = root(x, y, z, [(-12.5, -3.75), (-9, -3.55), (-5.5, -3.2), (-2.5, -2.55), (0, -2.0)], 1.95, 3.35, -11.2)
    # The trunk between crown and roots, closing upwards into the fork.
    a = curve(y, [(-4.6, 3.0), (-2.5, 4.0), (0, 4.4), (1.5, 4.6)])
    b = curve(y, [(-4.6, 2.6), (-2.5, 3.55), (0, 4.05), (1.5, 4.2)])
    q = ((np.abs(x) / a) ** 2.4 + (np.abs(z) / b) ** 2.4) ** (1 / 2.4)
    trunk = smooth_max((q - 1) * np.minimum(a, b), -(y + 2.9 - 0.10 * z * z) * 0.8, 1.1)
    trunk = smooth_max(trunk, y - 1.5, 0.5)
    lower = smooth_min(smooth_min(front, trunk, 1.1), smooth_min(back, trunk, 1.1), 0.5)
    lower = smooth_max(lower, (y - 1.2) * 0.9, 0.6)
    return smooth_min(crown_closed(x, y, z), lower, 0.42)


def crown_closed(x, y, z):
    return smooth_max(crown(x, y, z), -(y + 0.15 + 0.10 * np.cos(z * 0.55) * 1.0), 0.8)


def surface_nets(f, origin, h):
    """One vertex per grid cell the surface passes through, one quad per grid edge it crosses."""
    nx, ny, nz = f.shape
    inside = f < 0
    corners = np.array([(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)])
    count = sum(inside[i : nx - 1 + i, j : ny - 1 + j, k : nz - 1 + k].astype(int) for i, j, k in corners)
    cells = np.argwhere((count > 0) & (count < 8))
    index = -np.ones((nx - 1, ny - 1, nz - 1), int)
    index[tuple(cells.T)] = np.arange(len(cells))
    total = np.zeros((len(cells), 3))
    hits = np.zeros(len(cells))
    for a in range(8):
        for b in range(a + 1, 8):
            d = corners[b] - corners[a]
            if np.abs(d).sum() != 1:
                continue
            fa, fb = f[tuple((cells + corners[a]).T)], f[tuple((cells + corners[b]).T)]
            cross = (fa < 0) != (fb < 0)
            t = np.where(cross, fa / np.where(cross, fa - fb, 1), 0)
            total += np.where(cross[:, None], corners[a] + t[:, None] * d, 0)
            hits += cross
    verts = origin + (cells + total / hits[:, None]) * h
    quads = []
    for axis in range(3):
        u, v = (axis + 1) % 3, (axis + 2) % 3
        sl0, sl1 = [slice(None)] * 3, [slice(None)] * 3
        sl0[axis], sl1[axis] = slice(0, -1), slice(1, None)
        flip = inside[tuple(sl0)] != inside[tuple(sl1)]
        e = np.argwhere(flip)
        e = e[(e[:, u] > 0) & (e[:, v] > 0) & (e[:, u] < f.shape[u] - 1) & (e[:, v] < f.shape[v] - 1)]
        du, dv = np.eye(3, dtype=int)[u], np.eye(3, dtype=int)[v]
        q = np.stack([index[tuple((e - o).T)] for o in (du + dv, dv, np.zeros(3, int), du)], 1)
        out = inside[tuple(e.T)]
        q[~out] = q[~out][:, ::-1]
        quads.append(q)
    return verts, np.concatenate(quads)


def gradient(p, e=0.035):
    g = np.stack([tooth(*(p + d).T) - tooth(*(p - d).T) for d in np.eye(3) * e], 1) / (2 * e)
    return g


def unit(v):
    return v / np.linalg.norm(v, axis=1, keepdims=True)


def main():
    lo, hi = np.array([-7.4, -13.2, -6.8]), np.array([7.4, 9.0, 6.8])
    axes = [np.arange(lo[i], hi[i] + STEP, STEP) for i in range(3)]
    grid = np.meshgrid(*axes, indexing="ij")
    f = tooth(*grid)
    verts, quads = surface_nets(f, lo, STEP)

    # Even the mesh out along the surface, then put every vertex exactly back on it.
    edges = np.unique(np.sort(np.concatenate([quads[:, [i, (i + 1) % 4]] for i in range(4)]), 1), axis=0)
    for _ in range(14):
        near, n = np.zeros_like(verts), np.zeros(len(verts))
        for a, b in ((0, 1), (1, 0)):
            np.add.at(near, edges[:, a], verts[edges[:, b]])
            np.add.at(n, edges[:, a], 1)
        g = gradient(verts)
        normal = unit(g)
        move = near / n[:, None] - verts
        move -= normal * (move * normal).sum(1, keepdims=True)
        verts = verts + 0.5 * move
        for _ in range(2):
            g = gradient(verts)
            verts = verts - g * (tooth(*verts.T) / (g * g).sum(1).clip(0.05))[:, None]
    normal = unit(gradient(verts))

    # How open to the light each point is, and how thick the tooth is behind it.
    sky = np.zeros(len(verts))
    for d, w in ((0.35, 0.34), (0.9, 0.3), (1.9, 0.22), (3.6, 0.14)):
        sky += w * np.clip(tooth(*(verts + normal * d).T) / d, 0, 1)
    thick = np.zeros(len(verts))
    for d in np.linspace(0.5, 6, 12):
        thick += (tooth(*(verts - normal * d).T) < 0) / 12

    # Each four-sided cell is cut along its shorter diagonal, so no sliver folds over.
    corner = verts[quads]
    short = np.linalg.norm(corner[:, 0] - corner[:, 2], axis=1) <= np.linalg.norm(corner[:, 1] - corner[:, 3], axis=1)
    tris = np.where(short[:, None, None], quads[:, [[0, 1, 2], [0, 2, 3]]], quads[:, [[1, 2, 3], [1, 3, 0]]]).reshape(-1, 3)
    # Neighbouring triangles next to each other in the file: it compresses far better.
    tris = tris[np.argsort(tris.min(1), kind="stable")]
    centre = (verts[:, 1].max() + verts[:, 1].min()) / 2
    local = verts - [0, centre, 0]
    scale = np.abs(local).max()

    def steps(a, kind):
        a = np.asarray(a).astype(np.int64)
        d = np.diff(a, prepend=0).astype(kind)
        return d.view(np.uint8).reshape(len(a), -1).T.tobytes()

    # 8191 and 4095, not 8192 and 4096: times 4 and 8 those would no longer fit in 16 bits, and the
    # topmost point of the tooth would turn up at the bottom.
    pos = np.round(local / scale * 8191)
    m = normal / np.abs(normal).sum(1, keepdims=True)
    fold = np.where(m[:, 2:3] < 0, (1 - np.abs(m[:, 1::-1])) * np.where(m[:, :2] >= 0, 1, -1), m[:, :2])
    octa = np.round(fold * 4095)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    raw = np.array([len(verts), tris.size], "<u4").tobytes() + np.array([scale, centre], "<f4").tobytes()
    raw += steps(np.round(np.clip(sky, 0, 1) * 255), np.uint8) + steps(np.round(thick * 255), np.uint8)
    raw += b"".join(steps(c, "<i2") for c in (*pos.T, *octa.T)) + steps(tris.reshape(-1), "<u2")
    OUT.write_bytes(gzip.compress(raw, 9, mtime=0))
    size = verts.max(0) - verts.min(0)
    print(f"{len(verts)} vertices, {len(tris)} triangles, {size.round(1)} mm")
    print(f"off the surface by at most {np.abs(tooth(*verts.T)).max():.4f} mm")
    print(f"{OUT.relative_to(ROOT)}: {OUT.stat().st_size // 1024} KB packed, {len(raw) // 1024} KB unpacked")


if __name__ == "__main__":
    main()
