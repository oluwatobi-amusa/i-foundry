// Supabase Edge Function: innovator-email
//
// Sends the Innovators Foundry transactional emails over Google SMTP.
// Deploy with:
//   supabase functions deploy innovator-email --project-ref <project-ref>
// Required function secrets:
//   MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS,
//   EMAIL_FUNCTION_SECRET (sent by the app in the x-foundry-key header)
//
// Deploy without the JWT check, because the app server calls it with the shared secret:
//   supabase functions deploy innovator-email --no-verify-jwt
//
// Request body:
//   { "kind": "otp", "to": "...", "firstName": "...", "code": "123456" }
//   { "kind": "profile_submitted", "to": "...", "firstName": "...", "lastName": "...",
//     "amountFormatted": "₦15,000", "paymentUrl": "https://.../payment" }

import nodemailer from "npm:nodemailer@6.9.16";

import {
  renderOtpEmail,
  renderProfileSubmittedEmail,
  renderMentorWelcomeEmail,
} from "../../../src/lib/emails/templates.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Payload = {
  kind?: "otp" | "profile_submitted" | "mentor_welcome";
  to?: string;
  firstName?: string;
  lastName?: string;
  code?: string;
  amountFormatted?: string;
  paymentUrl?: string;
  fullName?: string;
  temporaryPassword?: string;
  loginUrl?: string;
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return json({ ok: false, error: "Use POST." }, 405);
  }

  const expectedKey = Deno.env.get("EMAIL_FUNCTION_SECRET") ?? "";
  const providedKey = request.headers.get("x-foundry-key") ?? "";
  if (!expectedKey || providedKey !== expectedKey) {
    return json({ ok: false, error: "Unauthorized." }, 401);
  }

  let payload: Payload;
  try {
    payload = (await request.json()) as Payload;
  } catch {
    return json({ ok: false, error: "The body must be JSON." }, 400);
  }

  const to = (payload.to ?? "").trim();
  if (!to) return json({ ok: false, error: "Missing recipient email." }, 400);

  const firstName = (payload.firstName ?? "Innovator").trim();

  const kind = payload.kind ?? "otp";
  let mail: { subject: string; html: string; text: string };
  if (kind === "profile_submitted") {
    mail = renderProfileSubmittedEmail({
      firstName,
      lastName: (payload.lastName ?? "").trim(),
      email: to,
      amountFormatted: payload.amountFormatted ?? "₦15,000",
      paymentUrl: payload.paymentUrl ?? `${Deno.env.get("APP_URL") ?? ""}/payment`,
    });
  } else if (kind === "mentor_welcome") {
    if (!payload.fullName || !payload.temporaryPassword || !payload.loginUrl) {
      return json({ ok: false, error: "Missing mentor invitation details." }, 400);
    }
    mail = renderMentorWelcomeEmail({
      fullName: payload.fullName,
      email: to,
      temporaryPassword: payload.temporaryPassword,
      loginUrl: payload.loginUrl,
    });
  } else if (kind === "otp") {
    const code = (payload.code ?? "").trim();
    if (!/^\d{6}$/.test(code)) {
      return json({ ok: false, error: "A six-digit code is required." }, 400);
    }
    mail = renderOtpEmail({ firstName, code, expiresInMinutes: 5 });
  } else {
    return json({ ok: false, error: "Unsupported email kind." }, 400);
  }

  const transporter = nodemailer.createTransport({
    host: Deno.env.get("MAIL_HOST") ?? "smtp.googlemail.com",
    port: Number(Deno.env.get("MAIL_PORT") ?? "587"),
    secure: Number(Deno.env.get("MAIL_PORT") ?? "587") === 465,
    requireTLS: true,
    auth: {
      user: Deno.env.get("MAIL_USERNAME") ?? "",
      pass: Deno.env.get("MAIL_PASSWORD") ?? "",
    },
  });

  try {
    const info = await transporter.sendMail({
      from: `"Innovators Foundry" <${Deno.env.get("MAIL_FROM_ADDRESS") ?? ""}>`,
      to,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    return json({ ok: true, messageId: info.messageId });
  } catch (error) {
    console.error("[innovator-email] sendMail failed", {
      kind,
      error: error instanceof Error ? error.message : "Unknown SMTP error",
    });
    return json({ ok: false, error: "Email delivery failed." }, 500);
  }
});
