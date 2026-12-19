import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { logoutInnovator } from "@/lib/innovators.functions";
import logo from "@/assets/logo variants/Logo V2 light.png";

const navigation = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/projects", label: "Projects", icon: FolderKanban, exact: false },
  { to: "/dashboard/assignments", label: "Assignment", icon: ClipboardList, exact: false },
  { to: "/dashboard/settings", label: "Settings", icon: Settings, exact: false },
  { to: "/dashboard/profile", label: "Profile", icon: User, exact: false },
] as const;

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export function DashboardShell({
  firstName,
  fullName,
  email,
  children,
}: {
  firstName: string;
  fullName: string;
  email: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  async function signOut() {
    setIsSigningOut(true);
    try {
      await logoutInnovator();
      await navigate({ to: "/" });
    } finally {
      setIsSigningOut(false);
    }
  }

  const initials = `${firstName.charAt(0)}${fullName.split(" ").at(-1)?.charAt(0) ?? ""}`.toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col bg-[#0A1728] text-[#F2EFE8]">
      <div className="flex items-center justify-between px-6 py-6">
        <Link to="/dashboard" aria-label="Innovators Foundry dashboard">
          <img src={logo} alt="Innovators Foundry" className="h-12 w-auto object-contain" />
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          className="grid size-9 place-items-center rounded-md text-[#B7BEC7] lg:hidden"
          aria-label="Close menu"
        >
          <X className="size-5" />
        </button>
      </div>

      <nav aria-label="Dashboard navigation" className="mt-2 flex-1 px-3">
        <ul className="grid gap-1">
          {navigation.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold ${
                    active
                      ? "bg-[#FE890D] text-[#0A1728]"
                      : "text-[#B7BEC7] hover:bg-white/5 hover:text-[#F2EFE8]"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-3 pb-6">
        <button
          type="button"
          onClick={signOut}
          disabled={isSigningOut}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-[#B7BEC7] hover:bg-white/5 hover:text-[#F2EFE8] disabled:opacity-60"
        >
          <LogOut className="size-4" />
          {isSigningOut ? "Signing out..." : "Log out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border lg:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu overlay"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 shadow-2xl">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
          <div className="flex h-20 items-center justify-between gap-4 px-4 md:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="grid size-10 place-items-center rounded-md border border-border lg:hidden"
                aria-label="Open menu"
                aria-expanded={menuOpen}
              >
                <Menu className="size-5" />
              </button>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {greeting()}
                </p>
                <p className="truncate font-display text-lg font-bold tracking-tight md:text-xl">
                  {firstName || "Innovator"}
                </p>
              </div>
            </div>

            <div className="group relative">
              <button
                type="button"
                className="flex items-center gap-3 rounded-full border border-border px-2 py-1.5"
                aria-haspopup="menu"
              >
                <span className="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {initials || "IF"}
                </span>
                <span className="hidden pr-1 text-sm font-semibold sm:block">{fullName}</span>
              </button>
              <div
                role="menu"
                className="invisible absolute right-0 z-50 mt-2 w-52 rounded-xl border border-border bg-card p-2 opacity-0 shadow-xl group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
              >
                <p className="px-3 pb-2 pt-1 text-xs text-muted-foreground">{email}</p>
                <Link
                  to="/dashboard/profile"
                  role="menuitem"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"
                >
                  <User className="size-4" />
                  Profile
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={signOut}
                  disabled={isSigningOut}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-muted disabled:opacity-60"
                >
                  <LogOut className="size-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
