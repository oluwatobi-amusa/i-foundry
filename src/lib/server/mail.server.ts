import { appUrl, formatNaira, registrationFeeNgn, requireServerEnv, serverEnv } from "./env.server.ts";

/**
 * Emails are sent by the deployed Supabase edge function `innovator-email`,
 * so the app server needs no SMTP settings. It only needs SUPABASE_URL and
 * EMAIL_FUNCTION_SECRET.
 */
async function functionEndpoint(
  functionName: "innovator-email" | "mentor-email" = "innovator-email",
): Promise<{ url: string; key: string }> {
  const base = (serverEnv("SUPABASE_URL") ?? requireServerEnv("VITE_SUPABASE_URL")).replace(
    /\/+$/,
    "",
  );
  return {
    url: `${base}/functions/v1/${functionName}`,
    key: requireServerEnv("EMAIL_FUNCTION_SECRET"),
  };
}

/** Mentor invitations go to the dedicated `mentor-email` function. */
function functionNameFor(kind: EmailPayload["kind"]): "innovator-email" | "mentor-email" {
  return kind === "mentor_welcome" ? "mentor-email" : "innovator-email";
}

export type EmailPayload =
  | { kind: "otp"; to: string; firstName: string; code: string }
  | {
      kind: "profile_submitted";
      to: string;
      firstName: string;
      lastName: string;
      amountFormatted: string;
      paymentUrl: string;
    }
  | {
      kind: "mentor_welcome";
      to: string;
      fullName: string;
      temporaryPassword: string;
      loginUrl: string;
    };

export type RegistrationEmailInput =
  | {
      recipientType: "participant";
      innovatorId: string;
      firstName: string;
      email: string;
      code: string;
    }
  | {
      recipientType: "mentor";
      mentorId: string;
      fullName: string;
      email: string;
      temporaryPassword: string;
      loginUrl?: string;
    };

export type EmailDeliveryDeps = {
  endpoint?: () => Promise<{ url: string; key: string }>;
  fetchImpl?: typeof fetch;
  log?: (
    innovatorId: string | null,
    recipient: string,
    kind: string,
    status: "sent" | "failed",
    error?: string,
  ) => Promise<void>;
  logger?: Pick<Console, "error">;
};

export type DeliveryError = Error & {
  status?: number;
  providerError?: string;
};

const SIX_DIGIT_CODE_ERROR = "A six-digit code is required.";
const STALE_FUNCTION_MESSAGE =
  "The email service is temporarily out of date. Please try again once it has been updated.";

function safeClientError(kind: EmailPayload["kind"], status: number, providerError?: string): string {
  if (kind !== "otp" && providerError?.includes(SIX_DIGIT_CODE_ERROR)) {
    return STALE_FUNCTION_MESSAGE;
  }
  if (kind === "otp" && providerError === SIX_DIGIT_CODE_ERROR) {
    return SIX_DIGIT_CODE_ERROR;
  }
  if (status === 401 || status === 403) {
    return "The email service rejected the request configuration.";
  }
  if (status >= 500 || status === 0) {
    return "The email service is temporarily unavailable. Please try again shortly.";
  }
  return "The email service could not accept this message. Please try again shortly.";
}

export async function deliverEmailPayload(
  payload: EmailPayload,
  deps: Pick<EmailDeliveryDeps, "endpoint" | "fetchImpl" | "logger"> = {},
): Promise<void> {
  const getEndpoint = deps.endpoint ?? (() => functionEndpoint(functionNameFor(payload.kind)));
  const fetchImpl = deps.fetchImpl ?? fetch;
  const logger = deps.logger ?? console;
  const { url, key } = await getEndpoint();

  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-foundry-key": key },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    logger.error("[email deliver] network failure", {
      kind: payload.kind,
      status: 0,
      error: error instanceof Error ? error.message : "Unknown network error",
    });
    const failure: DeliveryError = new Error(safeClientError(payload.kind, 0));
    failure.status = 0;
    throw failure;
  }

  const text = await response.text();
  let body: { ok?: boolean; error?: string } = {};
  try {
    body = JSON.parse(text) as { ok?: boolean; error?: string };
  } catch {
    // Keep an empty body; the status code below still reports the failure.
  }

  if (!response.ok || body.ok === false) {
    const providerError = typeof body.error === "string" ? body.error.slice(0, 200) : undefined;
    const isStaleMentorEndpoint =
      payload.kind === "mentor_welcome" && Boolean(providerError?.includes(SIX_DIGIT_CODE_ERROR));

    // Log status and diagnostic detail only — never recipient PII, codes, passwords, or secrets.
    logger.error("[email deliver] provider rejected request", {
      kind: payload.kind,
      status: response.status,
      providerError: providerError ?? `HTTP ${response.status}`,
      ...(isStaleMentorEndpoint
        ? {
            hint: "Deployed Supabase edge function `mentor-email` is missing or out of date. Deploy supabase/functions/mentor-email.",
          }
        : {}),
    });

    const failure: DeliveryError = new Error(
      safeClientError(payload.kind, response.status, providerError),
    );
    failure.status = response.status;
    if (providerError) failure.providerError = providerError;
    throw failure;
  }
}

