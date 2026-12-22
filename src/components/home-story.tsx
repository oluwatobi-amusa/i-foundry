import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import discoverImage from "@/assets/Discover.jpg";
import deepDiveImage from "@/assets/Deep Dive.jpg";
import buildImage from "@/assets/Build.jpg";
import labsImage from "@/assets/Labs.jpg";
import reflectImage from "@/assets/Reflect.png";
import { JourneyImage } from "@/components/journey-image";
import { SectionScroller } from "@/components/section-scroller";
import { Button } from "@/components/ui/button";
export function SectionLabel({ children }: { children: ReactNode }) {
  const label =
    typeof children === "string"
      ? children.toLowerCase().replace(/[a-z]/i, (letter) => letter.toUpperCase())
      : children;

  return <p className="story-label text-sm italic">{label}</p>;
}
export function JoinButton({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Button asChild className={className}>
      <Link to="/join" onClick={onClick}>
        Join the Innovators
      </Link>
    </Button>
  );
}
/** Supply src and alt to replace the artwork with final photography. */
export function ImagePlaceholder({
  label,
  variant = "default",
  src,
  alt = "",
  eager = true,
}: {
  label: string;
  variant?: string;
  src?: string;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <figure className={`story-visual visual-${variant}`}>
      {src ? (
        <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} />
      ) : (
        <>
          <div className="visual-art" aria-hidden="true">
            <span className="art-orbit" />
            <span className="art-line" />
            <span className="art-node" />
            <span className="art-frame" />
          </div>
          <figcaption>
            <span className="visual-kicker">Room for possibility</span>
            <span>{label}</span>
            <span className="visual-media-label">Future imagery</span>
          </figcaption>
        </>
      )}
    </figure>
  );
}
const stages = [
  [
    "Discover",
    "Understand yourself, explore meaningful problems and develop the mindset to grow.",
    "Start with who you are.",
  ],
  [
    "Deep Dive",
    "Explore the future of technology, innovation and entrepreneurship.",
    "See what could be.",
  ],
  [
    "Build",
    "Turn ideas into solutions, prototypes, products and ventures.",
    "Make your thinking tangible.",
  ],
  [
    "Labs",
    "Work with mentors, founders, innovators and real industry challenges.",
    "Bring the real world in.",
  ],
  [
    "Reflect",
    "Measure your growth, refine your thinking and keep moving forward.",
    "Look back. Move forward.",
  ],
] as const;
const stageImages = {
  Discover: {
    src: discoverImage,
    alt: "A young innovator reflecting on ideas in a notebook",
  },
  "Deep Dive": {
    src: deepDiveImage,
    alt: "A young innovator exploring technology and entrepreneurship at a desk",
  },
  Build: {
    src: buildImage,
    alt: "A young innovator working on a laptop to build a project",
  },
  Labs: {
    src: labsImage,
    alt: "A young innovator discussing a project with a mentor",
  },
  Reflect: {
    src: reflectImage,
    alt: "A young innovator reviewing achievements and planning next steps in a journal",
  },
};
export function JourneySection() {
  const [active, setActive] = useState(0);
  function activate(index: number) {
    if (index === active || index < 0 || index >= stages.length) return;
    setActive(index);
  }
  const current = stages[active] ?? stages[0];
  return (
    <section className="story-section journey-section" id="journey">
      <SectionScroller label="From curiosity to capability section">
      <div className="story-container">
        <SectionLabel>02 / From curiosity to capability</SectionLabel>
        <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 pt-4 capitalize">
          How innovators are made.
        </p>
        <p className="journey-intro text-sm">One journey. A different version of you.</p>
        <div className="journey-layout">
          <div className="journey-sticky">
            <JourneyImage
              images={stages.map(([title]) => stageImages[title])}
              active={active}
            />
          </div>
          <div className="journey-timeline">
            <div className="journey-viewport">
              <ol
                id="journey-timeline-track"
                className="journey-steps"
                style={{ transform: `translateX(-${active * 86}%)` }}
              >
                {stages.map(([title, copy], i) => (
                  <li key={title} className={active === i ? "is-active" : ""}>
                    <button
                      type="button"
                      className="journey-number"
                      aria-label={`Stage ${i + 1}: ${title}`}
                      aria-current={active === i ? "step" : undefined}
                      tabIndex={active === i ? 0 : -1}
                      onClick={() => activate(i)}
                    >
                      0{i + 1}
                    </button>
                    <p className="text-lg md:text-xl font-bold">{title}</p>
                    <p>{copy}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="journey-controls" aria-label="Timeline navigation">
              <button
                type="button"
                className="journey-control"
                aria-label="Previous stage"
                aria-controls="journey-timeline-track"
                disabled={active === 0}
                onClick={() => activate(active - 1)}
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="journey-control"
                aria-label="Next stage"
                aria-controls="journey-timeline-track"
                disabled={active === stages.length - 1}
                onClick={() => activate(active + 1)}
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
            </div>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
              Stage {active + 1} of 5: {current[0]}. {current[1]}
            </p>
          </div>
        </div>
      </div>
      </SectionScroller>
    </section>
  );
}
