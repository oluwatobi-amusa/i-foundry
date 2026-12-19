import { useEffect, useRef } from "react";

/** Only circled links navigate sections; each section retains its own overflow scrolling. */
export function LandingSections() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = anchor.current?.closest(".foundry-home");
    if (!root) return;
    const sections = [...root.querySelectorAll<HTMLElement>(":scope > section")];
    const attributes = sections.map((section) => ({
      section,
      tabIndex: section.getAttribute("tabindex"),
      label: section.getAttribute("aria-label"),
    }));
    sections.forEach((section) => {
      section.tabIndex = 0;
      section.setAttribute(
        "aria-label",
        section.querySelector("h1, h2")?.textContent?.trim() ?? "",
      );
    });

    function click(event: Event) {
      const mouse = event as MouseEvent;
      if (mouse.button !== 0 || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey)
        return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>(
        '.section-bridge[href^="#"]',
      );
      if (!link || link.hash.length < 2) return;
      const section = sections.find((candidate) => `#${candidate.id}` === link.hash);
      if (!section) return;
      event.preventDefault();
      root?.dispatchEvent(new Event("landing-section-navigation"));
      const top = window.scrollY + section.getBoundingClientRect().top;
      section.focus({ preventScroll: true });
      window.scrollTo({
        top,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
      window.history.pushState(window.history.state, "", link.hash);
    }

    root.addEventListener("click", click);
    return () => {
      root.removeEventListener("click", click);
      attributes.forEach(({ section, tabIndex, label }) => {
        if (tabIndex === null) section.removeAttribute("tabindex");
        else section.setAttribute("tabindex", tabIndex);
        if (label === null) section.removeAttribute("aria-label");
        else section.setAttribute("aria-label", label);
      });
    };
  }, []);

  return <span ref={anchor} hidden aria-hidden="true" />;
}
