import {
  computeDuitkuCallbackSignature,
  timingSafeEqualHex,
} from '../_shared/duitku.ts';
import { createAdminClient, readAdminEnv } from '../_shared/supabaseAdmin.ts';

const jsonResponse = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

/**
 * Duitku Sandbox / Production Callback Handler.
 * Accepts both application/x-www-form-urlencoded (Duitku default) and JSON,
 * verifies MD5 signature in constant time, verifies amount against DB, and
 * atomically commits stock via RPC on resultCode '00'.
 */
Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, 405);
  }

  const merchantCode = Deno.env.get('DUITKU_MERCHANT_CODE') ?? '';
  const apiKey = Deno.env.get('DUITKU_API_KEY') ?? '';
  if (!merchantCode || !apiKey) {
    return jsonResponse({ error: 'duitku_not_configured' }, 503);
  }

  const env = readAdminEnv();
  if (!env) {
    return jsonResponse({ error: 'internal_error' }, 500);
  }

  let params: Record<string, string> = {};
  const contentType = (req.headers.get('content-type') ?? '').toLowerCase();
  try {
    if (contentType.includes('application/json')) {
      const json = (await req.json()) as Record<string, unknown>;
      for (const [key, value] of Object.entries(json)) {
        params[key] = String(value ?? '');
      }
    } else {
      const form = await req.formData();
      form.forEach((value, key) => {
        params[key] = String(value ?? '');
      });
    }
  } catch {
    return jsonResponse({ error: 'invalid_payload' }, 400);
  }

  const incomingMerchant = String(params.merchantCode ?? '').trim();
  const amount = String(params.amount ?? '').trim();
  const merchantOrderId = String(params.merchantOrderId ?? '').trim();
  const resultCode = String(params.resultCode ?? '').trim();
  const signature = String(params.signature ?? '').trim();

  if (!incomingMerchant || !amount || !merchantOrderId || !signature) {
    return jsonResponse({ error: 'missing_fields' }, 400);
  }
  if (!timingSafeEqualHex(incomingMerchant, merchantCode)) {
    return jsonResponse({ error: 'merchant_mismatch' }, 401);
  }

  const expectedSignature = computeDuitkuCallbackSignature({
    merchantCode,
    amount,
    merchantOrderId,
    apiKey,
  });

  if (!timingSafeEqualHex(signature, expectedSignature)) {
    return jsonResponse({ error: 'invalid_signature' }, 401);
  }

  const supabase = createAdminClient(env);

  const { data: order, error: findError } = await supabase
    .from('orders')
    .select('id, order_number, status, total_idr')
    .eq('order_number', merchantOrderId)
    .maybeSingle();

  if (findError) {
    console.error('duitku-callback: lookup gagal', findError);
    return jsonResponse({ error: 'internal_error' }, 500);
  }
  if (!order) {
    return jsonResponse({ error: 'order_not_found' }, 404);
  }

  if (order.status !== 'pending_payment') {
    return jsonResponse({ message: 'already_processed', status: order.status }, 200);
  }

  if (Number(amount) !== Number(order.total_idr)) {
    console.error('duitku-callback: nominal tidak cocok', {
      order: order.order_number,
      expected: order.total_idr,
      received: amount,
    });
    return jsonResponse({ error: 'amount_mismatch' }, 400);
  }

  if (resultCode === '00') {
    const { error: commitError } = await supabase.rpc('commit_order_stock', {
      p_order_id: order.id,
    });
    if (commitError) {
      console.error('duitku-callback: commit_order_stock gagal', commitError);
      return jsonResponse({ error: 'stock_commit_failed' }, 500);
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', order.id)
      .eq('status', 'pending_payment');

    if (updateError) {
      console.error('duitku-callback: update paid gagal', updateError);
      return jsonResponse({ error: 'internal_error' }, 500);
    }

    await supabase.from('order_events').insert({
      order_id: order.id,
      event: 'paid',
      from_status: 'pending_payment',
      to_status: 'paid',
      actor_type: 'webhook',
      note: `Pembayaran Duitku terverifikasi (${params.reference || 'ref'})`,
    });

    return jsonResponse({ message: 'order_paid' }, 200);
  }

  return jsonResponse({ message: 'callback_received', resultCode }, 200);
});
