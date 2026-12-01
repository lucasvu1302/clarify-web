import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FaqAccordionIsland } from "@/components/features/FaqAccordionIsland";
import { FeaturesBentoIsland } from "@/components/features/FeaturesBentoIsland";
import { HomeStageExplorerIsland } from "@/components/features/HomeStageExplorerIsland";
import { getProductConfig } from "@/data";

const srcRoot = path.resolve(__dirname, "..");

function listSources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "__tests__" ? [] : listSources(full);
    }
    return /\.(astro|tsx?|css)$/.test(entry.name) ? [full] : [];
  });
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

describe("keyboard, screen reader, no-JS and print behaviour (SPEC-CLARIFY-2026-11-30-003 R6)", () => {
  const viConfig = getProductConfig("vi");

  it("renders FAQ answers inside <details>/<summary> so they open without JavaScript, chevron accent when open (R6.a)", () => {
    const html = renderToString(
      <FaqAccordionIsland title={viConfig.labels.faqSectionTitle} subtitle={viConfig.labels.faqSectionSubtitle} items={viConfig.faqs} />,
    );
    const items = html.match(/<details[\s\S]*?<\/details>/g) ?? [];
    expect(items).toHaveLength(viConfig.faqs.length);
    for (const [index, item] of items.entries()) {
      expect(item).toMatch(/<summary/);
      expect(item).toContain(viConfig.faqs[index]!.answer.slice(0, 40));
      expect(item).not.toMatch(/\shidden(=|\s|>)/);
    }
    expect(html).toContain("group-open:text-[#0071E3]");
    expect(html).not.toMatch(/class="[^"]*text-\[#86868b\][^"]*text-\[#0071E3\]/);
  });

  it("keeps the Quick preview open when a drag starts inside it and ends on the backdrop (R6.c)", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    render(<FeaturesBentoIsland config={viConfig} />);
    fireEvent.click(screen.getAllByRole("button", { name: new RegExp(viConfig.labels.quickPreviewLabel) })[0]!);
    const dialog = screen.getByRole("dialog");
    const box = dialog.firstElementChild as HTMLElement;
    fireEvent.pointerDown(box);
    fireEvent.click(dialog);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(screen.queryByRole("dialog")).toBeNull();
    vi.restoreAllMocks();
  });

  it("gives small secondary text at least 4.5:1 contrast on white and #f5f5f7 (R6.d)", () => {
    const offenders = listSources(srcRoot).filter((file) => /#86868b/i.test(fs.readFileSync(file, "utf8")));
    expect(offenders.map((file) => path.relative(srcRoot, file))).toEqual([]);
    const css = fs.readFileSync(path.join(srcRoot, "styles", "global.css"), "utf8");
    const muted = css.match(/--clarify-text-muted:\s*(#[0-9a-fA-F]{6})/)?.[1] ?? "";
    expect(contrast(muted, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(muted, "#f5f5f7")).toBeGreaterThanOrEqual(4.5);
  });

  it("paints the stage glow above the page background and prints unrevealed sections (WM6, WP11)", () => {
    const view = render(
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
    const glow = view.container.querySelector("[data-stage-gem-glow]");
    expect(glow?.parentElement?.className).toMatch(/\bisolate\b/);
    view.unmount();
    const css = fs.readFileSync(path.join(srcRoot, "styles", "global.css"), "utf8");
    expect(css).toMatch(/@media print\s*\{[^}]*html\.clarify-motion-ready \[data-reveal\][^}]*opacity:\s*1\s*!important/);
  });
});
