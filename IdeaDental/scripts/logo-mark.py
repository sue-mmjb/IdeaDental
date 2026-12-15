"""
Traces the white logo (public/images/logo-wordmark-white.png) into one vector shape,
public/images/logo-mark.svg, for the giant embossed logo at the foot of the site.

Why: the footer shows the logo across the full page width. The PNG is 1428 px wide, so at that
size it goes soft on sharp screens, and the embossed edge needs a crisp outline. The SVG is the
same silhouette, only as outlines: nothing is redrawn or restyled.

How: the PNG's transparency is enlarged four times, smoothed and cut at half strength, and the
outlines of that are written as one path (even-odd fill, so the knocked-out "Dental" stays open).

Run from the IdeaDental folder:   python scripts/logo-mark.py
Needs: pillow, numpy, opencv-python. Check scripts/.work/logo-mark-check.png afterwards.
"""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/images/logo-wordmark-white.png"
OUT = ROOT / "public/images/logo-mark.svg"
CHECK = ROOT / "scripts/.work/logo-mark-check.png"

SCALE = 4  # trace at four times the size, for smooth curves
TOLERANCE = 1.1  # how far (in enlarged pixels) an outline may be simplified
MIN_AREA = 6  # enlarged pixels squared; drops specks


def main() -> None:
    alpha = np.array(Image.open(SRC).convert("RGBA"))[..., 3]
    h, w = alpha.shape
    big = cv2.resize(alpha, (w * SCALE, h * SCALE), interpolation=cv2.INTER_CUBIC)
    big = cv2.GaussianBlur(big, (0, 0), SCALE * 0.45)
    mask = (big >= 128).astype(np.uint8)

    contours, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    parts: list[str] = []
    points = 0
    for c in contours:
        if cv2.contourArea(c) < MIN_AREA * SCALE * SCALE:
            continue
        c = cv2.approxPolyDP(c, TOLERANCE, True).reshape(-1, 2) / SCALE
        if len(c) < 3:
            continue
        points += len(c)
        parts.append("M" + "L".join(f"{x:.2f} {y:.2f}".replace(".00", "") for x, y in c) + "Z")

    OUT.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'
        f'<path fill-rule="evenodd" d="{"".join(parts)}"/></svg>\n',
        encoding="utf-8",
    )

    # Check picture: the traced shape in red over the original in white. Any red or white fringe
    # shows where the two differ.
    traced = np.zeros((h * SCALE, w * SCALE), np.uint8)
    cv2.drawContours(
        traced,
        [(cv2.approxPolyDP(c, TOLERANCE, True)) for c in contours if cv2.contourArea(c) >= MIN_AREA * SCALE * SCALE],
        -1,
        255,
        cv2.FILLED,
    )
    traced = cv2.resize(traced, (w, h), interpolation=cv2.INTER_AREA)
    CHECK.parent.mkdir(parents=True, exist_ok=True)
    check = np.zeros((h, w, 3), np.uint8)
    check[..., 0] = traced  # red: traced only
    check[..., 1] = np.minimum(traced, alpha)
    check[..., 2] = alpha  # blue: original only
    Image.fromarray(check).save(CHECK)

    diff = np.abs(traced.astype(int) - alpha.astype(int))
    print(f"{OUT.relative_to(ROOT)}: {len(parts)} outlines, {points} points, {OUT.stat().st_size} bytes")
    print(f"pixels that differ by more than half: {(diff > 128).mean() * 100:.3f}% of the picture")


if __name__ == "__main__":
    main()
