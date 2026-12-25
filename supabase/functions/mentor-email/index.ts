// Supabase Edge Function: mentor-email
//
// Sends the Guild of Mentors invitation email (account created + temporary
// password) over SMTP. It is separate from `innovator-email` so mentor
// invitations no longer depend on that function being redeployed.
//
// Deploy with:
//   supabase functions deploy mentor-email --no-verify-jwt --project-ref <project-ref>
// Required function secrets (the same ones `innovator-email` uses):
//   MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS,
//   EMAIL_FUNCTION_SECRET (sent by the app in the x-foundry-key header)
//
// Request body:
//   { "kind": "mentor_welcome", "to": "...", "fullName": "...",
//     "temporaryPassword": "...", "loginUrl": "https://.../mentor-login" }

import nodemailer from "npm:nodemailer@6.9.16";

import { renderMentorWelcomeEmail } from "../_shared/email-templates.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-foundry-key",
};

type Payload = {
  kind?: string;
  to?: string;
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

  if (payload.kind && payload.kind !== "mentor_welcome") {
    return json({ ok: false, error: "Unsupported email kind." }, 400);
  }

  const to = (payload.to ?? "").trim();
  const fullName = (payload.fullName ?? "").trim();
  const temporaryPassword = payload.temporaryPassword ?? "";
  const loginUrl = (payload.loginUrl ?? "").trim();
  if (!to) return json({ ok: false, error: "Missing recipient email." }, 400);
  if (!fullName || !temporaryPassword || !loginUrl) {
    return json({ ok: false, error: "Missing mentor invitation details." }, 400);
  }

  const mail = renderMentorWelcomeEmail({ fullName, email: to, temporaryPassword, loginUrl });

  const port = Number(Deno.env.get("MAIL_PORT") ?? "587");
  const transporter = nodemailer.createTransport({
    host: Deno.env.get("MAIL_HOST") ?? "smtp.googlemail.com",
    port,
    secure: port === 465,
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
    // Never log the recipient or the temporary password.
    console.error("[mentor-email] sendMail failed", {
      error: error instanceof Error ? error.message : "Unknown SMTP error",
    });
    return json({ ok: false, error: "Email delivery failed." }, 500);
  }
});
