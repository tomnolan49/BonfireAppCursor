import type { NextConfig } from "next";

/**
 * Static export (`output: "export"`) emits HTML that references CSS/JS with
 * absolute paths derived from `basePath` / `assetPrefix`.
 *
 * - Serve at site root (e.g. `npm run build` then `npm run preview`): leave
 *   `NEXT_PUBLIC_BASE_PATH` unset so links stay `/ _next /...`.
 * - Host under a subpath (e.g. GitHub Pages `…/BonfireAppCursor/AdminPortal/`):
 *   build with the same prefix, e.g. `npm run build:gh-pages`, so assets resolve.
 * Opening exported HTML under `out/` via `file://`, or serving `out` from the
 * wrong URL path, will 404 `_next` and look like “CSS not loading”.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
