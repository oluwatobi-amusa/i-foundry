import { useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export const FOOTER_COPYRIGHT = "© 2026 INNOVATORS FOUNDRY";
export const FOOTER_LOCATIONS = "Lagos · Abuja · Online";

const HOME_SECTIONS = [
  { id: "hero", text: "This is where your next chapter begins.", target: "mindset" },
  { id: "mindset", text: "Your potential is the starting point. Discover the journey ahead.", target: "journey" },
  { id: "journey", text: "Follow your curiosity toward the possibilities ahead.", target: "future" },
  { id: "future", text: "Now take one idea from possibility to reality.", target: "build" },
  { id: "build", text: "See who you become along the way.", target: "transformation" },
  { id: "transformation", text: "Leave with the work to prove your growth.", target: "outcomes" },
  { id: "outcomes", text: "Take your new skills into the real world.", target: "exposure" },
  { id: "exposure", text: "Make room for these experiences in your life.", target: "programme" },
  { id: "programme", text: "Let’s clear up your questions before you begin.", target: "faq" },
  { id: "faq", text: "You have the answers. Now take your next step.", target: "your-move" },
  { id: "your-move", text: "Your next chapter starts with joining the innovators.", target: "/join" },
] as const;

type BottomBarProps = {
  home: boolean;
  contentRef: RefObject<HTMLElement | null>;
  activeIndex: number;
  setActiveIndex: Dispatch<SetStateAction<number>>;
};

export function BottomBar({ home, contentRef, activeIndex, setActiveIndex }: BottomBarProps) {
  const [atTop, setAtTop] = useState(true);
  const [scrollable, setScrollable] = useState(home);
  const [bridgeVisible, setBridgeVisible] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const transitionLock = useRef(false);

  useEffect(() => {
    const scroller = contentRef.current!;
    if (!scroller) return;

    function updateScrollState() {
      setAtTop(home ? activeIndex === 0 : scroller.scrollTop <= 4);
      setScrollable(home ? activeIndex > 0 : scroller.scrollHeight > scroller.clientHeight + 1);
    }
    updateScrollState();
    if (!home) scroller.addEventListener("scroll", updateScrollState, { passive: true });

    function handleResize() {
      updateScrollState();
    }
    const resizeObserver = new ResizeObserver(handleResize);
    window.addEventListener("resize", handleResize);
    resizeObserver.observe(scroller);
    Array.from(scroller.children).forEach((child) => resizeObserver.observe(child));

    return () => {
      scroller.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
    };
  }, [activeIndex, contentRef, home]);

  useEffect(() => {
    if (!home) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setBridgeVisible(reduceMotion);
    if (reduceMotion) return;
    const timer = window.setTimeout(() => setBridgeVisible(true), 16);
    return () => window.clearTimeout(timer);
  }, [activeIndex, home]);

  function moveTo(index: number) {
    if (transitionLock.current || index < 0 || index >= HOME_SECTIONS.length) return;
    const section = HOME_SECTIONS[index];
    if (!section) return;
    transitionLock.current = true;
    setTransitioning(true);
    window.setTimeout(() => {
      transitionLock.current = false;
      setTransitioning(false);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380);
    setActiveIndex(index);
  }

  function backToTop() {
    moveTo(0);
  }

  if (home) {
    const current = HOME_SECTIONS[activeIndex] ?? HOME_SECTIONS[0];
    const previousDisabled = activeIndex === 0;
    const nextDisabled = activeIndex === HOME_SECTIONS.length - 1;
    return (
      <nav className="bottom-bar bottom-bar-home" aria-label="Section controls">
        <div className="bottom-bar-inner">
          <div className="bottom-bridge-region" aria-live="polite" aria-atomic="true">
            {current.target.startsWith("/") ? (
              <a
                className={`bottom-bridge-text${bridgeVisible ? " is-visible" : ""}`}
                href={current.target}
              >
                {current.text}
              </a>
            ) : (
              <a
                className={`bottom-bridge-text${bridgeVisible ? " is-visible" : ""}`}
                href={`#${current.target}`}
                onClick={(event) => { event.preventDefault(); moveTo(activeIndex + 1); }}
              >
                {current.text}
              </a>
            )}
          </div>
          <div className="bottom-bar-controls">
            <button
              type="button"
              aria-label="Previous section"
              aria-disabled={previousDisabled}
              disabled={previousDisabled || transitioning}
              onClick={() => moveTo(activeIndex - 1)}
            >
              <ChevronUp size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next section"
              aria-disabled={nextDisabled}
              disabled={nextDisabled || transitioning}
              onClick={() => moveTo(activeIndex + 1)}
            >
              <ChevronDown size={19} aria-hidden="true" />
            </button>
            <span className="bottom-bar-divider" aria-hidden="true" />
            <button
              type="button"
              className="bottom-back-top"
              aria-disabled={atTop}
              disabled={atTop}
              onClick={backToTop}
            >
              Back to top
            </button>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <footer className="bottom-bar bottom-bar-site" aria-label="Site information">
      <div className="bottom-bar-inner">
        <span>{FOOTER_COPYRIGHT}</span>
        <div className="bottom-site-right">
          <span>{FOOTER_LOCATIONS}</span>
          {scrollable && (
            <button
              type="button"
              className="bottom-back-top"
              aria-disabled={atTop}
              disabled={atTop}
              onClick={backToTop}
            >
              Back to top
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
