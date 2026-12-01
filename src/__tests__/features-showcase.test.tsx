import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FaqAccordionIsland } from "@/components/features/FaqAccordionIsland";
import { FeaturesBentoIsland } from "@/components/features/FeaturesBentoIsland";
import { HomeStageExplorerIsland } from "@/components/features/HomeStageExplorerIsland";
import { ShowcasePlayer } from "@/components/features/ShowcasePlayer";
import { FeatureIcon } from "@/components/ui/FeatureIcon";
import { getProductConfig } from "@/data";
import { FEATURE_SLUGS } from "@/data/schema";
import { getOpticalGem, OPTICAL_GEM_THEMES } from "@/lib/optical-gems";
import { shouldAutoPlayShowcase } from "@/lib/autoplay";

const FORBIDDEN_LEGACY_RE =
  /class="dark"|fuchsia-|#070412|#070312|#080314|#090048|#090418|#120b24|#df35e8|#8c28ff|#8a25a8|#6e3aff|#9d7bff|#9c6ade|#c678ff|#ff42b5|#ff6bf5|#6dff73|rgb\(7,\s*4,\s*18\)|rgb\(7,\s*3,\s*18\)|rgb\(8,\s*3,\s*20\)|rgb\(9,\s*0,\s*72\)|rgb\(9,\s*4,\s*24\)|rgb\(18,\s*11,\s*36\)|rgb\(223,\s*53,\s*232\)|rgb\(140,\s*40,\s*255\)|rgb\(138,\s*37,\s*168\)|rgb\(110,\s*58,\s*255\)|rgb\(157,\s*123,\s*255\)|rgb\(156,\s*106,\s*222\)|rgb\(198,\s*120,\s*255\)|rgb\(255,\s*66,\s*181\)|rgb\(255,\s*107,\s*245\)|rgb\(109,\s*255,\s*115\)/i;

