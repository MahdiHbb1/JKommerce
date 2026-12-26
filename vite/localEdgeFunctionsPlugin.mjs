import { Client } from 'pg';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const readJsonBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('payload_too_large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch {
        reject(new Error('invalid_json'));
      }
    });
    req.on('error', reject);
  });

const sendJson = (res, status, payload) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
};

const computeTotals = ({ lines, shipping_idr, discount_idr = 0, tax }) => {
  const subtotal_idr = lines.reduce((sum, line) => sum + line.qty * line.unit_price_idr, 0);
  const discounted = Math.max(0, subtotal_idr - discount_idr);
  const rate = Number(tax?.rate_percent ?? 0);
  let tax_idr = 0;
  let total_idr = discounted + shipping_idr;

  if (tax?.mode === 'included' && rate > 0) {
    tax_idr = Math.round((discounted * rate) / (100 + rate));
    total_idr = discounted + shipping_idr;
  } else if (tax?.mode === 'excluded' && rate > 0) {
    tax_idr = Math.round((discounted * rate) / 100);
    total_idr = discounted + tax_idr + shipping_idr;
  }

  return { subtotal_idr, shipping_idr, discount_idr, tax_idr, total_idr };
};

const getDbClient = async () => {
  try {
    process.loadEnvFile?.('.env');
  } catch {
    // .env may already be loaded in shell.
  }
  const connectionString = process.env.SUPABASE_DB_URL;
  if (!connectionString) {
    throw new Error('missing_supabase_db_url');
  }
  const client = new Client({ connectionString });
  await client.connect();
  return client;
};

/**
 * Dev-only Vite middleware mirroring `create-order` and `lookup-order`
 * Edge Functions directly against SUPABASE_DB_URL so checkout and invoices
 * work locally while Supabase Edge Functions are not yet deployed.
 * Never bundled into production `dist/`.
 */
