import fs from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { afterAll, describe, expect, it, vi } from "vitest";
import { FeaturesBentoIsland } from "@/components/features/FeaturesBentoIsland";
import { GsapMotionEnhancerIsland } from "@/components/ui/GsapMotionEnhancerIsland";
import { getProductConfig } from "@/data";
import { OpticalPrismCanvasIsland } from "@/components/ui/OpticalPrismCanvasIsland";
import {
  animateBentoFilter,
  animateStageSwitch,
  mountGsapPageChoreography,
} from "@/lib/gsap-choreography";
import {
  createOpticalPrismScene,
  OPTICAL_PRISM_PALETTE,
  type OpticalRendererLike,
} from "@/lib/three-optical-scene";

const FORBIDDEN_LEGACY_RE =
  /class="dark"|fuchsia-|#070412|#070312|#080314|#090048|#090418|#120b24|#df35e8|#8c28ff|#8a25a8|#6e3aff|#9d7bff|#9c6ade|#c678ff|#ff42b5|#ff6bf5|#6dff73/i;

function makeMockRenderer(): OpticalRendererLike & {
  renderCalls: number;
  disposed: boolean;
  lastSize: [number, number];
} {
  const state = {
    renderCalls: 0,
    disposed: false,
    lastSize: [0, 0] as [number, number],
    setPixelRatio: vi.fn(),
    setSize: (w: number, h: number) => {
      state.lastSize = [w, h];
    },
    setClearColor: vi.fn(),
    render: () => {
      state.renderCalls += 1;
    },
    dispose: () => {
      state.disposed = true;
    },
  };
  return state;
}

// ScrollTrigger runs for as long as the page: the choreography's first mount registers it, and registering starts a
// 250 ms sync interval on Node's timer queue and a requestAnimationFrame loop. Vitest closes jsdom and deletes
// requestAnimationFrame before this worker exits, so a sync tick in that gap threw "requestAnimationFrame is not
// defined" after every test had passed. The suite stops ScrollTrigger before it ends.
afterAll(async () => {
  // A no-op once the choreography has registered ScrollTrigger; disable() throws on one that was never registered.
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.killAll();
  ScrollTrigger.disable();
  const frames = vi.spyOn(window, "requestAnimationFrame");
  try {
    // Longer than one 250 ms ScrollTrigger sync tick: once the suite is done, nothing may ask for a frame.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(frames).not.toHaveBeenCalled();
  } finally {
    frames.mockRestore();
  }
});

