"""
Traces the white logo (public/images/logo-wordmark-white.png) into one vector shape,
public/images/logo-mark.svg, for the giant embossed logo at the foot of the site.

Why: the footer shows the logo across the full page width. The PNG is 1428 px wide, so at that
size it goes soft on sharp screens, and the embossed edge is a hairline that shows every wobble
in the outline. The SVG is the same silhouette as smooth curves: nothing is redrawn or restyled.

The PNG is itself an enlargement (three times the 476 px logo), so its edges are soft and its
slanted edges step like a staircase. Following those steps exactly is what made the first version
of the footer logo look rough. So:
  1. The PNG's transparency is blurred very slightly (SOFTEN) to melt the staircase.
  2. The outline is read where that is half transparent. That places it to a fraction of a
     pixel, instead of on the pixel grid.
  3. Sharp corners are found and kept sharp.
  4. Between corners the outline is fitted with curves (Schneider's method), never further than
     TOLERANCE from the points read in step 2. Straight runs are written as straight lines.

Run from the IdeaDental folder:   python scripts/logo-mark.py
Needs: pillow, numpy, opencv-python, contourpy. Check scripts/.work/logo-mark-check.png afterwards.
"""

from pathlib import Path

import contourpy
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/images/logo-wordmark-white.png"
OUT = ROOT / "public/images/logo-mark.svg"
CHECK = ROOT / "scripts/.work/logo-mark-check.png"

SOFTEN = 1.2  # blur before reading the outline, in logo pixels; melts the enlargement's staircase
STEP = 0.75  # spacing of the points along an outline, in logo pixels
REACH = 6  # points looked at on each side to measure how sharply the outline turns
CORNER = 58.0  # degrees; a sharper turn than this is a corner and is kept sharp
TOLERANCE = 0.45  # how far a fitted curve may stray from the outline, in logo pixels
MIN_AREA = 6.0  # logo pixels squared; drops specks


def outlines(alpha: np.ndarray) -> list[np.ndarray]:
    """Closed outlines along the half-transparent line, in logo pixel coordinates."""
    h, w = alpha.shape
    padded = np.zeros((h + 2, w + 2))
    padded[1:-1, 1:-1] = cv2.GaussianBlur(alpha, (0, 0), SOFTEN, borderType=cv2.BORDER_REPLICATE)
    gen = contourpy.contour_generator(z=padded, line_type=contourpy.LineType.Separate)
    found = []
    for line in gen.lines(127.5):
        pts = np.clip(line - 0.5, [0, 0], [w, h])  # array index -> pixel-edge coordinates
        if len(pts) < 4 or abs(cv2.contourArea(pts.astype(np.float32))) < MIN_AREA:
            continue
        found.append(pts[:-1] if np.allclose(pts[0], pts[-1]) else pts)
    return found


def resample(pts: np.ndarray) -> np.ndarray:
    """The same closed outline as evenly spaced points."""
    closed = np.vstack([pts, pts[:1]])
    seg = np.linalg.norm(np.diff(closed, axis=0), axis=1)
    along = np.concatenate([[0], np.cumsum(seg)])
    n = max(8, int(round(along[-1] / STEP)))
    at = np.linspace(0, along[-1], n, endpoint=False)
    return np.column_stack([np.interp(at, along, closed[:, 0]), np.interp(at, along, closed[:, 1])])


def corners(pts: np.ndarray) -> list[int]:
    """Indexes of the points where the outline turns sharply."""
    before = pts - np.roll(pts, REACH, axis=0)
    after = np.roll(pts, -REACH, axis=0) - pts
    cos = (before * after).sum(1) / (np.linalg.norm(before, axis=1) * np.linalg.norm(after, axis=1) + 1e-12)
    turn = np.degrees(np.arccos(np.clip(cos, -1, 1)))
    n = len(pts)
    picked = []
    for i in np.argsort(-turn):
        if turn[i] < CORNER:
            break
        if all(min(abs(i - j), n - abs(i - j)) > REACH for j in picked):
            picked.append(int(i))
    return sorted(picked)


def unit(v: np.ndarray) -> np.ndarray:
    return v / (np.linalg.norm(v) + 1e-12)


def point(c: np.ndarray, t: np.ndarray) -> np.ndarray:
    t = np.atleast_1d(t)[:, None]
    return (1 - t) ** 3 * c[0] + 3 * (1 - t) ** 2 * t * c[1] + 3 * (1 - t) * t**2 * c[2] + t**3 * c[3]


