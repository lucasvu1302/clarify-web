import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const webRoot = path.resolve(__dirname, "../..");

describe("Docker nginx:alpine runtime image, /videos/ caching & GHCR release script (R3.a, R3.b, INV1)", () => {
  it("ships multi-stage Dockerfile on nginx:alpine with /api/health, non-immutable /videos/ cache + security headers, and zero secrets", () => {
    const dockerfilePath = path.join(webRoot, "Dockerfile");
    const nginxConfPath = path.join(webRoot, "nginx", "default.conf");
    const composePath = path.join(webRoot, "compose.yaml");

    expect(fs.existsSync(dockerfilePath)).toBe(true);
    expect(fs.existsSync(nginxConfPath)).toBe(true);
    expect(fs.existsSync(composePath)).toBe(true);

    const dockerfile = fs.readFileSync(dockerfilePath, "utf8");
    const nginxConf = fs.readFileSync(nginxConfPath, "utf8");
    const pkgJson = JSON.parse(
      fs.readFileSync(path.join(webRoot, "package.json"), "utf8"),
    ) as {
      packageManager?: string;
      dependencies?: Record<string, string>;
    };

    expect(pkgJson.packageManager).toMatch(/^pnpm@12\./);
    expect(pkgJson.dependencies?.three).toBe("0.187.0");
    expect(pkgJson.dependencies?.gsap).toBe("3.15.1");
    expect(dockerfile).toContain("nginx-unprivileged:");
    expect(dockerfile).toContain("COPY public ./public");
    expect(dockerfile).toContain("pnpm build");
    expect(dockerfile).not.toMatch(/SECRET|PRIVATE_KEY|PASSWORD=/i);
    expect(nginxConf).toContain("server_tokens off;");
    expect(nginxConf).toContain("absolute_redirect off;");
    expect(nginxConf).toContain("error_page 404 /404.html;");
    expect(nginxConf).toContain("location = /404.html");
    expect(nginxConf).toContain("location = /api/health");
    expect(nginxConf).toContain("location /videos/");

    const videosBlock =
      nginxConf.match(/location\s+\/videos\/\s*\{[\s\S]*?\}/)?.[0] ?? "";
    expect(videosBlock).toContain(
      'Cache-Control "public, max-age=604800, stale-while-revalidate=86400"',
    );
    expect(videosBlock).not.toContain("immutable");
    expect(videosBlock).toContain('X-Content-Type-Options "nosniff" always;');
    expect(videosBlock).toContain('X-Frame-Options "SAMEORIGIN" always;');
    expect(videosBlock).toContain(
      'Referrer-Policy "strict-origin-when-cross-origin" always;',
    );
  });

  it("serves HTML as no-cache, assets with exactly one Cache-Control, from a pinned non-root nginx (SPEC-CLARIFY-2026-11-30-003 R8)", () => {
    const dockerfile = fs.readFileSync(path.join(webRoot, "Dockerfile"), "utf8");
    const nginxConf = fs.readFileSync(path.join(webRoot, "nginx", "default.conf"), "utf8");

    // WI5: HTML revalidates on every visit so a deploy never strands stale chunk references
    const serverLevel = nginxConf.split(/\n\s+location\s/)[0] ?? "";
    expect(serverLevel).toContain('add_header Cache-Control "no-cache" always;');
    // WI10: no expires (a second Cache-Control) and no "always" on asset Cache-Control (errors stay uncacheable)
    expect(nginxConf).not.toMatch(/^\s*expires\s/m);
    for (const block of [
      nginxConf.match(/location\s+\/_astro\/\s*\{[\s\S]*?\}/)?.[0] ?? "",
      nginxConf.match(/location\s+\/videos\/\s*\{[\s\S]*?\}/)?.[0] ?? "",
    ]) {
      const cacheLines = block.split("\n").filter((line) => line.includes("Cache-Control"));
      expect(cacheLines).toHaveLength(1);
      expect(cacheLines[0]).not.toContain("always");
    }

    // WI2: maintained nginx 1.30 stable base, pinned by digest, running as uid 101; WI12: builder runs on the build
    // platform. The nginxinc/ namespace stopped updating in October 2026, so the base comes from nginx/
    // (SPEC-CLARIFY-2026-12-01-007 R3).
    expect(dockerfile).toMatch(/^FROM --platform=\$BUILDPLATFORM node:24-alpine@sha256:[0-9a-f]{64} AS builder$/m);
    expect(dockerfile).toMatch(/^FROM nginx\/nginx-unprivileged:1\.30-alpine@sha256:[0-9a-f]{64} AS runner$/m);
    expect(dockerfile).not.toContain("nginxinc/");
    expect(dockerfile).toMatch(/^USER 101$/m);
    expect(dockerfile).not.toContain("nginx:1.27");

    const dependabot = fs.readFileSync(path.join(webRoot, ".github", "dependabot.yml"), "utf8");
    for (const ecosystem of ["docker", "npm", "github-actions"]) {
      expect(dependabot).toContain(`package-ecosystem: ${ecosystem}`);
    }
    // Dependabot keeps nginx on the 1.30 stable line, and @types/node on the Node 24 line that CI and the image run,
    // each with its reason in a comment (SPEC-CLARIFY-2026-12-01-007 R4).
    expect(dependabot).toMatch(
      /# nginx[^\n]*stable[^\n]*\n\s+- dependency-name: nginx\/nginx-unprivileged\n\s+update-types:\n\s+- version-update:semver-minor\n\s+- version-update:semver-major\n/,
    );
    expect(dependabot).toMatch(
      /# @types\/node[^\n]*24[^\n]*\n\s+- dependency-name: "@types\/node"\n\s+update-types:\n\s+- version-update:semver-major\n/,
    );

    // WI9: the README states no unmeasured image size
    const readme = fs.readFileSync(path.join(webRoot, "README.md"), "utf8");
    expect(readme).not.toMatch(/~30 MB image|nginx:1\.27/);
    expect(fs.existsSync(path.join(webRoot, "scripts", "smoke-image.sh"))).toBe(true);
  });

  it("rejects invalid SemVer tags with non-zero exit code", () => {
    const script = path.join(webRoot, "scripts", "release-ghcr.sh");
    expect(fs.existsSync(script)).toBe(true);

    expect(() =>
      execFileSync("bash", [script, "invalid-ver", "--dry-run"], {
        encoding: "utf8",
        stdio: "pipe",
      }),
    ).toThrow();
  });
});
