import { ArrowUpRight, Eye, RotateCcw, Search, ShieldCheck, X } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { FeatureIcon } from "@/components/ui/FeatureIcon";
import {
  FEATURE_CATEGORIES,
  type FeatureCategoryFilter,
  type FeatureItem,
  type ProductConfig,
} from "@/data/schema";
import { formatResultsCount } from "@/lib/format";
import { getOpticalGem } from "@/lib/optical-gems";
import { animateBentoFilter } from "@/lib/gsap-choreography";
import { ShowcasePlayer } from "@/components/features/ShowcasePlayer";

function resolveBentoColSpan(
  count: number,
  tileLayout: FeatureItem["tileLayout"],
): string {
  if (count === 1) return "lg:col-span-12";
  if (count === 2 || count === 4) return "lg:col-span-6";
  if (count === 3) return "lg:col-span-4";
  return tileLayout === "wide-link" ? "lg:col-span-6" : "lg:col-span-4";
}

/**
 * A Bento card whose CSS entrance is decided once, when it mounts: a card that stays in place across a filter or
 * search never gets the class added back, so its entrance never replays (F11).
 */
function BentoCard({
  entrance,
  className,
  children,
}: {
  readonly entrance: boolean;
  readonly className: string;
  readonly children: ReactNode;
}) {
  const [withEntrance] = useState(entrance);
  return (
    <article
      className={`clarify-bento-card ${withEntrance ? "clarify-card-enter " : ""}${className}`}
    >
      {children}
    </article>
  );
}

