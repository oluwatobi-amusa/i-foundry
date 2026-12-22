import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { JoinButton } from "@/components/home-story";
import { SignOutButton } from "@/components/sign-out-button";
import applicationLogo from "@/assets/logo variants/Logo V2 pry colour.png";
import { useParticipantSession } from "@/hooks/use-participant-session";

const links = [
  { to: "/", label: "Home" },
  { to: "/programme", label: "Programme" },
  { to: "/brochure", label: "Brochure" },
  { to: "/become-a-mentor", label: "Become a mentor" },
] as const;

type NavbarProps = {
  variant?: "public" | "authenticated";
};

export function Navbar({ variant = "public" }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const participantSession = useParticipantSession();

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        document.querySelector<HTMLButtonElement>('[aria-controls="mobile-navigation"]')?.focus();
      }
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const isAuthenticated =
    variant === "authenticated" || participantSession.status === "authenticated";
  const isSessionLoading =
    variant !== "authenticated" && participantSession.status === "loading";
  const destination = participantSession.destination ?? "/application";

  return (
    <header className="site-topbar">
      <div className="site-topbar-inner mx-auto flex items-center justify-between px-5 md:px-10">
        <Link to="/" className="flex shrink-0 items-center" aria-label="Innovators Foundry home">
          <img src={applicationLogo} alt="Innovators Foundry" className="h-18 object-cover " />
        </Link>

        {!isAuthenticated && (
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="nav-link"
                activeOptions={{ exact: true }}
                activeProps={{ className: "nav-link nav-link-active" }}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {isSessionLoading ? (
            <span aria-hidden="true" className="h-11 w-11 md:w-[238px]" />
          ) : isAuthenticated ? (
            <>
              <Button asChild className="hidden md:inline-flex">
                <Link to={destination}>
                  {destination === "/dashboard" ? "Dashboard" : "Your registration"}
                </Link>
              </Button>
              <SignOutButton
                wrapperClassName="relative"
                errorClassName="absolute right-0 top-full w-max max-w-[calc(100vw-40px)]"
              />
            </>
          ) : (
            <>
              <JoinButton className="home-nav-cta" />
              {/* Icon-only menu toggle: intentionally kept out of the shared button style. */}
              <button
                type="button"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-none border border-input bg-background text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:hidden [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
              >
                {menuOpen ? <X /> : <Menu />}
              </button>
            </>
          )}
        </div>
      </div>
      {!isAuthenticated && menuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-border bg-background px-5 py-5 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="grid gap-1">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="home-mobile-link"
                activeOptions={{ exact: true }}
                activeProps={{ className: "home-mobile-link nav-link-active" }}
              >
                {link.label}
              </Link>
            ))}
            <JoinButton className="mt-4" onClick={() => setMenuOpen(false)} />
          </div>
        </nav>
      )}
    </header>
  );
}
