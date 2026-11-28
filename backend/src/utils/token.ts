import crypto from 'node:crypto';

/** HMAC-signed token authorizing a download of one file for one paid order. */
export function signDownloadToken(ref: string, fileId: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(`${ref}:${fileId}`).digest('hex');
}

export function verifyDownloadToken(
  ref: string,
  fileId: string,
  token: string,
  secret: string,
): boolean {
  const expected = signDownloadToken(ref, fileId, secret);
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
