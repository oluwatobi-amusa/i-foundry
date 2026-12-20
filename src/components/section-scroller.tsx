import type { ReactNode } from "react";

export function SectionScroller({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <div className="section-scroll" role="region" aria-label={label} tabIndex={-1}>
      {children}
    </div>
  );
}