def fit(pts: np.ndarray, t1: np.ndarray, t2: np.ndarray, out: list[np.ndarray]) -> None:
    """Schneider's curve fit: cubic curves through pts, leaving along t1 and arriving against t2."""
    p0, p3 = pts[0], pts[-1]
    chord = np.linalg.norm(p3 - p0)
    if len(pts) <= 2:
        out.append(np.array([p0, p0 + t1 * chord / 3, p3 + t2 * chord / 3, p3]))
        return
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
    u = d / d[-1]
    where = len(pts) // 2
    for _ in range(6):
        b1, b2 = 3 * u * (1 - u) ** 2, 3 * u**2 * (1 - u)
        a1, a2 = t1 * b1[:, None], t2 * b2[:, None]
        rest = pts - (p0 * ((1 - u) ** 3 + b1)[:, None] + p3 * (b2 + u**3)[:, None])
        c00, c01, c11 = (a1 * a1).sum(), (a1 * a2).sum(), (a2 * a2).sum()
        x0, x1 = (a1 * rest).sum(), (a2 * rest).sum()
        det = c00 * c11 - c01 * c01
        l1, l2 = ((x0 * c11 - x1 * c01) / det, (c00 * x1 - c01 * x0) / det) if abs(det) > 1e-12 else (0, 0)
        if l1 < 1e-6 * chord or l2 < 1e-6 * chord:
            l1 = l2 = chord / 3
        c = np.array([p0, p0 + t1 * l1, p3 + t2 * l2, p3])
        gap = point(c, u) - pts
        err = (gap * gap).sum(1)
        where = int(err.argmax())
        if err.max() <= TOLERANCE**2:
            out.append(c)
            return
        # Move each point's position along the curve closer to where the curve really passes it.
        d1 = 3 * ((1 - u) ** 2)[:, None] * (c[1] - c[0]) + 6 * ((1 - u) * u)[:, None] * (c[2] - c[1]) + 3 * (u**2)[:, None] * (c[3] - c[2])
        d2 = 6 * (1 - u)[:, None] * (c[2] - 2 * c[1] + c[0]) + 6 * u[:, None] * (c[3] - 2 * c[2] + c[1])
        den = (d1 * d1).sum(1) + (gap * d2).sum(1)
        ok = np.abs(den) > 1e-12
        u = np.clip(u - np.where(ok, (gap * d1).sum(1) / np.where(ok, den, 1), 0), 0, 1)
        u[0], u[-1] = 0, 1
        if np.any(np.diff(u) <= 0):
            break
    where = min(max(where, 1), len(pts) - 2)
    back = unit(pts[max(where - 2, 0)] - pts[min(where + 2, len(pts) - 1)])
    fit(pts[: where + 1], t1, back, out)
    fit(pts[where:], -back, t2, out)


def trace(pts: np.ndarray) -> list[np.ndarray]:
    """One closed outline as a list of cubic curves."""
    pts = resample(pts)
    n = len(pts)
    cut = corners(pts)
    curves: list[np.ndarray] = []
    if not cut:  # a smooth loop: start anywhere, and leave and arrive in the same direction
        run = np.vstack([pts, pts[:1]])
        along = unit(pts[2] - pts[-2])
        fit(run, along, -along, curves)
        return curves
    for a, b in zip(cut, cut[1:] + [cut[0] + n]):
        run = pts[np.arange(a, b + 1) % n]
        lead = min(4, len(run) - 1)
        fit(run, unit(run[lead] - run[0]), unit(run[-1 - lead] - run[-1]), curves)
    return curves


def num(v: float) -> str:
    return f"{v:.2f}".rstrip("0").rstrip(".")


def main() -> None:
    alpha = np.array(Image.open(SRC).convert("RGBA"))[..., 3]
    h, w = alpha.shape

    shapes = [trace(o) for o in outlines(alpha.astype(float))]
    parts, lines = [], 0
    for curves in shapes:
        d = "M" + " ".join(num(v) for v in curves[0][0])
        for c in curves:
            chord = c[3] - c[0]
            normal = np.array([-chord[1], chord[0]]) / (np.linalg.norm(chord) + 1e-12)
            if max(abs((c[1] - c[0]) @ normal), abs((c[2] - c[0]) @ normal)) < 0.03:
                d += "L" + " ".join(num(v) for v in c[3])
                lines += 1
            else:
                d += "C" + " ".join(num(v) for v in c[1:].ravel())
        parts.append(d + "Z")

    OUT.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'
        f'<path fill-rule="evenodd" d="{"".join(parts)}"/></svg>\n',
        encoding="utf-8",
    )

    # Check picture: the traced shape drawn again and laid over the original. White where both
    # agree; a red or blue fringe shows where they differ.
    up = 8
    big = np.zeros((h * up, w * up), np.uint8)
    polys = [
        np.round(np.vstack([point(c, np.linspace(0, 1, 16, endpoint=False)) for c in curves]) * up * 16).astype(np.int32)
        for curves in shapes
    ]
    cv2.fillPoly(big, polys, 255, lineType=cv2.LINE_8, shift=4)
    traced = cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA)
    CHECK.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.dstack([traced, np.minimum(traced, alpha), alpha])).save(CHECK)

    # The PNG's edges are soft, so compare where each is more than half solid.
    differ = ((traced >= 128) != (alpha >= 128)).astype(np.uint8)
    thick = cv2.erode(differ, np.ones((3, 3), np.uint8))
    total = sum(len(c) for c in shapes)
    print(f"{OUT.relative_to(ROOT)}: {len(shapes)} outlines, {total - lines} curves, {lines} lines, {OUT.stat().st_size} bytes")
    print(f"pixels on the other side of the edge than in the PNG: {int(differ.sum())} of {int((alpha >= 128).sum())} solid; of those, more than one pixel from the edge: {int(thick.sum())}")


if __name__ == "__main__":
    main()
