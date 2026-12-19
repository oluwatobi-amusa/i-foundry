import { snapshotGlyphs } from "@/lib/glyph-snapshot";

const smoothstep = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

/** Disperse a measured copy of a heading; return an idempotent cancellation function. */
export function revealHeadingParticles(
  heading: HTMLElement,
  originalOpacity = heading.style.opacity,
  canAnimate: () => boolean = () => true,
) {
  let frame = 0;
  let canvas: HTMLCanvasElement | undefined;
  let finished = false;
  const viewportWidth = window.innerWidth;
  const resize = () => {
    // Mobile browser chrome changes viewport height while scrolling. That must
    // not cut off the fade; only a real responsive reflow invalidates the copy.
    if (window.innerWidth !== viewportWidth) finish();
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    canvas?.remove();
    heading.style.opacity = originalOpacity;
    window.removeEventListener("resize", resize);
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finish();
    return finish;
  }

  try {
    const snapshot = snapshotGlyphs(heading, window.innerWidth < 768);
    if (!snapshot) {
      finish();
      return finish;
    }
    const restingOpacity = Number.parseFloat(originalOpacity || "1");
    const margin = 160;
    const width = snapshot.width + margin * 2;
    const height = snapshot.height + margin * 2;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    Object.assign(canvas.style, {
      position: "fixed",
      width: `${width}px`,
      height: `${height}px`,
      pointerEvents: "none",
      zIndex: "60",
    });
    const context = canvas.getContext("2d");
    if (!context) {
      finish();
      return finish;
    }
    context.scale(ratio, ratio);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    const particles = snapshot.tiles.map((tile) => {
      const angle =
        Math.atan2(
          tile.y - snapshot.padding - snapshot.height / 2,
          tile.x - snapshot.padding - snapshot.width / 2,
        ) +
        (Math.random() - 0.5) * 1.5;
      const speed = 25 + Math.random() * 115;
      return {
        tile,
        vx: Math.cos(angle) * speed + 20,
        vy: Math.sin(angle) * speed - 30,
        delay: Math.random() * 0.16,
        grain: 0.35 + Math.random() * 0.5,
        curl: (Math.random() - 0.5) * 22,
        frequency: 2 + Math.random() * 3,
        opacity: 0.45 + Math.random() * 0.55,
      };
    });
    document.body.appendChild(canvas);
    window.addEventListener("resize", resize, { passive: true });
    const started = performance.now();
    let previousFrame = started;
    let elapsed = 0;
    const draw = (now: number) => {
      if (finished) return;
      // A dropped frame must not skip straight from visible dust to cleanup.
      if (canAnimate()) elapsed += Math.min(Math.max(0, now - previousFrame), 50) / 1000;
      previousFrame = now;
      const rect = heading.getBoundingClientRect();
      if (
        !heading.isConnected ||
        document.hidden ||
        Math.abs(rect.width - snapshot.width) > 1 ||
        Math.abs(rect.height - snapshot.height) > 1 ||
        rect.bottom < -margin ||
        rect.top > window.innerHeight + margin
      ) {
        finish();
        return;
      }
      canvas!.style.left = `${rect.left - margin}px`;
      canvas!.style.top = `${rect.top - margin}px`;
      context.clearRect(0, 0, width, height);
      heading.style.opacity = String(restingOpacity * smoothstep((elapsed - 0.12) / 0.9));
      for (const { tile, vx, vy, delay, grain, curl, frequency, opacity } of particles) {
        const age = Math.max(0, elapsed - delay);
        // Analytic air drag and gravity keep motion consistent across frame rates.
        const travel = (1 - Math.exp(-1.8 * age)) / 1.8;
        const fade = 1 - smoothstep(age / 1.15);
        if (fade === 0) continue;
        const loosen = smoothstep(age / 0.22);
        const size = 1 - loosen * (1 - grain);
        const dustWidth = tile.width * size;
        const dustHeight = tile.height * size;
        const eddy = Math.sin(age * frequency) * curl * travel;
        context.globalAlpha = restingOpacity * fade * (1 - loosen * (1 - opacity));
        context.drawImage(
          snapshot.canvas,
          tile.x * snapshot.ratio,
          tile.y * snapshot.ratio,
          tile.width * snapshot.ratio,
          tile.height * snapshot.ratio,
          margin - snapshot.padding + tile.x + vx * travel + eddy + (tile.width - dustWidth) / 2,
          margin -
            snapshot.padding +
            tile.y +
            vy * travel +
            24 * age * age +
            (tile.height - dustHeight) / 2,
          dustWidth,
          dustHeight,
        );
      }
      // Paint the fully opaque heading and completely transparent dust before
      // removing the overlay on the following frame.
      frame = requestAnimationFrame(elapsed >= 1.4 ? finish : draw);
    };
    draw(started);
  } catch {
    // Canvas/font support must never prevent visitors from reading the heading.
    finish();
  }
  return finish;
}
