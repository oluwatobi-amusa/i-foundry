import { createHash, randomBytes, randomInt } from "node:crypto";
import { Pool, type QueryResultRow } from "pg";
import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";

import { requireServerEnv } from "./env.server";

const globalForDb = globalThis as unknown as { __innovatorsPool?: Pool };

function pool(): Pool {
  globalForDb.__innovatorsPool ??= new Pool({
    connectionString: requireServerEnv("DATABASE_URL"),
    ssl: { rejectUnauthorized: false },
    max: 4,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000,
  });
  return globalForDb.__innovatorsPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await pool().query<T>(text, params);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function withTransaction<T>(work: (client: import("pg").PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

export const SESSION_COOKIE = "if_innovator";
export const MENTOR_SESSION_COOKIE = "if_mentor";

export type InnovatorRow = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  password_hash: string;
  email_confirmed_at: Date | null;
  registration_step: number;
  application_submitted_at: Date | null;
  payment_status: "pending" | "paid" | "failed";
  payment_reference: string | null;
  amount_paid: number | null;
  paid_at: Date | null;
  registration_complete: boolean;
  created_at: Date;
};

export type InnovatorProfileRow = {
  id: string;
  innovator_id: string;
  education_level: string | null;
  school: string | null;
  interest: string | null;
  portfolio_url: string | null;
  video_url: string | null;
  challenge_answer: string | null;
  personality_answers: Record<string, string>;
  step_completed: number;
  submitted_at: Date | null;
};

export type InnovatorView = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  emailConfirmed: boolean;
  registrationStep: number;
  applicationSubmitted: boolean;
  paymentStatus: "pending" | "paid" | "failed";
  registrationComplete: boolean;
};

export function toInnovatorView(row: InnovatorRow): InnovatorView {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    emailConfirmed: row.email_confirmed_at !== null,
    registrationStep: row.registration_step,
    applicationSubmitted: row.application_submitted_at !== null,
    paymentStatus: row.payment_status,
    registrationComplete: row.registration_complete,
  };
}

export function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateOtp(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashPassword(password: string): Promise<string> {
  return queryOne<{ hash: string }>("select crypt($1, gen_salt('bf', 10)) as hash", [password]).then(
    (row) => row?.hash ?? "",
  );
}

const SESSION_TTL_DAYS = 30;

export async function createSession(innovatorId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await query(
    "insert into innovator_sessions (token_hash, innovator_id, expires_at) values ($1, $2, $3)",
    [hashToken(token), innovatorId, expiresAt],
  );
  setCookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env["NODE_ENV"] === "production",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession(): Promise<void> {
  const token = getCookie(SESSION_COOKIE);
  if (token) {
    await query("delete from innovator_sessions where token_hash = $1", [hashToken(token)]);
  }
  deleteCookie(SESSION_COOKIE, { path: "/" });
}

export async function currentInnovator(): Promise<InnovatorRow | null> {
  const token = getCookie(SESSION_COOKIE);
  if (!token) return null;
  return queryOne<InnovatorRow>(
    `select i.*
       from innovator_sessions s
       join innovators i on i.id = s.innovator_id
      where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
}

export type MentorRow = {
  id: string; full_name: string; email: string; phone: string; field_of_interest: string;
  role: "mentor"; account_status: "invited" | "active"; first_login_completed: boolean;
  password_hash: string; temporary_password_expires_at: Date; temporary_password_used: boolean;
  created_at: Date; updated_at: Date;
};

export async function createMentorSession(mentorId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const ttl = 30 * 24 * 60 * 60;
  await query("insert into mentor_sessions (token_hash, mentor_id, expires_at) values ($1, $2, now() + interval '30 days')", [hashToken(token), mentorId]);
  setCookie(MENTOR_SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env["NODE_ENV"] === "production", maxAge: ttl });
}

export async function destroyMentorSession(): Promise<void> {
  const token = getCookie(MENTOR_SESSION_COOKIE);
  if (token) await query("delete from mentor_sessions where token_hash = $1", [hashToken(token)]);
  deleteCookie(MENTOR_SESSION_COOKIE, { path: "/" });
}

export async function currentMentor(): Promise<MentorRow | null> {
  const token = getCookie(MENTOR_SESSION_COOKIE);
  if (!token) return null;
  return queryOne<MentorRow>(
    `select m.* from mentor_sessions s join mentors m on m.id = s.mentor_id
      where s.token_hash = $1 and s.expires_at > now() and m.role = 'mentor'`,
    [hashToken(token)],
  );
}

export async function findInnovatorByEmail(email: string): Promise<InnovatorRow | null> {
  return queryOne<InnovatorRow>("select * from innovators where lower(email) = lower($1)", [email]);
}

export async function latestActiveOtp(innovatorId: string) {
  return queryOne<{ id: string; expires_at: Date }>(
    `select id, expires_at
       from innovator_otps
      where innovator_id = $1 and consumed_at is null and expires_at > now()
      order by created_at desc
      limit 1`,
    [innovatorId],
  );
}

export async function issueOtp(innovatorId: string) {
  const code = generateOtp();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  await query("update innovator_otps set consumed_at = now() where innovator_id = $1 and consumed_at is null", [
    innovatorId,
  ]);
  await query(
    "insert into innovator_otps (innovator_id, code_hash, expires_at) values ($1, $2, $3)",
    [innovatorId, hashCode(code), expiresAt],
  );
  return { code, expiresAt };
}

/** Where a signed-in innovator must go next, based on their account state. */
export function nextRouteFor(row: InnovatorRow): string {
  if (!row.email_confirmed_at) return "/verify-email";
  if (row.payment_status === "paid" && row.registration_complete) return "/dashboard";
  if (row.payment_status === "paid") return "/dashboard";
  if (row.application_submitted_at) return "/payment";
  return "/application";
}
