import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, MailCheck, RefreshCw } from "lucide-react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useEffect, useRef, useState } from "react";

import { AuthLayout } from "@/components/auth-layout";
import { PENDING_EMAIL_KEY } from "@/components/join-form";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { resendOtp, verifyOtp } from "@/lib/innovators.functions";

export const Route = createFileRoute("/verify-email")({
  head: () => ({
    meta: [
      { title: "Confirm your email — Innovators Foundry" },
      {
        name: "description",
        content: "Enter the six-digit code we sent to your email to confirm your account.",
      },
    ],
  }),
  component: VerifyEmailPage,
});

const CODE_TTL_SECONDS = 5 * 60;

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function VerifyEmailPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(CODE_TTL_SECONDS);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const submittedCode = useRef("");

  useEffect(() => {
    const saved = window.sessionStorage.getItem(PENDING_EMAIL_KEY);
    if (saved) setEmail(saved);
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft > 0]);

  async function confirm(nextCode: string) {
    if (!email.trim()) {
      setError("Enter the email address you registered with.");
      return;
    }
    if (!/^\d{6}$/.test(nextCode)) {
      setError("Enter all six digits of your code.");
      return;
    }
    if (submittedCode.current === nextCode) return;

    submittedCode.current = nextCode;
    setError("");
    setStatus("");
    setIsChecking(true);

    try {
      const result = await verifyOtp({ data: { email: email.trim(), code: nextCode } });
      if (!result.ok) {
        setError(result.message);
        submittedCode.current = "";
        setCode("");
        return;
      }

      window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
      window.sessionStorage.setItem("if-confirmed-email", email.trim());
      await navigate({ to: "/email-confirmed" });
    } catch (verifyError) {
      setError(
        verifyError instanceof Error ? verifyError.message : "We could not confirm your email.",
      );
      submittedCode.current = "";
    } finally {
      setIsChecking(false);
    }
  }

  function onCodeChange(value: string) {
    setCode(value);
    setError("");
    if (value.length === 6) {
      void confirm(value);
    }
  }

  async function resend() {
    if (!email.trim()) {
      setError("Enter the email address you registered with.");
      return;
    }

    setIsResending(true);
    setError("");
    setStatus("");

    try {
      const result = await resendOtp({ data: { email: email.trim() } });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setStatus(result.message);
      setCode("");
      submittedCode.current = "";
      setSecondsLeft(CODE_TTL_SECONDS);
    } catch (resendError) {
      setError(
        resendError instanceof Error ? resendError.message : "We could not resend the code.",
      );
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthLayout>
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
        <MailCheck className="size-4" />
        Email confirmation
      </div>

      <h1 className="mt-4 font-display text-2xl font-bold tracking-[-0.035em] md:text-3xl">
        Check your inbox.
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        We sent a six-digit code to your email. Enter it below to confirm your account. Check your
        inbox or spam folder if you do not see the message.
      </p>

      <div className="mt-6">
        <Label htmlFor="confirm-email">Email address</Label>
        <Input
          id="confirm-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.currentTarget.value);
            setCode("");
            submittedCode.current = "";
          }}
          placeholder="you@example.com"
          className="mt-2 h-12 rounded-(--story-button-radius) border-border px-4 shadow-none"
        />
      </div>

      <div className="mt-6">
        <Label>Your code</Label>
        <div className="mt-3 flex justify-center sm:justify-start">
          <InputOTP
            maxLength={6}
            value={code}
            onChange={onCodeChange}
            pattern={REGEXP_ONLY_DIGITS}
            inputMode="numeric"
            autoComplete="one-time-code"
            disabled={isChecking}
            aria-label="Six digit confirmation code"
          >
            <InputOTPGroup className="gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="size-12 rounded-md border border-border bg-background text-lg font-semibold"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {secondsLeft > 0 ? (
          <p className="text-muted-foreground" aria-live="polite">
            Code expires in{" "}
            <span className="font-numeric font-semibold text-foreground">
              {formatTime(secondsLeft)}
            </span>
          </p>
        ) : (
          <p className="text-destructive" aria-live="polite">
            This code has expired.
          </p>
        )}
        <button
          type="button"
          onClick={resend}
          disabled={isResending || secondsLeft > 0}
          className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
        >
          <RefreshCw className={`size-4 ${isResending ? "animate-spin" : ""}`} />
          {isResending ? "Resending..." : "Resend code"}
        </button>
      </div>

      {status && (
        <p role="status" className="mt-4 text-sm text-emerald-500">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 text-sm leading-5 text-destructive">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={() => void confirm(code)}
        disabled={isChecking || code.length !== 6}
        className="story-button mt-7 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isChecking ? "Confirming..." : "Confirm email"}
        <ArrowRight className="size-5" />
      </button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Wrong email address?{" "}
        <Link to="/join" className="font-semibold text-primary underline-offset-4 hover:underline">
          Start again
        </Link>
      </p>
    </AuthLayout>
  );
}
