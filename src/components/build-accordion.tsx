import { useState } from "react";

export type BuildStep = {
  step: string;
  description: string;
  image: string;
};

/**
 * Section 04 accordion. The open step fills with its photo (number top-left, big
 * title + description bottom-left); the rest collapse to orange strips — vertical
 * on desktop, rows on mobile. Opens on the last step by default.
 */
export function BuildAccordion({ steps }: { steps: BuildStep[] }) {
  const [open, setOpen] = useState(steps.length - 1);

  return (
    <ol className="build-accordion">
      {steps.map(({ step, description, image }, i) => {
        const isOpen = open === i;
        return (
          <li key={step} className={`build-step${isOpen ? " is-open" : ""}`}>
            <button
              type="button"
              className="build-step-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpen(i)}
            >
              <img
                className="build-step-image"
                src={image}
                alt=""
                width={1024}
                height={1024}
                loading="lazy"
                decoding="async"
                aria-hidden="true"
              />
              <span className="build-step-number">0{i + 1}</span>
              <span className="build-step-title">{step}</span>
              <span className="build-step-description">{description}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
