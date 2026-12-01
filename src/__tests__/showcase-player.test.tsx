import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ShowcasePlayer } from "@/components/features/ShowcasePlayer";

describe("Native Clarify.app Retina <video> showcase player & autoplay rejection recovery (R2.a, R2.b)", () => {
  it("renders native <video> with Retina MP4 & PNG poster paths right from initial mount", async () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});

    try {
      const { container, unmount } = render(
        <ShowcasePlayer
          variant="hero"
          locale="vi"
          title="Clarify · Checkup"
        />,
      );

      const video = container.querySelector(
        'video[data-showcase-video="hero"]',
      ) as HTMLVideoElement | null;
      expect(video).not.toBeNull();
      expect(video).toHaveAttribute("src", "/videos/vi/hero.mp4");
      expect(
        container.querySelector('img[data-showcase-poster="hero"]'),
      ).toHaveAttribute("src", "/videos/vi/hero-poster.png");
      expect(video?.muted).toBe(true);
      expect(video?.loop).toBe(true);
      expect(video).toHaveAttribute("playsinline");

      await waitFor(() => {
        expect(playSpy).toHaveBeenCalled();
      });
      unmount();
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
    }
  });

  it("recovers cleanly to paused poster state in both vi and en when HTMLMediaElement.play() rejects (R2.b)", async () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() =>
        Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError")),
      );
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});

    try {
      for (const [locale, expectedLabel, posterTitle] of [
        ["vi", "Phát hoạt cảnh", "Poster VI Dự Phòng"],
        ["en", "Play showcase", "Fallback Poster EN"],
      ] as const) {
        const { container, unmount } = render(
          <ShowcasePlayer
            variant="hero"
            locale={locale}
            title={posterTitle}
          />,
        );

        const btn = await waitFor(() =>
          screen.getByRole("button", { name: expectedLabel }),
        );
        expect(btn).not.toHaveAttribute("aria-pressed");
        expect(
          container.querySelector(`img[data-showcase-poster][src="/videos/${locale}/hero-poster.png"]`),
        ).not.toBeNull();

        fireEvent.click(btn);
        await waitFor(() => {
          expect(
            screen.getByRole("button", { name: expectedLabel }),
          ).not.toHaveAttribute("aria-pressed");
        });
        unmount();
      }
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
    }
  });

  it("clears manualPlayOverride when OS Reduce Motion turns on and resets playbackRejected on module switch", async () => {
    const originalMatchMedia = window.matchMedia;
    const mediaListeners: Array<(event: MediaQueryListEvent) => void> = [];
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
        mediaListeners.push(cb);
      },
      removeEventListener: vi.fn(),
    }));

    let rejectPlay = true;
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() =>
        rejectPlay
          ? Promise.reject(new DOMException("Blocked", "NotAllowedError"))
          : Promise.resolve(),
      );
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});

    try {
      const view = render(
        <ShowcasePlayer
          variant="feature"
          locale="en"
          featureSlug="checkup"
          title="Checkup"
        />,
      );

      // Initial play rejects -> paused
      const btn = await waitFor(() =>
        screen.getByRole("button", { name: "Play showcase" }),
      );
      expect(btn).not.toHaveAttribute("aria-pressed");

      // Switching module resets playbackRejected and plays cleanly
      rejectPlay = false;
      view.rerender(
        <ShowcasePlayer
          variant="feature"
          locale="en"
          featureSlug="storage-map"
          title="Storage Map"
        />,
      );
      const pauseBtn = await waitFor(() =>
        screen.getByRole("button", { name: "Pause showcase" }),
      );
      expect(pauseBtn).not.toHaveAttribute("aria-pressed");

      // Pause then Play while reducedMotion is false, then enable OS Reduce Motion -> pauses!
      fireEvent.click(pauseBtn);
      fireEvent.click(screen.getByRole("button", { name: "Play showcase" }));
      expect(
        screen.getByRole("button", { name: "Pause showcase" }),
      ).not.toHaveAttribute("aria-pressed");

      act(() => {
        mediaListeners[0]?.({ matches: true } as MediaQueryListEvent);
      });
      expect(
        screen.getByRole("button", { name: "Play showcase" }),
      ).not.toHaveAttribute("aria-pressed");

      view.unmount();
    } finally {
      window.matchMedia = originalMatchMedia;
      playSpy.mockRestore();
      pauseSpy.mockRestore();
    }
  });

  it("syncs button state on native browser pause and auto-resumes on canplay, visibilitychange, and error recovery", async () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});
    const loadSpy = vi
      .spyOn(HTMLMediaElement.prototype, "load")
      .mockImplementation(() => {});

    try {
      const view = render(
        <ShowcasePlayer
          variant="hero"
          locale="vi"
          title="Clarify · Checkup"
        />,
      );

      const video = view.container.querySelector(
        'video[data-showcase-video="hero"]',
      ) as HTMLVideoElement;
      expect(video).not.toBeNull();

      await waitFor(() => {
        expect(playSpy).toHaveBeenCalled();
      });
      expect(video.defaultMuted).toBe(true);
      expect(video.muted).toBe(true);
      expect(video).toHaveAttribute("preload", "auto");

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: "Tạm dừng hoạt cảnh" }),
        ).not.toHaveAttribute("aria-pressed");
      });

      // Simulate Chromium background-tab media suspend firing native `pause` on <video>, then `play`/`playing`
      act(() => {
        fireEvent.pause(video);
      });
      expect(
        screen.getByRole("button", { name: "Phát hoạt cảnh" }),
      ).not.toHaveAttribute("aria-pressed");
      act(() => {
        fireEvent.play(video);
        fireEvent.playing(video);
      });
      expect(
        screen.getByRole("button", { name: "Tạm dừng hoạt cảnh" }),
      ).not.toHaveAttribute("aria-pressed");

      // Hidden visibilitychange is ignored; visible visibilitychange resumes paused playback
      act(() => {
        fireEvent.pause(video);
      });
      playSpy.mockClear();
      Object.defineProperty(document, "visibilityState", {
        value: "hidden",
        configurable: true,
      });
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
      expect(playSpy).not.toHaveBeenCalled();

      Object.defineProperty(document, "visibilityState", {
        value: "visible",
        configurable: true,
      });
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await waitFor(() => {
        expect(playSpy).toHaveBeenCalledTimes(1);
      });

      // Simulate `canplay` firing while paused & eligible -> resumes playback
      act(() => {
        fireEvent.pause(video);
      });
      playSpy.mockClear();
      act(() => {
        fireEvent.canPlay(video);
      });
      await waitFor(() => {
        expect(playSpy).toHaveBeenCalledTimes(1);
      });

      // Simulate transient HTTP 206 Range error on server restart -> reloads once & replays
      playSpy.mockClear();
      act(() => {
        fireEvent.error(video);
      });
      expect(loadSpy).toHaveBeenCalledTimes(1);
      await waitFor(() => {
        expect(playSpy).toHaveBeenCalledTimes(1);
      });

      view.unmount();
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      loadSpy.mockRestore();
    }
  });
});