async function logEmail(
  innovatorId: string | null,
  recipient: string,
  kind: string,
  status: "sent" | "failed",
  error?: string,
) {
  try {
    const { query } = await import("./db.server");
    await query(
      "insert into innovator_emails (innovator_id, recipient, kind, status, error) values ($1, $2, $3, $4, $5)",
      [innovatorId, recipient, kind, status, error ? error.slice(0, 500) : null],
    );
  } catch (logError) {
    console.error("[email log]", {
      kind,
      status,
      error: logError instanceof Error ? logError.message : "Unknown database error",
    });
  }
}

function buildRegistrationPayload(input: RegistrationEmailInput): {
  innovatorId: string | null;
  logKind: string;
  errorPrefix: string;
  payload: EmailPayload;
} {
  if (input.recipientType === "participant") {
    const code = input.code.trim();
    if (!/^\d{6}$/.test(code)) {
      throw new Error(SIX_DIGIT_CODE_ERROR);
    }
    return {
      innovatorId: input.innovatorId,
      logKind: "email_verification",
      errorPrefix: "We could not send the verification email.",
      payload: {
        kind: "otp",
        to: input.email,
        firstName: input.firstName,
        code,
      },
    };
  }

  const fullName = input.fullName.trim();
  const temporaryPassword = input.temporaryPassword;
  const loginUrl = input.loginUrl ?? `${appUrl()}/mentor-login`;
  if (!fullName || !temporaryPassword || !loginUrl) {
    throw new Error("Missing mentor invitation details.");
  }

  return {
    innovatorId: null,
    logKind: "mentor_welcome",
    errorPrefix: "We could not send the invitation email.",
    payload: {
      kind: "mentor_welcome",
      to: input.email,
      fullName,
      temporaryPassword,
      loginUrl,
    },
  };
}

/**
 * Shared registration email sender for both participants (OTP) and mentors
 * (account invitation with temporary password). Uses one provider endpoint and
 * one audit-logging path.
 */
export async function sendRegistrationEmail(
  input: RegistrationEmailInput,
  deps: EmailDeliveryDeps = {},
): Promise<void> {
  const { innovatorId, logKind, errorPrefix, payload } = buildRegistrationPayload(input);
  const recordLog = deps.log ?? logEmail;

  try {
    await deliverEmailPayload(payload, deps);
    await recordLog(innovatorId, input.email, logKind, "sent");
  } catch (error) {
    const safeMessage =
      error instanceof Error ? error.message : "The email service is temporarily unavailable.";
    const logDetail =
      error && typeof error === "object" && "providerError" in error && typeof error.providerError === "string"
        ? error.providerError
        : safeMessage;
    await recordLog(innovatorId, input.email, logKind, "failed", logDetail);
    throw new Error(`${errorPrefix} ${safeMessage}`);
  }
}

export async function sendOtpEmail(options: {
  innovatorId: string;
  firstName: string;
  email: string;
  code: string;
}): Promise<void> {
  return sendRegistrationEmail({
    recipientType: "participant",
    ...options,
  });
}

export async function sendProfileSubmittedEmail(options: {
  innovatorId: string;
  firstName: string;
  lastName: string;
  email: string;
}): Promise<void> {
  try {
    await deliverEmailPayload({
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
  return sendRegistrationEmail({
    recipientType: "mentor",
    ...options,
  });
}