export function FeaturesBentoIsland({
  config,
}: {
  readonly config: ProductConfig;
}) {
  const [selectedCategory, setSelectedCategory] =
    useState<FeatureCategoryFilter>("all");
  const [query, setQuery] = useState("");
  // GSAP animates the cards a category change mounts; the CSS entrance would play on top of it (WM10).
  const [cssCardEntrance, setCssCardEntrance] = useState(true);
  const [activeModalFeature, setActiveModalFeature] =
    useState<FeatureItem | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  // The backdrop closes the preview only when the press also started on it, not on a drag out of the dialog.
  const pressStartedOnBackdropRef = useRef(false);
  const initialMountRef = useRef(true);

  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      return;
    }
    animateBentoFilter(bentoGridRef.current);
  }, [selectedCategory]);

  const openModal = (feature: FeatureItem) => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveModalFeature(feature);
  };

  useEffect(() => {
    if (!activeModalFeature) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveModalFeature(null);
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            "button:not([disabled]), a[href]",
          ),
        );
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [activeModalFeature]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredFeatures = useMemo(() => {
    return config.features.filter((feature) => {
      if (selectedCategory !== "all" && feature.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = [
        feature.title,
        feature.badge,
        feature.shortDescription,
        feature.heroLead,
        ...feature.highlights.flatMap((h) => [h.title, h.detail]),
        ...feature.specs.flatMap((s) => [s.label, s.value]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [config.features, normalizedQuery, selectedCategory]);

  const resetFilters = () => {
    // GSAP animates only a category change; with the category already "all" the re-mounted cards need CSS.
    setCssCardEntrance(
      selectedCategory === "all" ||
        !document.documentElement.hasAttribute("data-gsap-active"),
    );
    setSelectedCategory("all");
    setQuery("");
  };

  return (
    <div className="space-y-8">
      <div className="clarify-glass space-y-3 rounded-2xl p-4 sm:p-5">
        <div className="relative">
          <div
            className="clarify-pill-rail flex items-center gap-2 overflow-x-auto pr-8 pb-0.5 lg:flex-wrap lg:overflow-visible lg:pr-0 lg:pb-0"
            role="group"
            aria-label={
              config.locale === "vi" ? "Nhóm phân hệ" : "Feature categories"
            }
          >
            {FEATURE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCssCardEntrance(
                      !document.documentElement.hasAttribute("data-gsap-active"),
                    );
                    setSelectedCategory(category);
                  }}
                  className={`shrink-0 cursor-pointer rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition sm:text-[13px] ${
                    active
                      ? "bg-[#1d1d1f] text-white shadow-xs"
                      : "border border-black/10 bg-[#f5f5f7] text-[#515154] hover:border-black/20 hover:text-[#1d1d1f]"
                  }`}
                >
                  {config.labels.categoryLabels[category]}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            data-filter-rail-fade="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white/95 to-transparent lg:hidden"
          />
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6e6e73]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setCssCardEntrance(true);
                setQuery(e.target.value);
              }}
              placeholder={config.labels.searchPlaceholder}
              aria-label={config.labels.searchPlaceholder}
              className="w-full rounded-2xl border border-black/10 bg-[#f5f5f7] py-2.5 pr-3 pl-9 text-[13px] text-[#1d1d1f] placeholder:text-[#6e6e73] focus:border-[#0071E3] focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>
          <span
            aria-live="polite"
            className="text-xs font-medium whitespace-nowrap text-[#515154]"
          >
            {formatResultsCount(
              config.labels.resultsCountTemplate,
              filteredFeatures.length,
              config.features.length,
            )}
          </span>
        </div>
      </div>

      {filteredFeatures.length === 0 ? (
        <div className="clarify-glass rounded-3xl p-12 text-center">
          <p className="text-lg font-semibold text-[#1d1d1f]">
            {config.labels.emptySearchTitle}
          </p>
          <p className="mt-2 text-sm text-[#515154]">
            {config.labels.emptySearchDetail}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="clarify-btn-secondary mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {config.labels.resetFiltersLabel}
          </button>
        </div>
      ) : (
        <div
          ref={bentoGridRef}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12"
        >
          {filteredFeatures.map((feature) => {
            const colSpan = resolveBentoColSpan(
              filteredFeatures.length,
              feature.tileLayout,
            );
            const detailHref = `/${config.locale}/features/${feature.slug}`;

            return (
              <BentoCard
                key={feature.slug}
                entrance={cssCardEntrance}
                className={`group flex flex-col justify-between rounded-3xl p-5 sm:p-6 ${colSpan}`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="inline-flex min-w-0 items-center gap-2.5">
                      <FeatureIcon
                        name={feature.iconName}
                        size="md"
                        gemColor={getOpticalGem(feature.slug).primaryHex}
                      />
                      <span className="text-xs font-semibold tracking-wide text-[#0071E3] uppercase">
                        {feature.badge}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openModal(feature)}
                      aria-label={`${config.labels.quickPreviewLabel} ${feature.title}`}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 text-xs font-medium whitespace-nowrap text-[#1d1d1f] transition hover:border-[#0071E3]/40 hover:bg-white hover:text-[#0071E3]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {config.labels.quickPreviewLabel}
                    </button>
                  </div>

                  <ShowcasePlayer
                    variant="feature"
                    locale={config.locale}
                    featureSlug={feature.slug}
                    title={feature.title}
                    playLabel={config.labels.playShowcaseLabel}
                    pauseLabel={config.labels.pauseShowcaseLabel}
                  />

                  <h2 className="mt-5 text-xl font-bold tracking-tight text-[#1d1d1f]">
                    <a
                      href={detailHref}
                      className="hover:text-[#0071E3] hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071E3]"
                    >
                      {feature.title}
                    </a>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#515154]">
                    {feature.shortDescription}
                  </p>
                </div>

                <div className="mt-5 border-t border-black/[0.07] pt-4">
                  <div className="mb-4 flex flex-wrap gap-2">
                    {feature.metrics.map((metric) => (
                      <span
                        key={metric.label}
                        className="rounded-lg border border-black/[0.08] bg-[#f5f5f7] px-2.5 py-1 text-xs text-[#515154]"
                      >
                        <span className="text-[#6e6e73]">{metric.label}:</span>{" "}
                        <strong className="font-semibold text-[#1d1d1f]">
                          {metric.value}
                        </strong>
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <a
                      href={detailHref}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071E3] transition group-hover:translate-x-0.5 hover:underline"
                    >
                      {config.labels.openDetailLabel}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </BentoCard>
            );
          })}
        </div>
      )}

      {activeModalFeature ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clarify-preview-modal-title"
          className="clarify-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-md"
          onPointerDown={(e) => {
            pressStartedOnBackdropRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && pressStartedOnBackdropRef.current) {
              setActiveModalFeature(null);
            }
            pressStartedOnBackdropRef.current = false;
          }}
        >
          <div
            ref={dialogRef}
            className="clarify-glass clarify-modal-in max-h-[92vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-3xl p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <FeatureIcon
                  name={activeModalFeature.iconName}
                  size="lg"
                  gemColor={getOpticalGem(activeModalFeature.slug).primaryHex}
                />
                <div className="min-w-0">
                  <span className="text-xs font-bold tracking-wider text-[#0071E3] uppercase">
                    {activeModalFeature.badge}
                  </span>
                  <h3
                    id="clarify-preview-modal-title"
                    className="mt-0.5 text-lg font-bold text-[#1d1d1f] sm:text-xl"
                  >
                    {activeModalFeature.title}
                  </h3>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setActiveModalFeature(null)}
                aria-label={config.labels.closeModalLabel}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-[#1d1d1f] hover:bg-black/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                {config.labels.closeModalLabel}
              </button>
            </div>

            <div className="mx-auto mt-3 max-w-[480px]">
              <ShowcasePlayer
                variant="feature"
                locale={config.locale}
                featureSlug={activeModalFeature.slug}
                title={activeModalFeature.title}
                playLabel={config.labels.playShowcaseLabel}
                pauseLabel={config.labels.pauseShowcaseLabel}
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#515154] sm:text-sm">
              {activeModalFeature.heroLead}
            </p>

            <div
              className={`mt-3 grid gap-2.5 ${
                activeModalFeature.highlights.length === 3
                  ? "md:grid-cols-3"
                  : "sm:grid-cols-2"
              }`}
            >
              {activeModalFeature.highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-black/[0.07] bg-[#f5f5f7] p-3"
                >
                  <div className="text-xs font-semibold text-[#1d1d1f] sm:text-[13px]">
                    {item.title}
                  </div>
                  <div className="mt-1 text-xs leading-relaxed text-[#515154]">
                    {item.detail}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[#0071E3]/25 bg-[#0071E3]/[0.06] p-3 text-xs text-[#1d1d1f]">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0071E3]"
                aria-hidden="true"
              />
              <span>{activeModalFeature.safetyNote}</span>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-end gap-3">
              <a
                href={`/${config.locale}/features/${activeModalFeature.slug}`}
                className="clarify-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold sm:w-auto"
              >
                {config.labels.openDetailLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
