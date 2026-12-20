import { gsap } from "gsap";
import { useEffect, useId, useRef } from "react";
import patternSvg from "@/assets/auth-pattern.svg?raw";

const patternShapes = patternSvg.slice(
  patternSvg.indexOf(">") + 1,
  patternSvg.lastIndexOf("</svg>"),
);

type AuthBackgroundProps = {
  variant?: "animated" | "responsive";
};

export function AuthBackground({ variant = "animated" }: AuthBackgroundProps) {
  const artwork = useRef<SVGGElement>(null);
  const id = useId();
  const artworkId = `${id}-artwork`;
  const tileId = `${id}-tile`;

  useEffect(() => {
    if (variant === "responsive") return;

    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ repeat: -1, repeatDelay: 1 });

      artwork.current?.querySelectorAll("path").forEach((path, index) => {
        const strokeDasharray = path.dataset.dash;
        const strokeDashoffset = Number(path.dataset.offset);
        const fillOpacity = Number(path.getAttribute("fill-opacity") ?? 1);
        const start = index * 0.033;

        timeline.set(
          path,
          {
            stroke: path.getAttribute("fill"),
            strokeDasharray: `${strokeDasharray} ${strokeDasharray}`,
            strokeDashoffset,
            fillOpacity: 0,
          },
          0,
        );
        timeline.to(path, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" }, start);
        timeline.to(path, { fillOpacity, duration: 0.467, ease: "power1.out" }, start + 0.8);
      });
    });

    return () => motion.revert();
  }, [variant]);

  if (variant === "responsive") {
    return <div aria-hidden="true" className="auth-background-responsive" />;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-30"
    >
      <svg className="absolute size-0">
        <defs>
          <symbol id={artworkId} viewBox="0 0 1080 1350">
            <g ref={artwork} dangerouslySetInnerHTML={{ __html: patternShapes }} />
          </symbol>
          <pattern
            id={tileId}
            width="420"
            height="525"
            viewBox="0 0 1080 1350"
            patternUnits="userSpaceOnUse"
          >
            <use href={`#${artworkId}`} width="1080" height="1350" />
          </pattern>
        </defs>
      </svg>
      <svg className="size-full sm:hidden" viewBox="0 0 1080 1350">
        <use href={`#${artworkId}`} width="1080" height="1350" />
      </svg>
      <svg className="hidden size-full sm:block">
        <rect width="100%" height="100%" fill={`url(#${tileId})`} />
      </svg>
    </div>
  );
}
