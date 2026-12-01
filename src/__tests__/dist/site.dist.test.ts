import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { getFeatureBySlug, getProductConfig } from "@/data";
import { LEGACY_FEATURE_SLUGS, legacyFeatureRedirects } from "@/data/legacy-slugs";
import { FEATURE_SLUGS, LOCALES } from "@/data/schema";
import { extractPageText, findTruthfulCopyViolations } from "@/data/validate";

// Post-build suite: reads the static site in dist/. Run it with `pnpm test:dist` after `pnpm build`.
const distRoot = path.resolve(__dirname, "../../../dist");


function listHtmlPages(dir: string): string[] {
  const pages: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      pages.push(...listHtmlPages(full));
    } else if (entry.name.endsWith(".html")) {
      pages.push(full);
    }
  }
  return pages;
}


describe("built static site in dist/ (SPEC-CLARIFY-2026-11-30-003 D6)", () => {
  it("has a fresh build to read", () => {
    expect(fs.existsSync(path.join(distRoot, "vi", "index.html"))).toBe(true);
  });

  it("keeps every built page free of forbidden Clarify claims, hard-coded copy included (R2.c)", () => {
    const pages = listHtmlPages(distRoot);
    expect(pages.length).toBeGreaterThanOrEqual(26);
    const failures = pages.flatMap((page) =>
      findTruthfulCopyViolations(extractPageText(fs.readFileSync(page, "utf8"))).map(
        (violation) =>
          `${path.relative(distRoot, page)}: ${violation.reason} (in "${violation.excerpt}")`,
      ),
    );
    expect(failures).toEqual([]);
  });

  it("links to no release, repository or Apple glyph while the release is coming soon (R3.a, R6.e)", () => {
    const pages = listHtmlPages(distRoot);
    for (const page of pages) {
      const html = fs.readFileSync(page, "utf8");
      const where = path.relative(distRoot, page);
      expect(html, where).not.toMatch(/releases\/latest|lucasvu1302\/clarify/);
      expect(html, where).not.toContain("\uF8FF");
      expect(html, where).not.toContain('"offers"');
      expect(html, where).not.toMatch(/<a[^>]*data-download-cta/);
    }
    for (const locale of LOCALES) {
      const home = fs.readFileSync(path.join(distRoot, locale, "index.html"), "utf8");
      const label = getProductConfig(locale).labels.comingSoonLabel;
      const ctas = home.match(/<span[^>]*data-download-cta="coming-soon"[^>]*>[\s\S]*?<\/span>/g) ?? [];
      expect(ctas.length).toBeGreaterThanOrEqual(3);
      for (const cta of ctas) {
        expect(cta).toContain(label);
        expect(cta).toContain('aria-disabled="true"');
      }
    }
    // The header pill only says "Coming soon": it stays out of the crowded phone header (F8)
    for (const locale of LOCALES) {
      const home = fs.readFileSync(path.join(distRoot, locale, "index.html"), "utf8");
      const header = home.slice(home.indexOf("<header"), home.indexOf("</header>"));
      const pill = header.match(/<span[^>]*data-download-cta="coming-soon"[^>]*>/)?.[0] ?? "";
      expect(pill).toMatch(/class="[^"]*\bhidden\b[^"]*sm:inline-flex/);
    }
    for (const name of fs.readdirSync(path.join(distRoot, "_astro"))) {
      if (name.endsWith(".js")) {
        expect(
          fs.readFileSync(path.join(distRoot, "_astro", name), "utf8"),
          name,
        ).not.toContain("\uF8FF");
      }
    }
  });

  it("ships the Features hub without video sources or poster attributes and loads three.js on demand (R5.c, R5.g)", () => {
    for (const locale of LOCALES) {
      const hub = fs.readFileSync(path.join(distRoot, locale, "features", "index.html"), "utf8");
      const videos = hub.match(/<video[^>]*>/g) ?? [];
      expect(videos.length).toBeGreaterThanOrEqual(10);
      for (const video of videos) {
        expect(video).not.toMatch(/\ssrc=/);
        expect(video).not.toMatch(/\sposter=/);
      }
      const posters = hub.match(/<img[^>]*data-showcase-poster[^>]*>/g) ?? [];
      expect(posters.length).toBeGreaterThanOrEqual(10);
      for (const poster of posters) {
        expect(poster).toContain('loading="lazy"');
      }
    }
    const astroDir = path.join(distRoot, "_astro");
    const chunks = fs.readdirSync(astroDir).filter((name) => name.endsWith(".js"));
    const prismChunk = chunks.find((name) => name.startsWith("OpticalPrismCanvasIsland"));
    expect(prismChunk).toBeDefined();
    expect(fs.readFileSync(path.join(astroDir, prismChunk!), "utf8")).not.toContain("isWebGLRenderer");
    expect(
      chunks.some((name) => fs.readFileSync(path.join(astroDir, name), "utf8").includes("isWebGLRenderer")),
    ).toBe(true);
  });

  it("starts every page with a skip link to <main> and labels language links by their visible text (WP12, WP3)", () => {
    for (const page of listHtmlPages(distRoot)) {
      const html = fs.readFileSync(page, "utf8");
      const where = path.relative(distRoot, page);
      if (html.includes('http-equiv="refresh"')) {
        continue; // the root and /features redirect stubs carry no navigation to skip
      }
      const body = html.slice(html.indexOf("<body"));
      const firstLink = body.match(/<a\b[^>]*>/)?.[0] ?? "";
      expect(firstLink, where).toContain('href="#main"');
      expect(html, where).toMatch(/<main[^>]*id="main"[^>]*tabindex="-1"|<main[^>]*tabindex="-1"[^>]*id="main"/);
    }
    for (const locale of LOCALES) {
      const other = locale === "vi" ? "en" : "vi";
      const detail = fs.readFileSync(path.join(distRoot, locale, "features", "storage-map", "index.html"), "utf8");
      const switcher = detail.match(new RegExp(`<a[^>]*hreflang="${other}"[^>]*>[\\s\\S]*?</a>`))?.[0] ?? "";
      expect(switcher).toContain(`lang="${other}"`);
      const visible = other.toUpperCase();
      expect(switcher).toMatch(new RegExp(`aria-label="[^"]*\\(${visible}\\)"`));
      const footer = detail.slice(detail.indexOf("<footer"));
      expect(footer).toMatch(new RegExp(`<a[^>]*href="/${other}/features/storage-map"[^>]*lang="${other}"|<a[^>]*lang="${other}"[^>]*href="/${other}/features/storage-map"`));
    }
  });

  it("returns focus to the menu button when Escape closes the mobile menu (R6.b)", () => {
    const html = fs.readFileSync(path.join(distRoot, "vi", "index.html"), "utf8");
    const parsed = new DOMParser().parseFromString(html, "text/html");
    const headerScript = Array.from(parsed.querySelectorAll("script:not([src])"))
      .map((script) => script.textContent ?? "")
      .find((code) => code.includes("__clarifyHeaderBound"));
    expect(headerScript).toBeDefined();
    // Markup set through innerHTML runs no scripts, so run the built header script itself against it.
    document.body.innerHTML = parsed.body.innerHTML;
    delete (window as { __clarifyHeaderBound?: boolean }).__clarifyHeaderBound;
    new Function(headerScript!)();

    const menu = document.querySelector("details[data-mobile-nav]") as HTMLDetailsElement;
    const summary = menu.querySelector("summary") as HTMLElement;
    menu.setAttribute("open", "");
    const link = menu.querySelector("a") as HTMLAnchorElement;
    link.focus();
    expect(document.activeElement).toBe(link);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(menu.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(summary);
    document.body.innerHTML = "";
  });

  it("gives every page a PNG share image and keeps query and hash in the root redirect (R7.a, R7.c)", () => {
    for (const page of listHtmlPages(distRoot)) {
      const html = fs.readFileSync(page, "utf8");
      const where = path.relative(distRoot, page);
      if (html.includes('http-equiv="refresh"')) {
        continue;
      }
      const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? "";
      expect(image, where).toMatch(/^https:\/\/[^/]+\/videos\/(vi|en)\/[a-z-]+-poster\.png$/);
      expect(html, where).toContain('<meta property="og:image:width" content="1600"');
      expect(html, where).toContain('<meta property="og:image:height" content="900"');
      expect(html, where).toMatch(/<meta property="og:image:alt" content="[^"]+"/);
      expect(html, where).toContain('<meta name="twitter:card" content="summary_large_image"');
      expect(html, where).not.toContain("/icon.svg\" />\n    <meta name=\"twitter");
    }
    const detail = fs.readFileSync(path.join(distRoot, "vi", "features", "storage-map", "index.html"), "utf8");
    expect(detail).toMatch(/<meta property="og:image" content="https:\/\/[^"]+\/videos\/vi\/storage-map-poster\.png"/);

    const root = fs.readFileSync(path.join(distRoot, "index.html"), "utf8");
    expect(root).toMatch(/<noscript>\s*<meta http-equiv="refresh"/);
    const redirect = new DOMParser()
      .parseFromString(root, "text/html")
      .querySelector("script:not([src])")?.textContent ?? "";
    const replace = vi.fn();
    new Function("window", redirect)({
      location: { search: "?ref=x", hash: "#faq", replace },
    });
    expect(replace).toHaveBeenCalledWith("/vi?ref=x#faq");
  });

  it("writes a redirect page at every old feature path and lists none in the sitemap (R7.a, R7.b)", () => {
    for (const [from, to] of Object.entries(legacyFeatureRedirects())) {
      const html = fs.readFileSync(path.join(distRoot, from, "index.html"), "utf8");
      expect(html, from).toContain('http-equiv="refresh"');
      expect(html, from).toContain(`url=${to}`);
    }
    const sitemap = fs.readFileSync(path.join(distRoot, "sitemap.xml"), "utf8");
    for (const old of Object.keys(LEGACY_FEATURE_SLUGS)) {
      expect(sitemap, old).not.toContain(`/features/${old}<`);
    }
  });

  it("ships no locale copy or copy validator in client chunks (R9.c)", () => {
    const astroDir = path.join(distRoot, "_astro");
    const chunks = fs.readdirSync(astroDir).filter((name) => name.endsWith(".js"));
    expect(chunks.some((name) => name.startsWith("FeaturesBentoIsland"))).toBe(true);
    const viTitle = getProductConfig("vi").features.find(
      (feature) => feature.slug === "apps",
    )!.title;
    for (const name of chunks) {
      const code = fs.readFileSync(path.join(astroDir, name), "utf8");
      expect(code, name).not.toContain(viTitle);
      expect(code, name).not.toContain("Truthful copy violation");
      expect(code, name).not.toContain("validateBilingualConfigs");
    }
  });

  it("renders safetyMatrix, crawlable FAQ answers, noindex 404.html, and 0-KB-JS steps/specs across all 20 detail pages (R3.a, INV1)", () => {
    expect(fs.existsSync(path.join(distRoot, "vi", "index.html"))).toBe(true);
    expect(fs.existsSync(path.join(distRoot, "404.html"))).toBe(true);

    const notFoundHtml = fs.readFileSync(path.join(distRoot, "404.html"), "utf8");
    expect(notFoundHtml).toContain('content="noindex,nofollow"');
    expect(notFoundHtml).toContain("clarify-404-en-template");
    expect(notFoundHtml).toContain(getProductConfig("en").labels.notFoundTitle);

    const vi = getProductConfig("vi");
    const homeHtml = fs.readFileSync(
      path.join(distRoot, "vi", "index.html"),
      "utf8",
    );
    const hubHtml = fs.readFileSync(
      path.join(distRoot, "vi", "features", "index.html"),
      "utf8",
    );
    const toHtml = (s: string) => s.replace(/&/g, "&amp;");

    expect(homeHtml).toContain(toHtml(vi.labels.safetyMatrixTitle));
    expect(homeHtml).toContain(toHtml(vi.safetyMatrix[0]!.surface));
    expect(homeHtml).toContain("ClarifyDomain (18 Ports)");
    expect(homeHtml).not.toContain("ClarifyDomain (17 Ports)");
    expect(homeHtml).toContain(toHtml(vi.faqs[0]!.question));
    expect(homeHtml).toContain(toHtml(vi.faqs[0]!.answer));
    expect(homeHtml).toContain('href="/vi#faq"');
    expect(homeHtml).toContain("lg:grid-cols-5");
    expect(hubHtml).toContain(toHtml(vi.faqs[0]!.question));
    expect(hubHtml).toContain(toHtml(vi.faqs[0]!.answer));
    expect(hubHtml).toContain("resultsCountTemplate");
    expect(hubHtml).not.toContain("resultsCountLabel");

    const forbiddenLegacyRe =
      /class="dark"|fuchsia-|#070412|#070312|#080314|#090048|#090418|#120b24|#df35e8|#8c28ff|#8a25a8|#6e3aff|#9d7bff|#9c6ade|#c678ff|#ff42b5|#ff6bf5|#6dff73/i;
    const iconSvg = fs.readFileSync(
      path.resolve(__dirname, "../../../public/icon.svg"),
      "utf8",
    );
    expect(iconSvg).not.toMatch(forbiddenLegacyRe);
    for (const htmlFile of [
      path.join(distRoot, "index.html"),
      path.join(distRoot, "features", "index.html"),
      path.join(distRoot, "404.html"),
      path.join(distRoot, "vi", "index.html"),
      path.join(distRoot, "en", "index.html"),
      path.join(distRoot, "vi", "features", "index.html"),
      path.join(distRoot, "en", "features", "index.html"),
    ]) {
      expect(fs.readFileSync(htmlFile, "utf8")).not.toMatch(forbiddenLegacyRe);
    }

    for (const locale of LOCALES) {
      const cfg = getProductConfig(locale);
      const localeHomeHtml = fs.readFileSync(
        path.join(distRoot, locale, "index.html"),
        "utf8",
      );
      const mobileNavMatch = localeHomeHtml.match(
        /<details[^>]*data-mobile-nav[\s\S]*?<\/details>/,
      );
      expect(mobileNavMatch).not.toBeNull();
      const mobileNavBlock = mobileNavMatch![0];
      expect(mobileNavBlock).toContain(`href="/${locale}/features"`);
      expect(mobileNavBlock).toContain(`href="/${locale}#safety"`);
      expect(mobileNavBlock).toContain(`href="/${locale}#ecosystem"`);
      expect(mobileNavBlock).toContain(`href="/${locale}#faq"`);
      // No repository link until the release is public (R3)
      expect(mobileNavBlock).not.toContain("github.com");

      expect(localeHomeHtml).toContain("data-trust-strip");
      expect(localeHomeHtml).toContain("Swift 6 Native");
      expect(localeHomeHtml).toContain("&lt; 1% Idle CPU");
      expect(localeHomeHtml).toContain("Trash-First");
      expect(localeHomeHtml).toContain("Universal · macOS 26");
      expect(localeHomeHtml).toContain("lg:grid-cols-3");
      expect(localeHomeHtml).not.toContain("last:sm:col-span-2");
      expect(localeHomeHtml).not.toContain("(Tahoe))");
      expect(localeHomeHtml).toContain("sm:grid-cols-3 lg:grid-cols-5");
      expect(localeHomeHtml).toContain('data-hero-aura="true"');
      expect(localeHomeHtml).toContain('data-hero-video-stage="true"');
      expect(localeHomeHtml).toContain("OpticalPrismCanvasIsland");
      expect(localeHomeHtml).toContain("GsapMotionEnhancerIsland");
      expect(localeHomeHtml).toContain(`src="/videos/${locale}/hero.mp4"`);
      expect(localeHomeHtml).toMatch(
        new RegExp(`<img[^>]*data-showcase-poster="hero"[^>]*src="/videos/${locale}/hero-poster\\.png"`),
      );
      expect(localeHomeHtml).toContain('data-sticky-header="true"');
      expect(localeHomeHtml).toContain("data-reveal");
      expect(localeHomeHtml).toContain("clarify-motion-ready");
      expect(localeHomeHtml).not.toMatch(/data-reveal[^>]*style="[^"]*opacity:\s*0/i);
      expect(localeHomeHtml).toContain(
        "h-2 w-2 shrink-0 rounded-full bg-[#0071E3]",
      );

      const homeOutsideIslands = localeHomeHtml.replace(
        /<astro-island[\s\S]*?<\/astro-island>/g,
        "",
      );
      expect(homeOutsideIslands).toContain("data-home-bento");
      expect(homeOutsideIslands).toContain("data-safety-mobile-cards");
      expect(homeOutsideIslands).toContain("data-architecture-flow");
      expect(homeOutsideIslands).toContain("ClarifyDomain (18 Ports)");
      expect(homeOutsideIslands).toContain("ClarifyHelper");
      for (const row of cfg.safetyMatrix) {
        expect(homeOutsideIslands).toContain(toHtml(row.surface));
        expect(homeOutsideIslands).toContain(toHtml(row.behavior));
        expect(homeOutsideIslands).toContain(toHtml(row.guarantee));
      }
      for (const slug of FEATURE_SLUGS) {
        expect(homeOutsideIslands).toContain(`href="/${locale}/features/${slug}"`);
      }

      for (const slug of FEATURE_SLUGS) {
        const feature = getFeatureBySlug(locale, slug)!;
        const rawHtml = fs.readFileSync(
          path.join(distRoot, locale, "features", slug, "index.html"),
          "utf8",
        );
        expect(rawHtml).not.toMatch(forbiddenLegacyRe);
        const staticOutsideIslands = rawHtml.replace(
          /<astro-island[\s\S]*?<\/astro-island>/g,
          "",
        );
        expect(staticOutsideIslands).toContain(
          toHtml(cfg.labels.workflowSectionTitle),
        );
        expect(staticOutsideIslands).toContain(
          toHtml(cfg.labels.specsSectionTitle),
        );
        expect(staticOutsideIslands).toContain("01");
        expect(staticOutsideIslands).toContain("02");
        expect(staticOutsideIslands).toContain("03");
        expect(staticOutsideIslands).toContain("04");
        expect(staticOutsideIslands).toContain("data-detail-cta");
        expect(rawHtml).toContain("data-reveal");
        expect(rawHtml).not.toMatch(/data-reveal[^>]*style="[^"]*opacity:\s*0/i);
        const articleBlock =
          staticOutsideIslands.match(/<article[\s\S]*?<\/article>/)?.[0] ?? "";
        expect(articleBlock).not.toContain("sm:grid-cols-3");
        if (slug === "apps") {
          const relatedMatch = staticOutsideIslands.match(
            /data-related-features[\s\S]*?<\/section>/,
          );
          expect(relatedMatch).not.toBeNull();
          const relatedBlock = relatedMatch![0];
          expect(relatedBlock).toContain('data-icon-badge="macos-squircle"');
          const firstHref = relatedBlock.match(
            /href="(\/(?:vi|en)\/features\/[^"]+)"/,
          )?.[1];
          expect(firstHref).toBe(`/${locale}/features/menu-bar-companion`);
        }
        for (const step of feature.steps) {
          expect(staticOutsideIslands).toContain(toHtml(step.title));
        }
        for (const spec of feature.specs) {
          expect(staticOutsideIslands).toContain(toHtml(spec.label));
        }
      }
    }

    expect(notFoundHtml).toContain("__clarifyHeaderBound");

    // R1.a, R2.a, R3.a, INV3: Verify all 22 MP4 + 22 PNG poster binaries exist in dist/videos/

    // Helper: parse ISO BMFF MP4 top-level & nested boxes (`moov < mdat`, `mvhd` duration, `tkhd` 1600x900, `stsz` frame count & distinct frames)
    function inspectMp4Binary(buf: Buffer) {
      let offset = 0;
      let moovOffset = -1;
      let mdatOffset = -1;
      let mdatSize = 0;
      let durationSec = 0;
      let width = 0;
      let height = 0;
      let sampleCount = 0;
      const sampleSizes: number[] = [];

      const walkBoxes = (start: number, end: number) => {
        let pos = start;
        while (pos + 8 <= end) {
          let size = buf.readUInt32BE(pos);
          const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
          let headerLen = 8;
          if (size === 1 && pos + 16 <= end) {
            size = Number(buf.readBigUInt64BE(pos + 8));
            headerLen = 16;
          } else if (size === 0) {
            size = end - pos;
          }
          if (size < headerLen || pos + size > end) break;

          if (start === 0 && type === "moov") moovOffset = pos;
          if (start === 0 && type === "mdat") {
            mdatOffset = pos;
            mdatSize = size;
          }
          if (type === "mvhd") {
            const ver = buf.readUInt8(pos + headerLen);
            if (ver === 0) {
              const timescale = buf.readUInt32BE(pos + headerLen + 12);
              const dur = buf.readUInt32BE(pos + headerLen + 16);
              durationSec = timescale > 0 ? dur / timescale : 0;
            } else {
              const timescale = buf.readUInt32BE(pos + headerLen + 20);
              const dur = Number(buf.readBigUInt64BE(pos + headerLen + 24));
              durationSec = timescale > 0 ? dur / timescale : 0;
            }
          } else if (type === "tkhd") {
            const ver = buf.readUInt8(pos + headerLen);
            const dimOffset = ver === 0 ? pos + headerLen + 76 : pos + headerLen + 88;
            const wFixed = buf.readUInt32BE(dimOffset) >>> 16;
            const hFixed = buf.readUInt32BE(dimOffset + 4) >>> 16;
            if (wFixed > 0 && hFixed > 0) {
              width = wFixed;
              height = hFixed;
            }
          } else if (type === "stsz") {
            const uniformSize = buf.readUInt32BE(pos + headerLen + 4);
            sampleCount = buf.readUInt32BE(pos + headerLen + 8);
            if (uniformSize === 0) {
              for (let i = 0; i < sampleCount && pos + headerLen + 12 + (i + 1) * 4 <= pos + size; i++) {
                sampleSizes.push(buf.readUInt32BE(pos + headerLen + 12 + i * 4));
              }
            }
          } else if (["moov", "trak", "mdia", "minf", "stbl"].includes(type)) {
            walkBoxes(pos + headerLen, pos + size);
          }
          pos += size;
        }
      };

      walkBoxes(0, buf.length);
      offset = mdatOffset + 8;
      // Compute byte offsets of early (frame 15), mid (frame 78), and late (frame 150 / 210) compressed samples inside mdat
      const sampleSliceAt = (frameIdx: number) => {
        let byteCursor = offset;
        for (let i = 0; i < frameIdx && i < sampleSizes.length; i++) {
          byteCursor += sampleSizes[i]!;
        }
        const len = Math.min(sampleSizes[frameIdx] ?? 0, 256);
        return buf.subarray(byteCursor, byteCursor + len).toString("hex");
      };

      return {
        moovOffset,
        mdatOffset,
        mdatSize,
        durationSec,
        width,
        height,
        sampleCount,
        earlyHex: sampleSliceAt(15),
        midHex: sampleSliceAt(78),
        lateHex: sampleSliceAt(sampleCount > 200 ? 210 : 150),
      };
    }

    for (const locale of LOCALES) {
      for (const slug of ["hero", ...FEATURE_SLUGS]) {
        const mp4Path = path.join(distRoot, "videos", locale, `${slug}.mp4`);
        const posterPath = path.join(
          distRoot,
          "videos",
          locale,
          `${slug}-poster.png`,
        );
        expect(fs.existsSync(mp4Path)).toBe(true);
        expect(fs.existsSync(posterPath)).toBe(true);

        const mp4Buf = fs.readFileSync(mp4Path);
        expect(mp4Buf.subarray(4, 8).toString("ascii")).toBe("ftyp");
        expect(mp4Buf.length).toBeGreaterThan(20_000);

        const mp4Meta = inspectMp4Binary(mp4Buf);
        expect(mp4Meta.moovOffset).toBeGreaterThan(0);
        expect(mp4Meta.mdatOffset).toBeGreaterThan(mp4Meta.moovOffset);
        expect(mp4Meta.width).toBe(1600);
        expect(mp4Meta.height).toBe(900);
        expect(mp4Meta.sampleCount).toBe(slug === "hero" ? 240 : 180);
        expect(mp4Meta.durationSec).toBeCloseTo(slug === "hero" ? 8.0 : 6.0, 2);
        expect(
          new Set([mp4Meta.earlyHex, mp4Meta.midHex, mp4Meta.lateHex]).size,
        ).toBe(3);

        const pngBuf = fs.readFileSync(posterPath);
        expect(pngBuf.subarray(1, 4).toString("ascii")).toBe("PNG");
        expect(pngBuf.subarray(12, 16).toString("ascii")).toBe("IHDR");
        expect(pngBuf.readUInt32BE(16)).toBe(1600);
        expect(pngBuf.readUInt32BE(20)).toBe(900);
        expect(pngBuf.length).toBeGreaterThan(10_000);
      }
    }
  });
});
