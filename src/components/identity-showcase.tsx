import { useId, useState, type ReactNode } from "react";

/**
 * Section 05: one identity shown huge (name + short description), with a tab row
 * underneath — four across on desktop, 2×2 on mobile. The active tab gets a thick rule.
 */
export function IdentityShowcase({
  header,
  identities,
}: {
  header: ReactNode;
  identities: [title: string, copy: string][];
}) {
  const [active, setActive] = useState(identities.length - 1);
  const baseId = useId();
  const [title, copy] = identities[active] ?? ["", ""];

  return (
    <div className="story-container identity-stage">
      <div className="identity-head">{header}</div>

      <div
        className="identity-feature"
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active}`}
      >
        <p className="identity-name" key={title}>
          {title}
        </p>
        <p className="identity-copy" key={`${title}-copy`}>
          {copy}
        </p>
      </div>

      <div className="identity-tabs" role="tablist" aria-label="Stages of growth">
        {identities.map(([name], i) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`${baseId}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${baseId}-panel`}
            tabIndex={active === i ? 0 : -1}
            className="identity-tab"
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (i + step + identities.length) % identities.length;
              setActive(next);
              document.getElementById(`${baseId}-tab-${next}`)?.focus();
            }}
          >
            <span className="identity-tab-number">0{i + 1}</span>
            <span>{name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
