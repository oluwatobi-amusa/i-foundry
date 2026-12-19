import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, CreditCard, Loader2, MailCheck, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { AuthLayout } from "@/components/auth-layout";
import {
  confirmRegistrationPayment,
  getRegistration,
  initializeRegistrationPayment,
} from "@/lib/innovators.functions";

export const Route = createFileRoute("/payment")({
  head: () => ({ meta: [{ title: "Complete your payment — Innovators Foundry" }] }),
  component: PaymentPage,
});

function PaymentPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<"loading" | "ready" | "verifying" | "paid" | "error">("loading");
  const [message, setMessage] = useState("");
  const [isStarting, setIsStarting] = useState(false);
  const [email, setEmail] = useState("");
  const [fee, setFee] = useState(15000);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const reference = new URLSearchParams(window.location.search).get("reference")
        ?? new URLSearchParams(window.location.search).get("trxref");

      try {
        const registration = await getRegistration();
        if (cancelled) return;

        if (!registration.authenticated) {
          await navigate({ to: "/sign-in" });
          return;
        }
        setEmail(registration.innovator?.email ?? "");
        setFee(registration.registrationFee);

        if (registration.paymentStatus === "paid") {
          await navigate({ to: "/dashboard" });
          return;
        }
        if (!registration.submitted) {
          await navigate({ to: "/application" });
          return;
        }

        if (reference) {
          setState("verifying");
          const result = await confirmRegistrationPayment({ data: { reference } });
          if (cancelled) return;
          setMessage(result.message);
          setState(result.paid ? "paid" : "error");
        } else {
          setState("ready");
        }
      } catch (loadError) {
        if (cancelled) return;
        setMessage(loadError instanceof Error ? loadError.message : "We could not load your payment.");
        setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function startPayment() {
    setIsStarting(true);
    setMessage("");
    try {
      const result = await initializeRegistrationPayment();
      if (!result.ok || !result.authorizationUrl) {
        setMessage(result.message);
        setIsStarting(false);
        return;
      }
      window.location.assign(result.authorizationUrl);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not start the payment.");
      setIsStarting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
        <CreditCard className="size-4" />
        Payment pending
      </div>

      <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.035em]">
        {state === "paid" ? "Payment confirmed." : "Confirm your place."}
      </h1>

      {state === "loading" && (
        <p className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Checking your registration...
        </p>
      )}

      {state === "verifying" && (
        <p className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Confirming your payment with Paystack...
        </p>
      )}

      {state === "paid" && (
        <>
          <p className="mt-3 flex items-start gap-3 text-sm leading-6 text-emerald-500">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
            Your registration is complete. Your dashboard is open.
          </p>
          <Link to="/dashboard" className="story-button mt-8 w-full">
            Go to my dashboard
          </Link>
        </>
      )}

      {state === "ready" && (
        <>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your profile is submitted. Your account is waiting for payment to be confirmed. Complete
            the payment below and your dashboard opens right away.
          </p>

          <div className="mt-6 rounded-xl border border-border bg-muted/30 p-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm text-muted-foreground">Registration fee</span>
              <span className="font-numeric text-2xl font-bold">
                ₦{fee.toLocaleString("en-NG")}
              </span>
            </div>
            {email && (
              <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <MailCheck className="size-4" />
                Receipt goes to {email}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={startPayment}
            disabled={isStarting}
            className="story-button mt-6 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isStarting ? "Opening Paystack..." : "Make payment"}
            {isStarting ? <Loader2 className="size-5 animate-spin" /> : <CreditCard className="size-5" />}
          </button>

          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4" />
            Secure payment by Paystack. Card, bank and transfer are supported.
          </p>
        </>
      )}

      {state === "error" && (
        <>
          <p className="mt-3 text-sm leading-6 text-destructive">{message}</p>
          <button
            type="button"
            onClick={startPayment}
            disabled={isStarting}
            className="story-button mt-6 w-full cursor-pointer disabled:opacity-60"
          >
            {isStarting ? "Opening Paystack..." : "Try payment again"}
          </button>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Already paid? Your dashboard opens the next time you sign in.
          </p>
        </>
      )}
    </AuthLayout>
  );
}
