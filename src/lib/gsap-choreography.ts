import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let pluginRegistered = false;

function ensureGsapPlugins(): void {
  if (!pluginRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    pluginRegistered = true;
  }
}

function isReducedMotionActive(override?: boolean): boolean {
  if (typeof override === "boolean") {
    return override;
  }
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface GsapChoreographyHandle {
  readonly isActive: boolean;
  /** Cards that currently hold a tilt tween; cards removed from the page are released on the next pointer move. */
  readonly trackedCardCount: number;
  dispose(): void;
}

const TILT_PERSPECTIVE = 1000;

/** A [data-reveal] card still waiting for its scroll reveal carries a translate offset that a tilt must not bake in. */
function isRevealPending(card: HTMLElement): boolean {
  return (
    card.hasAttribute("data-reveal") &&
    !card.classList.contains("is-visible") &&
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("clarify-motion-ready")
  );
}

export function mountGsapPageChoreography(
  root: ParentNode = document,
  options?: { readonly reducedMotion?: boolean },
): GsapChoreographyHandle {
  if (isReducedMotionActive(options?.reducedMotion)) {
    return {
      isActive: false,
      trackedCardCount: 0,
      dispose: () => {},
    };
  }

  ensureGsapPlugins();
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-gsap-active", "true");
  }

  const ctx = gsap.context(() => {
    const heroStage = root.querySelector<HTMLElement>("[data-hero-video-stage]");
    if (heroStage) {
      gsap.fromTo(
        heroStage,
        {
          rotateX: 6.5,
          y: 18,
          scale: 0.972,
          transformPerspective: 1400,
          transformOrigin: "50% 0%",
        },
        {
          rotateX: 0,
          y: 0,
          scale: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: heroStage,
            start: "top 92%",
            end: "top 36%",
            scrub: 0.5,
          },
        },
      );
    }

    const archFlow = root.querySelector<HTMLElement>("[data-architecture-flow]");
    const archSteps = archFlow
      ? Array.from(archFlow.querySelectorAll<HTMLElement>("[data-arch-step]"))
      : [];
    if (archFlow && archSteps.length > 0) {
      gsap.fromTo(
        archSteps,
        { y: 14, scale: 0.985 },
        {
          y: 0,
          scale: 1,
          duration: 0.52,
          stagger: 0.075,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: archFlow,
            start: "top 86%",
            once: true,
          },
        },
      );
    }
  });

  interface CardTiltHandle {
    readonly rotateXTo: gsap.QuickToFunc;
    readonly rotateYTo: gsap.QuickToFunc;
  }

  const tiltByCard = new WeakMap<HTMLElement, CardTiltHandle>();
  const touchedCards = new Set<HTMLElement>();

  const releaseDetachedCards = () => {
    for (const tracked of touchedCards) {
      if (!tracked.isConnected) {
        gsap.killTweensOf(tracked);
        touchedCards.delete(tracked);
      }
    }
  };

  const ensureCardTilt = (card: HTMLElement): CardTiltHandle => {
    let existing = tiltByCard.get(card);
    if (!existing) {
      existing = {
        rotateXTo: gsap.quickTo(card, "rotateX", {
          duration: 0.34,
          ease: "power3.out",
        }),
        rotateYTo: gsap.quickTo(card, "rotateY", {
          duration: 0.34,
          ease: "power3.out",
        }),
      };
      tiltByCard.set(card, existing);
      touchedCards.add(card);
    }
    // A filter tween ends with clearProps: "transform", which also drops the perspective; restore it before tilting.
    if (gsap.getProperty(card, "transformPerspective") !== TILT_PERSPECTIVE) {
      gsap.set(card, { transformPerspective: TILT_PERSPECTIVE });
    }
    return existing;
  };

  const onDelegatedMove = (rawEvent: Event) => {
    const event = rawEvent as PointerEvent | MouseEvent;
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const card = target.closest(".clarify-bento-card");
    if (!(card instanceof HTMLElement) || isRevealPending(card)) {
      return;
    }
    releaseDetachedCards();
    const rect = card.getBoundingClientRect();
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      typeof event.clientX !== "number" ||
      typeof event.clientY !== "number" ||
      Number.isNaN(event.clientX) ||
      Number.isNaN(event.clientY)
    ) {
      return;
    }
    const tilt = ensureCardTilt(card);
    const localX = event.clientX - rect.left;
    const localY = event.clientY - rect.top;
    card.style.setProperty("--card-mouse-x", `${Math.round(localX)}px`);
    card.style.setProperty("--card-mouse-y", `${Math.round(localY)}px`);
    const nx = (localX / rect.width) * 2 - 1;
    const ny = (localY / rect.height) * 2 - 1;
    tilt.rotateXTo(-ny * 2.6);
    tilt.rotateYTo(nx * 2.6);
  };

  const onDelegatedOut = (rawEvent: Event) => {
    const event = rawEvent as PointerEvent | MouseEvent;
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const card = target.closest(".clarify-bento-card");
    if (!(card instanceof HTMLElement)) {
      return;
    }
    const related = event.relatedTarget;
    if (related instanceof Node && card.contains(related)) {
      return;
    }
    const tilt = tiltByCard.get(card);
    if (tilt) {
      tilt.rotateXTo(0);
      tilt.rotateYTo(0);
    }
  };

  root.addEventListener("pointermove", onDelegatedMove, { passive: true });
  root.addEventListener("pointerout", onDelegatedOut, { passive: true });

  return {
    isActive: true,
    get trackedCardCount() {
      return touchedCards.size;
    },
    dispose() {
      root.removeEventListener("pointermove", onDelegatedMove);
      root.removeEventListener("pointerout", onDelegatedOut);
      for (const card of touchedCards) {
        gsap.killTweensOf(card);
        if (card.isConnected) {
          gsap.set(card, { clearProps: "transform" });
        }
      }
      touchedCards.clear();
      ctx.revert();
      if (typeof document !== "undefined") {
        document.documentElement.removeAttribute("data-gsap-active");
      }
    },
  };
}

export function animateStageSwitch(
  container: HTMLElement | null,
  options?: { readonly reducedMotion?: boolean },
): boolean {
  if (!container || isReducedMotionActive(options?.reducedMotion)) {
    return false;
  }
  gsap.killTweensOf(container);
  gsap.fromTo(
    container,
    { opacity: 0.64, y: 8, scale: 0.992 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.34,
      ease: "expo.out",
      clearProps: "transform",
    },
  );
  return true;
}

export function animateBentoFilter(
  container: HTMLElement | null,
  options?: { readonly reducedMotion?: boolean },
): boolean {
  if (!container || isReducedMotionActive(options?.reducedMotion)) {
    return false;
  }
  const cards = Array.from(
    container.querySelectorAll<HTMLElement>(".clarify-bento-card"),
  );
  if (cards.length === 0) {
    return false;
  }
  // Kill only earlier filter tweens: the cards' rotateX/rotateY tilt tweens must survive a filter change.
  gsap.killTweensOf(cards, "opacity,y");
  gsap.fromTo(
    cards,
    { opacity: 0.72, y: 10 },
    {
      opacity: 1,
      y: 0,
      duration: 0.3,
      stagger: 0.03,
      ease: "power3.out",
      clearProps: "transform",
    },
  );
  return true;
}
