import { createServerFn } from "@tanstack/react-start";

import type { InnovatorProfileRow, InnovatorRow, InnovatorView } from "./server/db.server";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{7,}$/;

/**
 * Server modules are loaded inside the handlers so that the Postgres driver,
 * the SMTP client and the Paystack secret never reach the browser bundle.
 */
async function db() {
  return import("./server/db.server");
}

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  password: string;
};

export type RegisterResult = {
  ok: boolean;
  status: "otp_sent" | "exists" | "invalid" | "email_failed";
  message: string;
  email: string;
};

export type SessionState = {
  authenticated: boolean;
  next: string | null;
  innovator: InnovatorView | null;
};

export type ProfileData = {
  educationLevel: string;
  school: string;
  interest: string;
  portfolioUrl: string;
  videoUrl: string;
  challengeAnswer: string;
  personalityAnswers: Record<string, string>;
  stepCompleted: number;
  submitted: boolean;
};

function emptyProfile(): ProfileData {
  return {
    educationLevel: "",
    school: "",
    interest: "",
    portfolioUrl: "",
    videoUrl: "",
    challengeAnswer: "",
    personalityAnswers: {},
    stepCompleted: 0,
    submitted: false,
  };
}

function toProfileData(row: InnovatorProfileRow | null): ProfileData {
  if (!row) return emptyProfile();
  return {
    educationLevel: row.education_level ?? "",
    school: row.school ?? "",
    interest: row.interest ?? "",
    portfolioUrl: row.portfolio_url ?? "",
    videoUrl: row.video_url ?? "",
    challengeAnswer: row.challenge_answer ?? "",
    personalityAnswers: row.personality_answers ?? {},
    stepCompleted: row.step_completed,
    submitted: row.submitted_at !== null,
  };
}

export const registerInnovator = createServerFn({ method: "POST" })
  .validator((data: RegisterInput) => data)
  .handler(async ({ data }): Promise<RegisterResult> => {
    const store = await db();
    const firstName = String(data.firstName ?? "").trim();
    const lastName = String(data.lastName ?? "").trim();
    const email = String(data.email ?? "")
      .trim()
      .toLowerCase();
    const phone = String(data.phone ?? "").trim();
    const address = String(data.address ?? "").trim();
    const password = String(data.password ?? "");

    if (!firstName || !lastName || !email || !phone || !address) {
      return { ok: false, status: "invalid", message: "Please fill in every field.", email };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { ok: false, status: "invalid", message: "Enter a valid email address.", email };
    }
    if (!PASSWORD_RULE.test(password)) {
      return {
        ok: false,
        status: "invalid",
        message: "Your password does not meet the requirements.",
        email,
      };
    }

    const { sendOtpEmail } = await import("./server/mail.server");
    const existing = await store.findInnovatorByEmail(email);
    let innovator: InnovatorRow;

    if (existing) {
      if (existing.email_confirmed_at) {
        return {
          ok: false,
          status: "exists",
          message: "This email already has an account. Sign in to continue.",
          email,
        };
      }

      const passwordHash = await store.hashPassword(password);
      const rows = await store.query<InnovatorRow>(
        `update innovators
            set first_name = $2, last_name = $3, phone = $4, address = $5, password_hash = $6
          where id = $1
          returning *`,
        [existing.id, firstName, lastName, phone, address, passwordHash],
      );
      const updatedRow = rows[0];
      if (!updatedRow) {
        return { ok: false, status: "invalid", message: "We could not save your details.", email };
      }
      innovator = updatedRow;
    } else {
      const passwordHash = await store.hashPassword(password);
      const rows = await store.query<InnovatorRow>(
        `insert into innovators (first_name, last_name, email, phone, address, password_hash)
         values ($1, $2, $3, $4, $5, $6)
         returning *`,
        [firstName, lastName, email, phone, address, passwordHash],
      );
      const createdRow = rows[0];
      if (!createdRow) {
        return { ok: false, status: "invalid", message: "We could not create your account.", email };
      }
      innovator = createdRow;
    }

    const { code } = await store.issueOtp(innovator.id);

    try {
      await sendOtpEmail({
        innovatorId: innovator.id,
        firstName: innovator.first_name,
        email: innovator.email,
        code,
      });
    } catch (error) {
      return {
        ok: false,
        status: "email_failed",
        message:
          error instanceof Error
            ? error.message
            : "Your account was saved but the email did not send. Try again.",
        email,
      };
    }

    return {
      ok: true,
      status: "otp_sent",
      message: "We sent a six-digit code to your email.",
      email,
    };
  });

