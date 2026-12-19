import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";

import { useDashboardData } from "@/lib/use-dashboard";

export const Route = createFileRoute("/dashboard/assignments")({
  component: AssignmentsPage,
});

const assignments = [
  { title: "Founder introduction", window: "Week 1", status: "Opens soon" },
  { title: "Problem discovery journal", window: "Week 2", status: "Opens soon" },
  { title: "Idea validation interview", window: "Week 3", status: "Opens soon" },
] as const;

function AssignmentsPage() {
  const { data } = useDashboardData();
  if (!data?.innovator) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Assignments</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em]">This cohort</h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        Assignments appear here as your cohort moves through the Discovery Suite.
      </p>

      <ul className="mt-8 grid gap-3">
        {assignments.map((assignment) => (
          <li
            key={assignment.title}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center gap-4">
              <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <ClipboardList className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{assignment.title}</p>
                <p className="text-xs text-muted-foreground">{assignment.window}</p>
              </div>
            </div>
            <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
              {assignment.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
