import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Video } from "lucide-react";

import { useDashboardData } from "@/lib/use-dashboard";

export const Route = createFileRoute("/dashboard/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { data } = useDashboardData();
  if (!data?.innovator) return null;
  const { innovator, profile } = data;

  const details = [
    ["Full name", `${innovator.firstName} ${innovator.lastName}`],
    ["Email", innovator.email],
    ["Phone", innovator.phone],
    ["Address", innovator.address],
    ["Class / year", profile.educationLevel || "Not set"],
    ["School", profile.school || "Not set"],
    ["Interest", profile.interest || "Not set"],
  ] as const;

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Profile</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em]">Your details</h1>

      <div className="mt-8 rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-full bg-primary font-display text-xl font-bold text-primary-foreground">
            {innovator.firstName.charAt(0)}
            {innovator.lastName.charAt(0)}
          </span>
          <div>
            <p className="font-display text-xl font-bold">
              {innovator.firstName} {innovator.lastName}
            </p>
            <p className="text-sm text-muted-foreground">2026 Innovators Foundry cohort</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border/70 p-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {label}
              </dt>
              <dd className="mt-1 break-words text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <a
          href={profile.portfolioUrl || undefined}
          target="_blank"
          rel="noreferrer"
          aria-disabled={!profile.portfolioUrl}
          className={`flex items-center justify-between rounded-xl border border-border bg-card p-5 text-sm ${
            profile.portfolioUrl ? "hover:border-primary" : "pointer-events-none opacity-60"
          }`}
        >
          <span className="font-semibold">Portfolio</span>
          <ExternalLink className="size-4 text-primary" />
        </a>
        <a
          href={profile.videoUrl || undefined}
          target="_blank"
          rel="noreferrer"
          aria-disabled={!profile.videoUrl}
          className={`flex items-center justify-between rounded-xl border border-border bg-card p-5 text-sm ${
            profile.videoUrl ? "hover:border-primary" : "pointer-events-none opacity-60"
          }`}
        >
          <span className="font-semibold">Introduction video</span>
          <Video className="size-4 text-primary" />
        </a>
      </div>
    </div>
  );
}