export const verifyOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string; code: string }) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; message: string; next: string }> => {
    const store = await db();
    const email = String(data.email ?? "").trim();
    const code = String(data.code ?? "").trim();
    const innovator = await store.findInnovatorByEmail(email);
    if (!innovator) {
      return { ok: false, message: "No account found for this email address.", next: "/join" };
    }
    if (!/^\d{6}$/.test(code)) {
      return { ok: false, message: "Enter the six-digit code from your email.", next: "/verify-email" };
    }

    const otp = await store.queryOne<{ id: string; code_hash: string; attempts: number }>(
      `select id, code_hash, attempts
         from innovator_otps
        where innovator_id = $1 and consumed_at is null
        order by created_at desc
        limit 1`,
      [innovator.id],
    );

    if (!otp) {
      return { ok: false, message: "Your code expired. Request a new one.", next: "/verify-email" };
    }
    if (otp.attempts >= 5) {
      return { ok: false, message: "Too many tries. Request a new code.", next: "/verify-email" };
    }

    const active = await store.latestActiveOtp(innovator.id);
    if (!active) {
      return { ok: false, message: "Your code expired. Request a new one.", next: "/verify-email" };
    }

    if (otp.code_hash !== store.hashCode(code)) {
      await store.query("update innovator_otps set attempts = attempts + 1 where id = $1", [otp.id]);
      return {
        ok: false,
        message: "That code is not correct. Check your email and try again.",
        next: "/verify-email",
      };
    }

    await store.query("update innovator_otps set consumed_at = now() where id = $1", [otp.id]);
    const rows = await store.query<InnovatorRow>(
      "update innovators set email_confirmed_at = coalesce(email_confirmed_at, now()) where id = $1 returning *",
      [innovator.id],
    );
    const updated = rows[0];
    if (!updated) {
      return { ok: false, message: "We could not confirm your email. Try again.", next: "/verify-email" };
    }

    await store.createSession(updated.id);
    return { ok: true, message: "Email confirmed.", next: store.nextRouteFor(updated) };
  });

export const resendOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string }) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; message: string; expiresAt: string | null }> => {
    const store = await db();
    const innovator = await store.findInnovatorByEmail(String(data.email ?? "").trim());
    if (!innovator) {
      return { ok: false, message: "No account found for this email address.", expiresAt: null };
    }
    if (innovator.email_confirmed_at) {
      return {
        ok: false,
        message: "This email is already confirmed. Sign in instead.",
        expiresAt: null,
      };
    }

    const { sendOtpEmail } = await import("./server/mail.server");
    const { code, expiresAt } = await store.issueOtp(innovator.id);

    try {
      await sendOtpEmail({
        innovatorId: innovator.id,
        firstName: innovator.first_name,
        email: innovator.email,
        code,
      });
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : "We could not resend the code.",
        expiresAt: null,
      };
    }

    return {
      ok: true,
      message: "A new code is on its way.",
      expiresAt: expiresAt.toISOString(),
    };
  });