describe("Three.js Optical Prism WebGL scene & GSAP page choreography (R4.a, R4.b, INV1)", () => {
  it("renders Three.js optical aperture rings, tracks pointer inertia, pauses offscreen, and disposes GPU resources (R4.a)", () => {
    expect(JSON.stringify(OPTICAL_PRISM_PALETTE)).not.toMatch(FORBIDDEN_LEGACY_RE);

    const canvas = document.createElement("canvas");
    Object.defineProperty(canvas, "clientWidth", { value: 640, configurable: true });
    Object.defineProperty(canvas, "clientHeight", { value: 360, configurable: true });

    const mockRenderer = makeMockRenderer();
    const controller = createOpticalPrismScene(canvas, {
      createRenderer: () => mockRenderer,
      autoStart: false,
    });

    expect(controller.isWebGLAvailable).toBe(true);
    expect(mockRenderer.lastSize).toEqual([640, 360]);

    controller.setPointer(0.65, -0.4);
    controller.stepFrame(16);
    controller.stepFrame(48);
    expect(mockRenderer.renderCalls).toBe(2);

    controller.resize(800, 450, 2);
    expect(mockRenderer.lastSize).toEqual([800, 450]);

    // Pausing stops frame rendering; unpausing resumes
    controller.setPaused(true);
    controller.stepFrame(80);
    expect(mockRenderer.renderCalls).toBe(2);

    controller.setPaused(false);
    controller.setPaused(false);
    controller.stepFrame(112);
    expect(mockRenderer.renderCalls).toBe(3);

    controller.dispose();
    controller.dispose();
    controller.resize(400, 300);
    controller.setPaused(true);
    expect(mockRenderer.disposed).toBe(true);

    // Auto-start RAF loop schedules, executes, pauses, resumes, and cancels on dispose
    const origRaf = window.requestAnimationFrame;
    const origCaf = window.cancelAnimationFrame;
    const rafCbs: FrameRequestCallback[] = [];
    window.requestAnimationFrame = vi.fn((cb: FrameRequestCallback) => {
      rafCbs.push(cb);
      return 77;
    });
    window.cancelAnimationFrame = vi.fn();
    try {
      const autoRenderer = makeMockRenderer();
      const autoCtrl = createOpticalPrismScene(document.createElement("canvas"), {
        createRenderer: () => autoRenderer,
      });
      rafCbs[0]?.(32);
      expect(autoRenderer.renderCalls).toBe(1);
      autoCtrl.setPaused(true);
      expect(window.cancelAnimationFrame).toHaveBeenCalledWith(77);
      // A frame callback that fires after pausing renders nothing and schedules no further frame
      const scheduledBeforePause = rafCbs.length;
      rafCbs[scheduledBeforePause - 1]?.(48);
      expect(autoRenderer.renderCalls).toBe(1);
      expect(rafCbs).toHaveLength(scheduledBeforePause);
      autoCtrl.setPaused(false);
      autoCtrl.dispose();
    } finally {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCaf;
    }
  });

  it("gracefully falls back when WebGL context creation fails or throws without crashing (R4.b)", () => {
    const canvas = document.createElement("canvas");
    const nullFallback = createOpticalPrismScene(canvas, {
      createRenderer: () => null,
    });
    expect(nullFallback.isWebGLAvailable).toBe(false);
    expect(() => {
      nullFallback.setPointer(0.2, 0.3);
      nullFallback.resize(300, 200);
      nullFallback.setPaused(true);
      nullFallback.stepFrame(32);
      nullFallback.dispose();
    }).not.toThrow();

    // Default browser path in jsdom (no WebGL context) and throwing getContext also fall back cleanly
    const defaultFallback = createOpticalPrismScene(canvas);
    expect(defaultFallback.isWebGLAvailable).toBe(false);
    defaultFallback.dispose();

    const throwingCanvas = document.createElement("canvas");
    throwingCanvas.getContext = () => {
      throw new Error("WebGL disabled by policy");
    };
    const thrownFallback = createOpticalPrismScene(throwingCanvas);
    expect(thrownFallback.isWebGLAvailable).toBe(false);

    // A context that three.js cannot drive (renderer constructor throws) also falls back cleanly
    const fakeGlCanvas = document.createElement("canvas");
    fakeGlCanvas.getContext = (() => ({})) as unknown as typeof fakeGlCanvas.getContext;
    const fakeGlFallback = createOpticalPrismScene(fakeGlCanvas);
    expect(fakeGlFallback.isWebGLAvailable).toBe(false);

    // A zero devicePixelRatio falls back to 1 when sizing the renderer
    const originalDpr = window.devicePixelRatio;
    Object.defineProperty(window, "devicePixelRatio", { value: 0, configurable: true });
    try {
      const dprRenderer = makeMockRenderer();
      const dprCtrl = createOpticalPrismScene(document.createElement("canvas"), {
        createRenderer: () => dprRenderer,
        autoStart: false,
      });
      expect(dprRenderer.setPixelRatio).toHaveBeenCalledWith(1);
      dprCtrl.dispose();
    } finally {
      Object.defineProperty(window, "devicePixelRatio", {
        value: originalDpr,
        configurable: true,
      });
    }
  });

  it("mounts OpticalPrismCanvasIsland with IntersectionObserver pause and skips WebGL under prefers-reduced-motion (R4.a, R4.b)", async () => {
    const originalMatchMedia = window.matchMedia;
    const originalIO = globalThis.IntersectionObserver;
    let observerCb: ((entries: Array<{ isIntersecting: boolean }>) => void) | null =
      null;
    let mediaChangeCb: ((event: MediaQueryListEvent) => void) | null = null;

    globalThis.IntersectionObserver = class {
      constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
        observerCb = cb;
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;

    try {
      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
          mediaChangeCb = cb;
        },
        removeEventListener: vi.fn(),
      }));

      const mockRenderer = makeMockRenderer();
      const view = render(
        <OpticalPrismCanvasIsland
          compact
          createRenderer={() => mockRenderer}
        />,
      );
      const canvas = view.container.querySelector(
        'canvas[data-three-optical-canvas="true"]',
      );
      expect(canvas).not.toBeNull();
      expect(canvas).toHaveAttribute("aria-hidden", "true");
      // The scene module loads with a dynamic import; wait until it observes the canvas
      await waitFor(() => expect(observerCb).not.toBeNull());

      window.dispatchEvent(
        new MouseEvent("pointermove", { clientX: 320, clientY: 180 }),
      );
      fireEvent(window, new Event("resize"));
      act(() => {
        observerCb?.([{ isIntersecting: false }]);
        observerCb?.([{ isIntersecting: true }]);
      });

      // Dynamic prefers-reduced-motion toggle at runtime tears down canvas cleanly
      act(() => {
        mediaChangeCb?.({ matches: true } as MediaQueryListEvent);
      });
      expect(
        view.container.querySelector("[data-three-optical-canvas]"),
      ).toBeNull();
      expect(mockRenderer.disposed).toBe(true);
      view.unmount();

      // Island graceful fallback when WebGL is unavailable while motion is enabled
      const nullRenderer = vi.fn(() => null);
      const noGlView = render(
        <OpticalPrismCanvasIsland createRenderer={nullRenderer} />,
      );
      expect(
        noGlView.container.querySelector("[data-three-optical-canvas]"),
      ).not.toBeNull();
      await waitFor(() => expect(nullRenderer).toHaveBeenCalled());
      noGlView.unmount();

      // Unmounting before the scene module resolves never creates a renderer
      const lateRenderer = vi.fn(() => makeMockRenderer());
      const earlyUnmount = render(<OpticalPrismCanvasIsland createRenderer={lateRenderer} />);
      earlyUnmount.unmount();
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });
      expect(lateRenderer).not.toHaveBeenCalled();

      // Initial reduced motion opt-out (R4.b)
      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));
      const reducedView = render(<OpticalPrismCanvasIsland compact />);
      expect(
        reducedView.container.querySelector("[data-three-optical-canvas]"),
      ).toBeNull();
      reducedView.unmount();
    } finally {
      window.matchMedia = originalMatchMedia;
      globalThis.IntersectionObserver = originalIO;
    }
  });

  it("drives GSAP ScrollTrigger stage elevation, Bento micro-tilt, stage switches, and reduced-motion opt-out (R4.a, R4.b)", () => {
    const host = document.createElement("div");
    host.innerHTML = `
      <div data-hero-video-stage="true"></div>
      <div data-architecture-flow="true">
        <div data-arch-step="1"></div>
        <div data-arch-step="2"></div>
      </div>
      <article class="clarify-bento-card" style="width:320px;height:240px;"></article>
    `;
    document.body.appendChild(host);

    const card = host.querySelector(".clarify-bento-card") as HTMLElement;
    card.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 320,
        height: 240,
        right: 320,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    const handle = mountGsapPageChoreography(host, { reducedMotion: false });
    expect(handle.isActive).toBe(true);
    expect(document.documentElement.getAttribute("data-gsap-active")).toBe("true");

    // Global CSS must not lock inline GSAP transforms behind animation-fill-mode: both or competing transform transitions
    const globalCss = fs.readFileSync(
      path.resolve(process.cwd(), "src/styles/global.css"),
      "utf8",
    );
    expect(globalCss).toMatch(/\.clarify-hero-stagger\s*\{[^}]*backwards/);
    expect(globalCss).toMatch(/\.clarify-card-enter\s*\{[^}]*backwards/);
    expect(globalCss).toContain('html[data-gsap-active="true"]');

    // Event without numeric coordinates or outside a card is safely ignored
    card.dispatchEvent(new Event("pointermove", { bubbles: true }));
    host.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, clientX: 10, clientY: 10 }),
    );

    const moveEvent = new MouseEvent("pointermove", {
      bubbles: true,
      clientX: 240,
      clientY: 60,
    });
    card.dispatchEvent(moveEvent);
    expect(card.style.getPropertyValue("--card-mouse-x")).toBe("240px");
    expect(card.style.getPropertyValue("--card-mouse-y")).toBe("60px");
    card.dispatchEvent(
      new MouseEvent("pointerout", { bubbles: true, relatedTarget: host }),
    );

    // Dynamically mounted card (e.g. after FeaturesBentoIsland category filter) also receives delegated GSAP micro-tilt
    const dynamicCard = document.createElement("article");
    dynamicCard.className = "clarify-bento-card";
    dynamicCard.getBoundingClientRect = card.getBoundingClientRect;
    host.appendChild(dynamicCard);
    dynamicCard.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, clientX: 160, clientY: 120 }),
    );
    expect(dynamicCard.style.getPropertyValue("--card-mouse-x")).toBe("160px");
    expect(dynamicCard.style.getPropertyValue("--card-mouse-y")).toBe("120px");
    // Internal child pointerout stays inside card, then leaving to host resets
    const innerSpan = document.createElement("span");
    dynamicCard.appendChild(innerSpan);
    dynamicCard.dispatchEvent(
      new MouseEvent("pointerout", { bubbles: true, relatedTarget: innerSpan }),
    );
    dynamicCard.dispatchEvent(
      new MouseEvent("pointerout", { bubbles: true, relatedTarget: host }),
    );

    expect(animateStageSwitch(card, { reducedMotion: false })).toBe(true);
    expect(animateBentoFilter(host, { reducedMotion: false })).toBe(true);
    expect(
      animateBentoFilter(document.createElement("div"), { reducedMotion: false }),
    ).toBe(false);
    expect(animateStageSwitch(null, { reducedMotion: false })).toBe(false);
    expect(animateBentoFilter(null, { reducedMotion: false })).toBe(false);

    handle.dispose();
    expect(document.documentElement.hasAttribute("data-gsap-active")).toBe(false);

    // Empty container without hero stage or arch steps mounts & disposes cleanly
    const emptyHandle = mountGsapPageChoreography(document.createElement("div"), {
      reducedMotion: false,
    });
    emptyHandle.dispose();

    // Reduced motion opt-out (R4.b)
    const reducedHandle = mountGsapPageChoreography(host, {
      reducedMotion: true,
    });
    expect(reducedHandle.isActive).toBe(false);
    expect(animateStageSwitch(card, { reducedMotion: true })).toBe(false);
    expect(animateBentoFilter(host, { reducedMotion: true })).toBe(false);
    reducedHandle.dispose();

    const enhancer = render(<GsapMotionEnhancerIsland />);
    expect(
      enhancer.container.querySelector('[data-gsap-motion-enhancer="true"]'),
    ).not.toBeNull();
    enhancer.unmount();

    host.remove();
  });
});

