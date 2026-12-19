"""
Hero layers for the homepage, made with Google's image model ("Nano Banana") through the
Gemini API. Tim asked for the layered look: the hero photo split into planes that move at
slightly different speeds.

What it does
  1. Sends public/images/hero/girl.jpg to the image model three times:
       - "keep only the patient, paint everything else flat green"      -> patient mask
       - "keep only the gloved hands and tools, paint the rest magenta" -> hands mask
       - "remove the patient and the hands, continue the background"    -> background plate
  2. Turns the two keyed pictures into soft masks and cuts the ORIGINAL photo with them, so the
     patient and the hands keep the real photo's pixels and line up with each other exactly.
     The masks are cleaned against each other first (a tool left in the patient picture, a bit
     of shirt left in the hands picture, the free models' corner sparkle).
     Only the background plate is model-painted, and it sits behind everything.
  3. Writes public/images/hero/girl-{plate,patient,hands}.webp for laptops, girl-phone.jpg (the
     part of the photo a phone shows) and girl-subject{,-phone}.webp (patient and hands in one,
     for phones and tablets).

The photo: the young woman Tim approved on 2026-12-19, made by Sue in the Gemini app (saved over
"teen mexican girl.jpeg"), trimmed to 2400x1497. She is AI-generated, not an Idea Dental patient, so
she is never to be shown or described as a patient or a treatment result. Earlier hero photos are in
the git history: a stock photo of a man (sue-mmjb/IdeaDental#46, still at public/images/hero.jpg) and
a first version of the young woman (sue-mmjb/IdeaDental#48).

Setup (once)
  Put a Google AI Studio key in IdeaDental/.env.local (never committed; .env* is git-ignored):
      GOOGLE_AI_STUDIO_API_KEY=...
  The key is read from the environment or that file and is never printed.

No key: run the three PROMPTS below by hand with the photo attached, save the results as
scripts/.work/raw-patient.png, raw-hands.png and raw-plate.png, then run with --reuse. Two places
this was done:
  - AI Studio's playground, free "Nano Banana 2 Lite" (gemini-3.1-flash-lite-image). Stamps a
    corner sparkle, left a probe in the patient picture, and the plate took a second prompt.
  - The Gemini app's "Create image" tool on a Google AI Plus plan (the app does not name its
    image model). No sparkle, cleaner keys, 2560 px output. The layers now in public/images/hero
    were made this way. Captured from the screen instead of downloaded, the pictures must first be
    lined up with the photo (feature matching) and saved at its size.

Needs: pillow, numpy, scipy.

Run from the IdeaDental folder
  python scripts/hero-layers.py --list          # show the image models this key can use
  python scripts/hero-layers.py                 # generate with the best image model found
  python scripts/hero-layers.py --model NAME    # or name the model from the --list output
  python scripts/hero-layers.py --reuse         # rebuild the layers from the saved model output

Always look at scripts/.work/preview.jpg afterwards: the model can shift or restyle a picture,
and a layer that does not line up must be regenerated, not shipped.
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public" / "images" / "hero" / "girl.jpg"
OUT = ROOT / "public" / "images" / "hero"
NAME = "girl"  # new photo, new name: browsers and the image cache keep old files for a while
PHONE = (810, 2010)  # the columns a phone shows: her eyes and smile
WORK = Path(__file__).resolve().parent / ".work"
API = "https://generativelanguage.googleapis.com/v1beta"
KEY_NAMES = ("GOOGLE_AI_STUDIO_API_KEY", "GEMINI_API_KEY", "GOOGLE_API_KEY")
SEND_WIDTH = 1600  # the photo is downscaled before it is sent; masks are scaled back up

SAME_FRAME = (
    " Do not crop, zoom, shift, rotate, rescale or restyle anything. The output must have exactly the same"
    " framing and aspect ratio as the input, with every kept object in exactly the same place and size."
)
PROMPTS = {
    "patient": (
        "Edit this dental photo. Keep the young woman exactly as she is: her head, all of her hair, face,"
        " ear and earring, neck, her clothing and the dental bib with its clip. Replace everything else, including the dentist's gloved hands, the dental"
        " instruments, the chair and the entire background, with one flat, pure green colour (#00FF00), with no"
        " shading, gradient or texture." + SAME_FRAME
    ),
    "hands": (
        "Edit this dental photo. Keep only the dentist's two teal-gloved hands and the metal dental instruments"
        " they are holding, exactly as they are. Replace everything else, including the patient, the chair and"
        " the entire background, with one flat, pure magenta colour (#FF00FF), with no shading, gradient or"
        " texture." + SAME_FRAME
    ),
    "plate": (
        "Edit this dental photo. Remove the patient, the dentist's gloved hands and the dental instruments"
        " completely. Fill the space they occupied with a natural continuation of the softly out-of-focus dental"
        " clinic behind them: the grey-green wall and the blue dental chair, in the same lighting and colour."
        " No people, no hands, no tools, no text, no new objects." + SAME_FRAME
    ),
}
KEY_COLOURS = {"patient": (0, 255, 0), "hands": (255, 0, 255)}
PLATE_SOFTEN = 0.003  # blur radius for the background plate, as a share of the photo's width


def load_key() -> str:
    for name in KEY_NAMES:
        if os.environ.get(name):
            return os.environ[name].strip()
    for env_file in (ROOT / ".env.local", ROOT / ".env"):
        if not env_file.exists():
            continue
        for line in env_file.read_text(encoding="utf-8").splitlines():
            name, _, value = line.partition("=")
            if name.strip() in KEY_NAMES and value.strip().strip("\"'"):
                return value.strip().strip("\"'")
    sys.exit(
        "No API key found. Add GOOGLE_AI_STUDIO_API_KEY=... to IdeaDental/.env.local "
        "(create a key at https://aistudio.google.com/apikey)."
    )


def call(url: str, key: str, body: dict | None = None, timeout: int = 240) -> dict:
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as res:
                return json.loads(res.read())
        except urllib.error.HTTPError as err:
            detail = err.read().decode(errors="replace")[:600]
            if err.code in (429, 500, 503) and attempt < 2:
                time.sleep(8 * (attempt + 1))
                continue
            sys.exit(f"Gemini API error {err.code}: {detail}")
        except urllib.error.URLError as err:
            if attempt < 2:
                time.sleep(5)
                continue
            sys.exit(f"Could not reach the Gemini API: {err.reason}")
    raise AssertionError("unreachable")


def image_models(key: str) -> list[str]:
    names, token = [], ""
    while True:
        page = call(f"{API}/models?pageSize=200" + (f"&pageToken={token}" if token else ""), key)
        for m in page.get("models", []):
            name = m["name"].removeprefix("models/")
            if "image" in name and "generateContent" in m.get("supportedGenerationMethods", []):
                names.append(name)
        token = page.get("nextPageToken", "")
        if not token:
            return sorted(names)


def pick_model(models: list[str]) -> str:
    # Newest generation first, "pro" before "flash"; previews are fine. Override with --model.
    def rank(name: str) -> tuple:
        digits = [float(t) for t in name.replace("gemini-", "").split("-") if t.replace(".", "").isdigit()]
        return (digits[0] if digits else 0, "pro" in name, "preview" not in name)

    return sorted(models, key=rank, reverse=True)[0]


def generate(key: str, model: str, prompt: str, jpeg: bytes) -> Image.Image:
    body = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(jpeg).decode()}},
                ]
            }
        ],
        "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]},
    }
    res = call(f"{API}/models/{model}:generateContent", key, body)
    for cand in res.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            blob = part.get("inlineData") or part.get("inline_data")
            if blob:
                return Image.open(io.BytesIO(base64.b64decode(blob["data"]))).convert("RGB")
    sys.exit(f"The model returned no image. Response: {json.dumps(res)[:600]}")


def key_alpha(keyed: Image.Image, colour: tuple[int, int, int]) -> np.ndarray:
    """0..1 per pixel: how far it is from the flat key colour (0 = key colour, 1 = clearly something else)."""
    arr = np.asarray(keyed).astype(np.float32)
    dist = np.sqrt(((arr - np.array(colour, dtype=np.float32)) ** 2).sum(axis=2))
    alpha = Image.fromarray((np.clip((dist - 70.0) / 70.0, 0.0, 1.0) * 255).astype(np.uint8), "L")
    alpha = alpha.filter(ImageFilter.MedianFilter(5))  # drop speckles the model leaves in the flat colour
    return np.asarray(alpha).astype(np.float32) / 255.0


def big_pieces(solid: np.ndarray, min_share: float) -> np.ndarray:
    """Keep only the connected pieces that cover at least min_share of the frame."""
    labels, count = ndimage.label(solid)
    if not count:
        return solid
    ids = np.arange(1, count + 1)
    return np.isin(labels, ids[ndimage.sum(solid, labels, ids) >= min_share * solid.size])


def separate(raw: dict[str, Image.Image]) -> dict[str, np.ndarray]:
    """
    Clean the two keyed pictures against each other. The model is not exact: it can leave a dental tool
    in the patient picture, a corner of the patient's shirt in the hands picture, and (on the free
    models) a small sparkle mark in a corner of both.
      - hands: a piece that the patient picture kept as well belongs to the patient (or is the sparkle).
      - patient: whatever the cleaned hands picture claims comes out, then stray crumbs are dropped.
    """
    work = raw["patient"].size
    hands_keyed = raw["hands"] if raw["hands"].size == work else raw["hands"].resize(work, Image.LANCZOS)
    patient = key_alpha(raw["patient"], KEY_COLOURS["patient"])
    hands = key_alpha(hands_keyed, KEY_COLOURS["hands"])
    patient_solid, hands_solid = patient > 0.5, hands > 0.5

    labels, count = ndimage.label(hands_solid)
    ids = np.arange(1, count + 1)
    if count:
        also_patient = ndimage.mean(patient_solid, labels, ids)
        share = ndimage.sum(hands_solid, labels, ids) / hands_solid.size
        hands_solid = np.isin(labels, ids[(also_patient < 0.5) & (share >= 0.002)])

    patient_solid = patient_solid & ~ndimage.binary_dilation(hands_solid, iterations=3)
    patient_solid = big_pieces(patient_solid, 0.005)
    # Where a tool crosses her face the patient picture shows the skin behind it. Keep that patch, or a
    # gap opens in her cheek as the layers move apart; build() fills it with the model's pixels.
    under = patient * ndimage.binary_dilation(hands_solid, iterations=3)
    under *= ndimage.binary_dilation(big_pieces(patient > 0.5, 0.005), iterations=2)
    # Multiply rather than replace, so the model's own soft edges survive where nothing was removed.
    return {
        "patient": np.maximum(
            patient * ndimage.binary_dilation(patient_solid, iterations=2) * ~ndimage.binary_dilation(hands_solid, iterations=3), under
        ),
        # A little wider than the tool, to take its fine tip and its shadow along.
        "under": patient * ndimage.binary_dilation(hands_solid, iterations=round(work[0] * 0.013)),
        "hands": hands * ndimage.binary_dilation(hands_solid, iterations=2),
    }


def soften(alpha: np.ndarray, size: tuple[int, int]) -> Image.Image:
    """Scale a cleaned mask up to the photo and give it a soft, slightly pulled-in edge."""
    mask = Image.fromarray((np.clip(alpha, 0.0, 1.0) * 255).astype(np.uint8), "L").resize(size, Image.LANCZOS)
    mask = mask.filter(ImageFilter.MinFilter(3))  # pull the edge in a pixel so no key-colour fringe survives
    return mask.filter(ImageFilter.GaussianBlur(1.6))


def patch_corner_mark(plate: Image.Image) -> Image.Image:
    """
    The free image models stamp a small pale sparkle in the bottom-right corner. The plate is the
    only layer that uses the model's own pixels, so the mark would show on the page; if one is
    there, fill that small box from the blurred background around it. Paid plans leave no mark,
    and then the plate is returned untouched.
    """
    w, h = plate.size
    top, bottom, left, right = round(h * 0.885), round(h * 0.975), round(w * 0.928), round(w * 0.985)
    arr = np.asarray(plate).astype(np.float32)
    corner = arr[top:bottom, left:right].mean(axis=2)
    # The sparkle is a compact shape clearly brighter than what surrounds it.
    stands_out = corner - ndimage.median_filter(corner, size=max(3, round(w * 0.03))) > 30
    if stands_out.mean() < 0.03:
        return plate
    box = np.zeros((h, w), dtype=np.float32)
    box[top:bottom, left:right] = 1.0
    sigma = w * 0.02
    known = ndimage.gaussian_filter(1.0 - box, sigma)
    fill = np.stack([ndimage.gaussian_filter(arr[..., c] * (1.0 - box), sigma) for c in range(3)], axis=2)
    fill /= np.maximum(known, 1e-3)[..., None]
    blend = ndimage.gaussian_filter(ndimage.maximum_filter(box, size=round(w * 0.01)), w * 0.004)[..., None]
    return Image.fromarray((arr * (1.0 - blend) + fill * blend).round().astype(np.uint8), "RGB")


def alignment(keyed: Image.Image, mask: Image.Image, source: Image.Image) -> float:
    """Correlation between what the model kept and the same area of the real photo (1.0 = identical)."""
    small = (400, round(400 * source.height / source.width))
    a = np.asarray(keyed.resize(small).convert("L")).astype(np.float32)
    b = np.asarray(source.resize(small).convert("L")).astype(np.float32)
    keep = np.asarray(mask.resize(small)) > 200
    if keep.sum() < 500:
        return 0.0
    a, b = a[keep] - a[keep].mean(), b[keep] - b[keep].mean()
    return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-6))


def build(source: Image.Image, raw: dict[str, Image.Image]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    size = source.size
    ok = True
    layers: dict[str, Image.Image] = {}
    alphas = separate(raw)

    for name in ("patient", "hands"):
        keyed = raw[name]
        ratio = (keyed.width / keyed.height) / (size[0] / size[1])
        if abs(ratio - 1) > 0.02:
            print(f"  ! {name}: the model changed the aspect ratio ({keyed.width}x{keyed.height}); expect misalignment")
            ok = False
        mask = soften(alphas[name], size)
        score = alignment(keyed, mask, source)
        coverage = float((np.asarray(mask) > 128).mean())
        flag = "" if score > 0.85 else "  <- low: inspect the preview, probably regenerate"
        ok = ok and score > 0.85
        print(f"  {name}: covers {coverage:.0%} of the frame, alignment {score:.2f}{flag}")
        layer = source.convert("RGB")
        if name == "patient":
            patch = Image.fromarray((alphas["under"] * 255).astype(np.uint8), "L").resize(size, Image.LANCZOS)
            # Also the finest tip of a tool, too thin for the hands picture to keep: close to the hands,
            # where the model's patient (with no tool) is clearly darker or lighter than the photo.
            # A difference counts when it starts by the hands, and is followed along to where it ends.
            hands = np.asarray(soften(alphas["hands"], size)) > 128
            near = ndimage.binary_dilation(hands, iterations=round(size[0] * 0.025))
            reach = ndimage.binary_dilation(hands, iterations=round(size[0] * 0.05))
            gap = np.abs(np.asarray(keyed.resize(size, Image.LANCZOS).convert("L"), np.float32) - np.asarray(source.convert("L"), np.float32))
            pieces, _ = ndimage.label((gap > 45) & reach & (np.asarray(mask) > 200), structure=np.ones((3, 3)))
            starts = np.unique(pieces[near & (pieces > 0)])
            tip = ndimage.binary_dilation(np.isin(pieces, starts[starts > 0]), iterations=3)
            patch = Image.fromarray(np.maximum(np.asarray(patch), tip.astype(np.uint8) * 255))
            patch = patch.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))
            skin = np.asarray(keyed.resize(size, Image.LANCZOS)).copy()
            skin[..., 1] = np.minimum(skin[..., 1], np.maximum(skin[..., 0], skin[..., 2]))  # no green spill
            layer.paste(Image.fromarray(skin), mask=patch)
        layer = layer.convert("RGBA")
        layer.putalpha(mask)
        layer.save(OUT / f"{NAME}-{name}.webp", "WEBP", quality=88, method=6)
        layers[name] = layer

    plate = patch_corner_mark(raw["plate"]).resize(size, Image.LANCZOS)
    # The photo has a shallow depth of field; a crisp painted chair behind a sharp face looks pasted on.
    plate = plate.filter(ImageFilter.GaussianBlur(size[0] * PLATE_SOFTEN))
    plate.save(OUT / f"{NAME}-plate.webp", "WEBP", quality=84, method=6)

    subject = Image.alpha_composite(layers["patient"], layers["hands"])
    subject.save(OUT / f"{NAME}-subject.webp", "WEBP", quality=86, method=6)
    box = (PHONE[0], 0, PHONE[1], size[1])
    subject.crop(box).save(OUT / f"{NAME}-subject-phone.webp", "WEBP", quality=86, method=6)
    source.crop(box).save(OUT / f"{NAME}-phone.jpg", quality=86, optimize=True, progressive=True)

    # Preview: the stack as the page draws it, beside the original, plus each layer over a checker.
    checker = Image.new("RGB", size, (235, 235, 235))
    tile = np.indices((size[1] // 40 + 1, size[0] // 40 + 1)).sum(axis=0) % 2
    grid = np.kron(tile, np.ones((40, 40)))[: size[1], : size[0]]
    checker = Image.fromarray(np.where(grid[..., None] > 0, 200, 240).astype(np.uint8).repeat(3, axis=2), "RGB")
    stack = plate.convert("RGBA")
    for name in ("patient", "hands"):
        stack = Image.alpha_composite(stack, layers[name])
    cells = [source, stack.convert("RGB"), plate]
    for name in ("patient", "hands"):
        cells.append(Image.alpha_composite(checker.convert("RGBA"), layers[name]).convert("RGB"))
    w, h = 800, round(800 * size[1] / size[0])
    sheet = Image.new("RGB", (w * 3, h * 2), "white")
    for i, cell in enumerate(cells):
        sheet.paste(cell.resize((w, h), Image.LANCZOS), ((i % 3) * w, (i // 3) * h))
    WORK.mkdir(exist_ok=True)
    sheet.save(WORK / "preview.jpg", quality=88)

    sizes = ", ".join(f"{p.name} {p.stat().st_size // 1024} KB" for p in sorted(OUT.glob(f"{NAME}*")))
    print(f"  wrote {sizes}")
    print(f"  preview: {WORK / 'preview.jpg'}  (original | stacked | plate / patient | hands)")
    if not ok:
        print("  ! At least one layer looks off. Do not ship it; rerun, or try another --model.")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--list", action="store_true", help="list the image models this key can use, then stop")
    ap.add_argument("--model", help="image model name (default: the newest one found)")
    ap.add_argument("--reuse", action="store_true", help="rebuild layers from the model output saved in scripts/.work")
    args = ap.parse_args()

    source = Image.open(SOURCE).convert("RGB")

    if args.reuse:
        raw = {n: Image.open(WORK / f"raw-{n}.png").convert("RGB") for n in PROMPTS}
        build(source, raw)
        return

    key = load_key()
    models = image_models(key)
    if not models:
        sys.exit("This key has no image-generation models. Check the key's project and billing in AI Studio.")
    if args.list:
        print("Image models available to this key:")
        print("\n".join(f"  {m}" for m in models))
        print(f"Default pick: {pick_model(models)}")
        return
    model = args.model or pick_model(models)
    if model not in models:
        sys.exit(f"Model '{model}' is not available to this key. Available: {', '.join(models)}")
    print(f"Model: {model}")

    buf = io.BytesIO()
    source.resize((SEND_WIDTH, round(SEND_WIDTH * source.height / source.width)), Image.LANCZOS).save(buf, "JPEG", quality=90)
    WORK.mkdir(exist_ok=True)
    raw: dict[str, Image.Image] = {}
    for name, prompt in PROMPTS.items():
        print(f"  generating {name} ...")
        raw[name] = generate(key, model, prompt, buf.getvalue())
        raw[name].save(WORK / f"raw-{name}.png")
    build(source, raw)


if __name__ == "__main__":
    main()
