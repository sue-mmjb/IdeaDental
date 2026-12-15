/**
 * Photo handling for the smile preview, all in the visitor's browser.
 *
 * The full selfie never leaves the device. `simulate` sends only the framed square around the
 * mouth, and blends what comes back into the original through a feathered oval, so everything
 * outside the mouth stays the visitor's own pixels.
 */
export type Frame = { x: number; y: number; w: number };

/** Side of the square sent to the server, in pixels. */
const CROP = 768;

function canvas(w: number, h = w) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el.getContext("2d")!;
}

/** Reads a chosen file into a canvas, at most 1800 px on its long side. Throws on anything unusable. */
export async function prepare(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10_000_000) throw Error();
  const img = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
    if (Math.min(img.width, img.height) * scale < 400) throw Error();
    const c = canvas(Math.round(img.width * scale), Math.round(img.height * scale));
    c.drawImage(img, 0, 0, c.canvas.width, c.canvas.height);
    return c.canvas;
  } finally {
    img.close();
  }
}

/** The framed square in photo pixels. `valid` is false when it runs off the photo. */
export function region(photo: HTMLCanvasElement, f: Frame) {
  const side = Math.round((Math.min(photo.width, photo.height) * f.w) / 100);
  const left = Math.round((photo.width * f.x) / 100 - side / 2);
  const top = Math.round((photo.height * f.y) / 100 - side / 2);
  return {
    side,
    left,
    top,
    valid: left >= 0 && top >= 0 && left + side <= photo.width && top + side <= photo.height,
  };
}

/** Sends the framed square for one option and returns the whole photo with the edit blended in, as a data URL. */
export async function simulate(
  photo: HTMLCanvasElement,
  f: Frame,
  fields: Record<string, string>,
  signal: AbortSignal,
) {
  const { side, left, top, valid } = region(photo, f);
  if (!valid) throw Error();
  const crop = canvas(CROP);
  crop.drawImage(photo, left, top, side, side, 0, 0, CROP, CROP);
  const blob = await new Promise<Blob | null>((resolve) => crop.canvas.toBlob(resolve, "image/jpeg", 0.94));
  if (!blob) throw Error();

  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  body.set("image", blob, "crop.jpg");
  const response = await fetch("/api/smile-preview", { method: "POST", body, signal, cache: "no-store" });
  if (!response.ok) throw Error(String(response.status));

  const img = await createImageBitmap(await response.blob());
  try {
    if (img.width !== img.height) throw Error();
    crop.drawImage(img, 0, 0, CROP, CROP);
    // Keep the edit only inside a feathered oval over the mouth; outside it the original shows.
    crop.save();
    crop.translate(CROP / 2, CROP / 2);
    crop.scale(1, 0.42);
    const mask = crop.createRadialGradient(0, 0, 260, 0, 0, 346);
    mask.addColorStop(0, "black");
    mask.addColorStop(1, "transparent");
    crop.globalCompositeOperation = "destination-in";
    crop.fillStyle = mask;
    crop.fillRect(-CROP / 2, -1000, CROP, 2000);
    crop.restore();
    const out = canvas(photo.width, photo.height);
    out.drawImage(photo, 0, 0);
    out.drawImage(crop.canvas, left, top, side, side);
    return out.canvas.toDataURL("image/png");
  } finally {
    img.close();
  }
}
