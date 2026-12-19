import { ArrowDown, ArrowUp, ChevronsUp } from "lucide-react";
import { useEffect, useState } from "react";
import gamepadIcon from "@/assets/gamepad_up.svg";

export function SectionNavigation() {
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sections, setSections] = useState<HTMLElement[]>([]);

  useEffect(() => {
    const pageSections = Array.from(
      document.querySelectorAll<HTMLElement>(".foundry-home > section[id]"),
    );
    setSections(pageSections);
    let frame = 0;
    function update() {
      frame = 0;
      let active = 0;
      pageSections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= 130) active = index;
      });
      setCurrent(active);
      setVisible(window.scrollY > 200);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!visible || sections.length === 0) return null;
  const previous = sections[Math.max(0, current - 1)]?.id ?? "top";
  const next = sections[Math.min(sections.length - 1, current + 1)]?.id ?? "top";

  return (
    <nav
      className={`section-navigation${expanded ? " is-expanded" : ""}`}
      aria-label="Section controls"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setExpanded(false);
      }}
    >
      <div className="section-navigation-actions" aria-hidden={!expanded}>
        <a href={`#${next}`} tabIndex={expanded ? 0 : -1} aria-label="Next section">
          <ArrowDown size={18} aria-hidden="true" />
          <span>Next</span>
        </a>
        <a href={`#${previous}`} tabIndex={expanded ? 0 : -1} aria-label="Previous section">
          <ArrowUp size={18} aria-hidden="true" />
          <span>Previous</span>
        </a>
        <a href="#top" tabIndex={expanded ? 0 : -1} aria-label="Back to top">
          <ChevronsUp size={18} aria-hidden="true" />
          <span>Back to top</span>
        </a>
      </div>
      <button
        type="button"
        className="section-navigation-trigger"
        aria-label={expanded ? "Close section controls" : "Open section controls"}
        aria-expanded={expanded}
        onClick={() => setExpanded(true)}
      >
        <img src={gamepadIcon} alt="" width="28" height="28" />
      </button>
    </nav>
  );
}
