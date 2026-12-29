import { useLayoutEffect, useRef } from "react";
import { revealHeadingParticles } from "@/lib/heading-particles";

/** Short settle time that groups scroll and resize events before the reveal starts. */
const REVEAL_DELAY_MS = 100;

/** Landing-page enhancement; all semantic headings stay in their existing layout. */
export function HeadingParticleReveals() {
  const anchor = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const root = anchor.current?.closest(".foundry-home");
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    // The hero and the closing section show their headings without the effect.
    const headings = [...root.querySelectorAll<HTMLElement>(":scope > section:not(#your-move) .section-heading:not(#hero-title)")];
    const sections = [...root.querySelectorAll<HTMLElement>(":scope > section")];
    const originals = new Map(headings.map((heading) => [heading, heading.style.opacity]));
    const played = new Set<HTMLElement>();
    const cancellations = new Set<() => void>();
    const loadingContent = root.closest(".site-loaded-content");
    let disposed = false;
    let stopped = false;
    let fontsReady = false;
    let settled = false;
    let idleTimer = 0;

    // Prepare before paint so text cannot flash before its first reveal.
    headings.forEach((heading) => {
      heading.style.opacity = "0";
    });

    function finishAll() {
      stopped = true;
      settled = false;
      window.clearTimeout(idleTimer);
      cancellations.forEach((cancel) => cancel());
      headings.forEach((heading) => {
        heading.style.opacity = originals.get(heading) ?? "";
      });
    }

    function revealSettledSection() {
      if (
        disposed ||
        stopped ||
        !fontsReady ||
        document.hidden ||
        motion.matches ||
        loadingContent?.getAttribute("aria-busy") === "true"
      )
        return;
      const section = sections.find((candidate) => candidate.classList.contains("is-active-section"));
      if (!section) return;
      settled = true;
      for (const heading of headings) {
        const rect = heading.getBoundingClientRect();
        if (
          !section.contains(heading) ||
          played.has(heading) ||
          rect.bottom <= section.getBoundingClientRect().top ||
          rect.top >= section.getBoundingClientRect().bottom
        )
          continue;
        played.add(heading);
        cancellations.add(
          revealHeadingParticles(heading, originals.get(heading) ?? "", () => settled),
        );
      }
    }

    function schedule() {
      settled = false;
      window.clearTimeout(idleTimer);
      if (!disposed && !stopped) idleTimer = window.setTimeout(revealSettledSection, REVEAL_DELAY_MS);
    }

    function initialize() {
      if (
        disposed ||
        stopped ||
        !fontsReady ||
        motion.matches ||
        loadingContent?.getAttribute("aria-busy") === "true"
      )
        return;
      schedule();
    }

    const loadingObserver = new MutationObserver(initialize);
    if (loadingContent)
      loadingObserver.observe(loadingContent, { attributes: true, attributeFilter: ["aria-busy"] });
    void document.fonts.ready
      .then(() => {
        fontsReady = true;
        initialize();
      })
      .catch(finishAll);
    function motionChange() {
      if (motion.matches) finishAll();
    }
    function visibilityChange() {
      if (document.hidden) {
        settled = false;
        window.clearTimeout(idleTimer);
        cancellations.forEach((cancel) => cancel());
      } else schedule();
    }
    motion.addEventListener("change", motionChange);
    document.addEventListener("visibilitychange", visibilityChange);
    window.addEventListener("beforeprint", finishAll);
    // Capture includes scroll events from each section's overflow area.
    document.addEventListener("scroll", schedule, { capture: true, passive: true });
    document.addEventListener("scrollend", schedule, { capture: true, passive: true });
    function activate(event: Event) {
      const id = (event as CustomEvent<{ id: string }>).detail?.id;
      cancellations.forEach((cancel) => cancel());
      cancellations.clear();
      played.clear();
      headings.forEach((heading) => { heading.style.opacity = "0"; });
      if (sections.some((section) => section.id === id)) schedule();
    }
    root.addEventListener("landing-section-activate", activate);
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      disposed = true;
      finishAll();
      loadingObserver.disconnect();
      motion.removeEventListener("change", motionChange);
      document.removeEventListener("visibilitychange", visibilityChange);
      window.removeEventListener("beforeprint", finishAll);
      document.removeEventListener("scroll", schedule, true);
      document.removeEventListener("scrollend", schedule, true);
      root.removeEventListener("landing-section-activate", activate);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return <span ref={anchor} hidden aria-hidden="true" />;
}
