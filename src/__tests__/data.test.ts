import { describe, expect, it } from "vitest";
import {
  getFeatureBySlug,
  getProductConfig,
  isValidLocale,
} from "@/data";
import { formatResultsCount } from "@/lib/format";
import * as schemaModule from "@/data/schema";
import { DEFAULT_LOCALE, FEATURE_SLUGS, type ProductConfig } from "@/data/schema";
import {
  assertClarifyTruthfulCopy,
  extractPageText,
  findTruthfulCopyViolations,
  validateBilingualConfigs,
} from "@/data/validate";

describe("Clarify bilingual product data, deep steps/specs/FAQs & truthful copy (R2)", () => {
  it("validates supported locales, default locale, and lookup fallbacks", () => {
    expect(DEFAULT_LOCALE).toBe("vi");
    expect(isValidLocale("vi")).toBe(true);
    expect(isValidLocale("en")).toBe(true);
    expect(isValidLocale("fr")).toBe(false);
    expect(isValidLocale("")).toBe(false);
    expect(getFeatureBySlug("vi", "unknown-slug")).toBeUndefined();
  });

  it("provides 10 modules with 4 steps, 4 specs, 4 safetyMatrix rows, and 6 FAQs in vi & en (R2.a)", () => {
    const vi = getProductConfig("vi");
    const en = getProductConfig("en");

    expect(() => validateBilingualConfigs(vi, en)).not.toThrow();
    expect(
      formatResultsCount(vi.labels.resultsCountTemplate, 4, 10),
    ).toBe("Hiển thị 4 / 10 phân hệ");
    expect(
      formatResultsCount(en.labels.resultsCountTemplate, 4, 10),
    ).toBe("Showing 4 of 10 modules");

    // Ensure 100% pure JSON serializability across Astro island boundaries (zero dropped functions)
    expect(JSON.parse(JSON.stringify(vi))).toEqual(vi);
    expect(JSON.parse(JSON.stringify(en))).toEqual(en);

    // Enforce the Switchboard Apple Clean Light #0071E3 single accent (SPEC-003 R1.a)
    expect((schemaModule as Record<string, unknown>).BRAND_ACCENT_HEX).toBe(
      "#0071E3",
    );
    // Features carry no unused scene kind or palette (WM11)
    for (const item of [...vi.features, ...en.features]) {
      expect(item).not.toHaveProperty("palette");
      expect(item).not.toHaveProperty("sceneKind");
    }
    for (const app of [...vi.ecosystem, ...en.ecosystem]) {
      expect(app.accentHex).toBe("#0071E3");
    }

    expect(vi.features).toHaveLength(10);
    expect(en.features).toHaveLength(10);
    expect(vi.safetyMatrix).toHaveLength(4);
    expect(en.safetyMatrix).toHaveLength(4);
    expect(vi.faqs).toHaveLength(6);
    expect(en.faqs).toHaveLength(6);
    expect(vi.ecosystem.map((p) => p.id)).toEqual([
      "switchboard",
      "nookbar",
      "pureshot",
    ]);
    expect(en.ecosystem.map((p) => p.id)).toEqual([
      "switchboard",
      "nookbar",
      "pureshot",
    ]);
    expect(vi.labels.architectureSectionSubtitle).toContain("18");
    expect(en.labels.architectureSectionSubtitle).toContain("18");
    expect(vi.faqs[1]!.answer).toContain("ClarifyHelper");
    expect(en.faqs[1]!.answer).toContain("ClarifyHelper");

    const viAppsJson = JSON.stringify(getFeatureBySlug("vi", "apps"));
    const enAppsJson = JSON.stringify(getFeatureBySlug("en", "apps"));
    expect(viAppsJson).toMatch(/14/);
    expect(enAppsJson).toMatch(/14/);
    expect(enAppsJson).toContain("NestedSelection");

    const viPerfJson = JSON.stringify(getFeatureBySlug("vi", "upkeep"));
    const enPerfJson = JSON.stringify(getFeatureBySlug("en", "upkeep"));
    expect(viPerfJson).toContain("launchctl");
    expect(enPerfJson).toContain("launchctl");
    expect(enPerfJson).toContain("Extensions");

    const viToolsJson = JSON.stringify(
      getFeatureBySlug("vi", "monitor-tools"),
    );
    const enToolsJson = JSON.stringify(
      getFeatureBySlug("en", "monitor-tools"),
    );
    expect(viToolsJson).toContain("AppIntents");
    expect(enToolsJson).toContain("AppIntents");
    expect(viToolsJson).toContain("3 vòng cung");
    expect(enToolsJson).toContain("concentric");

    // R6.a: Optical visual identity, in-window ActionCapsuleBar, dark-frosted managers & retired copy that echoed another app
    const enBlob = JSON.stringify(en);
    const viBlob = JSON.stringify(vi);
    expect(enBlob).not.toMatch(/3D glass trays|Aurora Scan orb|wave ring/i);
    expect(viBlob).not.toMatch(/vật phẩm 3D kính mờ|nút Aurora Scan|vòng sóng/i);
    expect(enBlob).toContain("ActionCapsuleBar");
    expect(viBlob).toContain("ActionCapsuleBar");
    expect(enBlob).toMatch(/optical aperture/i);
    expect(viBlob).toMatch(/thấu kính quang học/i);
    expect(enBlob).toMatch(/dark-frosted/i);
    expect(viBlob).toMatch(/kính tối/i);

    for (const slug of FEATURE_SLUGS) {
      const viFeature = getFeatureBySlug("vi", slug)!;
      const enFeature = getFeatureBySlug("en", slug)!;
      expect(viFeature.steps).toHaveLength(4);
      expect(enFeature.steps).toHaveLength(4);
      expect(viFeature.specs).toHaveLength(4);
      expect(enFeature.specs).toHaveLength(4);
      expect(viFeature.seoDescription.length).toBeGreaterThanOrEqual(50);
      expect(viFeature.seoDescription.length).toBeLessThanOrEqual(160);
      expect(enFeature.seoDescription.length).toBeGreaterThanOrEqual(50);
      expect(enFeature.seoDescription.length).toBeLessThanOrEqual(160);
    }
  });

  it("rejects structural mismatches and empty strings in validateBilingualConfigs (R2.b)", () => {
    const vi = getProductConfig("vi");
    const en = getProductConfig("en");

    expect(() =>
      validateBilingualConfigs({ ...vi, features: vi.features.slice(0, 9) }, en),
    ).toThrow(/features/i);

    expect(() =>
      validateBilingualConfigs(vi, { ...en, features: en.features.slice(0, 9) }),
    ).toThrow(/features/i);

    const firstVi = vi.features[0]!;
    const mutateViFeature = (patch: Partial<typeof firstVi>): ProductConfig => ({
      ...vi,
      features: [{ ...firstVi, ...patch }, ...vi.features.slice(1)],
    });

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ slug: "junk-sweep" }),
        en,
      ),
    ).toThrow(/slug/i);

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ category: "speed-storage" }),
        en,
      ),
    ).toThrow(/category/i);

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ tileLayout: "quick-modal" }),
        en,
      ),
    ).toThrow(/layout/i);

    expect(() =>
      validateBilingualConfigs(mutateViFeature({ title: "   " }), en),
    ).toThrow(/empty/i);

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ seoDescription: "too short" }),
        en,
      ),
    ).toThrow(/SEO description/i);

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ seoDescription: "x".repeat(165) }),
        en,
      ),
    ).toThrow(/SEO description/i);

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ highlights: firstVi.highlights.slice(0, 1) }),
        en,
      ),
    ).toThrow(/Highlights or metrics/i);

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ metrics: firstVi.metrics.slice(0, 1) }),
        en,
      ),
    ).toThrow(/Highlights or metrics/i);

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ steps: firstVi.steps.slice(0, 3) }),
        en,
      ),
    ).toThrow(/steps/i);

    expect(() =>
      validateBilingualConfigs(
        mutateViFeature({ specs: firstVi.specs.slice(0, 2) }),
        en,
      ),
    ).toThrow(/specs/i);

    expect(() =>
      validateBilingualConfigs(
        { ...vi, safetyMatrix: vi.safetyMatrix.slice(0, 2) },
        en,
      ),
    ).toThrow(/safetyMatrix/i);

    expect(() =>
      validateBilingualConfigs({ ...vi, faqs: vi.faqs.slice(0, 3) }, en),
    ).toThrow(/faqs/i);

    expect(() =>
      validateBilingualConfigs(
        { ...vi, ecosystem: vi.ecosystem.slice(0, 2) },
        en,
      ),
    ).toThrow(/ecosystem/i);

    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          ecosystem: [
            { ...vi.ecosystem[0]!, id: "different-id" },
            ...vi.ecosystem.slice(1),
          ],
        },
        en,
      ),
    ).toThrow(/ecosystem/i);

    // Reject non-#0071E3 ecosystem accents (SPEC-003 R1.b)
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          ecosystem: [
            { ...vi.ecosystem[0]!, accentHex: "#DF35E8" },
            ...vi.ecosystem.slice(1),
          ],
        },
        en,
      ),
    ).toThrow(/accentHex/i);
  });

  it("enforces truthful copy across features, labels, safetyMatrix, and FAQs (R2.b, INV2)", () => {
    const vi = getProductConfig("vi");
    const en = getProductConfig("en");
    expect(() => assertClarifyTruthfulCopy([vi, en])).not.toThrow();

    expect(() =>
      assertClarifyTruthfulCopy([
        {
          ...en,
          seoDescription: "Clarify enables auto-emptying Trash in the background.",
        },
      ]),
    ).toThrow(/Trash/i);

    expect(() =>
      assertClarifyTruthfulCopy([
        {
          ...en,
          seoDescription:
            "Clarify starts installing a background root helper daemon.",
        },
      ]),
    ).toThrow(/helper|daemon/i);

    expect(() =>
      assertClarifyTruthfulCopy([
        {
          ...vi,
          faqs: [
            {
              question: "Clarify chạy thế nào?",
              answer:
                "Clarify cài sẵn tiến trình nền đặc quyền chạy ngầm toàn thời gian.",
            },
            ...vi.faqs.slice(1),
          ],
        },
      ]),
    ).toThrow(/helper|daemon/i);

    expect(() =>
      assertClarifyTruthfulCopy([
        {
          ...en,
          release: {
            status: "available",
            downloadUrl: "https://apps.apple.com/app/clarify/id123456789",
            githubUrl: "https://github.com/example/clarify",
          },
        },
      ]),
    ).toThrow(/App Store/i);

    expect(() =>
      assertClarifyTruthfulCopy([
        {
          ...en,
          safetyMatrix: [
            {
              surface: "Telemetry",
              behavior: "Clarify uploads usage telemetry to cloud servers.",
              guarantee: "Cloud",
            },
            ...en.safetyMatrix.slice(1),
          ],
        },
      ]),
    ).toThrow(/telemetry/i);

    expect(() =>
      assertClarifyTruthfulCopy([
        {
          ...en,
          labels: {
            ...en.labels,
            safetyPillars: [
              {
                title: "Always-on antivirus",
                detail: "24/7 background malware shield monitoring every file.",
              },
            ],
          },
        },
      ]),
    ).toThrow(/antivirus|malware/i);
  });
});

