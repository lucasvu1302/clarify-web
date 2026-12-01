import { getFeatureBySlug, getProductConfig, isValidLocale } from "@/data";
import {
  DEFAULT_LOCALE,
  FEATURE_SLUGS,
  LOCALES,
  type FeatureItem,
  type Locale,
  type ProductConfig,
} from "@/data/schema";

export interface PageSeoMeta {
  readonly title: string;
  readonly description: string;
  readonly robots: string;
  readonly canonicalUrl: string | null;
  readonly alternates: {
    readonly vi: string;
    readonly en: string;
    readonly xDefault: string;
  } | null;
  readonly ogLocale: "vi_VN" | "en_US";
  readonly ogAlternateLocale: "en_US" | "vi_VN";
  readonly siteName: string;
}

export function getSiteUrl(override?: string): string {
  const raw =
    override ??
    process.env.PUBLIC_SITE_URL ??
    "https://clarify.lucasvu.io.vn";
  return raw.replace(/\/+$/, "");
}

export interface ShareImage {
  readonly url: string;
  readonly type: "image/png";
  readonly width: 1600;
  readonly height: 900;
  readonly alt: string;
}

/**
 * The Open Graph / Twitter image of a page: the 1600x900 PNG poster of its feature, or the hero poster for every
 * other page (home, hub, 404). The URL is absolute and follows PUBLIC_SITE_URL, so staging builds point at staging.
 */
export function buildShareImage({
  locale,
  slug,
  alt,
  siteUrl,
}: {
  readonly locale: Locale;
  readonly slug?: string;
  readonly alt?: string;
  readonly siteUrl?: string;
}): ShareImage {
  return {
    url: `${getSiteUrl(siteUrl)}/videos/${locale}/${slug ?? "hero"}-poster.png`,
    type: "image/png",
    width: 1600,
    height: 900,
    alt: alt ?? getProductConfig(locale).productName,
  };
}

export function getLocaleStaticPaths(): { params: { locale: Locale } }[] {
  return LOCALES.map((locale) => ({ params: { locale } }));
}

export function getFeatureStaticPaths(): {
  params: { locale: Locale; slug: string };
}[] {
  return LOCALES.flatMap((locale) =>
    FEATURE_SLUGS.map((slug) => ({ params: { locale, slug } })),
  );
}

export function resolveValidLocale(raw: string | undefined): Locale {
  if (!raw || !isValidLocale(raw)) {
    throw new Error(`Invalid locale parameter: "${String(raw)}"`);
  }
  return raw;
}

export function resolveValidFeature(
  locale: Locale,
  slug: string | undefined,
): FeatureItem {
  if (!slug) {
    throw new Error("Invalid feature slug: empty");
  }
  const feature = getFeatureBySlug(locale, slug);
  if (!feature) {
    throw new Error(`Invalid feature slug "${slug}" for locale "${locale}"`);
  }
  return feature;
}

export function buildPageSeoMeta({
  locale,
  pathname,
  title,
  description,
  noindex = false,
  siteUrl: siteUrlOverride,
}: {
  readonly locale: Locale;
  readonly pathname: string;
  readonly title: string;
  readonly description: string;
  readonly noindex?: boolean;
  readonly siteUrl?: string;
}): PageSeoMeta {
  if (noindex) {
    return {
      title,
      description,
      robots: "noindex,nofollow",
      canonicalUrl: null,
      alternates: null,
      ogLocale: locale === "vi" ? "vi_VN" : "en_US",
      ogAlternateLocale: locale === "vi" ? "en_US" : "vi_VN",
      siteName: "Clarify",
    };
  }

  const siteUrl = getSiteUrl(siteUrlOverride);
  const normalizedPath = pathname
    ? pathname.startsWith("/")
      ? pathname
      : `/${pathname}`
    : "";
  const cleanPath = normalizedPath === "/" ? "" : normalizedPath.replace(/\/+$/, "");
  const viUrl = `${siteUrl}/vi${cleanPath}`;
  const enUrl = `${siteUrl}/en${cleanPath}`;
  const canonicalUrl = locale === "vi" ? viUrl : enUrl;
  // x-default follows DEFAULT_LOCALE, the locale the root URL redirects to.
  const defaultUrl = DEFAULT_LOCALE === "vi" ? viUrl : enUrl;

  return {
    title,
    description,
    robots: "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
    canonicalUrl,
    alternates: {
      vi: viUrl,
      en: enUrl,
      xDefault: defaultUrl,
    },
    ogLocale: locale === "vi" ? "vi_VN" : "en_US",
    ogAlternateLocale: locale === "vi" ? "en_US" : "vi_VN",
    siteName: "Clarify",
  };
}

