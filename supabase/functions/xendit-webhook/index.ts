import { createAdminClient, readAdminEnv } from '../_shared/supabaseAdmin.ts';

const timingSafeEqualString = (a: string, b: string): boolean => {
  if (!a || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
};

const jsonResponse = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

/**
 * Hardened Xendit Webhook.
 * Fails closed when XENDIT_CALLBACK_TOKEN is missing, checks token in constant
 * time, verifies paid amount against public.orders.total_idr, and commits or
 * releases stock atomically via database RPCs.
 */
Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, 405);
  }

  const expectedToken = Deno.env.get('XENDIT_CALLBACK_TOKEN') ?? '';
  if (!expectedToken) {
    console.error('xendit-webhook: XENDIT_CALLBACK_TOKEN belum diset');
    return jsonResponse({ error: 'webhook_not_configured' }, 503);
  }

  const callbackToken = req.headers.get('x-callback-token') ?? '';
  if (!timingSafeEqualString(callbackToken, expectedToken)) {
    return jsonResponse({ error: 'unauthorized' }, 401);
  }

  const env = readAdminEnv();
  if (!env) {
    return jsonResponse({ error: 'internal_error' }, 500);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  const externalId = String(body.external_id ?? '').trim();
  const status = String(body.status ?? '').trim().toUpperCase();
  const paidAmount = body.paid_amount ?? body.amount;

  if (!externalId || !status) {
    return jsonResponse({ error: 'invalid_payload' }, 400);
  }

  const supabase = createAdminClient(env);

  const { data: order, error: findError } = await supabase
    .from('orders')
    .select('id, order_number, status, total_idr')
    .eq('order_number', externalId)
    .maybeSingle();

  if (findError) {
    console.error('xendit-webhook: lookup gagal', findError);
    return jsonResponse({ error: 'internal_error' }, 500);
  }
  if (!order) {
    return jsonResponse({ error: 'order_not_found' }, 404);
  }

  // Idempotent guard: already finalized orders return 200 without double stock commit.
  if (order.status !== 'pending_payment') {
    return jsonResponse({ message: 'already_processed', status: order.status }, 200);
  }

  if (status === 'PAID') {
    if (
      paidAmount !== undefined &&
      paidAmount !== null &&
      Number(paidAmount) !== Number(order.total_idr)
    ) {
      console.error('xendit-webhook: nominal tidak cocok', {
        order: order.order_number,
        expected: order.total_idr,
        received: paidAmount,
      });
      return jsonResponse({ error: 'amount_mismatch' }, 400);
    }

    const { error: commitError } = await supabase.rpc('commit_order_stock', {
      p_order_id: order.id,
    });
    if (commitError) {
      console.error('xendit-webhook: commit_order_stock gagal', commitError);
      return jsonResponse({ error: 'stock_commit_failed' }, 500);
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', order.id)
      .eq('status', 'pending_payment');

    if (updateError) {
      console.error('xendit-webhook: update paid gagal', updateError);
      return jsonResponse({ error: 'internal_error' }, 500);
    }

    await supabase.from('order_events').insert({
      order_id: order.id,
      event: 'paid',
      from_status: 'pending_payment',
      to_status: 'paid',
      actor_type: 'webhook',
      note: 'Pembayaran terverifikasi via Xendit webhook',
    });

    return jsonResponse({ message: 'order_paid' }, 200);
  }

  if (status === 'EXPIRED') {
    const { error: releaseError } = await supabase.rpc('release_order_stock', {
      p_order_id: order.id,
    });
    if (releaseError) {
      console.error('xendit-webhook: release_order_stock gagal', releaseError);
      return jsonResponse({ error: 'stock_release_failed' }, 500);
    }

    await supabase
      .from('orders')
      .update({ status: 'expired' })
      .eq('id', order.id)
      .eq('status', 'pending_payment');

    await supabase.from('order_events').insert({
      order_id: order.id,
      event: 'expired',
      from_status: 'pending_payment',
      to_status: 'expired',
      actor_type: 'webhook',
      note: 'Invoice Xendit kedaluwarsa',
    });

    return jsonResponse({ message: 'order_expired' }, 200);
  }

  return jsonResponse({ message: 'webhook_ignored', status }, 200);
});
