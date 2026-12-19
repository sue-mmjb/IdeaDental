import type { NextConfig } from "next";

// GitHub Pages serves this project from https://sue-mmjb.github.io/IdeaDental/, not the domain
// root. The Pages workflow sets PAGES_BASE_PATH ("/IdeaDental"); when it's present we build a fully
// static export under that sub-path. Local dev and Vercel leave it unset and keep the defaults.
const pagesBasePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig =
  pagesBasePath !== undefined
    ? {
        output: "export",
        basePath: pagesBasePath,
        trailingSlash: true,
        // SITE_URL: the full address, for the hreflang links between English and Spanish pages.
        env: { NEXT_PUBLIC_BASE_PATH: pagesBasePath, SITE_URL: `https://sue-mmjb.github.io${pagesBasePath}` },
        // No image-optimisation server on Pages: the loader just adds the sub-path to /images/... URLs.
        images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
      }
    : { images: { formats: ["image/avif", "image/webp"] } };

export default nextConfig;