describe("Clarify UI islands: Bento, ShowcasePlayer Play/Pause, FAQ Accordion & Icons (R1.b, R3, R4)", () => {
  it("enforces Apple Clean Light CSS tokens & monochrome macos-squircle FeatureIcon badges (SPEC-003 R2.a)", () => {
    const globalCss = fs.readFileSync(
      path.resolve(__dirname, "../styles/global.css"),
      "utf8",
    );
    expect(globalCss).toContain("color-scheme: light;");
    expect(globalCss).toContain("scroll-padding-top:");
    expect(globalCss).toContain("border: 1px solid transparent;");
    expect(globalCss).toContain("@keyframes clarify-aura-drift");
    expect(globalCss).not.toContain("clarify-btn-sheen");
    expect(globalCss).not.toContain("clarify-live-ping");
    expect(globalCss).toContain("cubic-bezier(0.16, 1, 0.3, 1)");
    expect(globalCss).toContain("@keyframes clarify-panel-swap");
    expect(globalCss).toContain("@keyframes clarify-modal-in");
    expect(globalCss).toContain(".clarify-bento-card::before");
    expect(globalCss).toContain("html.clarify-motion-ready [data-reveal]");
    expect(globalCss).toContain("prefers-reduced-motion: reduce");
    expect(globalCss.toLowerCase()).toContain("#f5f5f7");
    expect(globalCss.toLowerCase()).toContain("#0071e3");
    expect(globalCss).not.toMatch(FORBIDDEN_LEGACY_RE);

    // R1: Unified Obsidian #0D1117 dark window surface + 10 distinct jewel accents
    const gemBgSet = new Set(
      FEATURE_SLUGS.map((slug) => OPTICAL_GEM_THEMES[slug].backgroundHex),
    );
    const gemPrimarySet = new Set(
      FEATURE_SLUGS.map((slug) => OPTICAL_GEM_THEMES[slug].primaryHex),
    );
    expect(gemBgSet).toEqual(new Set(["#0D1117"]));
    expect(gemPrimarySet.size).toBe(10);
    expect(getOpticalGem("checkup").backgroundHex).toBe("#0D1117");
    expect(getOpticalGem("junk-sweep").primaryHex).toBe("#10B981");
    expect(getOpticalGem("unknown-slug")).toEqual(OPTICAL_GEM_THEMES["checkup"]);
    expect(getOpticalGem()).toEqual(OPTICAL_GEM_THEMES["checkup"]);
    expect(JSON.stringify(OPTICAL_GEM_THEMES)).not.toMatch(FORBIDDEN_LEGACY_RE);
    expect(JSON.stringify(OPTICAL_GEM_THEMES)).not.toMatch(
      /#260714|#241004|#041F1A|#13092E|#4A0D24|#B81D4E/i,
    );

    // R2.a: Brand SVG includes anodized optical bezel ticks
    const brandSvg = fs.readFileSync(
      path.resolve(__dirname, "../../public/icon.svg"),
      "utf8",
    );
    expect(brandSvg).toContain("data-optical-bezel");
    expect(brandSvg).not.toMatch(FORBIDDEN_LEGACY_RE);

    const names = [
      "sparkles",
      "trash-2",
      "shield-check",
      "gauge",
      "orbit",
      "layout-grid",
      "layers",
      "cloud",
      "activity",
      "compass",
      "unknown-fallback",
    ];
    for (const name of names) {
      const { container, unmount } = render(
        <FeatureIcon name={name} size="sm" />,
      );
      const badge = container.querySelector(
        '[data-icon-badge="macos-squircle"][data-monochrome-badge="apple-ink"]',
      );
      expect(badge).not.toBeNull();
      expect(badge?.className).toContain("group-hover:scale-105");
      const expectedGlyph = name === "unknown-fallback" ? "compass" : name;
      expect(
        container.querySelector(`[data-optical-glyph="${expectedGlyph}"]`),
      ).not.toBeNull();
      expect(container.querySelector("[data-optical-gem-dot]")).toBeNull();
      expect(container.innerHTML).not.toMatch(FORBIDDEN_LEGACY_RE);
      unmount();
    }
    const { container: lgContainer, unmount: unmountLg } = render(
      <FeatureIcon name="sparkles" size="lg" gemColor="#22C78E" />,
    );
    expect(
      lgContainer.querySelector('[data-icon-badge="macos-squircle"]'),
    ).not.toBeNull();
    expect(lgContainer.querySelector("[data-optical-gem-dot]")).not.toBeNull();
    unmountLg();

    const { container } = render(<FeatureIcon name="sparkles" />);
    expect(
      container.querySelector('[data-icon-badge="macos-squircle"]'),
    ).not.toBeNull();
  });

  it("evaluates shouldAutoPlayShowcase from viewport and reduced-motion state", () => {
    expect(shouldAutoPlayShowcase({ inView: true, reducedMotion: false })).toBe(
      true,
    );
    expect(shouldAutoPlayShowcase({ inView: false, reducedMotion: false })).toBe(
      false,
    );
    expect(shouldAutoPlayShowcase({ inView: true, reducedMotion: true })).toBe(
      false,
    );
  });

  it("supports Play/Pause via HTMLVideoElement, IntersectionObserver, and manual override under prefers-reduced-motion (R2.a, R2.b)", async () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});

    let mediaChangeHandler: ((e: MediaQueryListEvent) => void) | null = null;
    let observerCallback:
      | ((entries: Array<{ isIntersecting: boolean }>) => void)
      | null = null;

    const originalMatchMedia = window.matchMedia;
    const originalIO = globalThis.IntersectionObserver;

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: (_evt: string, cb: (e: MediaQueryListEvent) => void) => {
        mediaChangeHandler = cb;
      },
      removeEventListener: vi.fn(),
    }));

    globalThis.IntersectionObserver = class {
      constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
        observerCallback = cb;
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;

    try {
      const heroView = render(
        <ShowcasePlayer
          variant="hero"
          locale="vi"
          title="Clarify · Checkup"
        />,
      );

      await waitFor(() => {
        expect(playSpy).toHaveBeenCalled();
      });
      const heroVideo = heroView.container.querySelector(
        'video[data-showcase-video="hero"]',
      );
      expect(heroVideo).not.toBeNull();
      expect(heroVideo).toHaveAttribute("src", "/videos/vi/hero.mp4");
      expect(
        heroView.container.querySelector('img[data-showcase-poster="hero"]'),
      ).toHaveAttribute("src", "/videos/vi/hero-poster.png");

      const pauseBtn = screen.getByRole("button", {
        name: "Tạm dừng hoạt cảnh",
      });
      expect(pauseBtn).not.toHaveAttribute("aria-pressed");
      pauseSpy.mockClear();
      fireEvent.click(pauseBtn);
      expect(pauseSpy).toHaveBeenCalledTimes(1);
      // Video remains mounted holding its current frame while paused (R2.a)
      expect(
        heroView.container.querySelector('video[data-showcase-video="hero"]'),
      ).toBeInTheDocument();

      const playBtn = screen.getByRole("button", { name: "Phát hoạt cảnh" });
      expect(playBtn).not.toHaveAttribute("aria-pressed");
      playSpy.mockClear();
      fireEvent.click(playBtn);
      expect(playSpy).toHaveBeenCalledTimes(1);
      expect(
        screen.getByRole("button", { name: "Tạm dừng hoạt cảnh" }),
      ).not.toHaveAttribute("aria-pressed");

      // Scrolling off-screen pauses playback while keeping <video> mounted
      pauseSpy.mockClear();
      act(() => {
        observerCallback?.([{ isIntersecting: false }]);
      });
      expect(pauseSpy).toHaveBeenCalledTimes(1);
      expect(
        heroView.container.querySelector('video[data-showcase-video="hero"]'),
      ).toBeInTheDocument();

      act(() => {
        mediaChangeHandler?.({ matches: true } as MediaQueryListEvent);
      });
      // Reduce Motion turning on stops playback and the control offers Play again (WR6)
      expect(screen.getByRole("button", { name: "Phát hoạt cảnh" })).toBeInTheDocument();
      heroView.unmount();

      // Feature variant starts out of view (paused on poster), then plays on IntersectionObserver entry
      playSpy.mockClear();
      const featureView = render(
        <ShowcasePlayer
          variant="feature"
          locale="en"
          featureSlug="storage-map"
          title="Storage Map"
        />,
      );
      expect(playSpy).not.toHaveBeenCalled();
      expect(
        featureView.container.querySelector('img[data-showcase-poster="storage-map"]'),
      ).toHaveAttribute("src", "/videos/en/storage-map-poster.png");
      // Out of view the video has no source yet: nothing downloads until the player nears the viewport
      expect(
        featureView.container.querySelector('video[data-showcase-video="storage-map"]'),
      ).not.toHaveAttribute("src");

      act(() => {
        observerCallback?.([]);
        observerCallback?.([{ isIntersecting: true }]);
      });
      await waitFor(() => {
        expect(playSpy).toHaveBeenCalledTimes(1);
      });
      featureView.unmount();

      // Fallback when IntersectionObserver is undefined
      // @ts-expect-error simulating legacy environment without IntersectionObserver
      globalThis.IntersectionObserver = undefined;
      const noIoView = render(
        <ShowcasePlayer
          variant="feature"
          locale="en"
          featureSlug="security"
          title="Security"
        />,
      );
      expect(
        noIoView.container.querySelector(
          'video[data-showcase-video="security"]',
        ),
      ).not.toBeNull();
      noIoView.unmount();
      globalThis.IntersectionObserver = originalIO;

      // Reduced motion active on initial load -> stays paused on poster until user clicks Play override (R2.b)
      playSpy.mockClear();
      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));

      render(
        <ShowcasePlayer
          variant="hero"
          locale="en"
          title="Clarify · Hero EN"
        />,
      );
      expect(playSpy).not.toHaveBeenCalled();
      const manualPlayBtn = screen.getByRole("button", {
        name: "Play showcase",
      });
      expect(manualPlayBtn).not.toHaveAttribute("aria-pressed");
      fireEvent.click(manualPlayBtn);
      await waitFor(() => {
        expect(playSpy).toHaveBeenCalledTimes(1);
      });
      expect(
        screen.getByRole("button", { name: "Pause showcase" }),
      ).not.toHaveAttribute("aria-pressed");
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      window.matchMedia = originalMatchMedia;
      globalThis.IntersectionObserver = originalIO;
    }
  });

  it("filters Bento cards with balanced row spans, traps modal focus, and restores focus on close", () => {
    const enConfig = getProductConfig("en");
    const enView = render(<FeaturesBentoIsland config={enConfig} />);
    expect(
      screen.getByRole("group", { name: "Feature categories" }),
    ).toBeInTheDocument();
    expect(enView.container.innerHTML).not.toContain("min-w-[260px]");
    expect(
      enView.container.querySelectorAll("[data-optical-gem-dot]"),
    ).toHaveLength(10);
    expect(enView.container.innerHTML).not.toMatch(FORBIDDEN_LEGACY_RE);
    enView.unmount();

    const viConfig = JSON.parse(
      JSON.stringify(getProductConfig("vi")),
    ) as ReturnType<typeof getProductConfig>;
    const bentoView = render(<FeaturesBentoIsland config={viConfig} />);
    expect(bentoView.container.innerHTML).toContain("clarify-card-enter");
    expect(bentoView.container.innerHTML).not.toMatch(FORBIDDEN_LEGACY_RE);

    expect(
      screen.getByRole("group", { name: "Nhóm phân hệ" }),
    ).toBeInTheDocument();
    const allFilterBtn = screen.getByRole("button", {
      name: viConfig.labels.categoryLabels.all,
    });
    const secFilterBtn = screen.getByRole("button", {
      name: viConfig.labels.categoryLabels["security-privacy"],
    });
    expect(allFilterBtn).toHaveAttribute("aria-pressed", "true");
    expect(secFilterBtn).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Hiển thị 10 / 10 phân hệ")).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(
      viConfig.labels.searchPlaceholder,
    );
    fireEvent.change(searchInput, { target: { value: "khong-ton-tai-xyz" } });
    expect(screen.getByText(viConfig.labels.emptySearchTitle)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: viConfig.labels.resetFiltersLabel }),
    );
    expect(screen.getByText("Hiển thị 10 / 10 phân hệ")).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "bản đồ" } });
    expect(
      screen.getByRole("heading", { name: "Bản đồ dung lượng" }),
    ).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "" } });
    // Exercise 1, 2, and 3 card counts in resolveBentoColSpan & verify aria-pressed transitions
    fireEvent.click(secFilterBtn);
    expect(secFilterBtn).toHaveAttribute("aria-pressed", "true");
    expect(allFilterBtn).toHaveAttribute("aria-pressed", "false");
    expect(bentoView.container.innerHTML).not.toMatch(FORBIDDEN_LEGACY_RE);
    expect(screen.getByText("Hiển thị 1 / 10 phân hệ")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: viConfig.labels.categoryLabels.all,
      }),
    );
    fireEvent.change(searchInput, { target: { value: "trash" } });
    // Junk Sweep, Security and Apps name their Trash-first removals in English terms (Trash-First, Stage-to-Trash)
    expect(screen.getByText("Hiển thị 3 / 10 phân hệ")).toBeInTheDocument();
    // Two matches use the half-width row span
    fireEvent.change(searchInput, { target: { value: "xcode" } });
    expect(screen.getByText("Hiển thị 2 / 10 phân hệ")).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.click(
      screen.getByRole("button", {
        name: viConfig.labels.categoryLabels["apps-companion"],
      }),
    );
    expect(screen.getByText("Hiển thị 3 / 10 phân hệ")).toBeInTheDocument();

    const previewBtns = screen.getAllByRole("button", {
      name: new RegExp(viConfig.labels.quickPreviewLabel, "i"),
    });
    const triggerBtn = previewBtns[0]!;
    triggerBtn.focus();
    fireEvent.click(triggerBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog.className).toContain("clarify-backdrop-in");
    expect(dialog.innerHTML).toContain("clarify-modal-in");
    expect(dialog.querySelector("[data-optical-gem-dot]")).not.toBeNull();
    expect(dialog.innerHTML).toContain("md:grid-cols-3");
    expect(dialog.innerHTML).toContain("max-w-[480px]");
    expect(dialog.innerHTML).not.toMatch(FORBIDDEN_LEGACY_RE);
    const closeBtn = screen.getByRole("button", {
      name: viConfig.labels.closeModalLabel,
    });
    expect(closeBtn.className).toContain("focus:outline-none");
    expect(document.activeElement).toBe(closeBtn);

    // Focus trap: Shift+Tab on first element wraps to last link; Tab on last wraps to first
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(document.activeElement?.tagName).toBe("A");
    fireEvent.keyDown(window, { key: "Tab", shiftKey: false });
    expect(document.activeElement).toBe(closeBtn);

    // Tab while focused on middle element (neither first with Shift nor last without Shift)
    fireEvent.keyDown(window, { key: "Tab", shiftKey: false });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Inner dialog click does not close; non-Escape key does not close; Escape closes & restores focus
    fireEvent.click(screen.getByRole("heading", { level: 3 }));
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(triggerBtn);

    // Re-open and close via backdrop click, then re-open and close via explicit Close button
    fireEvent.click(triggerBtn);
    fireEvent.pointerDown(screen.getByRole("dialog"));
    fireEvent.click(screen.getByRole("dialog"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(triggerBtn);
    fireEvent.click(
      screen.getByRole("button", { name: viConfig.labels.closeModalLabel }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Open 2-highlight module modal (menu-bar-companion) to verify sm:grid-cols-2 layout
    fireEvent.click(previewBtns[1]!);
    expect(screen.getByRole("dialog").innerHTML).toContain("sm:grid-cols-2");
    fireEvent.click(
      screen.getByRole("button", { name: viConfig.labels.closeModalLabel }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders FaqAccordionIsland as native details/summary items and returns null when empty (R3.a, R3.b)", () => {
    const empty = render(
      <FaqAccordionIsland title="FAQ" subtitle="Sub" items={[]} />,
    );
    expect(empty.container.firstChild).toBeNull();
    empty.unmount();

    const viConfig = getProductConfig("vi");
    const { container } = render(
      <FaqAccordionIsland
        title={viConfig.labels.faqSectionTitle}
        subtitle={viConfig.labels.faqSectionSubtitle}
        items={viConfig.faqs}
      />,
    );

    const items = container.querySelectorAll("details[data-faq-item]");
    expect(items).toHaveLength(viConfig.faqs.length);
    const first = items[0] as HTMLDetailsElement;
    expect(first.querySelector("summary")).toHaveTextContent(viConfig.faqs[0]!.question);
    const panel = first.querySelector(".clarify-faq-panel")!;
    expect(panel).toHaveTextContent(viConfig.faqs[0]!.answer);
    expect(panel).not.toHaveAttribute("hidden");
    expect(first.open).toBe(false);
    first.open = true;
    expect(first).toHaveAttribute("open");
    expect(container.innerHTML).not.toMatch(FORBIDDEN_LEGACY_RE);
  });

  it("switches all 10 modules interactively in HomeStageExplorerIsland and returns null when empty (R3.a, R3.b)", async () => {
    const viConfig = getProductConfig("vi");
    const enConfig = getProductConfig("en");

    const emptyView = render(
      <HomeStageExplorerIsland
        locale="vi"
        features={[]}
        labels={{
          openDetailLabel: viConfig.labels.openDetailLabel,
          playShowcaseLabel: viConfig.labels.playShowcaseLabel,
          pauseShowcaseLabel: viConfig.labels.pauseShowcaseLabel,
        }}
        downloadCta={{ kind: "coming-soon", label: viConfig.labels.comingSoonLabel }}
      />,
    );
    expect(emptyView.container.firstChild).toBeNull();
    emptyView.unmount();

    const enStage = render(
      <HomeStageExplorerIsland
        locale="en"
        features={enConfig.features}
        labels={{
          openDetailLabel: enConfig.labels.openDetailLabel,
          playShowcaseLabel: enConfig.labels.playShowcaseLabel,
          pauseShowcaseLabel: enConfig.labels.pauseShowcaseLabel,
        }}
        downloadCta={{ kind: "link", href: "https://example.com/Clarify.dmg", label: enConfig.labels.primaryCta }}
      />,
    );
    expect(
      screen.getByRole("group", { name: "Select module to explore" }),
    ).toBeInTheDocument();
    expect(enStage.container.innerHTML).not.toMatch(FORBIDDEN_LEGACY_RE);
    const enCta = enStage.container.querySelector('a[data-download-cta="link"]');
    expect(enCta).toHaveAttribute("href", "https://example.com/Clarify.dmg");
    expect(enCta).toHaveTextContent(enConfig.labels.primaryCta);
    enStage.unmount();

    const viStage = render(
      <HomeStageExplorerIsland
        locale="vi"
        features={viConfig.features}
        labels={{
          openDetailLabel: viConfig.labels.openDetailLabel,
          playShowcaseLabel: viConfig.labels.playShowcaseLabel,
          pauseShowcaseLabel: viConfig.labels.pauseShowcaseLabel,
        }}
        downloadCta={{ kind: "coming-soon", label: viConfig.labels.comingSoonLabel }}
      />,
    );

    const viCta = viStage.container.querySelector('[data-download-cta="coming-soon"]');
    expect(viCta).toHaveAttribute("aria-disabled", "true");
    expect(viCta).toHaveTextContent(viConfig.labels.comingSoonLabel);
    expect(viStage.container.querySelector("a[data-download-cta]")).toBeNull();
    const tabs = viStage.container.querySelectorAll("[data-stage-tab]");
    expect(tabs).toHaveLength(10);
    expect(tabs[0]).toHaveAttribute("aria-pressed", "true");
    expect(
      viStage.container.querySelector("[data-stage-counter]")?.textContent,
    ).toBe("1 / 10");
    expect(
      viStage.container.querySelector("[data-stage-rail-fade]"),
    ).not.toBeNull();
    expect(viStage.container.innerHTML).toContain("lg:grid-cols-5");
    expect(viStage.container.innerHTML).not.toContain(
      "justify-between gap-4 lg:col-span-7",
    );
    expect(
      viStage.container.querySelector('[data-stage-gem-glow="checkup"]'),
    ).not.toBeNull();
    expect(viStage.container.innerHTML).toContain("clarify-panel-swap");
    expect(
      viStage.container.querySelector("[data-stage-detail-link]"),
    ).toHaveAttribute("href", "/vi/features/checkup");

    const initialPlayerEl = viStage.container.querySelector(
      'video[data-showcase-video="checkup"]',
    )!;
    expect(initialPlayerEl).not.toBeNull();
    expect(initialPlayerEl).toHaveAttribute(
      "src",
      "/videos/vi/checkup.mp4",
    );
    expect(
      viStage.container.querySelector('img[data-showcase-poster="checkup"]'),
    ).toHaveAttribute("src", "/videos/vi/checkup-poster.png");
    const initialInspector = viStage.container.querySelector(
      '[data-stage-inspector="checkup"]',
    )!;
    expect(initialInspector.textContent).toContain(viConfig.features[0]!.title);
    expect(initialInspector.textContent).toContain(
      viConfig.features[0]!.metrics[0]!.value,
    );
    const initialSpecs = viStage.container.querySelector(
      '[data-stage-specs="checkup"]',
    )!;
    expect(initialSpecs).not.toBeNull();
    expect(initialSpecs.textContent).toContain(
      viConfig.features[0]!.specs[0]!.label,
    );
    const stagePlayBtn = viStage.container.querySelector(
      ".clarify-stage-shell button",
    )!;
    expect(stagePlayBtn.className).toContain("whitespace-nowrap");
    expect(stagePlayBtn.className).toContain("shrink-0");

    const storageMapFeature = viConfig.features.find(
      (f) => f.slug === "storage-map",
    )!;
    const storageMapTab = viStage.container.querySelector(
      '[data-stage-tab="storage-map"]',
    ) as HTMLElement;
    fireEvent.click(storageMapTab);
    expect(storageMapTab).toHaveAttribute("aria-pressed", "true");
    expect(tabs[0]).toHaveAttribute("aria-pressed", "false");
    expect(
      viStage.container.querySelector("[data-stage-counter]")?.textContent,
    ).toBe("5 / 10");
    expect(
      viStage.container.querySelector('[data-stage-gem-glow="storage-map"]'),
    ).not.toBeNull();
    expect(
      viStage.container.querySelector("[data-stage-detail-link]"),
    ).toHaveAttribute("href", "/vi/features/storage-map");

    const updatedInspector = viStage.container.querySelector(
      '[data-stage-inspector="storage-map"]',
    )!;
    expect(updatedInspector).not.toBeNull();
    expect(updatedInspector.textContent).toContain(storageMapFeature.title);
    expect(updatedInspector.textContent).toContain(
      storageMapFeature.metrics[0]!.value,
    );
    expect(updatedInspector.textContent).toContain(storageMapFeature.safetyNote);
    const updatedSpecs = viStage.container.querySelector(
      '[data-stage-specs="storage-map"]',
    )!;
    expect(updatedSpecs).not.toBeNull();
    expect(updatedSpecs.textContent).toContain(storageMapFeature.specs[0]!.label);

    const nextPlayerEl = viStage.container.querySelector(
      'video[data-showcase-video="storage-map"]',
    )!;
    expect(nextPlayerEl).not.toBeNull();
    expect(nextPlayerEl).not.toBe(initialPlayerEl);
    expect(nextPlayerEl).toHaveAttribute("src", "/videos/vi/storage-map.mp4");
    expect(
      viStage.container.querySelector('img[data-showcase-poster="storage-map"]'),
    ).toHaveAttribute("src", "/videos/vi/storage-map-poster.png");

    expect(viStage.container.innerHTML).not.toMatch(FORBIDDEN_LEGACY_RE);
    viStage.unmount();
  });
});
