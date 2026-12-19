import { createFileRoute } from "@tanstack/react-router";
import { FolderKanban, Plus } from "lucide-react";

import { useDashboardData } from "@/lib/use-dashboard";

export const Route = createFileRoute("/dashboard/projects")({
  component: ProjectsPage,
});

function ProjectsPage() {
  const { data } = useDashboardData();
  if (!data?.innovator) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Projects</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em]">Your builds</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Every project you start in the Foundry lives here, from the first idea to the launched
            product.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground">
          <Plus className="size-4" />
          Project tools unlock with your first assignment
        </span>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-dashed border-border bg-card/60 p-8">
          <FolderKanban className="size-6 text-primary" />
          <h2 className="mt-4 font-display text-xl font-bold">No project yet</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Your first project starts after onboarding. You will pick a real problem, validate it,
            and build the first version with your mentor.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Focus area
          </p>
          <p className="mt-3 font-display text-2xl font-bold">
            {data.profile.interest || "Not chosen yet"}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            We use your interest area to match you with a mentor and a challenge track.
          </p>
        </div>
      </div>
    </div>
  );
}