export const signInInnovator = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => data)
  .handler(
    async ({ data }): Promise<{ ok: boolean; message: string; next: string; email: string }> => {
      const store = await db();
      const email = String(data.email ?? "").trim();
      const password = String(data.password ?? "");
      const innovator = await store.findInnovatorByEmail(email);

      if (!innovator) {
        return {
          ok: false,
          message: "No account found for this email address.",
          next: "/join",
          email,
        };
      }

      const check = await store.queryOne<{ ok: boolean }>(
        "select ($1 = crypt($2, $1)) as ok",
        [innovator.password_hash, password],
      );
      if (!check?.ok) {
        return { ok: false, message: "That password is not correct.", next: "/sign-in", email };
      }

      if (!innovator.email_confirmed_at) {
        const { sendOtpEmail } = await import("./server/mail.server");
        const { code } = await store.issueOtp(innovator.id);
        try {
          await sendOtpEmail({
            innovatorId: innovator.id,
            firstName: innovator.first_name,
            email: innovator.email,
            code,
          });
        } catch (error) {
          return {
            ok: false,
            message:
              error instanceof Error ? error.message : "We could not send the verification email.",
            next: "/sign-in",
            email,
          };
        }
        return {
          ok: true,
          message: "Confirm your email to continue. We sent you a new code.",
          next: "/verify-email",
          email: innovator.email,
        };
      }

      await store.createSession(innovator.id);
      return {
        ok: true,
        message: "Welcome back.",
        next: store.nextRouteFor(innovator),
        email: innovator.email,
      };
    },
  );

export const logoutInnovator = createServerFn({ method: "POST" }).handler(async () => {
  const store = await db();
  await store.destroySession();
  return { ok: true };
});

export const sessionState = createServerFn({ method: "GET" }).handler(
  async (): Promise<SessionState> => {
    const store = await db();
    const innovator = await store.currentInnovator();
    if (!innovator) return { authenticated: false, next: null, innovator: null };
    return {
      authenticated: true,
      next: store.nextRouteFor(innovator),
      innovator: store.toInnovatorView(innovator),
    };
  },
);

export const getRegistration = createServerFn({ method: "GET" }).handler(
  async (): Promise<{
    authenticated: boolean;
    emailConfirmed: boolean;
    submitted: boolean;
    paymentStatus: string;
    registrationFee: number;
    innovator: InnovatorView | null;
    profile: ProfileData;
  }> => {
    const store = await db();
    const { registrationFeeNgn } = await import("./server/env.server");
    const registrationFee = registrationFeeNgn();
    const innovator = await store.currentInnovator();
    if (!innovator) {
      return {
        authenticated: false,
        emailConfirmed: false,
        submitted: false,
        paymentStatus: "pending",
        registrationFee,
        innovator: null,
        profile: emptyProfile(),
      };
    }
    const profile = await store.queryOne<InnovatorProfileRow>(
      "select * from innovator_profiles where innovator_id = $1",
      [innovator.id],
    );
    return {
      authenticated: true,
      emailConfirmed: innovator.email_confirmed_at !== null,
      submitted: innovator.application_submitted_at !== null,
      paymentStatus: innovator.payment_status,
      registrationFee,
      innovator: store.toInnovatorView(innovator),
      profile: toProfileData(profile),
    };
  },
);

export type RegistrationStepInput = {
  step: number;
  profile: Partial<{
    educationLevel: string;
    school: string;
    interest: string;
    portfolioUrl: string;
    videoUrl: string;
    challengeAnswer: string;
    personalityAnswers: Record<string, string>;
  }>;
};

