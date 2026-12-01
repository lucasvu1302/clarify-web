import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getFeatureBySlug } from "@/data";
import { DEFAULT_LOCALE, FEATURE_SLUGS } from "@/data/schema";
import {
  buildFeatureDetailJsonLd,
  buildFeaturesHubJsonLd,
  buildHomeJsonLd,
  buildPageSeoMeta,
  buildRobotsTxt,
  buildShareImage,
  buildSitemapXml,
  getFeatureStaticPaths,
  getLocaleStaticPaths,
  getSiteUrl,
  resolveValidFeature,
  resolveValidLocale,
} from "@/lib/seo";
import { GET as getRobotsRoute } from "@/pages/robots.txt";
import { GET as getSitemapRoute } from "@/pages/sitemap.xml";

describe("Astro static SEO routing, hreflang alternates, JSON-LD and sitemap (R3)", () => {
  // Pin the env so a staging PUBLIC_SITE_URL in the shell cannot change these results (WP8).
  beforeEach(() => {
    vi.stubEnv("PUBLIC_SITE_URL", undefined);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("normalizes site URL from override, env, and default fallback", () => {
    expect(getSiteUrl("https://clarify.lucasvu.io.vn///")).toBe(
      "https://clarify.lucasvu.io.vn",
    );
    expect(getSiteUrl()).toBe("https://clarify.lucasvu.io.vn");

    vi.stubEnv("PUBLIC_SITE_URL", "https://staging.clarify.example/");
    expect(getSiteUrl()).toBe("https://staging.clarify.example");
    expect(buildRobotsTxt()).toContain(
      "Sitemap: https://staging.clarify.example/sitemap.xml",
    );
    expect(getSiteUrl("https://override.example")).toBe("https://override.example");
  });

  it("generates all static paths for 2 locales and 20 feature detail routes", () => {
    expect(getLocaleStaticPaths()).toEqual([
      { params: { locale: "vi" } },
      { params: { locale: "en" } },
    ]);
    const featurePaths = getFeatureStaticPaths();
    expect(featurePaths).toHaveLength(FEATURE_SLUGS.length * 2);
  });

  it("rejects unknown locale or feature slug parameters (R3.b)", () => {
    expect(resolveValidLocale("vi")).toBe("vi");
    expect(resolveValidLocale("en")).toBe("en");
    expect(() => resolveValidLocale("ja")).toThrow(/Invalid locale/i);
    expect(() => resolveValidLocale(undefined)).toThrow(/Invalid locale/i);

    expect(resolveValidFeature("vi", "checkup").slug).toBe("checkup");
    expect(() => resolveValidFeature("vi", "")).toThrow(/Invalid feature slug/i);
    expect(() => resolveValidFeature("vi", undefined)).toThrow(
      /Invalid feature slug/i,
    );
    expect(() => resolveValidFeature("vi", "non-existent-module")).toThrow(
      /Invalid feature slug/i,
    );
  });

  it("builds canonical, reciprocal hreflang & JSON-LD across vi and en path formats (R3.a)", () => {
    const viFeature = getFeatureBySlug("vi", "checkup")!;
    const metaVi = buildPageSeoMeta({
      locale: "vi",
      pathname: "/features/checkup/",
      title: viFeature.seoTitle,
      description: viFeature.seoDescription,
      siteUrl: "https://clarify.lucasvu.io.vn",
    });
    expect(metaVi.canonicalUrl).toBe(
      "https://clarify.lucasvu.io.vn/vi/features/checkup",
    );
    expect(metaVi.ogLocale).toBe("vi_VN");

    const metaEnRoot = buildPageSeoMeta({
      locale: "en",
      pathname: "/",
      title: "Clarify EN",
      description: "Desc",
    });
    expect(metaEnRoot.canonicalUrl).toBe("https://clarify.lucasvu.io.vn/en");
    expect(metaEnRoot.ogLocale).toBe("en_US");

    const metaViEmptyPath = buildPageSeoMeta({
      locale: "vi",
      pathname: "",
      title: "Clarify VI",
      description: "Desc",
    });
    expect(metaViEmptyPath.canonicalUrl).toBe(
      "https://clarify.lucasvu.io.vn/vi",
    );
    expect(metaViEmptyPath.ogAlternateLocale).toBe("en_US");

    const metaNoLeadingSlash = buildPageSeoMeta({
      locale: "en",
      pathname: "features",
      title: "Features EN",
      description: "Desc",
    });
    expect(metaNoLeadingSlash.canonicalUrl).toBe(
      "https://clarify.lucasvu.io.vn/en/features",
    );

    const detailJsonLd = buildFeatureDetailJsonLd("vi", viFeature);
    const graph = detailJsonLd["@graph"] as Array<Record<string, unknown>>;
    expect(graph.map((n) => n["@type"])).toEqual(
      expect.arrayContaining([
        "SoftwareApplication",
        "BreadcrumbList",
        "VideoObject",
      ]),
    );
    const detailVideoNode = graph.find((n) => n["@type"] === "VideoObject")!;
    expect(detailVideoNode.contentUrl).toBe(
      "https://clarify.lucasvu.io.vn/videos/vi/checkup.mp4",
    );
    expect(detailVideoNode.thumbnailUrl).toEqual([
      "https://clarify.lucasvu.io.vn/videos/vi/checkup-poster.png",
    ]);
    expect(detailVideoNode.duration).toBe("PT6S");
    // embedUrl must name a player, not the page; contentUrl already points at the MP4 (R7.d)
    expect(detailVideoNode).not.toHaveProperty("embedUrl");

    const homeJsonLd = buildHomeJsonLd("en");
    const homeGraph = homeJsonLd["@graph"] as Array<Record<string, unknown>>;
    expect(Array.isArray(homeGraph)).toBe(true);
    const homeVideoNode = homeGraph.find((n) => n["@type"] === "VideoObject")!;
    expect(homeVideoNode.contentUrl).toBe(
      "https://clarify.lucasvu.io.vn/videos/en/hero.mp4",
    );
    expect(homeVideoNode.thumbnailUrl).toEqual([
      "https://clarify.lucasvu.io.vn/videos/en/hero-poster.png",
    ]);
    expect(homeVideoNode.duration).toBe("PT8S");
    expect(homeVideoNode).not.toHaveProperty("embedUrl");
    expect(Array.isArray(buildFeaturesHubJsonLd("vi")["@graph"])).toBe(true);
  });

  it("points x-default at the default locale in the head and the sitemap (WP14)", () => {
    const meta = buildPageSeoMeta({
      locale: "en",
      pathname: "/features/storage-map",
      title: "Storage Map",
      description: "Desc",
    });
    expect(meta.alternates?.xDefault).toBe(
      `https://clarify.lucasvu.io.vn/${DEFAULT_LOCALE}/features/storage-map`,
    );
    const xml = buildSitemapXml();
    const defaults = xml.match(/hreflang="x-default" href="[^"]+"/g) ?? [];
    expect(defaults.length).toBeGreaterThan(0);
    for (const entry of defaults) {
      expect(entry).toContain(`https://clarify.lucasvu.io.vn/${DEFAULT_LOCALE}`);
    }
  });

  it("builds a 1600x900 PNG share image with an absolute URL and alt text for every page (R7.a, R7.b)", () => {
    const storageMap = getFeatureBySlug("vi", "storage-map")!;
    expect(buildShareImage({ locale: "vi", slug: "storage-map", alt: storageMap.title })).toEqual({
      url: "https://clarify.lucasvu.io.vn/videos/vi/storage-map-poster.png",
      type: "image/png",
      width: 1600,
      height: 900,
      alt: storageMap.title,
    });
    expect(buildShareImage({ locale: "en" })).toMatchObject({
      url: "https://clarify.lucasvu.io.vn/videos/en/hero-poster.png",
      alt: "Clarify",
    });

    vi.stubEnv("PUBLIC_SITE_URL", "https://staging.clarify.example/");
    for (const image of [buildShareImage({ locale: "en" }), buildShareImage({ locale: "vi" })]) {
      expect(image.url.startsWith("https://staging.clarify.example/videos/")).toBe(true);
      expect(image.url).not.toContain("clarify.lucasvu.io.vn");
    }
  });

  it("generates escaped XML sitemap, robots.txt, and noindex 404 metadata in vi & en", () => {
    const xml = buildSitemapXml("https://clarify.lucasvu.io.vn?a=1&b='2'");
    expect(xml).toContain("&amp;");
    expect(xml).toContain("&apos;");
    expect(xml).toContain('hreflang="x-default"');

    const robots = buildRobotsTxt();
    expect(robots).toContain("Sitemap: https://clarify.lucasvu.io.vn/sitemap.xml");

    const meta404Vi = buildPageSeoMeta({
      locale: "vi",
      pathname: "",
      title: "404",
      description: "Not found",
      noindex: true,
    });
    expect(meta404Vi.robots).toBe("noindex,nofollow");
    expect(meta404Vi.canonicalUrl).toBeNull();
    expect(meta404Vi.alternates).toBeNull();

    const meta404En = buildPageSeoMeta({
      locale: "en",
      pathname: "",
      title: "404",
      description: "Not found",
      noindex: true,
    });
    expect(meta404En.ogLocale).toBe("en_US");
  });

  it("advertises no download, Offer or repository while the release is coming soon (R3.a)", () => {
    for (const graph of [
      buildHomeJsonLd("en"),
      buildFeaturesHubJsonLd("vi"),
      buildFeatureDetailJsonLd("vi", getFeatureBySlug("vi", "storage-map")!),
    ]) {
      const text = JSON.stringify(graph);
      expect(text).not.toContain('"offers"');
      expect(text).not.toContain('"downloadUrl"');
      expect(text).not.toMatch(/releases\/latest/);
    }
  });

  it("serves /robots.txt and /sitemap.xml Astro API routes with UTF-8 headers", async () => {
    const robotsRes = await getRobotsRoute({} as Parameters<typeof getRobotsRoute>[0]);
    expect(robotsRes.status).toBe(200);
    expect(robotsRes.headers.get("Content-Type")).toContain("text/plain");
    expect(await robotsRes.text()).toContain("Sitemap:");

    const sitemapRes = await getSitemapRoute(
      {} as Parameters<typeof getSitemapRoute>[0],
    );
    expect(sitemapRes.status).toBe(200);
    expect(sitemapRes.headers.get("Content-Type")).toContain("application/xml");
    expect(await sitemapRes.text()).toContain("<urlset");
  });
});
