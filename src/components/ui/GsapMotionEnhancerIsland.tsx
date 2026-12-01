import { useEffect } from "react";
import { mountGsapPageChoreography } from "@/lib/gsap-choreography";

export function GsapMotionEnhancerIsland() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let handle = mountGsapPageChoreography(document);
    // Reduce Motion can change mid-visit: tear the choreography down, and mount it again when motion is allowed.
    const onChange = () => {
      handle.dispose();
      handle = mountGsapPageChoreography(document);
    };
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
      handle.dispose();
    };
  }, []);

  return <span data-gsap-motion-enhancer="true" className="hidden" aria-hidden="true" />;
}