/**
 * The SoftwareApplication node. It names a download and an Offer only once the release is public; while the
 * release is coming soon it advertises neither, so search engines never list a build that cannot be downloaded.
 */
export function buildSoftwareApplicationNode(
  config: ProductConfig,
  siteUrl: string,
): Record<string, unknown> {
  const node: Record<string, unknown> = {
    "@type": "SoftwareApplication",
    "@id": `${siteUrl}/#app`,
    name: config.productName,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: config.operatingSystem,
    softwareVersion: config.version,
    description: config.seoDescription,
    url: `${siteUrl}/${config.locale}`,
    author: { "@id": `${siteUrl}/#organization` },
  };
  if (config.release.status === "available") {
    node.downloadUrl = config.release.downloadUrl;
    node.offers = {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: config.release.downloadUrl,
    };
  }
  return node;
}

function baseOrganizationAndAppNodes(locale: Locale, siteUrl: string) {
  const config = getProductConfig(locale);

  return [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Lucas Vu",
      url: siteUrl,
      logo: `${siteUrl}/icon.svg`,
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: config.productName,
      publisher: { "@id": `${siteUrl}/#organization` },
      inLanguage: ["vi", "en"],
    },
    buildSoftwareApplicationNode(config, siteUrl),
  ];
}

export function buildHomeJsonLd(
  locale: Locale,
  siteUrlOverride?: string,
): Record<string, unknown> {
  const siteUrl = getSiteUrl(siteUrlOverride);
  const config = getProductConfig(locale);

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...baseOrganizationAndAppNodes(locale, siteUrl),
      {
        "@type": "VideoObject",
        "@id": `${siteUrl}/${locale}#hero-showcase`,
        name: `${config.productName} — Checkup & Storage Map Showcase`,
        description: config.seoDescription,
        contentUrl: `${siteUrl}/videos/${locale}/hero.mp4`,
        thumbnailUrl: [`${siteUrl}/videos/${locale}/hero-poster.png`],
        uploadDate: "2026-11-25T00:00:00+07:00",
        duration: "PT8S",
      },
    ],
  };
}

export function buildFeaturesHubJsonLd(
  locale: Locale,
  siteUrlOverride?: string,
): Record<string, unknown> {
  const siteUrl = getSiteUrl(siteUrlOverride);
  const config = getProductConfig(locale);

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...baseOrganizationAndAppNodes(locale, siteUrl),
      {
        "@type": "BreadcrumbList",
        "@id": `${siteUrl}/${locale}/features#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: config.productName,
            item: `${siteUrl}/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: config.labels.featuresPageTitle,
            item: `${siteUrl}/${locale}/features`,
          },
        ],
      },
    ],
  };
}

export function buildFeatureDetailJsonLd(
  locale: Locale,
  feature: FeatureItem,
  siteUrlOverride?: string,
): Record<string, unknown> {
  const siteUrl = getSiteUrl(siteUrlOverride);
  const config = getProductConfig(locale);
  const pageUrl = `${siteUrl}/${locale}/features/${feature.slug}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...baseOrganizationAndAppNodes(locale, siteUrl),
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: config.productName,
            item: `${siteUrl}/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: config.labels.featuresPageTitle,
            item: `${siteUrl}/${locale}/features`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: feature.title,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "VideoObject",
        "@id": `${pageUrl}#showcase`,
        name: `${feature.title} — ${config.productName}`,
        description: feature.seoDescription,
        contentUrl: `${siteUrl}/videos/${locale}/${feature.slug}.mp4`,
        thumbnailUrl: [`${siteUrl}/videos/${locale}/${feature.slug}-poster.png`],
        uploadDate: "2026-11-25T00:00:00+07:00",
        duration: "PT6S",
      },
    ],
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSitemapXml(siteUrlOverride?: string): string {
  const siteUrl = getSiteUrl(siteUrlOverride);
  const subPaths = [
    "",
    "/features",
    ...FEATURE_SLUGS.map((slug) => `/features/${slug}`),
  ];

  const entries: string[] = [];
  for (const subPath of subPaths) {
    const viLoc = `${siteUrl}/vi${subPath}`;
    const enLoc = `${siteUrl}/en${subPath}`;
    const defaultLoc = `${siteUrl}/${DEFAULT_LOCALE}${subPath}`;
    for (const loc of [viLoc, enLoc]) {
      entries.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <xhtml:link rel="alternate" hreflang="vi" href="${escapeXml(viLoc)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enLoc)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(defaultLoc)}" />
    <changefreq>weekly</changefreq>
    <priority>${subPath === "" ? "1.0" : subPath === "/features" ? "0.9" : "0.8"}</priority>
  </url>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;
}

export function buildRobotsTxt(siteUrlOverride?: string): string {
  const siteUrl = getSiteUrl(siteUrlOverride);
  return `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
}