export const saveRegistrationStep = createServerFn({ method: "POST" })
  .validator((data: RegistrationStepInput) => data)
  .handler(async ({ data }): Promise<{ ok: boolean; message: string; step: number }> => {
    const store = await db();
    const innovator = await store.currentInnovator();
    if (!innovator) {
      return { ok: false, message: "Your session expired. Sign in again.", step: 0 };
    }

    const step = Math.min(Math.max(Number(data.step) || 1, 1), 4);
    const profile = data.profile ?? {};
    const stepCompleted = Math.max(innovator.registration_step, step);

    await store.query(
      `insert into innovator_profiles
          (innovator_id, education_level, school, interest, portfolio_url, video_url,
           challenge_answer, personality_answers, step_completed)
       values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
       on conflict (innovator_id) do update set
         education_level = coalesce(nullif(excluded.education_level, ''), innovator_profiles.education_level),
         school = coalesce(nullif(excluded.school, ''), innovator_profiles.school),
         interest = coalesce(nullif(excluded.interest, ''), innovator_profiles.interest),
         portfolio_url = coalesce(nullif(excluded.portfolio_url, ''), innovator_profiles.portfolio_url),
         video_url = coalesce(nullif(excluded.video_url, ''), innovator_profiles.video_url),
         challenge_answer = coalesce(nullif(excluded.challenge_answer, ''), innovator_profiles.challenge_answer),
         personality_answers = innovator_profiles.personality_answers || excluded.personality_answers,
         step_completed = greatest(innovator_profiles.step_completed, excluded.step_completed)`,
      [
        innovator.id,
        String(profile.educationLevel ?? "").slice(0, 120),
        String(profile.school ?? "").slice(0, 200),
        String(profile.interest ?? "").slice(0, 120),
        String(profile.portfolioUrl ?? "").slice(0, 500),
        String(profile.videoUrl ?? "").slice(0, 500),
        String(profile.challengeAnswer ?? "").slice(0, 5000),
        JSON.stringify(profile.personalityAnswers ?? {}),
        stepCompleted,
      ],
    );

    await store.query(
      "update innovators set registration_step = greatest(registration_step, $2) where id = $1",
      [innovator.id, stepCompleted],
    );

    return { ok: true, message: "Saved.", step: stepCompleted };
  });

export const submitRegistration = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: boolean; message: string }> => {
    const store = await db();
    const innovator = await store.currentInnovator();
    if (!innovator) {
      return { ok: false, message: "Your session expired. Sign in again." };
    }
    if (!innovator.email_confirmed_at) {
      return { ok: false, message: "Confirm your email address first." };
    }

    const profile = await store.queryOne<InnovatorProfileRow>(
      "select * from innovator_profiles where innovator_id = $1",
      [innovator.id],
    );
    if (!profile || !profile.education_level || !profile.school || !profile.interest) {
      return { ok: false, message: "Finish step 1 before you submit." };
    }

    const rows = await store.query<InnovatorRow>(
      `update innovators
          set application_submitted_at = coalesce(application_submitted_at, now()),
              registration_step = 5
        where id = $1
        returning *`,
      [innovator.id],
    );
    await store.query(
      "update innovator_profiles set submitted_at = coalesce(submitted_at, now()) where innovator_id = $1",
      [innovator.id],
    );

    const updated = rows[0];
    if (!updated) {
      return { ok: false, message: "We could not submit your profile. Try again." };
    }

    const { sendProfileSubmittedEmail } = await import("./server/mail.server");
    await sendProfileSubmittedEmail({
      innovatorId: updated.id,
      firstName: updated.first_name,
      lastName: updated.last_name,
      email: updated.email,
    });

    return { ok: true, message: "Profile submitted. Complete your payment to finish." };
  },
);