type IoCallback = (entries: Array<{ isIntersecting: boolean }>) => void;

function installIo(): { fire: (visible: boolean) => void; restore: () => void } {
  const original = globalThis.IntersectionObserver;
  const callbacks: IoCallback[] = [];
  globalThis.IntersectionObserver = class {
    constructor(cb: IoCallback) {
      callbacks.push(cb);
    }
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
  return {
    fire: (visible) => {
      act(() => {
        for (const cb of callbacks) cb([{ isIntersecting: visible }]);
      });
    },
    restore: () => {
      globalThis.IntersectionObserver = original;
    },
  };
}

describe("ShowcasePlayer playback recovery, lazy media and accessible control (SPEC-CLARIFY-2026-11-30-003 R5)", () => {
  it("keeps autoplay after an AbortError from scrolling away and plays again in view (R5.a)", async () => {
    const io = installIo();
    let mode: "abort" | "ok" = "abort";
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() =>
      mode === "abort"
        ? Promise.reject(new DOMException("The play() request was interrupted by a call to pause()", "AbortError"))
        : Promise.resolve(),
    );
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    try {
      render(<ShowcasePlayer variant="feature" locale="en" featureSlug="checkup" title="Checkup" />);
      io.fire(true);
      await waitFor(() => expect(playSpy).toHaveBeenCalledTimes(1));
      io.fire(false);
      mode = "ok";
      playSpy.mockClear();
      io.fire(true);
      await waitFor(() => expect(playSpy).toHaveBeenCalledTimes(1));
      expect(screen.getByRole("button", { name: "Pause showcase" })).toBeInTheDocument();
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      io.restore();
    }
  });

  it("shows Play and stops retrying after NotAllowedError until the user clicks (R5.b)", async () => {
    const io = installIo();
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.reject(new DOMException("blocked", "NotAllowedError")));
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    try {
      render(<ShowcasePlayer variant="feature" locale="vi" featureSlug="storage-map" title="Storage Map" />);
      io.fire(true);
      await waitFor(() => expect(screen.getByRole("button", { name: "Phát hoạt cảnh" })).toBeInTheDocument());
      playSpy.mockClear();
      io.fire(false);
      io.fire(true);
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(playSpy).not.toHaveBeenCalled();
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      io.restore();
    }
  });

  it("renders no video source or poster attribute before the player nears the viewport (R5.c)", async () => {
    const { renderToString } = await import("react-dom/server");
    const html = renderToString(
      <ShowcasePlayer variant="feature" locale="vi" featureSlug="file-review" title="Rà soát tệp" />,
    );
    const video = html.match(/<video[^>]*>/)?.[0] ?? "";
    expect(video).not.toBe("");
    expect(video).not.toMatch(/\ssrc=/);
    expect(video).not.toMatch(/\sposter=/);
    expect(html).toMatch(/<img[^>]*src="\/videos\/vi\/file-review-poster\.png"[^>]*loading="lazy"|<img[^>]*loading="lazy"[^>]*src="\/videos\/vi\/file-review-poster\.png"/);
  });

  it("loads the hero poster eagerly with high priority, feature posters lazily (F3)", async () => {
    const { renderToString } = await import("react-dom/server");
    const hero = renderToString(<ShowcasePlayer variant="hero" locale="en" title="Clarify" />);
    const heroImg = hero.match(/<img[^>]*data-showcase-poster="hero"[^>]*>/)?.[0] ?? "";
    expect(heroImg).toContain('loading="eager"');
    expect(heroImg).toContain('fetchPriority="high"');
    const feature = renderToString(
      <ShowcasePlayer variant="feature" locale="en" featureSlug="storage-map" title="Storage Map" />,
    );
    expect(feature.match(/<img[^>]*data-showcase-poster="storage-map"[^>]*>/)?.[0]).toContain('loading="lazy"');
  });

  it("clears the manual Play override when Reduce Motion turns back on (R5.d)", async () => {
    const io = installIo();
    const originalMatchMedia = window.matchMedia;
    const listeners: Array<(event: MediaQueryListEvent) => void> = [];
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => listeners.push(cb),
      removeEventListener: vi.fn(),
    }));
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    try {
      render(<ShowcasePlayer variant="hero" locale="en" title="Clarify" />);
      fireEvent.click(await screen.findByRole("button", { name: "Play showcase" }));
      expect(screen.getByRole("button", { name: "Pause showcase" })).toBeInTheDocument();
      act(() => {
        for (const cb of listeners) cb({ matches: false } as MediaQueryListEvent);
      });
      act(() => {
        for (const cb of listeners) cb({ matches: true } as MediaQueryListEvent);
      });
      expect(screen.getByRole("button", { name: "Play showcase" })).toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      io.restore();
    }
  });

  it("reloads once after NotSupportedError and ignores the outcome of a superseded play()", async () => {
    const io = installIo();
    const rejections: Array<(error: DOMException) => void> = [];
    let call = 0;
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => {
      call += 1;
      if (call === 1) {
        return Promise.reject(new DOMException("bad source", "NotSupportedError"));
      }
      if (call === 2) {
        return Promise.resolve();
      }
      return new Promise<void>((_resolve, reject) => {
        rejections.push(reject);
      });
    });
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const loadSpy = vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    try {
      const view = render(
        <ShowcasePlayer variant="feature" locale="en" featureSlug="security" title="Security" />,
      );
      io.fire(true);
      await waitFor(() => expect(loadSpy).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(playSpy).toHaveBeenCalledTimes(2));
      expect(screen.getByRole("button", { name: "Pause showcase" })).toBeInTheDocument();

      // A third play() is still pending when the module switches; its late NotAllowedError must not block playback.
      const video = view.container.querySelector("video") as HTMLVideoElement;
      act(() => {
        fireEvent.canPlay(video);
        fireEvent.pause(video);
      });
      act(() => {
        fireEvent.canPlay(video);
      });
      await waitFor(() => expect(rejections.length).toBeGreaterThanOrEqual(1));
      view.rerender(
        <ShowcasePlayer variant="feature" locale="en" featureSlug="upkeep" title="Upkeep" />,
      );
      await act(async () => {
        rejections[0]!(new DOMException("late", "NotAllowedError"));
        await Promise.resolve();
      });
      expect(screen.queryByRole("button", { name: "Play showcase" })).toBeNull();
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      loadSpy.mockRestore();
      io.restore();
    }
  });

  it("labels the control by its action, matching the visible text, without aria-pressed (R5.i)", async () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    try {
      render(<ShowcasePlayer variant="hero" locale="vi" title="Clarify" />);
      const button = await screen.findByRole("button", { name: "Tạm dừng hoạt cảnh" });
      expect(button).not.toHaveAttribute("aria-pressed");
      expect(button).toHaveTextContent("Tạm dừng");
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
    }
  });
});

