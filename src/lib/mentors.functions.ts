import { createServerFn } from "@tanstack/react-start";

const FIELDS = [
  "FMCG",
  "Automobile",
  "Real Estate",
  "Agriculture",
  "Energy",
  "Health",
  "Finance and Business",
] as const;
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MENTOR_EMAIL_COOLDOWN_SECONDS = 60;
const MENTOR_EMAIL_HOURLY_LIMIT = 5;

async function db() {
  return import("./server/db.server");
}

function generateTemporaryPassword(): string {
  return `IFm!${Array.from(crypto.getRandomValues(new Uint8Array(20)), (v) =>
    v.toString(36).padStart(2, "0"),
  ).join("")}`;
}

async function checkMentorEmailRateLimit(
  store: Awaited<ReturnType<typeof db>>,
  email: string,
): Promise<{ allowed: true } | { allowed: false; message: string }> {
  const stats = await store.queryOne<{ last_sent_at: Date | null; recent_attempts: number }>(
    `select
       max(created_at) filter (where status = 'sent') as last_sent_at,
       count(*)::int as recent_attempts
     from innovator_emails
     where lower(recipient) = $1
       and kind = 'mentor_welcome'
       and created_at > now() - interval '1 hour'`,
    [email],
  );

  if (stats?.last_sent_at) {
    const elapsedSeconds = (Date.now() - new Date(stats.last_sent_at).getTime()) / 1000;
    if (elapsedSeconds < MENTOR_EMAIL_COOLDOWN_SECONDS) {
      return {
        allowed: false,
        message: "Please wait a minute before requesting another invitation email.",
      };
    }
  }

  if ((stats?.recent_attempts ?? 0) >= MENTOR_EMAIL_HOURLY_LIMIT) {
    return {
      allowed: false,
      message: "Too many invitation email requests. Please try again later.",
    };
  }

  return { allowed: true };
}

export type RegisterMentorResult = {
  ok: boolean;
  message: string;
  email?: string;
  canRetry?: boolean;
};

export const registerMentor = createServerFn({ method: "POST" })
  .validator(
    (data: { fullName: string; email: string; phone: string; fieldOfInterest: string }) => data,
  )
  .handler(async ({ data }): Promise<RegisterMentorResult> => {
    const store = await db();
    const fullName = String(data.fullName ?? "").trim();
    const email = String(data.email ?? "")
      .trim()
      .toLowerCase();
    const phone = String(data.phone ?? "").trim();
    const field = String(data.fieldOfInterest ?? "");
    if (!fullName || !email || !phone || !FIELDS.includes(field as (typeof FIELDS)[number])) {
      return { ok: false, message: "Complete every field and choose a field of interest." };
    }
    if (!EMAIL_RULE.test(email)) {
      return { ok: false, message: "Enter a valid email address." };
    }

    const existing = await store.queryOne<{ id: string; first_login_completed: boolean }>(
      "select id, first_login_completed from mentors where lower(email) = $1",
      [email],
    );
    if (existing?.first_login_completed) {
      return {
        ok: false,
        message: "This email is already registered as a mentor. Please sign in.",
      };
    }

    const rateLimit = await checkMentorEmailRateLimit(store, email);
    if (!rateLimit.allowed) {
      return { ok: false, message: rateLimit.message, email };
    }

    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await store.hashPassword(temporaryPassword);
    let mentorId: string;

    if (existing) {
      const updated = await store.queryOne<{ id: string }>(
        `update mentors
            set full_name = $2,
                phone = $3,
                field_of_interest = $4,
                password_hash = $5,
                temporary_password_used = false,
                temporary_password_expires_at = now() + interval '24 hours'
          where id = $1 and first_login_completed = false
          returning id`,
        [existing.id, fullName, phone, field, passwordHash],
      );
      if (!updated) {
        return {
          ok: false,
          message: "This email is already registered as a mentor. Please sign in.",
        };
      }
      mentorId = updated.id;
    } else {
      try {
        const result = await store.withTransaction(async (client) => {
          const row = await client.query<{ id: string }>(
            `insert into mentors (full_name, email, phone, field_of_interest, password_hash, temporary_password_expires_at)
             values ($1, $2, $3, $4, $5, now() + interval '24 hours') returning id`,
            [fullName, email, phone, field, passwordHash],
          );
          return row.rows[0]?.id;
        });
        if (!result) throw new Error("Mentor account could not be created.");
        mentorId = result;
      } catch (error) {
        if (error instanceof Error && error.message.includes("mentors_email_key")) {
          return {
            ok: false,
            message: "This email is already registered as a mentor. Please sign in.",
          };
        }
        throw error;
      }
    }

    try {
      const { sendMentorWelcomeEmail } = await import("./server/mail.server");
      await sendMentorWelcomeEmail({ mentorId, fullName, email, temporaryPassword });
    } catch (error) {
      // Keep the saved mentor application so the user can retry without losing their details.
      return {
        ok: false,
        email,
        canRetry: true,
        message:
          error instanceof Error
            ? `${error.message} Your registration has been saved—you can resend your invitation below.`
            : "We could not send the invitation email. Your registration has been saved—you can resend your invitation below.",
      };
    }

    return {
      ok: true,
      email,
      message:
        "Your mentor account is ready. Check your inbox for your invitation and secure sign-in details.",
    };
  });

