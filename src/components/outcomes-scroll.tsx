import { useEffect, useRef } from "react";

/** Keeps the image motion and scroll reset local to the outcomes section. */
export function OutcomesScroll() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = anchor.current?.closest<HTMLElement>("#outcomes");
    if (!section) return;
    const scroller = section.querySelector<HTMLElement>(":scope > .section-scroll") ?? section;
    const scenes = Array.from(section.querySelectorAll<HTMLElement>(".outcome-scene"));
    const images = scenes.map((scene) => scene.querySelector<HTMLElement>(".outcome-scene-image"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function paint() {
      frame = 0;
      if (!section) return;
      const viewport = scroller.getBoundingClientRect();
      const offsets = scenes.map((scene) => {
        const rect = scene.getBoundingClientRect();
        const distance = viewport.top + scroller.clientHeight / 2 - (rect.top + rect.height / 2);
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
      schedule();
    }

    // Reset after the section is fully offscreen, including anchor and back navigation.
    const resize = new ResizeObserver(schedule);
    resize.observe(section);
    scroller.addEventListener("scroll", schedule, { passive: true });
    const root = section.closest(".foundry-home");
    const activate = (event: Event) => {
      if ((event as CustomEvent<{ id: string }>).detail?.id === "outcomes") reset();
      else images.forEach((image) => image?.style.removeProperty("transform"));
    };
    root?.addEventListener("landing-section-activate", activate);
    reducedMotion.addEventListener("change", schedule);
    reset();

    return () => {
      resize.disconnect();
      scroller.removeEventListener("scroll", schedule);
      root?.removeEventListener("landing-section-activate", activate);
      reducedMotion.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
      images.forEach((image) => image?.style.removeProperty("transform"));
    };
  }, []);

  return <span ref={anchor} hidden aria-hidden="true" />;
}
