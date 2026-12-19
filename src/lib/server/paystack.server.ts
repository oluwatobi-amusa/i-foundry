import { appUrl, requireServerEnv } from "./env.server";

const PAYSTACK_API = "https://api.paystack.co";

type PaystackInitResponse = {
  status: boolean;
  message: string;
  data?: { authorization_url: string; access_code: string; reference: string };
};

type PaystackVerifyResponse = {
  status: boolean;
  message: string;
  data?: {
    status: string;
    reference: string;
    amount: number;
    currency: string;
    channel?: string;
    paid_at?: string;
    customer?: { email?: string };
  };
};

function headers() {
  return {
    Authorization: `Bearer ${requireServerEnv("PAYSTACK_SECRET_KEY")}`,
    "Content-Type": "application/json",
  };
}

/** Paystack returns the innovator to the payment screen with the reference in the URL. */
export function paystackCallbackUrl(): string {
  return `${appUrl()}/payment`;
}

export async function initializePayment(options: {
  email: string;
  amountNgn: number;
  reference: string;
  firstName: string;
  lastName: string;
}): Promise<{ authorizationUrl: string; reference: string }> {
  const response = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      email: options.email,
      amount: Math.round(options.amountNgn * 100),
      currency: "NGN",
      reference: options.reference,
      callback_url: paystackCallbackUrl(),
      metadata: {
        innovator: `${options.firstName} ${options.lastName}`,
        purpose: "Innovators Foundry registration",
      },
    }),
  });

  const payload = (await response.json()) as PaystackInitResponse;
  if (!response.ok || !payload.status || !payload.data) {
    throw new Error(payload.message || "Paystack could not start this payment.");
  }

  return { authorizationUrl: payload.data.authorization_url, reference: payload.data.reference };
}

export async function verifyPayment(reference: string) {
  const response = await fetch(`${PAYSTACK_API}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: headers(),
  });
  const payload = (await response.json()) as PaystackVerifyResponse;
  if (!response.ok || !payload.status || !payload.data) {
    throw new Error(payload.message || "Paystack could not verify this payment.");
  }
  return payload.data;
}