describe("Truthful copy and Vietnamese UI labels after the agy review (SPEC-CLARIFY-2026-11-30-003 R1)", () => {
  const vi = getProductConfig("vi");
  const en = getProductConfig("en");
  const allText = (config: ProductConfig) => JSON.stringify(config);
  const featureOf = (config: ProductConfig, slug: string) =>
    config.features.find((item) => item.slug === slug)!;
  const featureText = (config: ProductConfig, slug: string) =>
    JSON.stringify(featureOf(config, slug));

  it("describes the Trash HUD as a home-folder tick list that closes after 25 seconds, never as automatic (R1.a)", () => {
    expect(featureOf(vi, "apps").seoDescription).not.toMatch(/tự\s+động/i);
    expect(featureText(vi, "apps")).toMatch(/ô đánh dấu/);
    expect(featureText(vi, "apps")).toMatch(/25 giây/);
    expect(featureText(vi, "apps")).toMatch(/thư mục cá nhân/);
    expect(featureText(en, "apps")).toMatch(/checkbox/i);
    expect(featureText(en, "apps")).toMatch(/25 seconds/);
    expect(featureText(en, "apps")).toMatch(/home folder/i);
  });

  it("states the 20 MB fallback of Large Unopened next to the 50 MB one-year rule (R1.b)", () => {
    for (const config of [vi, en]) {
      const fileReview = featureOf(config, "file-review");
      const criteria = fileReview.specs[1]!.value;
      expect(criteria).toMatch(/50 MB/);
      expect(criteria).toMatch(/20 MB/);
      expect(fileReview.steps[0]!.detail).toMatch(/20 MB/);
    }
  });

  it("drops 100% local, zero-daemon and on-demand claims and names the network update checks (R1.c)", () => {
    for (const config of [vi, en]) {
      const text = allText(config);
      for (const banned of [
        /100\s*%\s*local/i,
        /100\s*%\s*cục bộ/i,
        /zero data leaves/i,
        /zero 24\/7 daemons/i,
        /single native process/i,
      ]) {
        expect(text).not.toMatch(banned);
      }
      // The helper copy promises no lifetime: no "on-demand helper" (Storage Map may still load folders on demand)
      const helperText = JSON.stringify([
        config.labels.safetyPillars,
        config.labels.helperCardDetail,
        config.safetyMatrix,
        config.faqs,
      ]);
      expect(helperText).not.toMatch(/on[-\s]demand|theo nhu cầu|stays loaded|until restart/i);
    }
    expect(en.labels.footerNote).toMatch(/Mac App Store/);
    expect(en.labels.footerNote).toMatch(/update feed/i);
    expect(vi.labels.footerNote).toMatch(/Mac App Store/);
    expect(vi.labels.footerNote).toMatch(/nguồn cập nhật/i);
  });

  it("describes the Cloud Files limits and only the five real Shortcuts (R1.d)", () => {
    expect(featureText(en, "cloud-files")).toMatch(/4,000/);
    expect(featureText(vi, "cloud-files")).toMatch(/4\.000/);
    for (const config of [vi, en]) {
      const cloud = featureText(config, "cloud-files");
      expect(cloud).toMatch(/50 KB/);
      expect(cloud).not.toMatch(/resident SSD footprint|resident disk allocation|phân bổ thực tế/i);
      const tools = featureText(config, "monitor-tools");
      expect(tools).not.toMatch(/free disk space|dung lượng trống|3[.,]8 ms/i);
    }
    expect(featureText(en, "monitor-tools")).toMatch(/count startup items/i);
    expect(featureText(vi, "monitor-tools")).toMatch(/đếm mục khởi động/i);
  });

  it("uses the app's Vietnamese labels for Settings paths and buttons (R1.e)", () => {
    const faqText = JSON.stringify(vi.faqs);
    expect(faqText).toContain("Cài đặt › Quyền");
    expect(faqText).toContain("Cài đặt › Chung › Ngôn ngữ");
    expect(allText(vi)).not.toMatch(/Settings ›/);
    const checkup = featureOf(vi, "checkup");
    expect(checkup.steps[0]!.detail).toMatch(/Bấm Quét/);
    expect(checkup.steps[3]!.detail).toMatch(/Bấm Chạy/);
    // Checkup runs its five steps one after another, never at the same time
    expect(JSON.stringify(checkup)).not.toMatch(/đồng thời/);
    expect(featureOf(vi, "apps").steps[2]!.title).toMatch(/Ứng dụng mặc định/);
    expect(featureOf(vi, "file-review").title).toMatch(/Rà soát tệp/);
  });

  it("names Checkup's File Review pillar, never app leftovers, which only the Apps Leftovers tab finds", () => {
    expect(featureOf(en, "checkup").seoDescription).toMatch(/File Review/);
    expect(featureOf(vi, "checkup").seoDescription).toMatch(/tệp cần xem lại/i);
    expect(featureText(vi, "checkup")).not.toMatch(/tệp sót lại|phần dư|tệp dư/);
  });

  it("explains root tasks: one admin prompt per task, ClarifyHelper only on signed builds and admin accounts (R1.f)", () => {
    const enAnswer = en.faqs[1]!.answer;
    const viAnswer = vi.faqs[1]!.answer;
    expect(enAnswer).toMatch(/once per task/i);
    expect(enAnswer).toMatch(/administrator account/i);
    expect(enAnswer).toMatch(/signed build/i);
    expect(viAnswer).toMatch(/một lần cho mỗi lượt/i);
    expect(viAnswer).toMatch(/tài khoản quản trị/);
    expect(viAnswer).toMatch(/bản có chữ ký/);
    for (const config of [vi, en]) {
      expect(allText(config)).not.toMatch(/zero extra password prompts|không cần nhập lại mật khẩu/i);
      expect(config.labels.helperCardDetail).toMatch(/launchd/);
      expect(config.labels.trustBadges).toHaveLength(4);
    }
  });
});

