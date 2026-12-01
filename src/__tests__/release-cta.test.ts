import { describe, expect, it } from "vitest";
import { getProductConfig } from "@/data";
import { buildSoftwareApplicationNode } from "@/lib/seo";
import { resolveDownloadCta, resolveSourceUrl } from "@/lib/release-cta";

describe("release-aware download CTA (SPEC-CLARIFY-2026-11-30-003 R3)", () => {
  const available = {
    status: "available",
    downloadUrl: "https://example.com/Clarify.dmg",
    githubUrl: "https://github.com/example/clarify",
  } as const;

  it("shows a non-interactive Coming soon label and no repository while the release is coming soon (R3.a)", () => {
    expect(
      resolveDownloadCta({ status: "coming-soon" }, "Download Clarify (.dmg)", "Coming soon"),
    ).toEqual({ kind: "coming-soon", label: "Coming soon" });
    expect(resolveSourceUrl({ status: "coming-soon" })).toBeNull();
  });

  it("links the download and the repository once the release is available (R3.c)", () => {
    expect(resolveDownloadCta(available, "Download Clarify (.dmg)", "Coming soon")).toEqual({
      kind: "link",
      href: "https://example.com/Clarify.dmg",
      label: "Download Clarify (.dmg)",
    });
    expect(resolveSourceUrl(available)).toBe("https://github.com/example/clarify");
  });

  it("names a download and an Offer in JSON-LD only for an available release", () => {
    const en = getProductConfig("en");
    const comingSoonNode = buildSoftwareApplicationNode(en, "https://clarify.example");
    expect(comingSoonNode).not.toHaveProperty("offers");
    expect(comingSoonNode).not.toHaveProperty("downloadUrl");

    const availableNode = buildSoftwareApplicationNode(
      { ...en, release: available },
      "https://clarify.example",
    );
    expect(availableNode.downloadUrl).toBe("https://example.com/Clarify.dmg");
    expect(availableNode.offers).toMatchObject({
      "@type": "Offer",
      url: "https://example.com/Clarify.dmg",
    });
  });
});
