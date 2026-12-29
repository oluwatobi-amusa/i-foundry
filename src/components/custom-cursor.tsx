import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function CustomCursor() {
  const [mounted, setMounted] = useState(false);
  const cursor = useRef<SVGSVGElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const trail = useRef<SVGPathElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let interactive = false;
    let x = 0;
    let y = 0;
    let ringX = 0;
    let ringY = 0;
    let tailX = 0;
    let tailY = 0;
    let radius = 18;
    let previous = 0;

    function hide() {
      visible = false;
      cursor.current?.classList.remove("is-visible");
      document.documentElement.classList.remove("has-custom-cursor");
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }

    function draw(now: number) {
      if (!visible) return;
      const delta = previous ? Math.min(now - previous, 64) : 16;
      previous = now;
      const follow = motion.matches ? 1 : 1 - Math.exp(-delta / 85);
      const tailFollow = motion.matches ? 1 : 1 - Math.exp(-delta / 220);
      ringX += (x - ringX) * follow;
      ringY += (y - ringY) * follow;
      tailX += (x - tailX) * tailFollow;
      tailY += (y - tailY) * tailFollow;
      radius += ((interactive ? 26 : 18) - radius) * follow;
      dot.current?.setAttribute("cx", String(x));
      dot.current?.setAttribute("cy", String(y));
      ring.current?.setAttribute("cx", String(ringX));
      ring.current?.setAttribute("cy", String(ringY));
      ring.current?.setAttribute("r", String(radius));
      trail.current?.setAttribute("d", `M ${x} ${y} L ${tailX} ${tailY}`);
      frame = requestAnimationFrame(draw);
    }

    // The orange cursor is unreadable on the transformation section's background.
    function setNavy(navy: boolean) {
      cursor.current?.classList.toggle("is-navy", navy);
    }

    // Sections can change under a stationary pointer, without a pointermove. The
    // incoming section is not hit-testable yet, so rely on the id it announces.
    function sectionChange(event: Event) {
      const { id } = (event as CustomEvent<{ id: string }>).detail;
      const overStage = !!document.elementFromPoint(x, y)?.closest(".foundry-home");
      setNavy(overStage && id === "transformation");
    }

    function move(event: PointerEvent) {
      if (!pointer.matches || event.pointerType !== "mouse") {
        hide();
        return;
      }
      const target = event.target instanceof Element ? event.target : null;
      // Keep the native insertion cursor in editable fields and native media controls.
      if (target?.closest("input, textarea, select, [contenteditable], video, iframe")) {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      setNavy(!!target?.closest("#transformation"));
      interactive = !!target?.closest("a, button, summary, [role='button']");
      if (!visible) {
        ringX = x;
        ringY = y;
        tailX = x;
        tailY = y;
        visible = true;
        document.documentElement.classList.add("has-custom-cursor");
        cursor.current?.classList.add("is-visible");
        draw(performance.now());
      }
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) hide();
    }
    function visibility() {
      if (document.hidden) hide();
    }

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leave);
    window.addEventListener("landing-section-activate", sectionChange, true);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", visibility);
    pointer.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("landing-section-activate", sectionChange, true);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", visibility);
      pointer.removeEventListener("change", hide);
    };
  }, []);

  if (!mounted) return null;
  return createPortal((
    <svg ref={cursor} className="custom-cursor" aria-hidden="true" focusable="false">
      <path ref={trail} className="custom-cursor-trail" />
      <circle ref={ring} className="custom-cursor-ring" r="18" />
      <circle ref={dot} className="custom-cursor-dot" r="3.5" />
    </svg>
  ), document.body);
}
