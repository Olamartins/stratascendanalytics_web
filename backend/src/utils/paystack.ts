import crypto from 'node:crypto';
import { env } from '../config/env';

interface PaystackResponse<T = unknown> {
  status: boolean;
  message: string;
  data: T;
}

async function call<T>(path: string, method: 'GET' | 'POST', body?: unknown): Promise<PaystackResponse<T>> {
  const res = await fetch(`${env.PAYSTACK_BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as PaystackResponse<T> & { message?: string };
  if (!res.ok || !json.status) {
    throw new Error(`Paystack ${method} ${path} failed (${res.status}): ${json.message ?? res.statusText}`);
  }
  return json as PaystackResponse<T>;
}

export const paystack = {
  initialize: (data: {
    email: string;
    amount: number; // kobo/cents
    reference: string;
    callback_url?: string;
    metadata?: Record<string, unknown>;
  }) => call<{ authorization_url: string; access_code: string; reference: string }>('/transaction/initialize', 'POST', data),
  verify: (reference: string) =>
    call<{ status: string; amount: number; currency: string; paid_at: string | null; reference: string; customer: { email: string } }>(
      `/transaction/verify/${encodeURIComponent(reference)}`,
      'GET',
    ),
  refund: (data: { reference: string; amount?: number }) => call('/refund', 'POST', data),
};

/** Verify the x-paystack-signature header (HMAC-SHA512 of the raw body). */
export function verifyWebhookSignature(
  rawBody: Buffer | string,
  signature: string | undefined,
  secret: string,
): boolean {
  if (!signature) return false;
  const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
