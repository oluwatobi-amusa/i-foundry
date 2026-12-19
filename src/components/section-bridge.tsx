import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function SectionBridge({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const content = (
    <span className="section-bridge-content">
      <svg
        className="section-bridge-circle"
        viewBox="0 0 500 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M466 24C411 1 113-1 36 22C-9 35 4 73 57 85C139 105 425 94 478 72C519 55 488 23 442 16" />
        <path d="M449 13C371-1 105 8 40 27C-1 40 12 73 66 84C161 100 409 94 468 77" />
      </svg>
      <span>{children}</span>
      {href.startsWith("#") ? (
        <ArrowDown size={17} aria-hidden="true" />
      ) : (
        <ArrowRight size={17} aria-hidden="true" />
      )}
    </span>
  );
  return (
    <div className={`section-bridge-row ${className}`}>
      {href === "/join" ? (
        <Link to="/join" className="section-bridge">
          {content}
        </Link>
      ) : (
        <a href={href} className="section-bridge">
          {content}
        </a>
      )}
    </div>
  );
}
