import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import applicationLogo from "@/assets/logo variants/Logo V2 pry colour.png";
import { AuthBackground } from "@/components/auth-background";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <section className="relative isolate">
      <AuthBackground />
      <div className="auth-layout-content mx-auto grid max-w-2xl items-center gap-10 px-5 py-10 md:px-10 lg:max-w-[1440px] lg:grid-cols-2">
        <div className="relative min-w-0 rounded-2xl border border-border bg-card p-6 shadow-sm md:p-9">
          <Link to="/" className="mb-6 inline-flex" aria-label="Innovators Foundry home">
            <img src={applicationLogo} alt="" className="h-14 w-auto object-contain" />
          </Link>
          {children}
        </div>
      </div>
    </section>
  );
}
