import { createFileRoute } from "@tanstack/react-router";
import { Bell, Lock, Mail } from "lucide-react";

import { useDashboardData } from "@/lib/use-dashboard";

export const Route = createFileRoute("/dashboard/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { data } = useDashboardData();
  if (!data?.innovator) return null;
  const { innovator } = data;

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Settings</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em]">Account settings</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Manage how the Foundry reaches you.
      </p>

      <div className="mt-8 grid gap-4">
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 font-semibold">
            <Mail className="size-4 text-primary" /> Email address
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {innovator.email} is confirmed and used for all Foundry updates.
          </p>
        </section>

        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 font-semibold">
            <Bell className="size-4 text-primary" /> Notifications
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Programme updates, assignment reminders and mentor messages go to your email.
          </p>
        </section>

        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 font-semibold">
            <Lock className="size-4 text-primary" /> Password
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            To change your password, sign out and create a new account with the same email after the
            cohort starts. Contact the Foundry team if you need help.
          </p>
        </section>
      </div>
    </div>
  );
}
