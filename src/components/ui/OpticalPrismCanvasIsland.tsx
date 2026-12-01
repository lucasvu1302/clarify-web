import { useEffect, useRef, useState } from "react";
import type { OpticalRendererLike } from "@/lib/three-optical-scene";

function browserHasWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    const gl = (probe.getContext("webgl2") ?? probe.getContext("webgl")) as
      | WebGLRenderingContext
      | null;
    // Release the probe context at once: browsers cap the number of live WebGL contexts.
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function OpticalPrismCanvasIsland({
  compact = false,
  createRenderer,
}: {
  readonly compact?: boolean;
  readonly createRenderer?: (
    canvas: HTMLCanvasElement,
  ) => OpticalRendererLike | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setEnabled(!media.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setEnabled(!event.matches);
    };
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) {
      return;
    }
    // three.js (about 540 KB) loads only when the prism can actually draw: motion allowed and WebGL present.
    if (!createRenderer && !browserHasWebGL()) {
      return;
    }

    let cancelled = false;
    let teardown: (() => void) | null = null;

    void import("@/lib/three-optical-scene").then(({ createOpticalPrismScene }) => {
      if (cancelled) {
        return;
      }
      const controller = createOpticalPrismScene(canvas, { createRenderer });
      if (!controller.isWebGLAvailable) {
        controller.dispose();
        return;
      }

      const onPointerMove = (event: PointerEvent) => {
        const vw = Math.max(window.innerWidth, 1);
        const vh = Math.max(window.innerHeight, 1);
        const nx = (event.clientX / vw) * 2 - 1;
        const ny = (event.clientY / vh) * 2 - 1;
        controller.setPointer(nx, ny);
      };

      const onResize = () => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || 380;
        controller.resize(w, h, window.devicePixelRatio || 1);
      };

      let observer: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (entry) {
              controller.setPaused(!entry.isIntersecting);
            }
          },
          { threshold: 0.02 },
        );
        observer.observe(canvas);
      }

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });

      teardown = () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", onResize);
        observer?.disconnect();
        controller.dispose();
      };
    }).catch(() => {
      // The scene chunk could not load (for example a tab left open across a deploy): keep the page without it.
    });

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [enabled, createRenderer]);

  if (!enabled) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      data-three-optical-canvas="true"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 mx-auto w-full max-w-5xl select-none ${
        compact ? "h-64 opacity-55" : "h-[26rem] opacity-75 sm:h-[30rem]"
      }`}
    />
  );
}