export function localEdgeFunctionsPlugin() {
  return {
    name: 'janoer-koening-local-edge-functions',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev_functions/create-order', async (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }
        if (req.method !== 'POST') {
          next();
          return;
        }

        let body;
        try {
          body = await readJsonBody(req);
        } catch {
          sendJson(res, 400, { error: 'invalid_json' });
          return;
        }

        const items = Array.isArray(body?.items) ? body.items : [];
        const customer = body?.customer ?? {};
        const address = body?.address ?? {};
        const idempotencyKey = String(body?.idempotency_key ?? '').trim();

        if (
          items.length === 0 ||
          items.some((item) => !UUID_PATTERN.test(String(item?.variant_id ?? '')) || !Number.isInteger(item?.qty) || item.qty < 1) ||
          typeof customer.email !== 'string' ||
          !customer.email.includes('@') ||
          typeof address.province !== 'string' ||
          !address.province.trim() ||
          idempotencyKey.length < 8
        ) {
          sendJson(res, 400, { error: 'validation_failed' });
          return;
        }

        let client;
        try {
          client = await getDbClient();

          const { rows: settingsRows } = await client.query(
            'select tax from public.site_settings where id = 1',
          );
          const tax = settingsRows[0]?.tax ?? { mode: 'included', rate_percent: 11 };

          const { rows: zoneRows } = await client.query(
            'select id, name, rate_idr, provinces from public.shipping_zones where is_active = true',
          );
          const norm = (val) => String(val ?? '').trim().toLowerCase();
          const zone = zoneRows.find(
            (candidate) =>
              Array.isArray(candidate.provinces) &&
              candidate.provinces.some((prov) => norm(prov) === norm(address.province)),
          );
          if (!zone) {
            sendJson(res, 400, { error: 'shipping_unavailable' });
            return;
          }

          const variantIds = [...new Set(items.map((item) => item.variant_id))];
          const { rows: variantRows } = await client.query(
            `select v.id, v.product_id, v.sku, v.size, v.color, v.is_active,
                    p.name as product_name, p.price_idr, p.is_active as product_active
               from public.product_variants v
               join public.products p on p.id = v.product_id
              where v.id = any($1::uuid[])`,
            [variantIds],
          );
          const variantMap = new Map(variantRows.map((row) => [row.id, row]));

          const lines = [];
          const rpcItems = [];
          for (const item of items) {
            const v = variantMap.get(item.variant_id);
            if (!v || !v.is_active || !v.product_active) {
              sendJson(res, 400, { error: 'invalid_items' });
              return;
            }
            lines.push({ qty: item.qty, unit_price_idr: v.price_idr });
            rpcItems.push({
              variant_id: v.id,
              product_id: v.product_id,
              qty: item.qty,
              unit_price_idr: v.price_idr,
              name_snapshot: v.product_name,
              variant_snapshot: { sku: v.sku, size: v.size, color: v.color },
            });
          }

          const totals = computeTotals({
            lines,
            shipping_idr: zone.rate_idr,
            discount_idr: 0,
            tax,
          });

          const rpcPayload = {
            items: rpcItems,
            email: customer.email.trim(),
            user_id: null,
            customer: {
              name: String(customer.name ?? '').trim(),
              email: customer.email.trim(),
              phone: String(customer.phone ?? '').trim(),
            },
            address: {
              recipient: String(address.recipient ?? customer.name ?? '').trim(),
              phone: String(address.phone ?? customer.phone ?? '').trim(),
              full_address: String(address.full_address ?? '').trim(),
              city: String(address.city ?? '').trim(),
              province: address.province.trim(),
              postal_code: String(address.postal_code ?? '').trim(),
              country: 'ID',
              ...(address.note ? { note: String(address.note).trim() } : {}),
            },
            note: address.note ? String(address.note).trim() : null,
            shipping_idr: totals.shipping_idr,
            discount_idr: totals.discount_idr,
            tax_idr: totals.tax_idr,
            tax_mode: tax.mode,
            total_idr: totals.total_idr,
            payment_preference: body?.payment_preference === 'duitku' ? 'duitku' : 'manual',
          };

          const { rows: createdRows } = await client.query(
            'select public.create_order($1::jsonb, $2) as result',
            [JSON.stringify(rpcPayload), idempotencyKey],
          );
          const created = createdRows[0]?.result;
          if (!created) {
            sendJson(res, 500, { error: 'internal_error' });
            return;
          }

          sendJson(res, 200, {
            order_number: created.order_number,
            status: created.status,
            totals: {
              subtotal_idr: created.subtotal_idr,
              shipping_idr: created.shipping_idr,
              discount_idr: created.discount_idr,
              tax_idr: created.tax_idr,
              total_idr: created.total_idr,
              tax_mode: created.tax_mode,
            },
            expires_at: created.expires_at,
          });
        } catch (error) {
          const msg = String(error?.message ?? '');
          if (msg.includes('insufficient_stock')) {
            sendJson(res, 409, { error: 'insufficient_stock' });
          } else if (msg.includes('shipping_unavailable')) {
            sendJson(res, 400, { error: 'shipping_unavailable' });
          } else {
            console.error('[dev create-order] error:', msg);
            sendJson(res, 500, { error: 'internal_error' });
          }
        } finally {
          await client?.end().catch(() => {});
        }
      });

      server.middlewares.use('/__dev_functions/lookup-order', async (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }
        if (req.method !== 'POST') {
          next();
          return;
        }

        let body;
        try {
          body = await readJsonBody(req);
        } catch {
          sendJson(res, 400, { error: 'invalid_json' });
          return;
        }

        const orderNumber = String(body?.order_number ?? '').trim();
        const email = String(body?.email ?? '').trim().toLowerCase();
        if (orderNumber.length < 5 || email.length < 3) {
          sendJson(res, 400, { error: 'invalid_request' });
          return;
        }

        let client;
        try {
          client = await getDbClient();
          const { rows } = await client.query(
            `select o.id, o.order_number, o.status, o.email, o.customer, o.address,
                    o.subtotal_idr, o.shipping_idr, o.discount_idr, o.tax_idr, o.total_idr,
                    o.tax_mode, o.payment_preference, o.courier, o.tracking_number,
                    o.created_at, o.paid_at, o.shipped_at, o.delivered_at, o.expires_at
               from public.orders o
              where o.order_number = $1
              limit 1`,
            [orderNumber],
          );

          const order = rows[0];
          if (!order) {
            sendJson(res, 404, { error: 'order_not_found' });
            return;
          }
          if (String(order.email ?? '').trim().toLowerCase() !== email) {
            sendJson(res, 403, { error: 'email_mismatch' });
            return;
          }

          const { rows: itemRows } = await client.query(
            `select name_snapshot, qty, unit_price_idr, variant_snapshot
               from public.order_items
              where order_id = $1`,
            [order.id],
          );

          sendJson(res, 200, {
            order: {
              order_number: order.order_number,
              status: order.status,
              customer: order.customer ?? null,
              address: order.address ?? null,
              payment_preference: order.payment_preference ?? 'manual',
              totals: {
                subtotal_idr: order.subtotal_idr,
                shipping_idr: order.shipping_idr,
                discount_idr: order.discount_idr,
                tax_idr: order.tax_idr,
                total_idr: order.total_idr,
                tax_mode: order.tax_mode,
              },
              courier: order.courier,
              tracking_number: order.tracking_number,
              created_at: order.created_at,
              paid_at: order.paid_at,
              shipped_at: order.shipped_at,
              delivered_at: order.delivered_at,
              expires_at: order.expires_at,
              items: itemRows.map((row) => ({
                name: row.name_snapshot,
                qty: row.qty,
                unit_price_idr: row.unit_price_idr,
                size: row.variant_snapshot?.size ?? null,
                color: row.variant_snapshot?.color ?? null,
              })),
            },
          });
        } catch (error) {
          console.error('[dev lookup-order] error:', error?.message);
          sendJson(res, 500, { error: 'internal_error' });
        } finally {
          await client?.end().catch(() => {});
        }
      });
    },
  };
}
