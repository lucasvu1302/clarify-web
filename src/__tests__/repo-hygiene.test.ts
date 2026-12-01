import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const webRoot = path.resolve(__dirname, "../..");
const thisFile = path.resolve(__filename);

function listFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

describe("repository hygiene (SPEC-CLARIFY-2026-11-30-003 R4)", () => {
  it("keeps no Remotion package, script, Studio target or scene code (R4.a)", () => {
    const scanned = [
      "package.json",
      "pnpm-lock.yaml",
      "Makefile",
      "Dockerfile",
      "astro.config.mjs",
      "vitest.config.ts",
    ]
      .map((name) => path.join(webRoot, name))
      .concat(listFiles(path.join(webRoot, "src")))
      .filter((file) => path.resolve(file) !== thisFile);

    const offenders = scanned
      .filter((file) => /remotion/i.test(fs.readFileSync(file, "utf8")))
      .map((file) => path.relative(webRoot, file));

    expect(offenders).toEqual([]);
    expect(fs.existsSync(path.join(webRoot, "src", "remotion"))).toBe(false);
  });
});
