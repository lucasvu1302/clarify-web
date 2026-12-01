export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "vi";

export const FEATURE_SLUGS = [
  "checkup",
  "junk-sweep",
  "security",
  "upkeep",
  "storage-map",
  "apps",
  "file-review",
  "cloud-files",
  "menu-bar-companion",
  "monitor-tools",
] as const;

export type FeatureSlug = (typeof FEATURE_SLUGS)[number];

export const FEATURE_CATEGORIES = [
  "all",
  "smart-cleaning",
  "security-privacy",
  "speed-storage",
  "apps-companion",
] as const;

export type FeatureCategoryFilter = (typeof FEATURE_CATEGORIES)[number];
export type FeatureCategory = Exclude<FeatureCategoryFilter, "all">;

export type TileLayout = "wide-link" | "standard-link" | "quick-modal";

export interface FeatureBullet {
  readonly title: string;
  readonly detail: string;
}

export interface FeatureMetric {
  readonly label: string;
  readonly value: string;
}

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface SafetyMatrixRow {
  readonly surface: string;
  readonly behavior: string;
  readonly guarantee: string;
}

export const BRAND_ACCENT_HEX = "#0071E3" as const;

export interface FeatureItem {
  readonly slug: FeatureSlug;
  readonly category: FeatureCategory;
  readonly tileLayout: TileLayout;
  readonly iconName: string;
  readonly badge: string;
  readonly title: string;
  readonly shortDescription: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly heroLead: string;
  readonly highlights: readonly FeatureBullet[];
  readonly steps: readonly FeatureBullet[];
  readonly specs: readonly FeatureMetric[];
  readonly safetyNote: string;
  readonly metrics: readonly FeatureMetric[];
}

export interface EcosystemProject {
  readonly id: string;
  readonly name: string;
  readonly badge: string;
  readonly category: string;
  readonly accentHex: string;
  readonly tagline: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly href: string;
}

export interface UILabels {
  readonly navFeatures: string;
  readonly navSafety: string;
  readonly navEcosystem: string;
  readonly navDownload: string;
  readonly heroEyebrow: string;
  readonly heroHeadline: string;
  readonly heroSubheadline: string;
  readonly primaryCta: string;
  readonly comingSoonLabel: string;
  readonly skipToContentLabel: string;
  readonly secondaryCta: string;
  readonly macRequirement: string;
  readonly featuresPageTitle: string;
  readonly featuresPageSubtitle: string;
  readonly featuresSeoTitle: string;
  readonly featuresSeoDescription: string;
  readonly searchPlaceholder: string;
  readonly resetFiltersLabel: string;
  readonly emptySearchTitle: string;
  readonly emptySearchDetail: string;
  readonly resultsCountTemplate: string;
  readonly categoryLabels: Readonly<Record<FeatureCategoryFilter, string>>;
  readonly openDetailLabel: string;
  readonly quickPreviewLabel: string;
  readonly closeModalLabel: string;
  readonly playShowcaseLabel: string;
  readonly pauseShowcaseLabel: string;
  readonly workflowSectionTitle: string;
  readonly specsSectionTitle: string;
  readonly safetyBadgeTitle: string;
  readonly safetySectionTitle: string;
  readonly safetySectionSubtitle: string;
  readonly safetyPillars: readonly FeatureBullet[];
  readonly trustBadges: readonly FeatureBullet[];
  readonly helperCardDetail: string;
  readonly safetyMatrixTitle: string;
  readonly safetyMatrixSubtitle: string;
  readonly safetyMatrixHeaders: {
    readonly surface: string;
    readonly behavior: string;
    readonly guarantee: string;
  };
  readonly faqSectionTitle: string;
  readonly faqSectionSubtitle: string;
  readonly architectureSectionTitle: string;
  readonly architectureSectionSubtitle: string;
  readonly ecosystemSectionTitle: string;
  readonly ecosystemSectionSubtitle: string;
  readonly bottomCtaTitle: string;
  readonly bottomCtaSubtitle: string;
  readonly backToFeatures: string;
  readonly relatedFeaturesTitle: string;
  readonly notFoundTitle: string;
  readonly notFoundDetail: string;
  readonly backHomeLabel: string;
  readonly footerNote: string;
}

/**
 * Whether a public, signed build can be downloaded. While it is "coming-soon" the site links to no .dmg, release
 * page or source repository, and every download button reads "Coming soon". vi and en must carry the same value.
 */
export type ReleaseInfo =
  | { readonly status: "coming-soon" }
  | {
      readonly status: "available";
      readonly downloadUrl: string;
      readonly githubUrl: string;
    };

export interface ProductConfig {
  readonly locale: Locale;
  readonly productName: string;
  readonly version: string;
  readonly operatingSystem: string;
  readonly release: ReleaseInfo;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly labels: UILabels;
  readonly features: readonly FeatureItem[];
  readonly safetyMatrix: readonly SafetyMatrixRow[];
  readonly faqs: readonly FaqItem[];
  readonly ecosystem: readonly EcosystemProject[];
}
