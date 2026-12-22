import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";

import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/email-confirmed")({
  head: () => ({ meta: [{ title: "Email confirmed — Innovators Foundry" }] }),
  component: EmailConfirmedPage,
});

const steps = [
  "Tell us about you and your studies",
  "Share your introduction video",
  "Answer the innovation challenge",
  "Complete the personality assessment",
  "Confirm your place with payment",
] as const;

function EmailConfirmedPage() {
  return (
    <AuthLayout>
      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-500">
        <CheckCircle2 className="size-4" />
        Email confirmed
      </div>

      <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.035em]">
        Congratulations. You’re in.
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Your Innovators Foundry account is ready. One thing is left: complete your registration. It
        takes a few minutes, and your answers are saved as you go.
      </p>

      <ol className="mt-6 grid gap-3">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3 text-sm">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-border text-xs font-semibold text-primary">
              {index + 1}
            </span>
            <span className="text-muted-foreground">{step}</span>
          </li>
        ))}
      </ol>

      <Button asChild className="mt-8">
        <Link to="/application">Complete my registration</Link>
      </Button>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Made a mistake?{" "}
        <Link
          to="/sign-in"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in later
        </Link>
      </p>
    </AuthLayout>
  );
}
