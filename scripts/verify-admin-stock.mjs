import { Client } from 'pg';

try {
  process.loadEnvFile('.env');
} catch {
  // .env is optional when the variables are already exported in the shell.
}

const connectionString = process.env.SUPABASE_DB_URL;
if (!connectionString) {
  console.error(
    'SUPABASE_DB_URL belum diset. Lihat docs/runbook/00-supabase-setup.md.',
  );
  process.exit(1);
}

const admin = new Client({ connectionString });
const failures = [];

function check(name, ok, detail = '') {
  if (ok) {
    console.log(`PASS ${name}`);
    return;
  }
  failures.push(name);
  console.error(`FAIL ${name}${detail ? `: ${detail}` : ''}`);
}

function claimsFor(role) {
  return JSON.stringify({
    sub: '00000000-0000-0000-0000-000000000001',
    role: 'authenticated',
    app_metadata: role ? { role } : {},
  });
}

async function transaction(fn) {
  await admin.query('begin');
  try {
    await fn();
  } finally {
    await admin.query('rollback').catch(() => {});
  }
}

async function createTestVariant() {
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const { rows: productRows } = await admin.query(
    `insert into public.products (slug, name, category, price_idr, is_active)
     values ($1, $2, 'Test', 1000, false)
     returning id`,
    [`admin-stock-test-${suffix}`, `Admin Stock Test ${suffix}`],
  );
  const { rows: variantRows } = await admin.query(
    `insert into public.product_variants
       (product_id, sku, size, color, stock_on_hand, stock_reserved, is_active)
     values ($1, $2, 'M', 'Test', 5, 2, true)
     returning id`,
    [productRows[0].id, `TEST-${suffix}`],
  );
  return { productId: productRows[0].id, variantId: variantRows[0].id };
}

async function asAuthenticated(role, fn) {
  await admin.query('set local role authenticated');
  await admin.query("select set_config('request.jwt.claims', $1, true)", [
    claimsFor(role),
  ]);
  return fn();
}

function includesError(error, code) {
  return Boolean(error && String(error.message).includes(code));
}

try {
  await admin.connect();
  await admin.query('select 1');

  const { rows: functionRows } = await admin.query(
    `select p.oid
       from pg_proc p
       join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and p.proname = 'admin_set_variant_stock'
      limit 1`,
  );
  const functionOid = functionRows[0]?.oid;
  check('fungsi admin_set_variant_stock ada', Boolean(functionOid));

  if (functionOid) {
    const { rows: privileges } = await admin.query(
      `select
         has_function_privilege('anon', $1::oid, 'execute') as anon_allowed,
         has_function_privilege('authenticated', $1::oid, 'execute') as authenticated_allowed`,
      [functionOid],
    );
    check('anon tidak boleh execute', privileges[0].anon_allowed === false);
    check(
      'authenticated boleh execute',
      privileges[0].authenticated_allowed === true,
    );
  }

  await transaction(async () => {
    const { variantId } = await createTestVariant();
    const result = await asAuthenticated('admin', async () => {
      const { rows } = await admin.query(
        'select public.admin_set_variant_stock($1, $2, $3) as result',
        [variantId, 8, 'Barang datang'],
      );
      return rows[0].result;
    });

    await admin.query('reset role');

    check('stok fisik menjadi 8', result.stock_on_hand === 8, JSON.stringify(result));
    check('stok ditahan tetap 2', result.stock_reserved === 2);
    check('stok tersedia menjadi 6', result.stock_available === 6);
    check('delta menjadi 3', result.delta === 3);

    const { rows: movements } = await admin.query(
      `select kind, qty_delta, note, actor
         from public.stock_movements
        where variant_id = $1
        order by id desc
        limit 1`,
      [variantId],
    );
    const movement = movements[0];
    check(
      'ledger adjust tercatat dengan alasan',
      movement?.kind === 'adjust' &&
        movement?.qty_delta === 3 &&
        movement?.actor === 'admin' &&
        movement?.note === 'Barang datang',
      JSON.stringify(movement),
    );
  });

  await transaction(async () => {
    const { productId, variantId } = await createTestVariant();
    const countSql = `select
      (select count(*) from public.products where id = $1)::int as products,
      (select count(*) from public.product_variants where id = $2)::int as variants`;

    const { rows: adminRows } = await admin.query(countSql, [productId, variantId]);
    check(
      'admin bisa membaca produk dan varian nonaktif',
      adminRows[0].products === 1 && adminRows[0].variants === 1,
      JSON.stringify(adminRows[0]),
    );

    const visible = await asAuthenticated(null, async () => {
      const { rows } = await admin.query(countSql, [productId, variantId]);
      return rows[0];
    });
    check(
      'non-admin tidak bisa membaca produk dan varian nonaktif',
      visible.products === 0 && visible.variants === 0,
      JSON.stringify(visible),
    );
  });

  await transaction(async () => {
    const { variantId } = await createTestVariant();
    await admin.query('savepoint expected_error');
    let error = null;
    try {
      await asAuthenticated(null, async () => {
        await admin.query(
          'select public.admin_set_variant_stock($1, $2, $3)',
          [variantId, 8, 'Barang datang'],
        );
      });
    } catch (caught) {
      error = caught;
    }
    await admin.query('rollback to savepoint expected_error');
    check('non-admin ditolak', includesError(error, 'not_authorized'), error?.message);
  });

  await transaction(async () => {
    const { variantId } = await createTestVariant();
    await admin.query('savepoint expected_error');
    let error = null;
    try {
      await asAuthenticated('admin', async () => {
        await admin.query(
          'select public.admin_set_variant_stock($1, $2, $3)',
          [variantId, 1, 'Hitung ulang'],
        );
      });
    } catch (caught) {
      error = caught;
    }
    await admin.query('rollback to savepoint expected_error');
    check(
      'stok di bawah stok ditahan ditolak',
      includesError(error, 'stock_below_reserved'),
      error?.message,
    );
  });

  await transaction(async () => {
    const { variantId } = await createTestVariant();
    await admin.query('savepoint expected_error');
    let error = null;
    try {
      await asAuthenticated('admin', async () => {
        await admin.query(
          'select public.admin_set_variant_stock($1, $2, $3)',
          [variantId, 8, 'ab'],
        );
      });
    } catch (caught) {
      error = caught;
    }
    await admin.query('rollback to savepoint expected_error');
    check('alasan terlalu pendek ditolak', includesError(error, 'reason_required'), error?.message);
  });

  await transaction(async () => {
    const { variantId } = await createTestVariant();
    await admin.query('savepoint expected_error');
    let error = null;
    try {
      await asAuthenticated('admin', async () => {
        await admin.query(
          'select public.admin_set_variant_stock($1, $2, $3)',
          [variantId, 5, 'Hitung ulang'],
        );
      });
    } catch (caught) {
      error = caught;
    }
    await admin.query('rollback to savepoint expected_error');
    check('stok tanpa perubahan ditolak', includesError(error, 'no_change'), error?.message);
  });
} catch (error) {
  failures.push('skrip verifikasi');
  console.error(`FAIL skrip verifikasi: ${error.message}`);
} finally {
  await admin.end().catch(() => {});
}

if (failures.length > 0) {
  console.error(`\n${failures.length} pemeriksaan gagal.`);
  process.exit(1);
}

console.log('\nSemua pemeriksaan stok admin PASS.');
