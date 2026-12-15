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
        env: { NEXT_PUBLIC_BASE_PATH: pagesBasePath },
        // No image-optimisation server on Pages: the loader just adds the sub-path to /images/... URLs.
        images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
      }
    : {
        // "server.ts" lets src/app/api/smile-preview/route.server.ts count as a route here, on
        // Vercel and locally. The Pages export above keeps the defaults, so it never sees that
        // file: a static export cannot serve a POST route and would fail the build.
        pageExtensions: ["server.ts", "tsx", "ts", "jsx", "js"],
      };

export default nextConfig;