export const resendMentorInvitation = createServerFn({ method: "POST" })
  .validator((data: { email: string }) => data)
  .handler(async ({ data }): Promise<RegisterMentorResult> => {
    const store = await db();
    const email = String(data.email ?? "")
      .trim()
      .toLowerCase();
    if (!EMAIL_RULE.test(email)) {
      return { ok: false, message: "Enter a valid email address." };
    }

    const mentor = await store.queryOne<{
      id: string;
      full_name: string;
      first_login_completed: boolean;
      account_status: "invited" | "active";
    }>(
      "select id, full_name, first_login_completed, account_status from mentors where lower(email) = $1",
      [email],
    );
    if (!mentor) {
      return { ok: false, message: "No pending mentor registration found for this email address." };
    }
    if (mentor.first_login_completed || mentor.account_status === "active") {
      return {
        ok: false,
        message: "This email is already registered as a mentor. Please sign in.",
      };
    }

    const rateLimit = await checkMentorEmailRateLimit(store, email);
    if (!rateLimit.allowed) {
      return { ok: false, message: rateLimit.message, email };
    }

    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await store.hashPassword(temporaryPassword);
    await store.query(
      `update mentors
          set password_hash = $2,
              temporary_password_used = false,
              temporary_password_expires_at = now() + interval '24 hours'
        where id = $1 and first_login_completed = false`,
      [mentor.id, passwordHash],
    );

    try {
      const { sendMentorWelcomeEmail } = await import("./server/mail.server");
      await sendMentorWelcomeEmail({
        mentorId: mentor.id,
        fullName: mentor.full_name,
        email,
        temporaryPassword,
      });
    } catch (error) {
      return {
        ok: false,
        email,
        canRetry: true,
        message:
          error instanceof Error
            ? `${error.message} Your registration is still saved—please try again.`
            : "We could not send the invitation email. Your registration is still saved—please try again.",
      };
    }

    return {
      ok: true,
      email,
      message:
        "Your mentor account is ready. Check your inbox for your invitation and secure sign-in details.",
    };
  });

export const signInMentor = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const store = await db();
    const email = String(data.email ?? "").trim().toLowerCase();
    const password = String(data.password ?? "");
    const mentor = await store.queryOne<{ id: string; password_hash: string; first_login_completed: boolean; temporary_password_expires_at: Date; temporary_password_used: boolean }>("select * from mentors where lower(email) = $1", [email]);
    const check = mentor ? await store.queryOne<{ ok: boolean }>("select ($1 = crypt($2, $1)) as ok", [mentor.password_hash, password]) : null;
    if (!mentor || !check?.ok) return { ok: false, message: "The email address or password is incorrect." };
    if (!mentor.first_login_completed) {
      if (mentor.temporary_password_used || new Date(mentor.temporary_password_expires_at).getTime() < Date.now()) {
        return { ok: false, message: "This temporary password has expired or has already been used. Contact the Foundry team for a new invitation." };
      }
      const used = await store.query<{ id: string }>("update mentors set temporary_password_used = true where id = $1 and temporary_password_used = false and first_login_completed = false returning id", [mentor.id]);
      if (used.length === 0) return { ok: false, message: "This temporary password has already been used. Contact the Foundry team for a new invitation." };
      await store.createMentorSession(mentor.id);
      return { ok: true, next: "/mentor-create-password" };
    }
    await store.createMentorSession(mentor.id);
    return { ok: true, next: "/mentor-dashboard" };
  });

export const getMentorSession = createServerFn({ method: "GET" }).handler(async () => {
  const store = await db();
  const mentor = await store.currentMentor();
  if (!mentor) return { authenticated: false, mentor: null };
  return { authenticated: true, mentor: { id: mentor.id, fullName: mentor.full_name, email: mentor.email, firstLoginCompleted: mentor.first_login_completed } };
});

export const completeMentorOnboarding = createServerFn({ method: "POST" })
  .validator((data: { password: string; confirmPassword: string }) => data)
  .handler(async ({ data }) => {
    const password = String(data.password ?? "");
    if (!PASSWORD_RULE.test(password)) return { ok: false, message: "Use at least 8 characters with uppercase and lowercase letters, a number and a symbol." };
    if (password !== String(data.confirmPassword ?? "")) return { ok: false, message: "The passwords do not match." };
    const store = await db();
    const mentor = await store.currentMentor();
    if (!mentor) return { ok: false, message: "Your sign-in session has expired. Please sign in again." };
    if (mentor.first_login_completed) return { ok: true, next: "/mentor-dashboard" };
    const passwordHash = await store.hashPassword(password);
    await store.query("update mentors set password_hash = $2, first_login_completed = true, account_status = 'active', temporary_password_expires_at = now() where id = $1", [mentor.id, passwordHash]);
    return { ok: true, next: "/mentor-dashboard" };
  });

export const signOutMentor = createServerFn({ method: "POST" }).handler(async () => {
  const store = await db();
  await store.destroyMentorSession();
  return { ok: true };
});
