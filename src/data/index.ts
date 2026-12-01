import { EN_CONFIG } from "./en";
import { LOCALES, type FeatureItem, type Locale, type ProductConfig } from "./schema";
import { assertClarifyTruthfulCopy, validateBilingualConfigs } from "./validate";
import { VI_CONFIG } from "./vi";

validateBilingualConfigs(VI_CONFIG, EN_CONFIG);
assertClarifyTruthfulCopy([VI_CONFIG, EN_CONFIG]);

const CONFIG_BY_LOCALE: Readonly<Record<Locale, ProductConfig>> = {
  vi: VI_CONFIG,
  en: EN_CONFIG,
};

export function isValidLocale(raw: string): raw is Locale {
  return (LOCALES as readonly string[]).includes(raw);
}

export function getProductConfig(locale: Locale): ProductConfig {
  return CONFIG_BY_LOCALE[locale];
}

export function getFeatureBySlug(
  locale: Locale,
  slug: string,
): FeatureItem | undefined {
  return CONFIG_BY_LOCALE[locale].features.find((item) => item.slug === slug);
}