describe("ShowcasePlayer paths Vitest 4 counts as branches (SPEC-CLARIFY-2026-12-01-005 R2)", () => {
  // A mocked play() never starts jsdom's playback, so `paused` stays true; a clip that already plays needs it false.
  function markPlaying(video: HTMLVideoElement) {
    Object.defineProperty(video, "paused", { configurable: true, get: () => false });
  }

  function renderInView(io: ReturnType<typeof installIo>): HTMLVideoElement {
    const view = render(<ShowcasePlayer variant="feature" locale="en" featureSlug="checkup" title="Checkup" />);
    io.fire(true);
    return view.container.querySelector("video") as HTMLVideoElement;
  }

  it("shows Play when play() rejects with an error that is not a DOMException", async () => {
    const io = installIo();
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.reject(new Error("decoder crashed")));
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    try {
      renderInView(io);
      await waitFor(() => expect(playSpy).toHaveBeenCalledTimes(1));
      expect(await screen.findByRole("button", { name: "Play showcase" })).toBeInTheDocument();
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      io.restore();
    }
  });

  it("does not call play() again on canplay while the clip already plays", async () => {
    const io = installIo();
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    try {
      const video = renderInView(io);
      await waitFor(() => expect(playSpy).toHaveBeenCalledTimes(1));
      // A paused clip resumes on canplay, while a clip that already plays gets no second request.
      act(() => {
        fireEvent.canPlay(video);
      });
      expect(playSpy).toHaveBeenCalledTimes(2);
      markPlaying(video);
      act(() => {
        fireEvent.canPlay(video);
      });
      expect(playSpy).toHaveBeenCalledTimes(2);
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      io.restore();
    }
  });

  it("reloads only once when the video errors twice", async () => {
    const io = installIo();
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const loadSpy = vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    try {
      const video = renderInView(io);
      await waitFor(() => expect(playSpy).toHaveBeenCalledTimes(1));
      act(() => {
        fireEvent.error(video);
      });
      expect(loadSpy).toHaveBeenCalledTimes(1);
      act(() => {
        fireEvent.error(video);
      });
      expect(loadSpy).toHaveBeenCalledTimes(1);
      expect(playSpy).toHaveBeenCalledTimes(2);
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      loadSpy.mockRestore();
      io.restore();
    }
  });

  it("does not call play() again when the tab returns while the clip already plays", async () => {
    const io = installIo();
    const visibility = Object.getOwnPropertyDescriptor(document, "visibilityState");
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    try {
      const video = renderInView(io);
      await waitFor(() => expect(playSpy).toHaveBeenCalledTimes(1));
      // A paused clip resumes when the tab returns, while a clip that already plays gets no second request.
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
      expect(playSpy).toHaveBeenCalledTimes(2);
      markPlaying(video);
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
      expect(playSpy).toHaveBeenCalledTimes(2);
    } finally {
      if (visibility) {
        Object.defineProperty(document, "visibilityState", visibility);
      } else {
        Reflect.deleteProperty(document, "visibilityState");
      }
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      io.restore();
    }
  });
});
