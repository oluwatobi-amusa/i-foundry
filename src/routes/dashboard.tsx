import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

import { DashboardShell } from "@/components/dashboard-shell";
import { useDashboardData } from "@/lib/use-dashboard";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Innovators Foundry" }] }),
  component: DashboardLayout,
});

function DashboardLayout() {
  const navigate = useNavigate();
  const { data, isPending } = useDashboardData();

  useEffect(() => {
    if (isPending) return;
    if (!data?.authenticated) {
      void navigate({ to: "/sign-in", replace: true });
      return;
    }
    if (data.paymentStatus !== "paid") {
      void navigate({ to: "/payment", replace: true });
    }
  }, [data, isPending, navigate]);

  if (isPending || !data?.innovator) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        Opening your dashboard...
      </div>
    );
  }

  return (
    <DashboardShell
      firstName={data.innovator.firstName}
      fullName={`${data.innovator.firstName} ${data.innovator.lastName}`}
      email={data.innovator.email}
    >
      <Outlet />
    </DashboardShell>
  );
}