describe("Truthful copy guard over data and page text (SPEC-CLARIFY-2026-11-30-003 R2)", () => {
  const en = getProductConfig("en");
  const vi = getProductConfig("vi");

  it.each([
    "Clarify securely shreds files beyond recovery.",
    "Clarify empties the Trash automatically.",
    "Clarify tự động dọn sạch Thùng rác.",
    "Clarify collects anonymous usage analytics.",
    "Runs 100% locally on your Mac.",
    "Clarify dọn phần dư tự động khi kéo vào Thùng rác.",
    "Clarify dọn tệp sót lại tự động khi kéo vào Thùng rác.",
    "Clarify scans your Mac for vulnerabilities.",
    "Clarify quét lỗ hổng bảo mật.",
    "Clarify runs a 24/7 background daemon.",
    "No setup needed, Clarify empties the Trash automatically.",
    "Không cần cài thêm gì, Clarify tự động dọn sạch Thùng rác.",
  ])("rejects %s (R2.a)", (sentence) => {
    expect(findTruthfulCopyViolations(sentence)).not.toHaveLength(0);
    expect(() =>
      assertClarifyTruthfulCopy([{ ...en, seoDescription: sentence }]),
    ).toThrow(/Truthful copy violation/);
  });

  it.each([
    "Clarify installs a privileged helper that launchd starts on first use.",
    "Clarify never ticks or empties the Trash automatically; shared system apps stay untouched.",
    "Trash-first removals, never silent permanent wipes",
    "Clarify never runs a 24/7 background scanner.",
    "Clarify có tự động xoá vĩnh viễn tệp hoặc dọn rỗng Thùng rác không?",
    "Does Clarify permanently delete files or empty the Trash on its own?",
    "Đưa vào Thùng rác, không xoá vĩnh viễn âm thầm",
  ])("allows %s (R2.b)", (sentence) => {
    expect(findTruthfulCopyViolations(sentence)).toEqual([]);
  });

  it("reports the rule reason and the clause for each violation", () => {
    const [violation] = findTruthfulCopyViolations(
      "Fast and native. Clarify empties the Trash automatically.",
    );
    expect(violation?.reason).toMatch(/Trash/);
    expect(violation?.excerpt).toContain("empties the Trash automatically");
  });

  it("rejects bilingual parity gaps in safety pillars, trust badges and highlights (R2.d)", () => {
    expect(() =>
      validateBilingualConfigs(vi, {
        ...en,
        labels: {
          ...en.labels,
          safetyPillars: [...en.labels.safetyPillars, en.labels.safetyPillars[0]!],
        },
      }),
    ).toThrow(/safetyPillars/);
    expect(() =>
      validateBilingualConfigs(
        {
          ...vi,
          features: vi.features.map((item, index) =>
            index === 0
              ? {
                  ...item,
                  highlights: item.highlights.map((bullet, bulletIndex) =>
                    bulletIndex === 0 ? { ...bullet, detail: " " } : bullet,
                  ),
                }
              : item,
          ),
        },
        en,
      ),
    ).toThrow(/Empty string/);
    expect(() =>
      validateBilingualConfigs(vi, {
        ...en,
        labels: { ...en.labels, helperCardDetail: "" },
      }),
    ).toThrow(/helperCardDetail/);
  });
});

