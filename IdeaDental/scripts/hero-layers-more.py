"""
Layers for hero slides 2 (consultation room) and 3 (smile), so they get the same build as slide 1:
background, then the "Idea Dental" lettering, then the subject in front (see hero-layers.py).

Room: the outline of the furniture comes from Google's image tool in the Gemini app (Tim asked for
Nano Banana layering). Two pictures, captured at 1152x864 and cropped to x 150-950, y 202-864:
  scripts/.work/raw-room-furniture.png   "keep only the desk, laptop and chairs, the rest flat green"
  scripts/.work/raw-room-empty.png       "remove the desk, laptop and chairs, continue wall and floor"
They are lined up with the real photo first. The furniture, walls, painting and diplomas on the page
are the real photo's own pixels; the model's are used only behind the furniture, where at most a few
pixels ever show as the layers move.

Smile: no model at all. The face is cut from the photo with scripts/smile-face-mask.webp and the plain backdrop is continued behind it.

Needs: pillow, numpy, opencv-python. Run from the IdeaDental folder: python scripts/hero-layers-more.py
Then look at scripts/.work/preview-more.jpg.
"""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
HERO = ROOT / "public" / "images" / "hero"
WORK = ROOT / "scripts" / ".work"


def read(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"))


def save(arr: np.ndarray, name: str, quality: int) -> None:
    Image.fromarray(arr).save(HERO / name, "WEBP", quality=quality, method=6)
    print(f"  {name}: {arr.shape[1]}x{arr.shape[0]}, {(HERO / name).stat().st_size // 1024} KB")


def refine(photo: np.ndarray, mask: np.ndarray, radius: int, pull: float) -> np.ndarray:
    """Snap a rough 0..1 mask to the photo's own edges (guided filter), then pull it in slightly."""
    g = cv2.cvtColor(photo, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    m = mask.astype(np.float32)
    box = lambda x: cv2.boxFilter(x, -1, (2 * radius + 1,) * 2)  # noqa: E731
    mg, mm = box(g), box(m)
    a = (box(g * m) - mg * mm) / (box(g * g) - mg * mg + 4e-4)
    q = box(a) * g + box(mm - a * mg)
    # The filter may only move the edge, never open holes inside or spill outside.
    sure = cv2.erode(m, np.ones((2 * radius + 1,) * 2))
    near = cv2.dilate(m, np.ones((5, 5)))
    q = np.clip(np.maximum(q * (near > 0.5), sure > 0.95), 0, 1)
    q = np.clip((q - pull) / (1 - pull), 0, 1)
    return cv2.GaussianBlur(q, (0, 0), 1.0)


def room() -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    photo = read(HERO / "room.webp")
    h, w = photo.shape[:2]
    small = cv2.resize(photo, (1152, 864), interpolation=cv2.INTER_AREA)
    sift = cv2.SIFT_create(4000)
    k2, d2 = sift.detectAndCompute(cv2.cvtColor(small, cv2.COLOR_RGB2GRAY), None)

    def aligned(name: str, fill: tuple, keyed: bool) -> np.ndarray:
        tile = read(WORK / name)[:660]
        full = np.full((864, 1152, 3), fill, np.uint8)
        full[202:862, 150:950] = tile
        seen = np.zeros((864, 1152), np.uint8)
        seen[204:860, 152:948] = 255
        if keyed:
            f = full.astype(int)
            seen[f[..., 1] - np.maximum(f[..., 0], f[..., 2]) > 40] = 0
            seen = cv2.erode(seen, np.ones((5, 5)))
        k1, d1 = sift.detectAndCompute(cv2.cvtColor(full, cv2.COLOR_RGB2GRAY), seen)
        good = [p for p, q in cv2.BFMatcher().knnMatch(d1, d2, k=2) if p.distance < 0.72 * q.distance]
        fit, inliers = cv2.estimateAffine2D(
            np.float32([k1[m.queryIdx].pt for m in good]), np.float32([k2[m.trainIdx].pt for m in good]), ransacReprojThreshold=2
        )
        print(f"  {name}: {int(inliers.sum())} matching points, shifted {fit[0, 2]:.1f}, {fit[1, 2]:.1f} px")
        assert inliers.sum() > 30, "does not line up with the photo: generate it again"
        up = np.diag([w / 1152, h / 864, 1]) @ np.vstack([fit, [0, 0, 1]])
        return cv2.warpAffine(full, up[:2], (w, h), flags=cv2.INTER_CUBIC, borderValue=fill)

    key = aligned("raw-room-furniture.png", (0, 255, 0), True).astype(int)
    rough = np.clip((110 - (key[..., 1] - np.maximum(key[..., 0], key[..., 2]))) / 90, 0, 1)
    # The photo's bottom rows fall outside the captured picture: carry the legs down to the edge.
    last = int(h * 0.994)
    rough[last:] = rough[last - 1]
    # Pulled in, so no pale rim of the old wall shows against the tinted background.
    mask = refine(photo, cv2.erode(rough.astype(np.float32), np.ones((3, 3))), 3, 0.45)

    empty = aligned("raw-room-empty.png", (0, 0, 0), False).astype(np.float32)
    empty[last:] = empty[last - 1]
    hole = cv2.dilate((rough > 0.2).astype(np.uint8), np.ones((15, 15))).astype(np.float32)
    # Match the model's light and colour to the photo around the furniture before blending.
    known = ((cv2.dilate(hole, np.ones((5, 5))) < 0.5) & (empty.sum(axis=2) > 0)).astype(np.float32)
    s = 60
    low = cv2.GaussianBlur(known, (0, 0), s)[..., None] + 1e-4
    shift = cv2.GaussianBlur((photo - empty) * known[..., None], (0, 0), s) / low
    soft = cv2.GaussianBlur(hole, (0, 0), 3)[..., None]
    plate = np.clip(photo * (1 - soft) + (empty + shift) * soft, 0, 255).astype(np.uint8)
    return photo, plate, mask


def smile() -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    photo = read(HERO / "smile.webp")
    h, w = photo.shape[:2]
    # The mask is clear where the face is (it was drawn to hide the lettering there).
    alpha = np.asarray(Image.open(ROOT / "scripts" / "smile-face-mask.webp").convert("RGBA"))[..., 3]
    rough = 1 - cv2.resize(alpha, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    mask = np.clip(cv2.GaussianBlur(cv2.erode(rough, np.ones((7, 7))), (0, 0), 3), 0, 1)
    # Continue the backdrop: each row runs on with the colour it has just before the face.
    plate = photo.astype(np.float32).copy()
    for y in range(h):
        edge = np.argmax(mask[y] > 0.01)
        if mask[y].max() > 0.01 and edge > 60:
            plate[y, edge - 12 :] = photo[y, edge - 60 : edge - 12].mean(axis=0)
    covered = cv2.GaussianBlur((cv2.dilate(mask, np.ones((25, 25))) > 0.01).astype(np.float32), (0, 0), 12)[..., None]
    plate = photo * (1 - covered) + cv2.GaussianBlur(plate, (0, 0), 24) * covered
    return photo, np.clip(plate, 0, 255).astype(np.uint8), mask


def main() -> None:
    cells = []
    for name, (photo, plate, mask), q in (("room", room(), 84), ("smile", smile(), 84)):
        front = np.dstack([photo, (mask * 255).round().astype(np.uint8)])
        save(plate, f"{name}-plate.webp", q)
        save(front, f"{name}-front.webp", 88)
        m = mask[..., None]
        back = plate * (1 - m) + photo * m
        print(f"  {name}: stacked layers differ from the photo by {np.abs(back - photo).mean():.2f} of 255 on average")
        navy = np.array([0, 64, 92])
        cells += [plate, (navy * (1 - m) + photo * m).astype(np.uint8), back.astype(np.uint8)]
    cell = lambda a: Image.fromarray(a).resize((760, round(760 * a.shape[0] / a.shape[1])))  # noqa: E731
    sheet = Image.new("RGB", (2280, 960), "white")
    for i, c in enumerate(cells):
        sheet.paste(cell(c), ((i % 3) * 760, (i // 3) * 572))
    sheet.save(WORK / "preview-more.jpg", quality=88)


if __name__ == "__main__":
    main()
