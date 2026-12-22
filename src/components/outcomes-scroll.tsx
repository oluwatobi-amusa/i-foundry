import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import TiltStackScroll, { type TiltStackCard } from "@/components/ui/tilt-stack-scroll";

/**
 * The "Potential, with proof" card stack. Scrolls with the section's own
 * scroller and replays the entrance each time the section becomes active.
 */
export function OutcomesScroll({
  cards,
  header,
  label,
}: {
  cards: TiltStackCard[];
  header: ReactNode;
  label: string;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const [introKey, setIntroKey] = useState<number | null>(null);
  const scroller = useCallback(
    () => anchor.current?.closest<HTMLElement>(".section-scroll") ?? null,
    [],
  );

  useEffect(() => {
    const section = anchor.current?.closest<HTMLElement>("section");
    const root = section?.closest(".foundry-home");
    if (!section || !root) return;
    if (section.classList.contains("is-active-section")) setIntroKey(0);
    const activate = (event: Event) => {
      if ((event as CustomEvent<{ id: string }>).detail?.id === section.id)
        setIntroKey((key) => (key ?? 0) + 1);
    };
    root.addEventListener("landing-section-activate", activate);
    return () => root.removeEventListener("landing-section-activate", activate);
  }, []);

  return (
    <div ref={anchor} className="outcomes-stack">
      <TiltStackScroll
        cards={cards}
        header={header}
        heading={label}
        scroller={scroller}
        introKey={introKey}
        fadeEnter
      />
    </div>
  );
}
