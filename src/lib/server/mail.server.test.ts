import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { renderMentorWelcomeEmail, renderOtpEmail } from "../emails/templates.ts";
import {
  sendRegistrationEmail,
  type EmailDeliveryDeps,
  type EmailPayload,
} from "./mail.server.ts";

function makeDeps(responseFactory: (payload: EmailPayload) => Response | Promise<Response>) {
  const sentPayloads: EmailPayload[] = [];
  const logs: Array<{
    innovatorId: string | null;
    recipient: string;
    kind: string;
    status: "sent" | "failed";
    error?: string;
  }> = [];
  const errors: unknown[][] = [];

  const deps: EmailDeliveryDeps = {
    endpoint: async () => ({
      url: "https://example.supabase.co/functions/v1/innovator-email",
      key: "super-secret-key",
    }),
    fetchImpl: async (_url, init) => {
      const payload = JSON.parse(String(init?.body ?? "{}")) as EmailPayload;
      sentPayloads.push(payload);
      return responseFactory(payload);
    },
    log: async (innovatorId, recipient, kind, status, error) => {
      logs.push({
        innovatorId,
        recipient,
        kind,
        status,
        ...(error !== undefined ? { error } : {}),
      });
    },
    logger: {
      error: (...args: unknown[]) => {
        errors.push(args);
      },
    },
  };

  return { deps, sentPayloads, logs, errors };
}

describe("registration email templates", () => {
  it("renders participant OTP email with code and expiry in HTML and text", () => {
    const email = renderOtpEmail({ firstName: "Ada", code: "482913", expiresInMinutes: 5 });
    assert.match(email.subject, /482913/);
    assert.match(email.html, /Hi Ada/);
    assert.match(email.html, /482913/);
    assert.match(email.html, /5 minutes/);
    assert.match(email.text, /482913/);
    assert.match(email.text, /5 minutes/);
  });

  it("renders mentor welcome email greeting by first name with credentials and no OTP", () => {
    const email = renderMentorWelcomeEmail({
      fullName: "Chidi Okafor",
      email: "chidi@example.com",
      temporaryPassword: "IFm!tempPassword99",
      loginUrl: "https://app.example.com/mentor-login",
    });
    assert.match(email.html, /Hi Chidi/);
    assert.match(email.html, /thank you for applying to become a mentor/i);
    assert.match(email.html, /Innovators Foundry/);
    assert.match(email.html, /chidi@example\.com/);
    assert.match(email.html, /IFm!tempPassword99/);
    assert.match(email.html, /24 hours/);
    assert.match(email.html, /https:\/\/app\.example\.com\/mentor-login/);
    assert.doesNotMatch(email.html, /verification code/i);

    assert.match(email.text, /Hi Chidi/);
    assert.match(email.text, /thank you for applying to become a mentor/i);
    assert.match(email.text, /IFm!tempPassword99/);
    assert.match(email.text, /24 hours/);
    assert.match(email.text, /https:\/\/app\.example\.com\/mentor-login/);
  });
});

