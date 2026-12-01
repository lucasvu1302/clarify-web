import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/data/schema";
import { shouldAutoPlayShowcase } from "@/lib/autoplay";

/**
 * Plays one of the MP4 showcases exported from Clarify.app. The poster is a lazy <img> under the video, and the
 * video gets its source only once the player has come near the viewport, so a page of players downloads
 * nothing up front. Autoplay is muted and stops when the player leaves the viewport or Reduce Motion is on.
 */
export function ShowcasePlayer({
  variant,
  locale,
  featureSlug = "checkup",
  title,
  playLabel,
  pauseLabel,
}: {
  readonly variant: "hero" | "feature";
  readonly locale: Locale;
  readonly featureSlug?: string;
  readonly title: string;
  readonly playLabel?: string;
  readonly pauseLabel?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const justStartedFromClickRef = useRef(false);
  const retriedLoadRef = useRef(false);
  const playTokenRef = useRef(0);
  const [hydrated, setHydrated] = useState(false);
  const [inView, setInView] = useState(() => variant === "hero");
  const [hasBeenNear, setHasBeenNear] = useState(() => variant === "hero");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [manualPlayOverride, setManualPlayOverride] = useState(false);
  const [playbackRejected, setPlaybackRejected] = useState(false);
  const [browserPaused, setBrowserPaused] = useState(false);

  const videoSlug = variant === "hero" ? "hero" : featureSlug;
  const videoSrc = `/videos/${locale}/${videoSlug}.mp4`;
  const posterSrc = `/videos/${locale}/${videoSlug}-poster.png`;

  const setVideoNode = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node) {
      node.defaultMuted = true;
      node.muted = true;
      node.playsInline = true;
    }
  }, []);

  const rejectPlayback = useCallback(() => {
    setManualPlayOverride(false);
    setPlaybackRejected(true);
    setBrowserPaused(true);
  }, []);

  const attemptPlay = useCallback(
    (videoEl: HTMLVideoElement) => {
      videoEl.defaultMuted = true;
      videoEl.muted = true;
      videoEl.playsInline = true;
      setBrowserPaused(false);
      playTokenRef.current += 1;
      const token = playTokenRef.current;
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((error: unknown) => {
          // A newer play() or a newer <video> superseded this request: its outcome no longer matters.
          if (videoRef.current !== videoEl || token !== playTokenRef.current) {
            return;
          }
          const name = error instanceof DOMException ? error.name : "";
          // pause(), load() or removing the element rejects a pending play() with AbortError; that is not a block.
          if (name === "AbortError") {
            return;
          }
          if (name === "NotSupportedError" && !retriedLoadRef.current) {
            retriedLoadRef.current = true;
            videoEl.load();
            attemptPlay(videoEl);
            return;
          }
          rejectPlayback();
        });
      }
    },
    [rejectPlayback],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    setHydrated(true);
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      if (event.matches) {
        setManualPlayOverride(false);
      }
    };
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    playTokenRef.current += 1;
    retriedLoadRef.current = false;
    setPlaybackRejected(false);
    setBrowserPaused(false);
  }, [locale, videoSlug]);

  useEffect(() => {
    const node = containerRef.current;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      setHasBeenNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
          if (entry.isIntersecting) {
            setHasBeenNear(true);
          }
        }
      },
      { threshold: 0.05, rootMargin: "160px" },
    );
    if (node) {
      observer.observe(node);
    }
    return () => observer.disconnect();
  }, []);

  const autoEligible =
    hydrated && shouldAutoPlayShowcase({ inView, reducedMotion });
  const motionAllowed = !reducedMotion || manualPlayOverride;
  const shouldPlay =
    hydrated &&
    (autoEligible || manualPlayOverride) &&
    inView &&
    motionAllowed &&
    !userPaused &&
    !playbackRejected;
  const isDisplayedPlaying = shouldPlay && !browserPaused;

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !hydrated) {
      return;
    }
    if (shouldPlay) {
      if (justStartedFromClickRef.current) {
        justStartedFromClickRef.current = false;
        return;
      }
      attemptPlay(videoEl);
    } else {
      justStartedFromClickRef.current = false;
      playTokenRef.current += 1;
      videoEl.pause();
    }
  }, [attemptPlay, hydrated, shouldPlay, locale, videoSlug]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") {
        return;
      }
      const videoEl = videoRef.current;
      if (videoEl && shouldPlay && videoEl.paused) {
        attemptPlay(videoEl);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [attemptPlay, shouldPlay]);

  const togglePlayPause = () => {
    if (isDisplayedPlaying) {
      setUserPaused(true);
    } else {
      const videoEl = videoRef.current;
      setHasBeenNear(true);
      if (videoEl) {
        justStartedFromClickRef.current = true;
        attemptPlay(videoEl);
      }
      setInView(true);
      setPlaybackRejected(false);
      setBrowserPaused(false);
      if (reducedMotion) {
        setManualPlayOverride(true);
      }
      setUserPaused(false);
    }
  };

  const resolvedPauseLabel =
    pauseLabel ?? (locale === "vi" ? "Tạm dừng hoạt cảnh" : "Pause showcase");
  const resolvedPlayLabel =
    playLabel ?? (locale === "vi" ? "Phát hoạt cảnh" : "Play showcase");
  // The accessible name tracks the action and contains the visible text, so no aria-pressed (WCAG 2.5.3).
  const controlLabel = isDisplayedPlaying
    ? resolvedPauseLabel
    : resolvedPlayLabel;

  return (
    <div
      ref={containerRef}
      className="clarify-stage-shell rounded-[20px] p-1.5 sm:rounded-[26px] sm:p-2"
    >
      <div className="overflow-hidden rounded-[14px] border border-black/[0.08] bg-[#0b101b] sm:rounded-[20px]">
        <div className="relative aspect-video w-full overflow-hidden bg-[#0b101b]">
          <img
            data-showcase-poster={videoSlug}
            src={posterSrc}
            alt=""
            aria-hidden="true"
            // The hero poster sits above the fold (likely the LCP image); feature posters wait for the viewport.
            loading={variant === "hero" ? "eager" : "lazy"}
            fetchPriority={variant === "hero" ? "high" : "auto"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <video
            key={`${locale}-${videoSlug}`}
            ref={setVideoNode}
            data-showcase-video={videoSlug}
            src={hasBeenNear ? videoSrc : undefined}
            aria-label={title}
            autoPlay={shouldPlay}
            muted
            loop
            playsInline
            preload={
              hasBeenNear ? (inView && !reducedMotion ? "auto" : "metadata") : "none"
            }
            onPlay={() => {
              retriedLoadRef.current = false;
              setBrowserPaused(false);
            }}
            onPlaying={() => {
              retriedLoadRef.current = false;
              setBrowserPaused(false);
            }}
            onPause={() => {
              if (shouldPlay) {
                setBrowserPaused(true);
              }
            }}
            onCanPlay={() => {
              const el = videoRef.current;
              if (el && shouldPlay && el.paused) {
                attemptPlay(el);
              }
            }}
            onError={() => {
              const el = videoRef.current;
              if (el && shouldPlay && !retriedLoadRef.current) {
                retriedLoadRef.current = true;
                el.load();
                attemptPlay(el);
              }
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-black/[0.08] bg-white/95 px-3.5 py-2 text-[11px] text-[#515154]">
          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={controlLabel}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 text-[11px] font-semibold whitespace-nowrap text-[#1d1d1f] transition hover:border-[#0071E3]/40 hover:text-[#0071E3]"
          >
            {isDisplayedPlaying ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
            <span>
              {isDisplayedPlaying
                ? locale === "vi"
                  ? "Tạm dừng"
                  : "Pause"
                : locale === "vi"
                  ? "Phát"
                  : "Play"}
            </span>
          </button>

          <span className="min-w-0 truncate font-mono text-[10.5px] font-medium whitespace-nowrap text-[#6e6e73]">
            <span className="text-[#0071E3]">●</span> 30 FPS · Retina · Clarify.app
          </span>
        </div>
      </div>
    </div>
  );
}