export const initializeRegistrationPayment = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: boolean; message: string; authorizationUrl: string | null }> => {
    const store = await db();
    const innovator = await store.currentInnovator();
    if (!innovator) {
      return { ok: false, message: "Your session expired. Sign in again.", authorizationUrl: null };
    }
    if (innovator.payment_status === "paid") {
      return { ok: false, message: "This registration is already paid.", authorizationUrl: null };
    }

    const { initializePayment } = await import("./server/paystack.server");
    const { registrationFeeNgn } = await import("./server/env.server");
    const reference = `IF-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const amount = registrationFeeNgn();

    try {
      await store.query(
        `insert into innovator_payments (innovator_id, reference, amount, currency)
         values ($1, $2, $3, 'NGN')`,
        [innovator.id, reference, amount],
      );

      const { authorizationUrl, reference: paystackReference } = await initializePayment({
        email: innovator.email,
        amountNgn: amount,
        reference,
        firstName: innovator.first_name,
        lastName: innovator.last_name,
      });

      await store.query("update innovator_payments set authorization_url = $2 where reference = $1", [
        reference,
        authorizationUrl,
      ]);
      await store.query("update innovators set payment_reference = $2 where id = $1", [
        innovator.id,
        paystackReference,
      ]);

      return { ok: true, message: "Redirecting to Paystack.", authorizationUrl };
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : "We could not start the payment.",
        authorizationUrl: null,
      };
    }
  },
);

export const confirmRegistrationPayment = createServerFn({ method: "POST" })
  .validator((data: { reference: string }) => data)
  .handler(
    async ({ data }): Promise<{ ok: boolean; message: string; paid: boolean; next: string }> => {
      const store = await db();
      const innovator = await store.currentInnovator();
      if (!innovator) {
        return { ok: false, message: "Sign in to check your payment.", paid: false, next: "/sign-in" };
      }
      if (innovator.payment_status === "paid") {
        return { ok: true, message: "Payment already confirmed.", paid: true, next: "/dashboard" };
      }

      const reference = String(data.reference ?? "").trim();
      const payment = await store.queryOne<{ id: string; amount: number }>(
        "select id, amount from innovator_payments where reference = $1 and innovator_id = $2",
        [reference, innovator.id],
      );
      if (!payment) {
        return { ok: false, message: "We could not find this payment.", paid: false, next: "/payment" };
      }

      const { verifyPayment } = await import("./server/paystack.server");
      try {
        const verified = await verifyPayment(reference);
        if (verified.status !== "success") {
          await store.query("update innovator_payments set status = $2 where reference = $1", [
            reference,
            verified.status === "failed" ? "failed" : "abandoned",
          ]);
          return {
            ok: false,
            message: "This payment is not complete yet.",
            paid: false,
            next: "/payment",
          };
        }

        const paidAt = verified.paid_at ? new Date(verified.paid_at) : new Date();
        await store.query(
          "update innovator_payments set status = 'paid', channel = $2, paid_at = $3 where reference = $1",
          [reference, verified.channel ?? null, paidAt],
        );
        await store.query(
          `update innovators
              set payment_status = 'paid', payment_reference = $2, amount_paid = $3,
                  paid_at = $4, registration_complete = true, registration_step = 5
            where id = $1`,
          [innovator.id, reference, verified.amount, paidAt],
        );
        await store.query(
          "update innovator_profiles set submitted_at = coalesce(submitted_at, now()) where innovator_id = $1",
          [innovator.id],
        );

        return {
          ok: true,
          message: "Payment confirmed. Your place is secured.",
          paid: true,
          next: "/dashboard",
        };
      } catch (error) {
        return {
          ok: false,
          message: error instanceof Error ? error.message : "We could not verify this payment.",
          paid: false,
          next: "/payment",
        };
      }
    },
  );

export type DashboardData = {
  authenticated: boolean;
  paymentStatus: string;
  innovator: InnovatorView | null;
  profile: ProfileData;
  payments: Array<{ reference: string; amount: number; status: string; paidAt: string | null }>;
};

export const getDashboardData = createServerFn({ method: "GET" }).handler(
  async (): Promise<DashboardData> => {
    const store = await db();
    const innovator = await store.currentInnovator();
    if (!innovator) {
      return {
        authenticated: false,
        paymentStatus: "pending",
        innovator: null,
        profile: emptyProfile(),
        payments: [],
      };
    }

    const profile = await store.queryOne<InnovatorProfileRow>(
      "select * from innovator_profiles where innovator_id = $1",
      [innovator.id],
    );
    const payments = await store.query<{
      reference: string;
      amount: number;
      status: string;
      paid_at: Date | null;
    }>(
      `select reference, amount, status, paid_at
         from innovator_payments
        where innovator_id = $1
        order by created_at desc`,
      [innovator.id],
    );

    return {
      authenticated: true,
      paymentStatus: innovator.payment_status,
      innovator: store.toInnovatorView(innovator),
      profile: toProfileData(profile),
      payments: payments.map((row) => ({
        reference: row.reference,
        amount: row.amount,
        status: row.status,
        paidAt: row.paid_at ? row.paid_at.toISOString() : null,
      })),
    };
  },
);
