import { describe, expect, it, vi } from 'vitest';
import { verifyTurnstileToken } from '../turnstile';

describe('verifyTurnstileToken', () => {
  it('fails closed when secret or token is missing', async () => {
    const fetchMock = vi.fn();
    expect(
      await verifyTurnstileToken({ secretKey: '', token: 'abc', fetchImpl: fetchMock }),
    ).toEqual({ ok: false, errorCodes: ['missing_secret'] });
    expect(
      await verifyTurnstileToken({ secretKey: 'sec', token: '  ', fetchImpl: fetchMock }),
    ).toEqual({ ok: false, errorCodes: ['missing_token'] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns ok=true on valid Cloudflare response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200 }),
    );
    const result = await verifyTurnstileToken({
      secretKey: 'test-secret',
      token: 'valid-token',
      remoteIp: '203.0.113.1',
      fetchImpl: fetchMock,
    });
    expect(result).toEqual({ ok: true, errorCodes: [] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns error codes when Cloudflare rejects the token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ success: false, 'error-codes': ['timeout-or-duplicate'] }),
        { status: 200 },
      ),
    );
    const result = await verifyTurnstileToken({
      secretKey: 'test-secret',
      token: 'expired-token',
      fetchImpl: fetchMock,
    });
    expect(result).toEqual({ ok: false, errorCodes: ['timeout-or-duplicate'] });
  });
});
