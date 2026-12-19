import { Link } from "@tanstack/react-router";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { JoinButton } from "@/components/home-story";
import applicationLogo from "@/assets/logo variants/Logo V2 pry colour.png";
import { logoutInnovator } from "@/lib/innovators.functions";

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
  const [light, setLight] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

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

  useEffect(() => {
    const saved = window.localStorage.getItem("if-theme");
    const isLight = saved === "light";
    setLight(isLight);
    document.documentElement.classList.toggle("light", isLight);
  }, []);

  function toggleTheme() {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    window.localStorage.setItem("if-theme", next ? "light" : "dark");
  }

  async function signOut() {
    setSignOutError("");
    setIsSigningOut(true);

    try {
      await logoutInnovator();
      window.location.assign("/");
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "We couldn't sign you out. Please try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  const isAuthenticated = variant === "authenticated";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-25 max-w-[1440px] items-center justify-between px-5 py-2.5 md:px-10">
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
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={light ? "Use dark theme" : "Use light theme"}
            title={light ? "Use dark theme" : "Use light theme"}
          >
            {light ? <Moon /> : <Sun />}
          </Button>
          {isAuthenticated ? (
            <Button variant="outline" onClick={signOut} disabled={isSigningOut}>
              {isSigningOut ? "Signing out..." : "Sign out"}
            </Button>
          ) : (
            <>
              <JoinButton size="nav" className="home-nav-cta" />
              <Button
                variant="outline"
                size="icon"
                className="rounded-none md:hidden"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
              >
                {menuOpen ? <X /> : <Menu />}
              </Button>
            </>
          )}
        </div>
      </div>
      {signOutError && (
        <p role="alert" className="px-5 pb-3 text-right text-sm text-destructive md:px-10">
          {signOutError}
        </p>
      )}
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
            <JoinButton size="nav" className="mt-4" onClick={() => setMenuOpen(false)} />
          </div>
        </nav>
      )}
    </header>
  );
}
