import { fileURLToPath } from "node:url";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { legacyFeatureRedirects } from "./src/data/legacy-slugs.ts";

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL ?? "https://clarify.lucasvu.io.vn",
  output: "static",
  trailingSlash: "never",
  // The paths the feature pages had before Clarify's modules took names of their own (ADR-CLARIFY-2026-12-01-001).
  redirects: legacyFeatureRedirects(),
  build: {
    format: "directory",
  },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
      dedupe: ["react", "react-dom"],
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "lucide-react",
      ],
    },
  },
});
