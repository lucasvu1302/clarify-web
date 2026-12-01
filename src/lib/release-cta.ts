import type { ReleaseInfo } from "@/data/schema";

export type DownloadCta =
  | { readonly kind: "link"; readonly href: string; readonly label: string }
  | { readonly kind: "coming-soon"; readonly label: string };

/**
 * The download button for a release state: a link to the signed build once it is public, otherwise a
 * non-interactive "Coming soon" label. Pure and serializable, so .astro pages and React islands share it.
 */
export function resolveDownloadCta(
  release: ReleaseInfo,
  linkLabel: string,
  comingSoonLabel: string,
): DownloadCta {
  return release.status === "available"
    ? { kind: "link", href: release.downloadUrl, label: linkLabel }
    : { kind: "coming-soon", label: comingSoonLabel };
}

/** The source repository link, shown only once the release is public. */
export function resolveSourceUrl(release: ReleaseInfo): string | null {
  return release.status === "available" ? release.githubUrl : null;
}