describe("Release flag for the download CTA (SPEC-CLARIFY-2026-11-30-003 R3)", () => {
  const vi = getProductConfig("vi");
  const en = getProductConfig("en");
  const available = {
    status: "available",
    downloadUrl: "https://example.com/Clarify.dmg",
    githubUrl: "https://github.com/example/clarify",
  } as const;

  it("ships with the release flag off and a Coming soon label in both locales (R3.a)", () => {
    expect(vi.release.status).toBe("coming-soon");
    expect(en.release.status).toBe("coming-soon");
    expect(en.labels.comingSoonLabel).toBe("Coming soon");
    expect(vi.labels.comingSoonLabel).toBe("Sắp ra mắt");
    expect(JSON.stringify([vi, en])).not.toMatch(/releases\/latest|lucasvu1302\/clarify/);
  });

  it("rejects an available release without an https URL, or vi and en out of step (R3.b)", () => {
    const emptyUrl = { ...available, downloadUrl: "" };
    expect(() =>
      validateBilingualConfigs({ ...vi, release: emptyUrl }, { ...en, release: emptyUrl }),
    ).toThrow(/release/);
    const plainHttp = { ...available, downloadUrl: "http://example.com/Clarify.dmg" };
    expect(() =>
      validateBilingualConfigs({ ...vi, release: plainHttp }, { ...en, release: plainHttp }),
    ).toThrow(/https/);
    expect(() => validateBilingualConfigs({ ...vi, release: available }, en)).toThrow(
      /release/,
    );
  });
});