describe("sendRegistrationEmail", () => {
  it("sends participant OTP emails with kind=otp", async () => {
    const { deps, sentPayloads, logs } = makeDeps(
      () => new Response(JSON.stringify({ ok: true, messageId: "m1" }), { status: 200 }),
    );

    await sendRegistrationEmail(
      {
        recipientType: "participant",
        innovatorId: "inn-1",
        firstName: "Ada",
        email: "ada@example.com",
        code: "123456",
      },
      deps,
    );

    assert.equal(sentPayloads.length, 1);
    assert.deepEqual(sentPayloads[0], {
      kind: "otp",
      to: "ada@example.com",
      firstName: "Ada",
      code: "123456",
    });
    assert.equal(logs[0]?.kind, "email_verification");
    assert.equal(logs[0]?.status, "sent");
    assert.equal(logs[0]?.innovatorId, "inn-1");
  });

  it("rejects participant emails without a six-digit code", async () => {
    const { deps, sentPayloads } = makeDeps(() => new Response("{}", { status: 200 }));

    await assert.rejects(
      () =>
        sendRegistrationEmail(
          {
            recipientType: "participant",
            innovatorId: "inn-1",
            firstName: "Ada",
            email: "ada@example.com",
            code: "12",
          },
          deps,
        ),
      /A six-digit code is required\./,
    );
    assert.equal(sentPayloads.length, 0);
  });

  it("sends mentor invitations with kind=mentor_welcome without needing a six-digit code", async () => {
    const { deps, sentPayloads, logs } = makeDeps(
      () => new Response(JSON.stringify({ ok: true, messageId: "m2" }), { status: 200 }),
    );

    await sendRegistrationEmail(
      {
        recipientType: "mentor",
        mentorId: "men-1",
        fullName: "Chidi Okafor",
        email: "chidi@example.com",
        temporaryPassword: "IFm!tempPassword99",
        loginUrl: "https://app.example.com/mentor-login",
      },
      deps,
    );

    assert.equal(sentPayloads.length, 1);
    assert.deepEqual(sentPayloads[0], {
      kind: "mentor_welcome",
      to: "chidi@example.com",
      fullName: "Chidi Okafor",
      temporaryPassword: "IFm!tempPassword99",
      loginUrl: "https://app.example.com/mentor-login",
    });
    assert.equal(logs[0]?.kind, "mentor_welcome");
    assert.equal(logs[0]?.status, "sent");
    assert.equal(logs[0]?.innovatorId, null);
  });

  it("handles stale edge function rejecting mentor_welcome with OTP error without leaking secrets or PII", async () => {
    const { deps, logs, errors } = makeDeps(
      () =>
        new Response(JSON.stringify({ ok: false, error: "A six-digit code is required." }), {
          status: 400,
        }),
    );

    await assert.rejects(
      () =>
        sendRegistrationEmail(
          {
            recipientType: "mentor",
            mentorId: "men-1",
            fullName: "Chidi Okafor",
            email: "chidi@example.com",
            temporaryPassword: "IFm!tempPassword99",
            loginUrl: "https://app.example.com/mentor-login",
          },
          deps,
        ),
      (err: unknown) => {
        assert(err instanceof Error);
        assert.match(err.message, /We could not send the invitation email\./);
        assert.match(err.message, /out of date/i);
        assert.doesNotMatch(err.message, /A six-digit code is required/);
        assert.doesNotMatch(err.message, /super-secret-key/);
        assert.doesNotMatch(err.message, /IFm!tempPassword99/);
        return true;
      },
    );

    assert.equal(logs[0]?.kind, "mentor_welcome");
    assert.equal(logs[0]?.status, "failed");
    assert.equal(logs[0]?.error, "A six-digit code is required.");

    const logged = JSON.stringify(errors);
    assert.match(logged, /Redeploy supabase\/functions\/innovator-email/);
    assert.doesNotMatch(logged, /chidi@example\.com/);
    assert.doesNotMatch(logged, /IFm!tempPassword99/);
    assert.doesNotMatch(logged, /super-secret-key/);
  });

  it("handles network failures safely and logs failed attempt", async () => {
    const { deps, logs, errors } = makeDeps(() => {
      throw new Error("ECONNRESET");
    });

    await assert.rejects(
      () =>
        sendRegistrationEmail(
          {
            recipientType: "mentor",
            mentorId: "men-1",
            fullName: "Chidi Okafor",
            email: "chidi@example.com",
            temporaryPassword: "IFm!tempPassword99",
            loginUrl: "https://app.example.com/mentor-login",
          },
          deps,
        ),
      /We could not send the invitation email\. The email service is temporarily unavailable\./,
    );

    assert.equal(logs[0]?.status, "failed");
    const logged = JSON.stringify(errors);
    assert.match(logged, /ECONNRESET/);
    assert.doesNotMatch(logged, /chidi@example\.com/);
  });
});
