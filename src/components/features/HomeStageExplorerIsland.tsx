import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ShowcasePlayer } from "@/components/features/ShowcasePlayer";
import { FeatureIcon } from "@/components/ui/FeatureIcon";
import type { FeatureItem, Locale } from "@/data/schema";
import { animateStageSwitch } from "@/lib/gsap-choreography";
import { getOpticalGem } from "@/lib/optical-gems";
import type { DownloadCta } from "@/lib/release-cta";

export interface HomeStageExplorerLabels {
  readonly openDetailLabel: string;
  readonly playShowcaseLabel: string;
  readonly pauseShowcaseLabel: string;
}

export function HomeStageExplorerIsland({
  locale,
  features,
  labels,
  downloadCta,
}: {
  readonly locale: Locale;
  readonly features: readonly FeatureItem[];
  readonly labels: HomeStageExplorerLabels;
  readonly downloadCta: DownloadCta;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const stageFrameRef = useRef<HTMLDivElement | null>(null);
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    animateStageSwitch(stageFrameRef.current);
  }, [selectedIndex]);

  if (features.length === 0) {
    return null;
  }

  const selected = features[selectedIndex]!;
  const selectedGem = getOpticalGem(selected.slug);
  const detailHref = `/${locale}/features/${selected.slug}`;

  return (
    <div data-home-stage-explorer="true" className="mt-8 space-y-5">
      <div className="space-y-2">
        <div
          data-stage-rail-meta="true"
          className="flex items-center justify-between px-1 text-xs lg:hidden"
        >
          <span className="font-medium text-[#515154]">
            {locale === "vi"
              ? "Vuốt ngang để chọn phân hệ"
              : "Swipe to switch module"}
          </span>
          <span
            data-stage-counter="true"
            className="rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0071E3]"
          >
            {selectedIndex + 1} / {features.length}
          </span>
        </div>

        <div className="relative">
          <div
            role="group"
            aria-label={
              locale === "vi"
                ? "Chọn phân hệ khám phá"
                : "Select module to explore"
            }
            className="clarify-glass clarify-pill-rail flex items-center gap-2 overflow-x-auto rounded-3xl p-2.5 pr-10 sm:p-3 sm:pr-12 lg:grid lg:grid-cols-5 lg:gap-2.5 lg:overflow-visible lg:pr-3"
          >
            {features.map((item, idx) => {
              const active = idx === selectedIndex;
              const itemGem = getOpticalGem(item.slug);
              return (
                <button
                  key={item.slug}
                  type="button"
                  data-stage-tab={item.slug}
                  aria-pressed={active}
                  onClick={(e) => {
                    setSelectedIndex(idx);
                    const rail = e.currentTarget.parentElement as HTMLElement;
                    rail.scrollLeft = Math.max(
                      0,
                      e.currentTarget.offsetLeft -
                        (rail.clientWidth - e.currentTarget.clientWidth) / 2,
                    );
                  }}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-3 py-2 text-left text-xs font-semibold whitespace-nowrap transition sm:px-3.5 sm:text-[13px] lg:h-full lg:min-w-0 lg:px-3 lg:py-2.5 lg:text-xs lg:leading-tight lg:whitespace-normal ${
                    active
                      ? "bg-[#1d1d1f] text-white shadow-sm"
                      : "border border-black/[0.07] bg-[#f5f5f7] text-[#515154] hover:border-black/20 hover:bg-white hover:text-[#1d1d1f]"
                  }`}
                >
                  <FeatureIcon
                    name={item.iconName}
                    size="sm"
                    gemColor={itemGem.primaryHex}
                  />
                  <span className="min-w-0">{item.title}</span>
                </button>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            data-stage-rail-fade="true"
            className="pointer-events-none absolute inset-y-1 right-1 w-10 rounded-r-3xl bg-gradient-to-l from-white/95 via-white/70 to-transparent lg:hidden"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div ref={stageFrameRef} className="relative isolate">
            <div
              aria-hidden="true"
              data-stage-gem-glow={selected.slug}
              className="pointer-events-none absolute -inset-3 -z-10 rounded-[32px] opacity-22 blur-2xl transition-all duration-500"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${selectedGem.primaryHex}3D 0%, transparent 72%)`,
              }}
            />
            <ShowcasePlayer
              variant="feature"
              locale={locale}
              featureSlug={selected.slug}
              title={selected.title}
              playLabel={labels.playShowcaseLabel}
              pauseLabel={labels.pauseShowcaseLabel}
            />
          </div>

          <div
            data-stage-specs={selected.slug}
            className="clarify-glass flex flex-1 flex-col justify-between gap-3 rounded-[24px] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold tracking-wider text-[#0071E3] uppercase">
                {locale === "vi"
                  ? "Thông số kỹ thuật · Swift 6"
                  : "Engine Internals · Swift 6"}
              </span>
              <span className="font-mono text-[11px] text-[#6e6e73]">
                {selectedGem.name}
              </span>
            </div>

            <div
              key={selected.slug}
              className="clarify-panel-swap grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2"
            >
              {selected.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex flex-col justify-center rounded-2xl border border-black/[0.07] bg-[#f5f5f7] px-3.5 py-2.5"
                >
                  <div className="text-[11px] font-medium text-[#6e6e73]">
                    {spec.label}
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-[#1d1d1f]">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          data-stage-inspector={selected.slug}
          className="clarify-glass flex flex-col justify-between rounded-[26px] p-5 lg:col-span-5"
        >
          <div key={selected.slug} className="clarify-panel-swap">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 text-[11px] font-semibold whitespace-nowrap text-[#1d1d1f]">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: selectedGem.primaryHex,
                    boxShadow: `0 0 8px ${selectedGem.primaryHex}`,
                  }}
                />
                <span>{selectedGem.name}</span>
              </span>
              <span className="text-xs font-bold tracking-wider text-[#0071E3] uppercase">
                {selected.badge}
              </span>
            </div>

            <h3 className="mt-3 text-xl font-bold tracking-tight text-[#1d1d1f] sm:text-2xl">
              {selected.title}
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#515154]">
              {selected.heroLead}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {selected.metrics.map((metric) => (
                <span
                  key={metric.label}
                  className="rounded-xl border border-black/[0.08] bg-[#f5f5f7] px-2.5 py-1 text-xs text-[#515154]"
                >
                  <span className="text-[#6e6e73]">{metric.label}:</span>{" "}
                  <strong className="font-semibold text-[#1d1d1f]">
                    {metric.value}
                  </strong>
                </span>
              ))}
            </div>

            <div className="mt-3 grid gap-2">
              {selected.highlights.slice(0, 2).map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-black/[0.07] bg-white/80 px-3.5 py-2"
                >
                  <div className="text-xs font-bold text-[#1d1d1f]">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-xs leading-relaxed text-[#515154]">
                    {item.detail}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3.5 space-y-3 border-t border-black/[0.07] pt-3.5">
            <div className="flex items-start gap-2 rounded-2xl border border-[#0071E3]/25 bg-[#0071E3]/[0.06] px-3.5 py-2 text-xs text-[#1d1d1f]">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0071E3]"
                aria-hidden="true"
              />
              <span>{selected.safetyNote}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {downloadCta.kind === "link" ? (
                <a
                  href={downloadCta.href}
                  data-download-cta="link"
                  className="clarify-btn-primary inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap"
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 2.5v7.5M4.75 6.75 8 10l3.25-3.25M3 13h10"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{downloadCta.label}</span>
                </a>
              ) : (
                <span
                  data-download-cta="coming-soon"
                  aria-disabled="true"
                  className="clarify-btn-primary inline-flex shrink-0 cursor-default items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap opacity-80"
                >
                  <span>{downloadCta.label}</span>
                </span>
              )}

              <a
                data-stage-detail-link="true"
                href={detailHref}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold whitespace-nowrap text-[#0071E3] hover:underline sm:text-sm"
              >
                <span>{labels.openDetailLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