describe("GSAP choreography follows Reduce Motion and releases removed cards (SPEC-CLARIFY-2026-11-30-003 R5)", () => {
  function cardAt(host: HTMLElement): HTMLElement {
    const card = document.createElement("article");
    card.className = "clarify-bento-card";
    card.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 300, height: 200, right: 300, bottom: 200, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
    host.appendChild(card);
    return card;
  }

  function hover(card: HTMLElement) {
    card.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 200, clientY: 50 }));
  }

  it("disposes the scroll and tilt choreography when Reduce Motion turns on mid-visit, and mounts it again when it turns off (R5.e)", () => {
    const originalMatchMedia = window.matchMedia;
    let reduced = false;
    const listeners: Array<(event: MediaQueryListEvent) => void> = [];
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      get matches() {
        return reduced && query.includes("prefers-reduced-motion");
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => listeners.push(cb),
      removeEventListener: vi.fn(),
    }));
    try {
      const view = render(<GsapMotionEnhancerIsland />);
      expect(document.documentElement.getAttribute("data-gsap-active")).toBe("true");
      reduced = true;
      act(() => {
        for (const cb of listeners) cb({ matches: true } as MediaQueryListEvent);
      });
      expect(document.documentElement.hasAttribute("data-gsap-active")).toBe(false);
      reduced = false;
      act(() => {
        for (const cb of listeners) cb({ matches: false } as MediaQueryListEvent);
      });
      expect(document.documentElement.getAttribute("data-gsap-active")).toBe("true");
      view.unmount();
      expect(document.documentElement.hasAttribute("data-gsap-active")).toBe(false);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("stops tracking cards that left the DOM (R5.f)", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const cards = [cardAt(host), cardAt(host), cardAt(host)];
    const handle = mountGsapPageChoreography(host, { reducedMotion: false });
    for (const card of cards) hover(card);
    expect(handle.trackedCardCount).toBe(3);
    cards[0]!.remove();
    cards[1]!.remove();
    hover(cards[2]!);
    expect(handle.trackedCardCount).toBe(1);
    // pointerout from outside any card, or from a non-element target, is ignored
    host.dispatchEvent(new MouseEvent("pointerout", { bubbles: true }));
    document.dispatchEvent(new MouseEvent("pointerout"));
    host.dispatchEvent(new Event("pointerout"));
    handle.dispose();
    host.remove();
  });

  it("keeps the tilt perspective after a filter tween and never tilts a card that is not revealed yet (R5.h, WM13)", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const card = cardAt(host);
    const hidden = cardAt(host);
    hidden.setAttribute("data-reveal", "true");
    document.documentElement.classList.add("clarify-motion-ready");
    const handle = mountGsapPageChoreography(host, { reducedMotion: false });
    try {
      hover(card);
      expect(animateBentoFilter(host, { reducedMotion: false })).toBe(true);
      for (const tween of gsap.getTweensOf(host.querySelectorAll(".clarify-bento-card"))) {
        tween.progress(1);
      }
      hover(card);
      for (const tween of gsap.getTweensOf(card)) {
        tween.progress(1);
      }
      expect(card.style.transform).toContain("perspective(1000px)");

      hover(hidden);
      expect(hidden.style.transform).toBe("");
      expect(handle.trackedCardCount).toBe(1);
    } finally {
      document.documentElement.classList.remove("clarify-motion-ready");
      handle.dispose();
      host.remove();
    }

  });

  it("gives each Bento card its entrance once, at mount: none under a GSAP filter, never replayed (R5.h, F11)", () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const config = getProductConfig("en");
    const hasEntrance = (card: Element) => card.classList.contains("clarify-card-enter");
    const cardOf = (container: HTMLElement, slug: string) =>
      container.querySelector(`a[href="/en/features/${slug}"]`)!.closest(".clarify-bento-card")!;
    try {
      const view = render(<FeaturesBentoIsland config={config} />);
      const cards = () => Array.from(view.container.querySelectorAll(".clarify-bento-card"));
      expect(cards().every(hasEntrance)).toBe(true);

      // GSAP drives category changes: cards it mounts get no CSS entrance; the card that stayed keeps its class
      document.documentElement.setAttribute("data-gsap-active", "true");
      fireEvent.click(screen.getByRole("button", { name: config.labels.categoryLabels["security-privacy"] }));
      fireEvent.click(screen.getByRole("button", { name: config.labels.categoryLabels.all }));
      expect(cards()).toHaveLength(10);
      expect(hasEntrance(cardOf(view.container, "security"))).toBe(true);
      for (const card of cards().filter((card) => card !== cardOf(view.container, "security"))) {
        expect(hasEntrance(card)).toBe(false);
      }

      // A search keystroke must not add the class back to cards that never left (that would replay the entrance)
      document.documentElement.removeAttribute("data-gsap-active");
      const search = screen.getByRole("searchbox");
      fireEvent.change(search, { target: { value: "xcode" } });
      expect(cards().length).toBe(2);
      expect(cards().some(hasEntrance)).toBe(false);

      // Resetting from an empty search re-mounts cards that GSAP will not animate (category unchanged): CSS entrance
      fireEvent.change(search, { target: { value: "no-such-module" } });
      document.documentElement.setAttribute("data-gsap-active", "true");
      fireEvent.click(screen.getByRole("button", { name: config.labels.resetFiltersLabel }));
      expect(cards()).toHaveLength(10);
      expect(cards().every(hasEntrance)).toBe(true);
      view.unmount();
    } finally {
      document.documentElement.removeAttribute("data-gsap-active");
      playSpy.mockRestore();
      pauseSpy.mockRestore();
    }
  });

  it("stays active without matchMedia and ignores pointer events from a text node (SPEC-CLARIFY-2026-12-01-005 R2)", () => {
    // ScrollTrigger reads matchMedia when it first registers. Register it first, so this test checks only the
    // choreography's own reduced-motion check, whatever ran before it.
    gsap.registerPlugin(ScrollTrigger);
    const originalMatchMedia = window.matchMedia;
    // A listener that throws reaches the page as an error event, not as an exception from dispatchEvent.
    const errors: unknown[] = [];
    const onError = (event: ErrorEvent) => {
      errors.push(event.error);
      event.preventDefault();
    };
    window.addEventListener("error", onError);
    Object.defineProperty(window, "matchMedia", { value: undefined, configurable: true, writable: true });
    const host = document.createElement("div");
    document.body.appendChild(host);
    const label = document.createTextNode("Storage Map");
    host.appendChild(label);
    let handle: ReturnType<typeof mountGsapPageChoreography> | undefined;
    try {
      handle = mountGsapPageChoreography(host);
      expect(handle.isActive).toBe(true);
      label.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 10, clientY: 10 }));
      label.dispatchEvent(new MouseEvent("pointerout", { bubbles: true }));
      expect(errors).toEqual([]);
      expect(handle.trackedCardCount).toBe(0);
    } finally {
      handle?.dispose();
      host.remove();
      window.removeEventListener("error", onError);
      window.matchMedia = originalMatchMedia;
    }
  });

  it("leaves a card it never tilted alone on pointerout, and skips a tilted card that left the page when it disposes (SPEC-CLARIFY-2026-12-01-005 R2)", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const untouched = cardAt(host);
    const tilted = cardAt(host);
    const errors: unknown[] = [];
    const onError = (event: ErrorEvent) => {
      errors.push(event.error);
      event.preventDefault();
    };
    window.addEventListener("error", onError);
    const setSpy = vi.spyOn(gsap, "set");
    let handle: ReturnType<typeof mountGsapPageChoreography> | undefined;
    let disposed = false;
    try {
      handle = mountGsapPageChoreography(host, { reducedMotion: false });
      untouched.dispatchEvent(new MouseEvent("pointerout", { bubbles: true }));
      expect(errors).toEqual([]);
      expect(gsap.getTweensOf(untouched)).toHaveLength(0);

      hover(tilted);
      expect(handle.trackedCardCount).toBe(1);
      tilted.remove();
      setSpy.mockClear();
      handle.dispose();
      disposed = true;
      expect(setSpy.mock.calls.some(([target]) => target === tilted)).toBe(false);
    } finally {
      if (!disposed) {
        handle?.dispose();
      }
      setSpy.mockRestore();
      window.removeEventListener("error", onError);
      host.remove();
    }
  });

  it("leaves the cards' entrance to GSAP when filters reset from another category (SPEC-CLARIFY-2026-12-01-005 R2)", () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const config = getProductConfig("en");
    const hasEntrance = (card: Element) => card.classList.contains("clarify-card-enter");
    try {
      const view = render(<FeaturesBentoIsland config={config} />);
      const cards = () => Array.from(view.container.querySelectorAll(".clarify-bento-card"));
      document.documentElement.setAttribute("data-gsap-active", "true");
      fireEvent.click(screen.getByRole("button", { name: config.labels.categoryLabels["security-privacy"] }));
      fireEvent.change(screen.getByRole("searchbox"), { target: { value: "no-such-module" } });
      expect(cards()).toHaveLength(0);
      // Reset brings the category back to all, which GSAP animates, so no card also gets the CSS entrance.
      fireEvent.click(screen.getByRole("button", { name: config.labels.resetFiltersLabel }));
      expect(cards()).toHaveLength(10);
      expect(cards().some(hasEntrance)).toBe(false);
      view.unmount();
    } finally {
      document.documentElement.removeAttribute("data-gsap-active");
      playSpy.mockRestore();
      pauseSpy.mockRestore();
    }
  });
});

