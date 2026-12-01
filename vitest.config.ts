import path from "node:path";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // Vite 8 compiles TypeScript and JSX with Oxc and ignores esbuild options.
  oxc: {
    jsx: { runtime: "automatic" },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/__tests__/**/*.test.{ts,tsx}"],
    // The post-build suite reads dist/ and runs through vitest.dist.config.ts after `pnpm build`.
    exclude: [...configDefaults.exclude, "src/__tests__/dist/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/__tests__/**", "src/env.d.ts"],
      thresholds: {
        lines: 98,
        statements: 98,
        functions: 98,
        branches: 98,
      },
    },
  },
});
