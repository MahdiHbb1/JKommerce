import { corsHeadersFor, parseAllowedOrigins } from '../_shared/cors.ts';
import { checkRateLimit } from '../_shared/ratelimit.ts';
import { createAdminClient, readAdminEnv } from '../_shared/supabaseAdmin.ts';

const RATE_LIMIT_WINDOW_SECONDS = 600;
const RATE_LIMIT_MAX = 15;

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

const isAllowedRedirectUrl = (rawUrl: string, allowedOrigins: string[]): boolean => {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    if (allowedOrigins.length === 0) return parsed.protocol === 'https:';
    return allowedOrigins.includes(parsed.origin);
  } catch {
    return false;
  }
};

/**
 * Hardened Xendit Invoice creator.
 * Never trusts client-supplied `amount` or `items`; always loads the
 * authoritative order total and line items from public.orders.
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

  const xenditSecretKey = Deno.env.get('XENDIT_SECRET_KEY');
  if (!xenditSecretKey) {
    return jsonResponse({ error: 'gateway_not_configured' }, 503, corsHeaders);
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

  const orderNumber = String(body.order_number ?? '').trim();
  const payerEmail = String(body.payer_email ?? '').trim().toLowerCase();
  const successRedirectUrl = String(body.success_redirect_url ?? '').trim();
  const failureRedirectUrl = String(body.failure_redirect_url ?? '').trim();

  if (
    !orderNumber ||
    !payerEmail ||
    !isAllowedRedirectUrl(successRedirectUrl, allowedOrigins) ||
    !isAllowedRedirectUrl(failureRedirectUrl, allowedOrigins)
  ) {
    return jsonResponse({ error: 'invalid_request' }, 400, corsHeaders);
  }

  const supabase = createAdminClient(env);

  try {
    const allowed = await checkRateLimit(
      supabase,
      `rl:create-invoice:${getClientIp(req)}`,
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
      'id, order_number, email, status, total_idr, order_items(name_snapshot, qty, unit_price_idr)',
    )
    .eq('order_number', orderNumber)
    .maybeSingle();

  if (orderError) {
    console.error('create-invoice: query gagal', orderError);
    return jsonResponse({ error: 'internal_error' }, 500, corsHeaders);
  }
  if (!order) {
    return jsonResponse({ error: 'order_not_found' }, 404, corsHeaders);
  }
  if (String(order.email ?? '').trim().toLowerCase() !== payerEmail) {
    return jsonResponse({ error: 'email_mismatch' }, 403, corsHeaders);
  }
  if (order.status !== 'pending_payment') {
    return jsonResponse({ error: 'invalid_order_status' }, 409, corsHeaders);
  }

  const dbItems = Array.isArray(order.order_items)
    ? order.order_items.map((item) => ({
        name: String(item.name_snapshot ?? 'Batik'),
        quantity: Number(item.qty ?? 1),
        price: Number(item.unit_price_idr ?? 0),
      }))
    : [];

  const xenditResponse = await fetch('https://api.xendit.co/v2/invoices', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${xenditSecretKey}:`)}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      external_id: order.order_number,
      amount: order.total_idr,
      payer_email: payerEmail,
      description: `Janoer Koening Order ${order.order_number}`,
      currency: 'IDR',
      items: dbItems,
      success_redirect_url: successRedirectUrl,
      failure_redirect_url: failureRedirectUrl,
    }),
  });

  if (!xenditResponse.ok) {
    console.error('create-invoice: Xendit error', xenditResponse.status);
    return jsonResponse({ error: 'gateway_error' }, 502, corsHeaders);
  }

  const xenditData = (await xenditResponse.json()) as {
    invoice_url?: string;
    id?: string;
  };

  return jsonResponse(
    {
      invoice_url: xenditData.invoice_url,
      invoice_id: xenditData.id,
    },
    200,
    corsHeaders,
  );
});
