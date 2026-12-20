import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import checkboxCircleFillSvg from "@/assets/checkbox-circle-fill.svg?raw";
import checkboxCircleLineSvg from "@/assets/checkbox-circle-line.svg?raw";
import { SectionLabel } from "@/components/home-story";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerInnovator } from "@/lib/innovators.functions";

const fieldClass =
  "h-12 rounded-(--story-button-radius) border-border bg-background px-4 shadow-none";

const rules = [
  { key: "upper", label: "1 uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { key: "lower", label: "1 lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { key: "digit", label: "1 number", test: (value: string) => /\d/.test(value) },
  {
    key: "special",
    label: "1 special character",
    test: (value: string) => /[^A-Za-z0-9]/.test(value),
  },
  { key: "length", label: "At least 7 characters", test: (value: string) => value.length >= 7 },
] as const;

export const PENDING_EMAIL_KEY = "if-pending-email";

export function JoinForm() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const results = useMemo(
    () => rules.map((rule) => ({ ...rule, passed: rule.test(password) })),
    [password],
  );
  const passwordValid = results.every((rule) => rule.passed);
  const confirmValid = confirmPassword.length > 0 && confirmPassword === password;

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!passwordValid) {
      setError("Your password does not meet all the requirements.");
      return;
    }
    if (!confirmValid) {
      setError("The two passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      const result = await registerInnovator({
        data: {
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
          email: String(formData.get("email") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          address: String(formData.get("address") ?? ""),
          password,
        },
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      window.sessionStorage.setItem(PENDING_EMAIL_KEY, result.email);
      await navigate({ to: "/verify-email" });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We couldn't create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <div className="mb-7">
        <SectionLabel>Create your account</SectionLabel>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.035em]">
          Your next version starts here.
        </h1>
      </div>

      <form
        onSubmit={createAccount}
        className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div>
          <Label htmlFor="firstName">First name</Label>
          <Input
            id="firstName"
            name="firstName"
            autoComplete="given-name"
            minLength={2}
            maxLength={60}
            required
            className={fieldClass}
          />
        </div>
        <div>
          <Label htmlFor="lastName">Last name</Label>
          <Input
            id="lastName"
            name="lastName"
            autoComplete="family-name"
            minLength={2}
            maxLength={60}
            required
            className={fieldClass}
          />
        </div>
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={255}
            required
            className={fieldClass}
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone number</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            required
            className={fieldClass}
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-2">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            name="address"
            autoComplete="street-address"
            maxLength={200}
            required
            className={fieldClass}
          />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
              minLength={7}
              required
              className={`${fieldClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-1 top-1/2 mt-1 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        <div>
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.currentTarget.value)}
              minLength={7}
              required
              className={`${fieldClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((value) => !value)}
              aria-label={showConfirm ? "Hide password" : "Show password"}
              aria-pressed={showConfirm}
              className="absolute right-1 top-1/2 mt-1 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {confirmPassword.length > 0 && (
            <p
              role="status"
              className={`mt-2 text-xs ${confirmValid ? "text-emerald-500" : "text-destructive"}`}
            >
              {confirmValid ? "Passwords match." : "Passwords do not match yet."}
            </p>
          )}
        </div>

        <div className="sm:col-span-2 lg:col-span-3" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Password checklist
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {results.map((rule) => (
              <li
                key={rule.key}
                className={`flex items-center gap-2 text-xs ${
                  rule.passed ? "text-emerald-500" : "text-muted-foreground"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`password-requirement-icon grid size-5 shrink-0 place-items-center [&_svg]:block [&_svg]:size-5 ${
                    rule.passed ? "text-primary" : "text-muted-foreground"
                  }`}
                  dangerouslySetInnerHTML={{
                    __html: rule.passed ? checkboxCircleFillSvg : checkboxCircleLineSvg,
                  }}
                />
                <span className="sr-only">
                  {rule.passed ? "Requirement met" : "Requirement not met"}
                </span>
                {rule.label}
              </li>
            ))}
          </ul>
        </div>

        {error && (
          <p
            role="alert"
            className="sm:col-span-2 lg:col-span-3 text-sm leading-5 text-destructive"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !passwordValid || !confirmValid}
          className="story-button auth-submit sm:col-span-2 lg:col-span-3 mt-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          to="/sign-in"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
