/**
 * Smile preview: forwards one framed square of a visitor's photo to the configured image
 * provider and returns the edited square. Nothing is stored or logged here.
 *
 * The file is named route.server.ts on purpose: next.config.ts lists "server.ts" as a page
 * extension only for the Vercel and local builds, so the static GitHub Pages export (which
 * cannot serve a POST route) does not see it.
 *
 * Checks before anything is sent on: same origin, feature switched on, size, an enabled option,
 * the consent field, a real JPEG, and a small per-address limit. That limit lives in memory, so
 * it resets whenever the function restarts: put a real rate limit and a spend cap at the
 * provider in front of this before it faces the public.
 */
import { active } from "@/components/smile/options";
import { smileSettings, type SmileSettings } from "@/components/smile/provider";

export const runtime = "nodejs";
export const maxDuration = 90;

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const fail = (error: string, status = 400) => Response.json({ error }, { status, headers });

/** Tells the dialog which provider is configured, if any. Configuration only; no secrets. */
export function GET() {
  return Response.json({ provider: smileSettings()?.provider ?? null }, { headers });
}

async function edit({ provider, key, model }: SmileSettings, photo: File, prompt: string, signal: AbortSignal) {
  if (provider === "openai") {
    const body = new FormData();
    body.set("image", photo, "crop.jpg");
    body.set("model", model);
    body.set("prompt", prompt);
    body.set("size", "1024x1024");
    body.set("output_format", "png");
    const r = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: "Bearer " + key },
      body,
      signal,
      cache: "no-store",
    });
    if (!r.ok) throw Error("openai " + r.status);
    return (await r.json()).data?.[0]?.b64_json;
  }
  const data = Buffer.from(await photo.arrayBuffer()).toString("base64");
  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: "image/jpeg", data } }] }],
        generationConfig: { responseModalities: ["IMAGE"] },
      }),
      signal,
      cache: "no-store",
    },
  );
  if (!r.ok) throw Error("gemini " + r.status);
  return (await r.json()).candidates?.[0]?.content?.parts?.find((p: { inlineData?: unknown }) => p.inlineData)
    ?.inlineData?.data;
}

// Best effort only: six requests per address per ten minutes, in this process.
const counters = new Map<string, number>();
let reset = 0;

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!host || origin !== (process.env.SMILE_ORIGIN || new URL(req.url).protocol + "//" + host))
    return fail("origin", 403);

  const cfg = smileSettings();
  if (!cfg) return fail("unavailable", 503);

  const length = Number(req.headers.get("content-length"));
  if (!length || length > 1_500_000 || !req.headers.get("content-type")?.startsWith("multipart/form-data"))
    return fail("size", 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("form");
  }

  const choice = active.find((o) => o.id === form.get("option") && o.edit);
  if (
    !choice ||
    form.get("consent") !== "yes" ||
    form.get("provider") !== cfg.provider ||
    (choice.id === "gap" && form.get("gap") !== "yes")
  )
    return fail("selection");

  const photo = form.get("image");
  if (
    !(photo instanceof File) ||
    photo.type !== "image/jpeg" ||
    photo.size > 1_400_000 ||
    Buffer.from(await photo.slice(0, 3).arrayBuffer()).toString("hex") !== "ffd8ff"
  )
    return fail("image");

  if (Date.now() > reset) {
    counters.clear();
    reset = Date.now() + 600_000;
  }
  const ip = req.headers.get("x-real-ip") || "local";
  const n = counters.get(ip) || 0;
  if (n >= 6 || counters.size >= 1000) return fail("limit", 429);
  counters.set(ip, n + 1);

  try {
    const result = await edit(
      cfg,
      photo,
      "Photorealistic dental illustration. Preserve exact crop, position, lighting, lip contour, gums and skin. Edit visible teeth only. No text or filters. " +
        choice.edit,
      AbortSignal.any([req.signal, AbortSignal.timeout(80_000)]),
    );
    if (typeof result !== "string") throw Error("no image in the response");
    const bytes = Buffer.from(result, "base64");
    const magic = bytes.subarray(0, 8).toString("hex");
    const type = magic.startsWith("ffd8ff") ? "image/jpeg" : magic === "89504e470d0a1a0a" ? "image/png" : null;
    if (!type || bytes.length > 4_000_000) throw Error("unexpected output");
    return new Response(new Uint8Array(bytes), { headers: { ...headers, "Content-Type": type } });
  } catch (e) {
    // The reason only (provider and status code): never the photo, the prompt or the key.
    console.error("smile-preview:", e instanceof Error ? e.message : "failed");
    return fail("generation", 502);
  }
}
