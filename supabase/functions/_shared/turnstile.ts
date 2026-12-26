export interface TurnstileVerifyInput {
  secretKey: string;
  token: string;
  remoteIp?: string;
  fetchImpl?: typeof fetch;
}

export interface TurnstileVerifyResult {
  ok: boolean;
  errorCodes: string[];
}

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * Verifies a Cloudflare Turnstile token server-side.
 * Fails closed whenever the secret key or token is missing, or if the
 * verification request fails.
 */
export async function verifyTurnstileToken({
  secretKey,
  token,
  remoteIp,
  fetchImpl = fetch,
}: TurnstileVerifyInput): Promise<TurnstileVerifyResult> {
  const cleanSecret = String(secretKey ?? '').trim();
  const cleanToken = String(token ?? '').trim();

  if (!cleanSecret) {
    return { ok: false, errorCodes: ['missing_secret'] };
  }
  if (!cleanToken) {
    return { ok: false, errorCodes: ['missing_token'] };
  }

  const params = new URLSearchParams();
  params.set('secret', cleanSecret);
  params.set('response', cleanToken);
  if (remoteIp && remoteIp !== 'unknown') {
    params.set('remoteip', remoteIp);
  }

  try {
    const response = await fetchImpl(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    if (!response.ok) {
      return { ok: false, errorCodes: [`http_${response.status}`] };
    }

    const data = (await response.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };

    if (data?.success === true) {
      return { ok: true, errorCodes: [] };
    }

    return {
      ok: false,
      errorCodes: Array.isArray(data?.['error-codes'])
        ? data['error-codes']
        : ['verification_failed'],
    };
  } catch {
    return { ok: false, errorCodes: ['network_error'] };
  }
}
