import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Navbar } from "@/components/navbar";
import brandPattern from "@/assets/Brand Pattern.svg";

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const home = pathname === "/";
  const publicPage = pathname === "/programme" || pathname === "/brochure" || pathname === "/become-a-mentor";
  const barePage = pathname.startsWith("/dashboard") || pathname === "/application";

  if (barePage) {
    return <main className="bg-background text-foreground">{children}</main>;
  }

  if (/^\/(join|sign-in|verify-email|email-confirmed|payment)\/?$/.test(pathname)) {
    return <main className="home-shell join-shell bg-background text-foreground">{children}</main>;
  }

  return (
    <div
      className={`min-h-screen bg-background text-foreground ${home || publicPage ? "home-shell" : ""} ${publicPage ? "join-shell" : ""}`}
    >
      {home && (
        <a href="#home-content" className="home-skip">
          Skip to content
        </a>
      )}
      <Navbar variant="public" />

      <main id={home ? "home-content" : undefined}>{children}</main>

      <footer
        className="pattern-footer bg-ink text-paper"
        style={{ "--footer-pattern": `url("${brandPattern}")` } as React.CSSProperties}
      >
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:grid-cols-[1.5fr_1fr_1fr] md:px-10">
          <div>
            <p className="font-display text-2xl font-bold uppercase">Innovators Foundry</p>
            <p className="mt-3 max-w-sm text-sm text-paper/70">
              The growth partner for Africa’s next wave of innovators, entrepreneurs and founders.
            </p>
          </div>
          <div>
            <p className="eyebrow text-paper/50">Explore</p>
            <div className="mt-4 grid gap-2 text-sm">
              <Link to="/programme">The programme</Link>
              <Link to="/brochure">Read brochure</Link>
              <Link to="/join">Register interest</Link>
            </div>
          </div>
          <div>
            <p className="eyebrow text-paper/50">Programme format</p>
            <p className="mt-4 text-sm">Lagos · Abuja · Online</p>
            <p className="mt-8 font-numeric text-xs text-paper/50">© 2026 INNOVATORS FOUNDRY</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
