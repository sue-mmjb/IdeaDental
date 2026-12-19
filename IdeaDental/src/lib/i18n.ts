import type { Metadata } from "next";

/**
 * The site's two languages. English pages live at the root ("/faq"), Spanish ones under /es
 * ("/es/faq"), page for page. Each language has its own root layout (app/(en) and app/(es)), so
 * the <html lang> is right in the HTML itself, before any script runs.
 *
 * Paths here never carry the GitHub Pages sub-path: next/link adds it, and so does withBase().
 */
export type Lang = "en" | "es";

/** The other language: where the language button goes. */
export const otherLang = (lang: Lang): Lang => (lang === "en" ? "es" : "en");

/**
 * A path of the site in the given language. Only paths on the site change, never a bare "#faq"
 * or a tel: / sms: link. "/" becomes "/es", "/#pricing" becomes "/es#pricing", "/faq" "/es/faq".
 */
export function localize(path: string, lang: Lang): string {
  if (lang === "en" || !path.startsWith("/")) return path;
  if (path === "/" || path.startsWith("/#")) return `/es${path.slice(1)}`;
  return `/es${path}`;
}

/** The English path of a page, from the path it was opened at (with or without a trailing slash). */
export function englishPath(pathname: string): string {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (path === "/es") return "/";
  return path.startsWith("/es/") ? path.slice(3) : path;
}

/**
 * The page's hreflang links: both languages, each naming the other, and English as the default.
 * Relative paths; the root layouts set metadataBase, which makes them full addresses.
 */
export function alternates(path: string): Metadata["alternates"] {
  return { languages: { en: path, es: localize(path, "es"), "x-default": path } };
}

/**
 * The address the site is served from, which makes those links full addresses, as search engines
 * need them. The GitHub Pages build sets SITE_URL (next.config.ts); on Vercel it is the project's
 * production address, which Vercel gives every build. Elsewhere (a local build) the links stay
 * relative.
 */
const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);
export const metadataBase = siteUrl ? new URL(siteUrl) : undefined;
