import { useEffect, useRef, type ReactNode } from "react";

export function LoopingFields({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = viewport?.querySelector<HTMLElement>(".future-loop-group");
    if (!viewport || !group) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cycle = 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let hovering = false;
    let focused = false;
    let touching = false;
    let resumeAt = 0;
    function measure() {
      cycle = group!.getBoundingClientRect().width + parseFloat(getComputedStyle(viewport!).columnGap || "0");
      viewport!.scrollLeft = cycle;
    }
    function wrap() {
      if (!cycle || !viewport) return;
      if (viewport.scrollLeft < cycle * 0.5) viewport.scrollLeft += cycle;
      else if (viewport.scrollLeft >= cycle * 1.5) viewport.scrollLeft -= cycle;
    }
    function tick(now: number) {
      const delta = last ? Math.min(now - last, 50) : 0;
      last = now;
      if (visible && !motion.matches && !hovering && !focused && !touching && now > resumeAt) {
        viewport!.scrollLeft += delta * 0.035;
        wrap();
      }
      frame = requestAnimationFrame(tick);
    }
    const enter = () => { hovering = true; };
    const leave = () => { hovering = false; };
    const focus = () => { focused = true; };
    const blur = () => { focused = false; };
    const down = () => { touching = true; };
    const up = () => { touching = false; resumeAt = performance.now() + 1500; };
    const wheel = () => { resumeAt = performance.now() + 1500; };
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    const observer = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; });
    observer.observe(viewport);
    viewport.addEventListener("scroll", wrap, { passive: true });
    viewport.addEventListener("mouseenter", enter);
    viewport.addEventListener("mouseleave", leave);
    viewport.addEventListener("focusin", focus);
    viewport.addEventListener("focusout", blur);
    viewport.addEventListener("pointerdown", down);
    viewport.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    measure();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      viewport.removeEventListener("scroll", wrap);
      viewport.removeEventListener("mouseenter", enter);
      viewport.removeEventListener("mouseleave", leave);
      viewport.removeEventListener("focusin", focus);
      viewport.removeEventListener("focusout", blur);
      viewport.removeEventListener("pointerdown", down);
      viewport.removeEventListener("wheel", wheel);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div ref={viewportRef} className="future-grid future-loop" role="region"
      aria-label="Explore future fields. Focus to pause; use arrow keys or swipe to browse." tabIndex={0}>
      {[0, 1, 2].map((copy) => (
        <div className="future-loop-group" key={copy} aria-hidden={copy !== 1}>
          {children}
        </div>
      ))}
    </div>
  );
}
