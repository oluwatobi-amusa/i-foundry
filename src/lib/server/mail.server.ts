import { appUrl, formatNaira, registrationFeeNgn, requireServerEnv, serverEnv } from "./env.server";
import { query } from "./db.server";

/**
 * Emails are sent by the deployed Supabase edge function `innovator-email`,
 * so the app server needs no SMTP settings. It only needs SUPABASE_URL and
 * EMAIL_FUNCTION_SECRET.
 */
async function functionEndpoint(): Promise<{ url: string; key: string }> {
  const base = (serverEnv("SUPABASE_URL") ?? requireServerEnv("VITE_SUPABASE_URL")).replace(/\/+$/, "");
  return { url: `${base}/functions/v1/innovator-email`, key: requireServerEnv("EMAIL_FUNCTION_SECRET") };
}

type EmailPayload =
  | { kind: "otp"; to: string; firstName: string; code: string }
  | {
      kind: "profile_submitted";
      to: string;
      firstName: string;
      lastName: string;
      amountFormatted: string;
      paymentUrl: string;
    }
  | { kind: "mentor_welcome"; to: string; fullName: string; temporaryPassword: string; loginUrl: string };

async function deliver(payload: EmailPayload): Promise<void> {
  const { url, key } = await functionEndpoint();

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-foundry-key": key },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    throw new Error(
      `We could not reach the email service. ${error instanceof Error ? error.message : ""}`.trim(),
    );
  }

  const text = await response.text();
  let body: { ok?: boolean; error?: string } = {};
  try {
    body = JSON.parse(text) as { ok?: boolean; error?: string };
  } catch {
    // Keep an empty body; the status code below still reports the failure.
  }

  if (!response.ok || body.ok === false) {
    throw new Error(body.error ?? `The email service returned error ${response.status}.`);
  }
}

async function logEmail(
  innovatorId: string | null,
  recipient: string,
  kind: string,
  status: string,
  error?: string,
) {
  try {
    await query(
      "insert into innovator_emails (innovator_id, recipient, kind, status, error) values ($1, $2, $3, $4, $5)",
      [innovatorId, recipient, kind, status, error ?? null],
    );
  } catch (logError) {
    console.error("[email log]", logError);
  }
}

export async function sendOtpEmail(options: {
  innovatorId: string;
  firstName: string;
  email: string;
  code: string;
}): Promise<void> {
  try {
    await deliver({
      kind: "otp",
      to: options.email,
      firstName: options.firstName,
      code: options.code,
    });
    await logEmail(options.innovatorId, options.email, "email_verification", "sent");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    await logEmail(options.innovatorId, options.email, "email_verification", "failed", message);
    throw new Error(`We could not send the verification email. ${message}`);
  }
}

export async function sendProfileSubmittedEmail(options: {
  innovatorId: string;
  firstName: string;
  lastName: string;
  email: string;
}): Promise<void> {
  try {
    await deliver({
      kind: "profile_submitted",
      to: options.email,
      firstName: options.firstName,
      lastName: options.lastName,
      amountFormatted: formatNaira(registrationFeeNgn()),
      paymentUrl: `${appUrl()}/payment`,
    });
    await logEmail(options.innovatorId, options.email, "profile_submitted", "sent");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    await logEmail(options.innovatorId, options.email, "profile_submitted", "failed", message);
    // The application is already saved, so a mail failure must not block the innovator.
    console.error("[profile email]", message);
  }
}

export async function sendMentorWelcomeEmail(options: {
  mentorId: string;
  fullName: string;
  email: string;
  temporaryPassword: string;
}): Promise<void> {
  try {
    await deliver({
      kind: "mentor_welcome",
      to: options.email,
      fullName: options.fullName,
      temporaryPassword: options.temporaryPassword,
      loginUrl: `${appUrl()}/mentor-login`,
    });
    try {
      await query("insert into innovator_emails (innovator_id, recipient, kind, status) values (null, $1, $2, 'sent')", [options.email, "mentor_welcome"]);
    } catch (logError) {
      console.error("[mentor email log]", logError);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    try {
      await query("insert into innovator_emails (innovator_id, recipient, kind, status, error) values (null, $1, $2, 'failed', $3)", [options.email, "mentor_welcome", message]);
    } catch { /* email logging must not mask delivery errors */ }
    throw new Error(`We could not send the invitation email. ${message}`);
  }
}
