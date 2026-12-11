"""
Cut each doctor out of their portrait, for the layered doctor cards (Doctors.tsx).

The card stacks three things: the untouched portrait, the doctor's name in large lettering, and
this cut-out on top, so the lettering passes behind the doctor. The cut-out is the ORIGINAL
photo's pixels with a transparency mask: nothing is repainted, and nothing leaves this computer
(OpenCV GrabCut, no image model, no network).

It has the same pixel size as the portrait, so the two register exactly under the same crop.

    python scripts/portrait-cutouts.py

Writes public/images/doctors/<key>.webp and a check picture per doctor in scripts/.work/.
Needs: pillow, numpy, scipy, opencv-python.
"""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "images" / "doctors"
WORK = ROOT / "scripts" / ".work"

# box: where the doctor is, as fractions of the frame (left, top, right, bottom). GrabCut treats
# everything outside it as background. core: a box that is certainly the doctor.
# backdrop "light": a plain pale studio wall, so the hair edge can be read off brightness, which
# keeps fine strands. "dark": a busy out-of-focus scene, where only a soft feather is safe.
PORTRAITS = {
    "vu": {
        "src": "stephanie-vu.jpg",
        "box": (0.23, 0.01, 0.77, 1.0),
        "core": [(0.44, 0.20, 0.57, 0.95), (0.30, 0.70, 0.70, 1.0)],
        "backdrop": "light",
    },
    "rathi": {
        "src": "nukul-rathi.jpg",
        "box": (0.23, 0.02, 0.74, 1.0),
        # Dark hair on a dark scene: the hair needs its own "certainly him" box, or it is lost.
        "core": [
            (0.47, 0.065, 0.555, 0.11),  # hair
            (0.455, 0.10, 0.555, 0.36),  # face
            (0.47, 0.40, 0.53, 0.95),  # collar and tie
            (0.36, 0.66, 0.64, 1.0),  # jacket
        ],
        # GrabCut still clips his hair: it is as dark as the scene behind it. What does differ is
        # tint: the hair is neutral black, the scene is blue-green. So the hair is traced roughly
        # (pixels, in the photo), and inside that reach the tint decides, which keeps the curls.
        "hair": [(600, 165), (602, 130), (615, 95), (640, 65), (670, 45), (705, 35), (740, 34), (770, 40),
                 (800, 60), (820, 90), (830, 125), (825, 165), (812, 200), (780, 150), (740, 100),
                 (690, 95), (640, 120), (625, 165)],
        "backdrop": "dark",
    },
}


def px(box, w, h):
    l, t, r, b = box
    return round(l * w), round(t * h), round(r * w), round(b * h)


def largest(mask):
    lab, n = ndimage.label(mask)
    if n == 0:
        return mask
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(sizes)))


def grabcut(rgb, box, cores):
    h, w = rgb.shape[:2]
    mask = np.full((h, w), cv2.GC_BGD, np.uint8)
    l, t, r, b = px(box, w, h)
    mask[t:b, l:r] = cv2.GC_PR_FGD
    for core in cores:
        cl, ct, cr, cb = px(core, w, h)
        mask[ct:cb, cl:cr] = cv2.GC_FGD
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), mask, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
    solid = (mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)
    solid = ndimage.binary_opening(solid, iterations=2)
    solid = largest(solid)
    return ndimage.binary_fill_holes(solid)


def matte_light(rgb, solid):
    """Pale wall: in a band around the outline, opacity is how much darker a pixel is than the wall."""
    lum = rgb.astype(np.float32).mean(axis=2)
    wall = np.where(solid, np.nan, lum)
    # The wall's brightness near each pixel (it is lit unevenly), from the background only.
    known = ~np.isnan(wall)
    blur = lambda a: ndimage.gaussian_filter(a, 40)
    wall_near = blur(np.where(known, lum, 0)) / np.maximum(blur(known.astype(np.float32)), 1e-3)
    darker = np.clip((wall_near - lum - 22) / 62, 0, 1)

    # border_value=1: the frame's bottom edge cuts through the doctor, it is not an outline.
    # GrabCut leaves slivers of wall along wispy hair, so the brightness test runs well inside
    # the outline too; only what is deep inside (face, shirt) is taken as solid without it.
    inner = ndimage.binary_erosion(solid, iterations=18, border_value=1)
    outer = ndimage.binary_dilation(solid, iterations=7)
    alpha = np.where(inner, 1.0, np.where(outer, darker, 0.0)).astype(np.float32)
    # The white shirt is as bright as the wall; it is inside the outline, so it stays solid.
    alpha = np.maximum(alpha, ndimage.gaussian_filter(inner.astype(np.float32), 1.0) * inner)
    return ndimage.gaussian_filter(alpha, 0.6)


def hair_by_tint(rgb, outline, reach=10):
    """Neutral-black hair against a blue-green scene: keep what is near the traced outline and untinted."""
    from PIL import ImageDraw

    h, w = rgb.shape[:2]
    traced = Image.new("L", (w, h), 0)
    ImageDraw.Draw(traced).polygon(outline, fill=1)
    traced = np.asarray(traced).astype(bool)
    r, g, b = (ndimage.gaussian_filter(rgb[..., i].astype(np.float32), 1.5) for i in range(3))
    untinted = ((g + b) / 2 - r) < 7
    hair = ndimage.binary_dilation(traced, iterations=reach) & untinted
    hair |= ndimage.binary_erosion(traced, iterations=6)
    hair = ndimage.binary_opening(hair, iterations=3)  # drops thin stray spurs of dark scene
    return largest(hair)


def matte_dark(solid):
    """Busy dark scene: pull the outline in a touch, then feather it."""
    tight = ndimage.binary_erosion(solid, iterations=1, border_value=1)
    return np.clip(ndimage.gaussian_filter(tight.astype(np.float32), 1.3), 0, 1)


def unmix(rgb, alpha):
    """Half-transparent edge pixels still carry the pale wall's colour, which shows as a light
    fringe over anything darker. Give each one the colour of the nearest solid pixel instead
    (her outline is all black hair and jacket)."""
    solid = alpha >= 0.98
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    out = rgb.copy()
    edge = (alpha > 0) & ~solid
    out[edge] = rgb[iy[edge], ix[edge]]
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    WORK.mkdir(parents=True, exist_ok=True)
    for key, cfg in PORTRAITS.items():
        rgb = np.asarray(Image.open(ROOT / "public" / "images" / cfg["src"]).convert("RGB"))
        solid = grabcut(rgb, cfg["box"], cfg["core"])
        if "hair" in cfg:
            solid = ndimage.binary_fill_holes(largest(solid | hair_by_tint(rgb, cfg["hair"])))
        if cfg["backdrop"] == "light":
            alpha = matte_light(rgb, solid)
            colour = unmix(rgb, alpha)
        else:
            alpha, colour = matte_dark(solid), rgb
        a8 = (alpha * 255).round().astype(np.uint8)
        cut = Image.fromarray(np.dstack([colour, a8]), "RGBA")
        cut.save(OUT / f"{key}.webp", quality=90, method=6)

        # Check picture: the cut-out over a loud colour, where any mistake in the outline shows.
        check = Image.new("RGB", cut.size, (255, 0, 200))
        check.paste(cut, mask=cut.getchannel("A"))
        check.save(WORK / f"cutout-{key}.jpg", quality=90)
        print(f"{key}: covers {alpha.mean():.0%} of the frame -> {OUT / (key + '.webp')}")


if __name__ == "__main__":
    main()
