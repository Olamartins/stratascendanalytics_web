import { describe, expect, it } from 'vitest';
import { signDownloadToken, verifyDownloadToken } from './token';

describe('download tokens', () => {
  it('verifies a correctly signed token', () => {
    const t = signDownloadToken('SA-1', 'product-5-0', 'secret');
    expect(verifyDownloadToken('SA-1', 'product-5-0', t, 'secret')).toBe(true);
  });

  it('rejects wrong ref, fileId, or secret', () => {
    const t = signDownloadToken('SA-1', 'product-5-0', 'secret');
    expect(verifyDownloadToken('SA-2', 'product-5-0', t, 'secret')).toBe(false);
    expect(verifyDownloadToken('SA-1', 'product-6-0', t, 'secret')).toBe(false);
    expect(verifyDownloadToken('SA-1', 'product-5-0', t, 'other')).toBe(false);
    expect(verifyDownloadToken('SA-1', 'product-5-0', 'deadbeef', 'secret')).toBe(false);
  });
});