describe("Optical prism island paths Vitest 4 counts as branches (SPEC-CLARIFY-2026-12-01-005 R2)", () => {
  it("ignores an observer callback with no entry, and treats a zero pixel ratio as 1", async () => {
    const originalMatchMedia = window.matchMedia;
    const originalIO = globalThis.IntersectionObserver;
    const pixelRatio = Object.getOwnPropertyDescriptor(window, "devicePixelRatio");
    let observerCb: ((entries: Array<{ isIntersecting: boolean }>) => void) | null = null;
    globalThis.IntersectionObserver = class {
      constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
        observerCb = cb;
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    try {
      const renderer = makeMockRenderer();
      const view = render(<OpticalPrismCanvasIsland createRenderer={() => renderer} />);
      await waitFor(() => expect(observerCb).not.toBeNull());

      // An observer callback that carries no entry changes nothing.
      expect(() =>
        act(() => {
          observerCb?.([]);
        }),
      ).not.toThrow();
      expect(view.container.querySelector('canvas[data-three-optical-canvas="true"]')).not.toBeNull();

      // A browser that reports a device pixel ratio of 0 renders at 1.
      Object.defineProperty(window, "devicePixelRatio", { value: 0, configurable: true, writable: true });
      vi.mocked(renderer.setPixelRatio).mockClear();
      fireEvent(window, new Event("resize"));
      expect(renderer.setPixelRatio).toHaveBeenLastCalledWith(1);
      view.unmount();
    } finally {
      if (pixelRatio) {
        Object.defineProperty(window, "devicePixelRatio", pixelRatio);
      }
      window.matchMedia = originalMatchMedia;
      globalThis.IntersectionObserver = originalIO;
    }
  });

  it("draws without an IntersectionObserver and keeps following resizes (SPEC-CLARIFY-2026-12-01-007)", async () => {
    // The scene loads with a dynamic import. A test that unmounts as soon as the module starts loading reaches the
    // observer check only when the machine is idle, so this test waits for the scene itself.
    const originalMatchMedia = window.matchMedia;
    const io = Object.getOwnPropertyDescriptor(globalThis, "IntersectionObserver");
    Reflect.deleteProperty(globalThis, "IntersectionObserver");
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    try {
      const renderer = makeMockRenderer();
      const view = render(<OpticalPrismCanvasIsland createRenderer={() => renderer} />);
      // Once the scene has set up, a resize reaches the renderer.
      await waitFor(() => {
        vi.mocked(renderer.setPixelRatio).mockClear();
        fireEvent(window, new Event("resize"));
        expect(renderer.setPixelRatio).toHaveBeenCalled();
      });
      expect(view.container.querySelector('canvas[data-three-optical-canvas="true"]')).not.toBeNull();
      view.unmount();
      expect(renderer.disposed).toBe(true);
    } finally {
      window.matchMedia = originalMatchMedia;
      if (io) {
        Object.defineProperty(globalThis, "IntersectionObserver", io);
      }
    }
  });
});
