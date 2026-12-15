/**
 * The smile preview's one switch. Server side only: it reads environment variables that are
 * never sent to the browser.
 *
 * The feature is OFF unless SMILE_PROVIDER names a provider AND that provider's key is set
 * (see .env.example). While it is off the launcher is not rendered and the route answers 503,
 * so no visitor can reach a dialog that cannot generate anything.
 *
 * The default model names came with the prototype and have not been tried against a real
 * account: set OPENAI_IMAGE_MODEL / GEMINI_IMAGE_MODEL to a model the key can actually use.
 */
export type SmileSettings = { provider: "openai" | "gemini"; key: string; model: string };

export function smileSettings(): SmileSettings | null {
  const provider = process.env.SMILE_PROVIDER;
  if (provider === "openai" && process.env.OPENAI_API_KEY)
    return { provider, key: process.env.OPENAI_API_KEY, model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1.5" };
  // GOOGLE_AI_STUDIO_API_KEY is the name scripts/hero-layers.py already uses in .env.local.
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_STUDIO_API_KEY;
  if (provider === "gemini" && geminiKey)
    return { provider, key: geminiKey, model: process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image-preview" };
  return null;
}

/**
 * Whether to show the launcher. Read while the page is built, so changing the variables needs a
 * redeploy. Always false on the GitHub Pages build: a static export cannot serve the route.
 */
export function smileEnabled() {
  return process.env.PAGES_BASE_PATH === undefined && smileSettings() !== null;
}