describe("Review notes on the copy guard, release copy and helper lifetime (SPEC-CLARIFY-2026-11-30-003 T12)", () => {
  const vi = getProductConfig("vi");
  const en = getProductConfig("en");

  it("treats a whole sentence ending in ? as a question, even when a comma splits it (F1a)", () => {
    expect(
      findTruthfulCopyViolations("Clarify có tự động xoá vĩnh viễn tệp, hoặc dọn rỗng Thùng rác không?"),
    ).toEqual([]);
  });

  it("reads inline markup as running text, so emphasis neither hides nor fakes a claim (F1b)", () => {
    expect(
      findTruthfulCopyViolations(extractPageText("<p>Clarify <em>automatically</em> empties the Trash.</p>")),
    ).not.toHaveLength(0);
    expect(
      findTruthfulCopyViolations(
        extractPageText("<p>Clarify <strong>never</strong> empties the Trash automatically.</p>"),
      ),
    ).toEqual([]);
    expect(extractPageText("<h2>Title</h2><p>Body &amp; more</p>")).toContain("Title\n");
  });

  it("does not read 'không gian', 'không dây' or 'không khí' as a negation (F1c)", () => {
    expect(
      findTruthfulCopyViolations("Giải phóng không gian và tự động dọn sạch Thùng rác."),
    ).not.toHaveLength(0);
    expect(findTruthfulCopyViolations("Clarify không tự động dọn sạch Thùng rác.")).toEqual([]);
  });

  it("rejects coming-soon copy once the release is available, and accepts release-ready copy (F6)", () => {
    const available = {
      status: "available",
      downloadUrl: "https://example.com/Clarify.dmg",
      githubUrl: "https://github.com/example/clarify",
    } as const;
    expect(() =>
      validateBilingualConfigs({ ...vi, release: available }, { ...en, release: available }),
    ).toThrow(/coming-soon copy/);
    const ready = (config: ProductConfig): ProductConfig => ({
      ...config,
      release: available,
      labels: {
        ...config.labels,
        macRequirement: config.locale === "vi" ? "Yêu cầu macOS 26.0 trở lên" : "Requires macOS 26.0 or later",
        bottomCtaSubtitle:
          config.locale === "vi" ? "Bản dựng cho macOS 26 Tahoe." : "The universal macOS 26 Tahoe build.",
      },
    });
    expect(() => validateBilingualConfigs(ready(vi), ready(en))).not.toThrow();
  });

  it("keeps the helper copy free of lifetime claims until the app ships an idle exit (F9)", () => {
    for (const config of [en, vi]) {
      for (const text of [
        config.labels.helperCardDetail,
        config.labels.safetyPillars[1]!.detail,
        config.faqs[1]!.answer,
      ]) {
        expect(text).toMatch(/launchd/);
        expect(text).not.toMatch(
          /quits? (?:again )?when idle|idle exit|stays loaded|until restart|tự thoát|chạy mãi|\b\d+\s*(?:s|sec|seconds|giây)\b/i,
        );
      }
    }
  });
});

