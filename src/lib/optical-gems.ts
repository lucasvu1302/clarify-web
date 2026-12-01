import type { FeatureSlug } from "@/data/schema";

export const OBSIDIAN_WINDOW_HEX = "#0D1117" as const;

export interface OpticalGemSpec {
  readonly name: string;
  readonly backgroundHex: string;
  readonly meshHexes: readonly [string, string, string];
  readonly primaryHex: string;
  readonly secondaryHex: string;
  readonly glowHex: string;
}

/**
 * Neutral Obsidian Pro (`#0D1117`) macOS window surface paired with 10 distinct
 * per-module jewel accents for icons, gauges, progress bars, and `⌘⏎` controls,
 * while keeping the outer website in Apple Daylight `#F5F5F7`.
 */
export const OPTICAL_GEM_THEMES: Readonly<Record<FeatureSlug, OpticalGemSpec>> = {
  "checkup": {
    name: "Sapphire Optical",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#3898FF"],
    primaryHex: "#3898FF",
    secondaryHex: "#0071E3",
    glowHex: "#7CC0FF",
  },
  "junk-sweep": {
    name: "Emerald Jade",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#10B981"],
    primaryHex: "#10B981",
    secondaryHex: "#059669",
    glowHex: "#6EE7B7",
  },
  security: {
    name: "Crimson Ruby",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#F43F5E"],
    primaryHex: "#F43F5E",
    secondaryHex: "#E11D48",
    glowHex: "#FDA4AF",
  },
  upkeep: {
    name: "Solar Amber",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#F59E0B"],
    primaryHex: "#F59E0B",
    secondaryHex: "#D97706",
    glowHex: "#FCD34D",
  },
  apps: {
    name: "Royal Cobalt",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#4F83FF"],
    primaryHex: "#4F83FF",
    secondaryHex: "#2563EB",
    glowHex: "#93C5FD",
  },
  "file-review": {
    name: "Cyan Prism",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#06B6D4"],
    primaryHex: "#06B6D4",
    secondaryHex: "#0891B2",
    glowHex: "#67E8F9",
  },
  "storage-map": {
    name: "Amethyst Iris",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#818CF8"],
    primaryHex: "#818CF8",
    secondaryHex: "#6366F1",
    glowHex: "#C7D2FE",
  },
  "cloud-files": {
    name: "Sky Cerulean",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#38BDF8"],
    primaryHex: "#38BDF8",
    secondaryHex: "#0284C7",
    glowHex: "#BAE6FD",
  },
  "menu-bar-companion": {
    name: "Slate Titanium",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#94A3B8"],
    primaryHex: "#94A3B8",
    secondaryHex: "#475569",
    glowHex: "#CBD5E1",
  },
  "monitor-tools": {
    name: "Electric Mint",
    backgroundHex: OBSIDIAN_WINDOW_HEX,
    meshHexes: ["#111722", "#161E2E", "#2DD4BF"],
    primaryHex: "#2DD4BF",
    secondaryHex: "#0D9488",
    glowHex: "#99F6E4",
  },
};

export function getOpticalGem(slug?: string): OpticalGemSpec {
  if (slug && slug in OPTICAL_GEM_THEMES) {
    return OPTICAL_GEM_THEMES[slug as FeatureSlug];
  }
  return OPTICAL_GEM_THEMES["checkup"];
}
