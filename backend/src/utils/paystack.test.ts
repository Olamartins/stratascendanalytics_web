import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyWebhookSignature } from './paystack';

describe('verifyWebhookSignature', () => {
  const secret = 'sk_test_secret';
  const body = JSON.stringify({ event: 'charge.success', data: { reference: 'SA-1' } });

  it('accepts a valid HMAC-SHA512 signature', () => {
    const sig = crypto.createHmac('sha512', secret).update(body).digest('hex');
    expect(verifyWebhookSignature(body, sig, secret)).toBe(true);
  });

  it('rejects tampered body or missing signature', () => {
    const sig = crypto.createHmac('sha512', secret).update(body).digest('hex');
    expect(verifyWebhookSignature(body + ' ', sig, secret)).toBe(false);
    expect(verifyWebhookSignature(body, undefined, secret)).toBe(false);
    expect(verifyWebhookSignature(body, sig, 'wrong-secret')).toBe(false);
  });
});