describe("Validation paths Vitest 4 counts as branches (SPEC-CLARIFY-2026-12-01-005 R2)", () => {
  const vi = getProductConfig("vi");
  const en = getProductConfig("en");
  const ready = (config: ProductConfig, downloadUrl: string): ProductConfig => ({
    ...config,
    release: { status: "available", downloadUrl, githubUrl: "https://github.com/example/clarify" },
    labels: {
      ...config.labels,
      macRequirement: config.locale === "vi" ? "Yêu cầu macOS 26.0 trở lên" : "Requires macOS 26.0 or later",
      bottomCtaSubtitle:
        config.locale === "vi" ? "Bản dựng cho macOS 26 Tahoe." : "The universal macOS 26 Tahoe build.",
    },
  });

  it("rejects vi and en releases that are each valid but differ", () => {
    const url = "https://example.com/Clarify.dmg";
    expect(() => validateBilingualConfigs(ready(vi, url), ready(en, url))).not.toThrow();
    expect(() =>
      validateBilingualConfigs(ready(vi, url), ready(en, "https://example.com/Clarify-1.0.1.dmg")),
    ).toThrow("vi and en must share the same release state and URLs");
  });

  it("reads only text in a config: a null value neither breaks nor hides the copy guard", () => {
    const withNull = { ...en, releaseNote: null } as unknown as ProductConfig;
    expect(() => assertClarifyTruthfulCopy([withNull])).not.toThrow();
    expect(() =>
      assertClarifyTruthfulCopy([{ ...withNull, seoDescription: "Clarify empties the Trash automatically." }]),
    ).toThrow(/Truthful copy violation/);
  });
});
