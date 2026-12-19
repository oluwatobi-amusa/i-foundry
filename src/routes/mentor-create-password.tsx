import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { SectionLabel } from "@/components/home-story";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeMentorOnboarding, getMentorSession } from "@/lib/mentors.functions";

export const Route = createFileRoute("/mentor-create-password")({ head: () => ({ meta: [{ title: "Create Your Password — Innovators Foundry" }] }), component: CreateMentorPasswordPage });
function CreateMentorPasswordPage() {
  const navigate = useNavigate(); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [show, setShow] = useState(false);
  useEffect(() => { void getMentorSession().then((s) => { if (!s.authenticated) void navigate({ to: "/mentor-login" }); else if (s.mentor?.firstLoginCompleted) void navigate({ to: "/mentor-dashboard" }); }); }, [navigate]);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); setBusy(true); const form = new FormData(event.currentTarget);
    try { const result = await completeMentorOnboarding({ data: { password: String(form.get("password") ?? ""), confirmPassword: String(form.get("confirmPassword") ?? "") } }); if (!result.ok) setError(result.message); else await navigate({ to: result.next }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "We couldn't save your password. Please try again."); } finally { setBusy(false); }
  }
  return <AuthLayout><div className="mb-7"><SectionLabel>One last step</SectionLabel><h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em]">Create your password.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Choose a new password to secure your Guild account. Use at least 8 characters with uppercase and lowercase letters, a number and a symbol.</p></div>
    <form onSubmit={submit} className="grid gap-5">{["password", "confirmPassword"].map((name, index) => <div key={name}><Label htmlFor={name}>{index ? "Confirm new password" : "New password"}</Label><div className="relative mt-2"><Input id={name} name={name} type={show ? "text" : "password"} autoComplete="new-password" required minLength={8} className="h-12 pr-12" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide passwords" : "Show passwords"} className="absolute inset-y-0 right-3 text-muted-foreground">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button></div></div>)}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<button type="submit" disabled={busy} className="story-button w-full disabled:opacity-60">{busy && <Loader2 className="size-5 animate-spin" />}{busy ? "Saving password…" : "Save password and continue"}</button></form>
  </AuthLayout>;
}
