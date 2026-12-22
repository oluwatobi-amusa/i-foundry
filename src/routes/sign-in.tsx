import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { AuthLayout } from "@/components/auth-layout";
import { SectionLabel } from "@/components/home-story";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useParticipantSession } from "@/hooks/use-participant-session";
import { signInInnovator } from "@/lib/innovators.functions";
import { PENDING_EMAIL_KEY } from "@/lib/participant-storage";
import { seoHead } from "@/seo.config";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/sign-in")({
  head: () => seoHead("/sign-in"),
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const participantSession = useParticipantSession();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (participantSession.status !== "authenticated") return;
    void navigate({
      to: participantSession.destination ?? "/application",
      replace: true,
    });
  }, [navigate, participantSession.destination, participantSession.status]);

  if (
    participantSession.status === "loading" ||
    participantSession.status === "authenticated"
  ) {
    return null;
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const result = await signInInnovator({ data: { email, password } });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      if (result.next === "/verify-email") {
        window.sessionStorage.setItem(PENDING_EMAIL_KEY, result.email);
        setMessage(result.message);
        await navigate({ to: "/verify-email" });
        return;
      }

      await navigate({ to: result.next });
    } catch (signInError) {
      setError(
        signInError instanceof Error
          ? signInError.message
          : "We couldn't sign you in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout fullViewport backgroundVariant="responsive">
      <div className="mb-7">
        <SectionLabel>Welcome back</SectionLabel>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.035em]">
          Sign in to continue your registration.
        </h1>
      </div>

      <form onSubmit={signIn} className="mt-8 grid grid-cols-1 gap-5">
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="h-12 rounded-(--story-button-radius) border-border px-4 shadow-none"
          />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-12 rounded-(--story-button-radius) border-border px-4 shadow-none"
          />
        </div>
        {error && (
          <p role="alert" className="col-span-full text-sm leading-5 text-destructive">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="col-span-full text-sm leading-5 text-emerald-500">
            {message}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Innovators Foundry?{" "}
        <Link to="/join" className="font-semibold text-primary underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
