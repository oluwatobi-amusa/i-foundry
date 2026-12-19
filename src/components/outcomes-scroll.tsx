import { useEffect, useRef } from "react";

/** Keeps the image motion and scroll reset local to the outcomes section. */
export function OutcomesScroll() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = anchor.current?.closest<HTMLElement>("#outcomes");
    if (!section) return;
    const scenes = Array.from(section.querySelectorAll<HTMLElement>(".outcome-scene"));
    const images = scenes.map((scene) => scene.querySelector<HTMLElement>(".outcome-scene-image"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function paint() {
      frame = 0;
      if (!section) return;
      const viewport = section.getBoundingClientRect();
      const offsets = scenes.map((scene) => {
        const rect = scene.getBoundingClientRect();
        const distance = viewport.top + section.clientHeight / 2 - (rect.top + rect.height / 2);
        return reducedMotion.matches ? 0 : Math.max(-rect.height * 0.15, Math.min(rect.height * 0.15, distance * 0.2));
      });
      images.forEach((image, index) => {
        if (image) image.style.transform = `translate3d(0, ${offsets[index]}px, 0)`;
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function reset() {
      section?.scrollTo({ top: 0, behavior: "instant" });
      schedule();
    }

    // Reset after the section is fully offscreen, including anchor and back navigation.
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) reset();
    });
    visibility.observe(section);
    const resize = new ResizeObserver(schedule);
    resize.observe(section);
    section.addEventListener("scroll", schedule, { passive: true });
    reducedMotion.addEventListener("change", schedule);
    reset();

    return () => {
      visibility.disconnect();
      resize.disconnect();
      section.removeEventListener("scroll", schedule);
      reducedMotion.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
      images.forEach((image) => image?.style.removeProperty("transform"));
    };
  }, []);

  return <span ref={anchor} hidden aria-hidden="true" />;
}
