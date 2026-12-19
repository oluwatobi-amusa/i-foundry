import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { SectionLabel } from "@/components/home-story";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInMentor } from "@/lib/mentors.functions";

export const Route = createFileRoute("/mentor-login")({ head: () => ({ meta: [{ title: "Mentor Sign In — Innovators Foundry" }] }), component: MentorLoginPage });
function MentorLoginPage() {
  const navigate = useNavigate(); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [visible, setVisible] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); setBusy(true); const form = new FormData(event.currentTarget);
    try { const result = await signInMentor({ data: { email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") } }); if (!result.ok) setError(result.message); else await navigate({ to: result.next }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "We couldn't sign you in. Please try again."); } finally { setBusy(false); }
  }
  return <AuthLayout><div className="mb-7"><SectionLabel>Guild of Mentors</SectionLabel><h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em]">Welcome back.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Sign in to continue to your mentor community.</p></div>
    <form onSubmit={submit} className="grid gap-5"><div><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" autoComplete="username" required className="mt-2 h-12" /></div><div><Label htmlFor="password">Password</Label><div className="relative mt-2"><Input id="password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" required className="h-12 pr-12" /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"} className="absolute inset-y-0 right-3 text-muted-foreground">{visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button></div></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<button type="submit" disabled={busy} className="story-button w-full disabled:opacity-60">{busy && <Loader2 className="size-5 animate-spin" />}{busy ? "Signing in…" : "Sign In"}</button></form>
    <p className="mt-6 text-center text-sm text-muted-foreground">New to the Guild? <Link to="/become-a-mentor-registration" className="font-semibold text-primary hover:underline">Register as a mentor</Link></p>
  </AuthLayout>;
}
