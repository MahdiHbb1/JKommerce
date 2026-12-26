import { corsHeadersFor, parseAllowedOrigins } from '../_shared/cors.ts';
import {
  DUITKU_PAYMENT_CODES,
  computeDuitkuInquirySignature,
  getDuitkuBaseUrl,
} from '../_shared/duitku.ts';
import { checkRateLimit } from '../_shared/ratelimit.ts';
import { createAdminClient, readAdminEnv } from '../_shared/supabaseAdmin.ts';
import { verifyTurnstileToken } from '../_shared/turnstile.ts';

const RATE_LIMIT_WINDOW_SECONDS = 600;
const RATE_LIMIT_MAX = 15;

const ALLOWED_CODES = new Set<string>(Object.values(DUITKU_PAYMENT_CODES));

const jsonResponse = (
  body: unknown,
  status: number,
  headers: Record<string, string>,
) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...headers,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

const getClientIp = (req: Request): string => {
  const forwarded = req.headers.get('x-forwarded-for');
  const candidate = forwarded
    ? forwarded.split(',')[0].trim()
    : (req.headers.get('x-real-ip') ?? '').trim();
  return candidate.length > 0 && candidate.length <= 64 ? candidate : 'unknown';
};

/**
 * Creates a Duitku Sandbox or Production payment inquiry (QRIS / Virtual Account).
 * Authoritative amount and items are always read from public.orders.
 */
Deno.serve(async (req) => {
  const allowedOrigins = parseAllowedOrigins(Deno.env.get('ALLOWED_ORIGINS'));
  const corsHeaders = corsHeadersFor(req.headers.get('origin'), allowedOrigins);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, 405, corsHeaders);
  }

  const merchantCode = Deno.env.get('DUITKU_MERCHANT_CODE') ?? '';
  const apiKey = Deno.env.get('DUITKU_API_KEY') ?? '';
  const callbackUrl = Deno.env.get('DUITKU_CALLBACK_URL') ?? '';
  const returnUrl = Deno.env.get('DUITKU_RETURN_URL') ?? '';

  if (!merchantCode || !apiKey || !callbackUrl || !returnUrl) {
    return jsonResponse({ error: 'duitku_not_configured' }, 503, corsHeaders);
  }

  const env = readAdminEnv();
  if (!env) {
    return jsonResponse({ error: 'internal_error' }, 500, corsHeaders);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400, corsHeaders);
  }

  const clientIp = getClientIp(req);
  const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY') ?? '';
  if (turnstileSecret) {
    const captchaCheck = await verifyTurnstileToken({
      secretKey: turnstileSecret,
      token: String(body.captcha_token ?? ''),
      remoteIp: clientIp,
    });
    if (!captchaCheck.ok) {
      return jsonResponse(
        { error: 'captcha_failed', codes: captchaCheck.errorCodes },
        403,
        corsHeaders,
      );
    }
  }

  const orderNumber = String(body.order_number ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const paymentMethod = String(body.payment_method ?? DUITKU_PAYMENT_CODES.QRIS)
    .trim()
    .toUpperCase();

  if (!orderNumber || !email || !ALLOWED_CODES.has(paymentMethod)) {
    return jsonResponse({ error: 'invalid_request' }, 400, corsHeaders);
  }

  const supabase = createAdminClient(env);

  try {
    const allowed = await checkRateLimit(
      supabase,
      `rl:duitku-inquiry:${clientIp}`,
      RATE_LIMIT_WINDOW_SECONDS,
      RATE_LIMIT_MAX,
    );
    if (!allowed) {
      return jsonResponse({ error: 'rate_limited' }, 429, corsHeaders);
    }
  } catch {
    return jsonResponse({ error: 'internal_error' }, 500, corsHeaders);
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select(
      'id, order_number, email, status, total_idr, customer, order_items(name_snapshot, qty, unit_price_idr)',
    )
    .eq('order_number', orderNumber)
    .maybeSingle();

  if (orderError) {
    console.error('create-duitku-payment: query gagal', orderError);
    return jsonResponse({ error: 'internal_error' }, 500, corsHeaders);
  }
  if (!order) {
    return jsonResponse({ error: 'order_not_found' }, 404, corsHeaders);
  }
  if (String(order.email ?? '').trim().toLowerCase() !== email) {
    return jsonResponse({ error: 'email_mismatch' }, 403, corsHeaders);
  }
  if (order.status !== 'pending_payment') {
    return jsonResponse({ error: 'invalid_order_status' }, 409, corsHeaders);
  }

  const signature = await computeDuitkuInquirySignature({
    merchantCode,
    merchantOrderId: order.order_number,
    paymentAmount: Number(order.total_idr),
    apiKey,
  });

  const customerObj = (order.customer ?? {}) as { name?: string; phone?: string };
  const baseUrl = getDuitkuBaseUrl(Deno.env.get('DUITKU_ENV'));

  const duitkuPayload = {
    merchantCode,
    paymentAmount: Number(order.total_idr),
    paymentMethod,
    merchantOrderId: order.order_number,
    productDetails: `Pesanan Janoer Koening ${order.order_number}`,
    email,
    phoneNumber: String(customerObj.phone ?? ''),
    customerVaName: String(customerObj.name ?? 'Pelanggan Janoer Koening').slice(0, 20),
    callbackUrl,
    returnUrl: `${returnUrl}?order=${encodeURIComponent(order.order_number)}`,
    signature,
    expiryPeriod: 1440,
  };

  const duitkuRes = await fetch(`${baseUrl}/webapi/api/merchant/v2/inquiry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(duitkuPayload),
  });

  if (!duitkuRes.ok) {
    console.error('create-duitku-payment: HTTP error', duitkuRes.status);
    return jsonResponse({ error: 'gateway_error' }, 502, corsHeaders);
  }

  const result = (await duitkuRes.json()) as {
    paymentUrl?: string;
    vaNumber?: string;
    qrString?: string;
    reference?: string;
    statusCode?: string;
  };

  return jsonResponse(
    {
      paymentUrl: result.paymentUrl ?? null,
      vaNumber: result.vaNumber ?? null,
      qrString: result.qrString ?? null,
      reference: result.reference ?? null,
      statusCode: result.statusCode ?? null,
    },
    200,
    corsHeaders,
  );
});
