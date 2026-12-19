import { createServerFn } from "@tanstack/react-start";

const FIELDS = ["FMCG", "Automobile", "Real Estate", "Agriculture", "Energy", "Health", "Finance and Business"] as const;
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
async function db() { return import("./server/db.server"); }

export const registerMentor = createServerFn({ method: "POST" })
  .validator((data: { fullName: string; email: string; phone: string; fieldOfInterest: string }) => data)
  .handler(async ({ data }) => {
    const store = await db();
    const fullName = String(data.fullName ?? "").trim();
    const email = String(data.email ?? "").trim().toLowerCase();
    const phone = String(data.phone ?? "").trim();
    const field = String(data.fieldOfInterest ?? "");
    if (!fullName || !email || !phone || !FIELDS.includes(field as typeof FIELDS[number])) {
      return { ok: false, message: "Complete every field and choose a field of interest." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, message: "Enter a valid email address." };
    const existing = await store.queryOne<{ id: string }>("select id from mentors where lower(email) = $1", [email]);
    if (existing) return { ok: false, message: "This email is already registered as a mentor. Please sign in." };

    const temporaryPassword = `IFm!${Array.from(crypto.getRandomValues(new Uint8Array(20)), (v) => v.toString(36).padStart(2, "0")).join("")}`;
    const passwordHash = await store.hashPassword(temporaryPassword);
    let mentorId: string;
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
        return { ok: false, message: "This email is already registered as a mentor. Please sign in." };
      }
      throw error;
    }

    try {
      const { sendMentorWelcomeEmail } = await import("./server/mail.server");
      await sendMentorWelcomeEmail({ mentorId, fullName, email, temporaryPassword });
    } catch (error) {
      // Do not leave an inaccessible account behind when delivery fails.
      await store.query("delete from mentors where id = $1 and first_login_completed = false", [mentorId]);
      return { ok: false, message: error instanceof Error ? error.message : "The invitation could not be delivered. Please try again." };
    }
    return { ok: true, message: "Your mentor account is ready. Check your inbox for your invitation and secure sign-in details." };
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
