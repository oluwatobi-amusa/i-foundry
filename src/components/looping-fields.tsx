import { useEffect, useRef, type ReactNode } from "react";

export function LoopingFields({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const group = track?.querySelector<HTMLElement>(".future-loop-group");
    if (!viewport || !track || !group) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cycle = 0;
    let offset = 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let hovering = false;
    let focused = false;
    function measure() {
      const nextCycle = group!.getBoundingClientRect().width + parseFloat(getComputedStyle(track!).gap || "0");
      if (cycle > 0 && nextCycle !== cycle) offset = (offset / cycle) * nextCycle;
      cycle = nextCycle;
      if (cycle > 0) offset %= cycle;
      track!.style.transform = `translate3d(${-cycle + offset}px, 0, 0)`;
    }
    function tick(now: number) {
      const delta = last ? Math.min(now - last, 50) : 0;
      last = now;
      if (visible && !motion.matches && !hovering && !focused) {
        offset += delta * 0.035;
        if (offset >= cycle) offset -= cycle;
        track!.style.transform = `translate3d(${-cycle + offset}px, 0, 0)`;
      }
      frame = requestAnimationFrame(tick);
    }
    const enter = () => { hovering = true; };
    const leave = () => { hovering = false; };
    const focus = () => { focused = true; };
    const blur = () => { focused = false; };
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    const root = viewport.closest(".foundry-home");
    const activate = (event: Event) => {
      visible = (event as CustomEvent<{ id: string }>).detail?.id === "future";
      if (visible) measure();
    };
    root?.addEventListener("landing-section-activate", activate);
    viewport.addEventListener("mouseenter", enter);
    viewport.addEventListener("mouseleave", leave);
    viewport.addEventListener("focusin", focus);
    viewport.addEventListener("focusout", blur);
    measure();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      root?.removeEventListener("landing-section-activate", activate);
      viewport.removeEventListener("mouseenter", enter);
      viewport.removeEventListener("mouseleave", leave);
      viewport.removeEventListener("focusin", focus);
      viewport.removeEventListener("focusout", blur);
    };
  }, []);

  return (
    <div ref={viewportRef} className="future-grid future-loop" role="group" aria-label="Explore future fields">
      <div className="future-loop-track" ref={trackRef}>
        {[0, 1, 2].map((copy) => (
          <div className="future-loop-group" key={copy} aria-hidden={copy !== 1}>
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
