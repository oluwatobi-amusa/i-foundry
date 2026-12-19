import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, CalendarDays, Sparkles } from "lucide-react";

import { useDashboardData } from "@/lib/use-dashboard";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

function DashboardHome() {
  const { data } = useDashboardData();
  if (!data?.innovator) return null;

  const { innovator, profile } = data;
  const stats = [
    { label: "Registration", value: "Complete", hint: "Payment confirmed" },
    { label: "Track", value: profile.interest || "Not set", hint: "Discovery Suite" },
    { label: "Application steps", value: `${Math.max(profile.stepCompleted, 1)} of 5`, hint: "Saved" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Your foundry space
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] md:text-4xl">
          Welcome, {innovator.firstName}.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Your registration is confirmed. This is where your cohort work lives: projects,
          assignments, and your profile.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-2 font-display text-xl font-bold">{stat.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="size-4 text-primary" />
            Next steps
          </div>
          <ol className="mt-4 grid gap-3 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <span className="text-primary">01</span> Watch your inbox for onboarding details.
            </li>
            <li className="flex gap-3">
              <span className="text-primary">02</span> Set up your profile and portfolio link.
            </li>
            <li className="flex gap-3">
              <span className="text-primary">03</span> Check the Assignment tab for your first task.
            </li>
          </ol>
          <Link
            to="/dashboard/profile"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            Open my profile
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BadgeCheck className="size-4 text-primary" />
            Account
          </div>
          <dl className="mt-4 grid gap-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-semibold text-emerald-500">Active</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="truncate font-semibold">{innovator.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="font-semibold">{innovator.phone}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Cohort</dt>
              <dd className="flex items-center gap-2 font-semibold">
                <CalendarDays className="size-4 text-primary" /> 2026
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
