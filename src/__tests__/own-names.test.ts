import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getProductConfig } from "@/data";
import { LEGACY_FEATURE_SLUGS, legacyFeatureRedirects } from "@/data/legacy-slugs";
import { FEATURE_SLUGS, LOCALES } from "@/data/schema";
import { buildSitemapXml } from "@/lib/seo";

// The module and group names Clarify replaced (ADR-CLARIFY-2026-12-01-001), in any case and with any separator.
// This file and src/data/legacy-slugs.ts are the only ones that may name them.
const REPLACED = [
  /smart[\s_-]*care/i,
  /clutter/i,
  /space[\s_-]*lens/i,
  /cloud[\s_-]*cleanup/i,
  /\bmy[\s_-]*tools/i,
  /\bmy[\s_-]*activity/i,
  /system[\s_-]*junk/i,
  /trash[\s_-]*bins/i,
  /xcode[\s_-]*junk/i,
  /large[\s_-]*(and|&)[\s_-]*old/i,
  /similar[\s_-]*images?/i,
  /malware[\s_-]*removal/i,
  /mac[\s_-]*health/i,
  /duplicate[\s_-]*finder/i,
  /assistant/i,
  /bừa bộn/i,
];

// Lines of the site's copy rewritten because they claimed speed (SPEC-CLARIFY-2026-12-01-002 R5).
const REPLACED_COPY = [/boost macos/i, /speed modules/i, /responsive, and transparent/i, /nhanh nhạy/i, /tối ưu macos/i];

// The "care" wording the app dropped as copy that followed another Mac cleaner (SPEC-CLARIFY-2026-12-01-002 S19).
const CARE_THEME = [/chăm sóc/i, /\bcare for your mac\b/i, /\btaking care of your mac\b/i];

const repository = path.resolve(__dirname, "../..");
const read = (file: string) => fs.readFileSync(path.join(repository, file), "utf8");

// Checks each locale's copy, the README and the changelog at once, so a failure names every source that still holds
// a replaced line.
function expectNoCopyHits(lines: readonly RegExp[]) {
  const texts: Record<string, string> = {
    ...Object.fromEntries(LOCALES.map((locale) => [locale, JSON.stringify(getProductConfig(locale))])),
    "README.md": read("README.md"),
    "CHANGELOG.md": read("CHANGELOG.md"),
  };
  const hits = Object.fromEntries(
    Object.entries(texts).map(([source, text]) => [source, lines.filter((line) => line.test(text))]),
  );
  expect(hits).toEqual(Object.fromEntries(Object.keys(texts).map((source) => [source, []])));
}

describe("Clarify's own module names on the site (ADR-CLARIFY-2026-12-01-001)", () => {
  it("names no replaced module or group in either locale's copy, the README or the changelog (R8.b)", () => {
    for (const locale of LOCALES) {
      const text = JSON.stringify(getProductConfig(locale));
      expect(REPLACED.filter((name) => name.test(text)), locale).toEqual([]);
    }
    for (const file of ["README.md", "CHANGELOG.md"]) {
      expect(REPLACED.filter((name) => name.test(read(file))), file).toEqual([]);
    }
  });

  it("titles the Vietnamese feature cards with the app's module names (R8.a)", () => {
    const titles = getProductConfig("vi").features.map((feature) => feature.title);
    expect(titles).toEqual(
      expect.arrayContaining([
        "Kiểm tra tổng thể",
        "Dọn rác",
        "Bảo mật",
        "Bảo trì",
        "Bản đồ dung lượng",
        "Ứng dụng",
        "Rà soát tệp",
        "Tệp đám mây",
      ]),
    );
  });

  it("titles the English feature cards with the app's module names, none of them a replaced one (R8.a, R8.b)", () => {
    const titles = getProductConfig("en").features.map((feature) => feature.title);
    expect(titles).toEqual(
      expect.arrayContaining([
        "Checkup",
        "Junk Sweep",
        "Security",
        "Upkeep",
        "Storage Map",
        "Apps",
        "File Review",
        "Cloud Files",
      ]),
    );
    for (const replaced of ["Cleanup", "Protection", "Performance", "Applications"]) {
      expect(titles, replaced).not.toContain(replaced);
    }
  });

  it("redirects every old feature path, in both locales, to a page that exists (R7.a)", () => {
    const redirects = legacyFeatureRedirects();
    expect(Object.keys(redirects)).toHaveLength(Object.keys(LEGACY_FEATURE_SLUGS).length * LOCALES.length);
    expect(redirects["/en/features/space-lens"]).toBe("/en/features/storage-map");
    expect(redirects["/vi/features/my-activity-tools"]).toBe("/vi/features/monitor-tools");
    for (const [from, to] of Object.entries(redirects)) {
      expect(FEATURE_SLUGS as readonly string[], to).toContain(to.split("/").pop());
      expect(FEATURE_SLUGS as readonly string[], from).not.toContain(from.split("/").pop());
    }
  });

  it("lists no old slug in the sitemap (R7.b)", () => {
    const sitemap = buildSitemapXml();
    for (const old of Object.keys(LEGACY_FEATURE_SLUGS)) {
      expect(sitemap, old).not.toContain(`/features/${old}<`);
    }
  });
});

describe("Clarify's own copy on the site (SPEC-CLARIFY-2026-12-01-002)", () => {
  it("claims no speed in either locale's copy, the README or the changelog (R5.b)", () => {
    expectNoCopyHits(REPLACED_COPY);
  });

  it("keeps the hero to what Clarify does, in both locales (R5.a)", () => {
    expect(getProductConfig("en").labels.heroHeadline).toBe("Keep your Mac clean and transparent down to every byte.");
    expect(getProductConfig("vi").labels.heroHeadline).toBe("Giữ máy Mac sạch thoáng và minh bạch từng byte.");
  });
});

describe("Clarify's own Vietnamese titles (SPEC-CLARIFY-2026-12-01-004)", () => {
  it("drops the replaced care wording from either locale's copy, the README and the changelog (R1)", () => {
    expectNoCopyHits(CARE_THEME);
  });

  it("gives the features page and the Checkup page the meaning of their English titles (R2)", () => {
    const vi = getProductConfig("vi");
    expect(vi.labels.featuresPageTitle).toBe("Trọn bộ 10 phân hệ viết riêng cho máy Mac");
    expect(vi.features.find((feature) => feature.slug === "checkup")?.seoTitle).toBe(
      "Kiểm tra tổng thể trong Clarify — Quét 5 trong 1 & dọn dẹp an toàn trên macOS",
    );
  });
});
