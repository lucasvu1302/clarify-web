import path from "node:path";
import { defineConfig } from "vitest/config";

// Post-build suite: only the tests under src/__tests__/dist read the built site in dist/.
// Run after `pnpm build` (the Makefile `test` target does both).
export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/__tests__/dist/**/*.dist.test.ts"],
    exclude: ["**/node_modules/**"],
  },
});
