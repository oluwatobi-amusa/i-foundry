import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Navbar } from "@/components/navbar";
import { BottomBar, FOOTER_COPYRIGHT, FOOTER_LOCATIONS } from "@/components/bottom-bar";
import brandPattern from "@/assets/Brand Pattern.svg";

const HOME_SECTION_IDS = ["hero", "mindset", "journey", "future", "build", "transformation", "outcomes", "exposure", "programme", "faq", "your-move"];

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const home = pathname === "/";
  const barePage = pathname.startsWith("/dashboard") || pathname === "/application";
  const publicPage =
    pathname === "/programme" || pathname === "/brochure" || pathname === "/become-a-mentor";
  const authPage = /^\/(join|sign-in|verify-email|email-confirmed|payment)\/?$/.test(pathname);
  const barlessAuthPage = /^\/(join|sign-in)\/?$/.test(pathname);
  const contentRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const previousIndex = useRef(0);

  useEffect(() => {
    if (!home) return;
    const hashId = decodeURIComponent(window.location.hash.slice(1));
    const hashIndex = HOME_SECTION_IDS.indexOf(hashId);
    if (hashIndex >= 0) setActiveIndex(hashIndex);
  }, [home]);

  useEffect(() => {
    if (!home) return;
    const id = HOME_SECTION_IDS[activeIndex];
    if (!id) return;
    const stage = contentRef.current?.querySelector<HTMLElement>(".foundry-home");
    if (stage)
      stage.dataset["transitionDirection"] = activeIndex >= previousIndex.current ? "forward" : "backward";
    previousIndex.current = activeIndex;
    if (window.location.hash !== `#${id}`) window.history.replaceState(null, "", `#${id}`);
    stage?.dispatchEvent(
      new CustomEvent("landing-section-activate", { detail: { id } }),
    );
    HOME_SECTION_IDS.forEach((sectionId, index) => {
      const section = document.getElementById(sectionId);
      if (!section) return;
      const active = index === activeIndex;
      const sectionScroller = section.querySelector<HTMLElement>(":scope > .section-scroll");
      section.classList.toggle("is-active-section", active);
      section.toggleAttribute("inert", !active);
      section.setAttribute("aria-hidden", String(!active));
      section.tabIndex = sectionScroller ? -1 : active ? 0 : -1;
      if (active) {
        (sectionScroller ?? section).scrollTop = 0;
        if (sectionScroller) sectionScroller.tabIndex = 0;
        section.setAttribute("aria-current", "location");
      } else {
        if (sectionScroller) sectionScroller.tabIndex = -1;
        section.removeAttribute("aria-current");
      }
    });
  }, [activeIndex, home]);

  if (barePage) {
    return <main className="bare-page-scroll bg-background text-foreground">{children}</main>;
  }

  return (
    <div
      className={`site-app-shell bg-background text-foreground${home || publicPage || authPage ? " home-shell" : ""}${publicPage || authPage ? " join-shell" : ""}${barlessAuthPage ? " barless-auth-shell" : ""}`}
    >
      {home && (
        <a href="#home-content" className="home-skip">
          Skip to content
        </a>
      )}
      {!barlessAuthPage && <Navbar variant="public" />}

      <main
        id={home ? "home-content" : "site-content"}
        ref={contentRef}
        className={`site-scroll-content${home ? " home-scroll-content" : ""}`}
        tabIndex={-1}
      >
        {children}

        {!authPage && (
          <footer
            className="site-content-footer pattern-footer bg-ink text-paper"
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
              {home && (
                <div>
                  <p className="eyebrow text-paper/50">Programme format</p>
                  <p className="mt-4 text-sm">{FOOTER_LOCATIONS}</p>
                  <p className="mt-8 font-numeric text-xs text-paper/50">{FOOTER_COPYRIGHT}</p>
                </div>
              )}
            </div>
          </footer>
        )}
      </main>
      {!barlessAuthPage && (
        <BottomBar
          key={pathname}
          home={home}
          contentRef={contentRef}
          activeIndex={activeIndex}
          setActiveIndex={setActiveIndex}
        />
      )}
    </div>
  );
}
