import { type FeatureSlug, LOCALES } from "./schema";

/**
 * The feature slugs the site used before Clarify's modules took names of their own, each with the slug that
 * replaced it (ADR-CLARIFY-2026-12-01-001). Astro writes a redirect page at every old path, in both locales, and
 * the sitemap lists only FEATURE_SLUGS.
 */
export const LEGACY_FEATURE_SLUGS = {
  "smart-care": "checkup",
  "system-junk": "junk-sweep",
  protection: "security",
  performance: "upkeep",
  "space-lens": "storage-map",
  applications: "apps",
  "my-clutter": "file-review",
  "cloud-cleanup": "cloud-files",
  "my-activity-tools": "monitor-tools",
} as const satisfies Readonly<Record<string, FeatureSlug>>;

/** Each old feature path, in both locales, with the path that replaced it, as Astro's `redirects` takes them. */
export function legacyFeatureRedirects(): Record<string, string> {
  return Object.fromEntries(
    LOCALES.flatMap((locale) =>
      Object.entries(LEGACY_FEATURE_SLUGS).map(([old, slug]) => [
        `/${locale}/features/${old}`,
        `/${locale}/features/${slug}`,
      ]),
    ),
  );
}
