const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.95 0 0 0 0 0.94 0 0 0 0 0.91 0 0 0 1.4 -0.45"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
)}")`;

/** Decorative film grain. Fills the nearest positioned ancestor. */
export function GrainTexture() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-[0.14]"
      style={{ backgroundImage: NOISE }}
    />
  );
}

/** Decorative film grain and faint geometric lines for dark hero sections. */
export function HeroTexture() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* The outer mask fades the lines out before the next section starts. */}
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_65%,transparent)]">
        <svg
          className="absolute inset-0 h-full w-full text-[#f2efe8] opacity-[0.13] [mask-image:radial-gradient(ellipse_at_50%_45%,transparent_22%,black_75%)]"
          viewBox="0 0 1440 700"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          stroke="currentColor"
        >
          {/* Rays leaving the lamp */}
          {[-200, 120, 440, 1000, 1320, 1640].map((x) => (
            <path key={x} d={`M720 20 L${x} 700`} vectorEffect="non-scaling-stroke" />
          ))}
          {/* Nested diamonds */}
          {[260, 400, 540, 680].map((r) => (
            <path
              key={r}
              d={`M720 ${350 - r} L${720 + r} 350 L720 ${350 + r} L${720 - r} 350 Z`}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <circle cx="720" cy="350" r="470" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <GrainTexture />
    </div>
  );
}
