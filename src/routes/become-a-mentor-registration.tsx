import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { SectionLabel } from "@/components/home-story";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerMentor, resendMentorInvitation } from "@/lib/mentors.functions";
import { seoHead } from "@/seo.config";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/become-a-mentor-registration")({
  head: () => seoHead("/become-a-mentor-registration"),
  component: MentorRegistrationPage,
});

const fields = ["FMCG", "Automobile", "Real Estate", "Agriculture", "Energy", "Health", "Finance and Business"];

function MentorRegistrationPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [retryEmail, setRetryEmail] = useState("");
  const [resending, setResending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSuccess(""); setRetryEmail(""); setBusy(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const result = await registerMentor({ data: { fullName: String(form.get("fullName") ?? ""), email: String(form.get("email") ?? ""), phone: String(form.get("phone") ?? ""), fieldOfInterest: String(form.get("fieldOfInterest") ?? "") } });
      if (result.ok) { setSuccess(result.message); setRetryEmail(""); formElement.reset(); }
      else { setError(result.message); if (result.canRetry && result.email) setRetryEmail(result.email); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "We couldn't complete registration. Please try again."); }
    finally { setBusy(false); }
  }
  async function resend() {
    if (!retryEmail || resending) return;
    setError(""); setSuccess(""); setResending(true);
    try {
      const result = await resendMentorInvitation({ data: { email: retryEmail } });
      if (result.ok) { setSuccess(result.message); setRetryEmail(""); }
      else { setError(result.message); if (!result.canRetry) setRetryEmail(""); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "We couldn't resend your invitation. Please try again."); }
    finally { setResending(false); }
  }
  return <AuthLayout><div className="mb-7"><SectionLabel>Guild of Mentors</SectionLabel><h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em]">Share what you know. Shape what comes next.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Register your details and we’ll email you a secure invitation to your mentor account.</p></div>
    <form onSubmit={submit} className="grid gap-5">
      <div><Label htmlFor="fullName">Full name</Label><Input id="fullName" name="fullName" autoComplete="name" required maxLength={160} className="h-12" /></div>
      <div><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" autoComplete="email" required className="h-12" /></div>
      <div><Label htmlFor="phone">Phone number</Label><Input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={40} className="h-12" /></div>
      <div><Label htmlFor="fieldOfInterest">Field of interest</Label><select id="fieldOfInterest" name="fieldOfInterest" required defaultValue="" className="h-12 w-full rounded-(--story-button-radius) border border-border bg-background px-4 text-sm"><option value="" disabled>Select a field</option>{fields.map((field) => <option key={field}>{field}</option>)}</select></div>
      {error && <div role="alert" className="grid gap-2 text-sm text-destructive"><p>{error}</p>{retryEmail && <button type="button" onClick={() => void resend()} disabled={resending} className="w-fit font-semibold text-primary underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-60">{resending ? "Resending invitation…" : "Resend invitation email"}</button>}</div>}{success && <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm leading-6 text-emerald-700 dark:text-emerald-300">{success}</p>}
      <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />}{busy ? "Creating your account…" : "Join the Guild of Mentors"}</Button>
    </form><p className="mt-6 text-center text-sm text-muted-foreground">Already registered? <Link to="/mentor-login" className="font-semibold text-primary hover:underline">Mentor sign in</Link></p>
  </AuthLayout>;
}
