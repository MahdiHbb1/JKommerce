import { Client } from 'pg';

try {
  process.loadEnvFile('.env');
} catch {
  // Env vars may come from shell.
}

const connectionString = process.env.SUPABASE_DB_URL;
if (!connectionString) {
  console.error('Butuh SUPABASE_DB_URL di .env untuk menjalankan seed-store-config.mjs.');
  process.exit(1);
}

const BUSINESS_CONFIG = {
  name: 'Janoer Koening Batik Atelier',
  tagline: 'Rumah Batik Nusantara',
  address: 'Jl. Slamet Riyadi No. 188, Surakarta & Kemang, Jakarta Selatan',
  email: 'atelier@janoerkoening.id',
  phone: '+62 812-3456-7890',
};

const LEGAL_CONFIG = {
  tos_version: '2026-10-19',
  privacy_version: '2026-10-19',
};

const PAYMENT_CONFIG = {
  qris: {
    enabled: true,
    merchant_name: 'JANOER KOENING ATELIER',
    merchant_city: 'SURAKARTA',
    nmid: 'ID1026000018942',
    label: 'QRIS (GoPay, OVO, DANA, ShopeePay, Mobile Banking)',
    note: 'Pindai kode QRIS dengan aplikasi e-wallet atau mobile banking Anda. Nominal otomatis mengikuti total tagihan.',
  },
  bank_accounts: [
    {
      code: 'BCA',
      bank: 'Bank BCA',
      account_number: '0158 2940 11',
      account_holder: 'PT Janoer Koening Atelier',
      branch: 'KCU Surakarta',
    },
    {
      code: 'MANDIRI',
      bank: 'Bank Mandiri',
      account_number: '1380 0241 9088 2',
      account_holder: 'PT Janoer Koening Atelier',
      branch: 'KC Solo Slamet Riyadi',
    },
    {
      code: 'BNI',
      bank: 'Bank BNI',
      account_number: '0891 4420 55',
      account_holder: 'PT Janoer Koening Atelier',
      branch: 'KC Yogyakarta',
    },
  ],
};

const SHIPPING_ZONES = [
  {
    name: 'Reguler Jabodetabek & Jawa Barat',
    rate_idr: 18000,
    eta_min_days: 1,
    eta_max_days: 3,
    provinces: ['DKI Jakarta', 'Banten', 'Jawa Barat'],
  },
  {
    name: 'Reguler Jawa Tengah, DIY & Jawa Timur',
    rate_idr: 22000,
    eta_min_days: 2,
    eta_max_days: 4,
    provinces: ['Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur'],
  },
  {
    name: 'Reguler Bali & Nusa Tenggara',
    rate_idr: 32000,
    eta_min_days: 3,
    eta_max_days: 5,
    provinces: ['Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur'],
  },
  {
    name: 'Reguler Sumatera',
    rate_idr: 35000,
    eta_min_days: 3,
    eta_max_days: 6,
    provinces: [
      'Aceh',
      'Sumatera Utara',
      'Sumatera Barat',
      'Riau',
      'Kepulauan Riau',
      'Jambi',
      'Sumatera Selatan',
      'Kepulauan Bangka Belitung',
      'Bengkulu',
      'Lampung',
    ],
  },
  {
    name: 'Reguler Kalimantan & Sulawesi',
    rate_idr: 42000,
    eta_min_days: 4,
    eta_max_days: 7,
    provinces: [
      'Kalimantan Barat',
      'Kalimantan Tengah',
      'Kalimantan Selatan',
      'Kalimantan Timur',
      'Kalimantan Utara',
      'Sulawesi Utara',
      'Gorontalo',
      'Sulawesi Tengah',
      'Sulawesi Barat',
      'Sulawesi Selatan',
      'Sulawesi Tenggara',
    ],
  },
  {
    name: 'Reguler Maluku & Papua',
    rate_idr: 58000,
    eta_min_days: 5,
    eta_max_days: 9,
    provinces: [
      'Maluku',
      'Maluku Utara',
      'Papua',
      'Papua Barat',
      'Papua Selatan',
      'Papua Tengah',
      'Papua Pegunungan',
      'Papua Barat Daya',
    ],
  },
];

const client = new Client({ connectionString });
await client.connect();

try {
  await client.query('begin');

  await client.query(
    `insert into public.site_settings (id, business, tax, payment, legal)
     values (1, $1::jsonb, '{"mode":"included","rate_percent":11}'::jsonb, $2::jsonb, $3::jsonb)
     on conflict (id) do update
       set business = excluded.business,
           tax = excluded.tax,
           payment = excluded.payment,
           legal = excluded.legal`,
    [
      JSON.stringify(BUSINESS_CONFIG),
      JSON.stringify(PAYMENT_CONFIG),
      JSON.stringify(LEGAL_CONFIG),
    ],
  );

  // Deactivate the old placeholder zone if present.
  await client.query(
    `update public.shipping_zones
        set is_active = false
      where name like 'Contoh zona%'`,
  );

  let created = 0;
  let updated = 0;
  for (const zone of SHIPPING_ZONES) {
    const { rows } = await client.query(
      'select id from public.shipping_zones where name = $1 limit 1',
      [zone.name],
    );
    if (rows.length > 0) {
      await client.query(
        `update public.shipping_zones
            set rate_idr = $1,
                eta_min_days = $2,
                eta_max_days = $3,
                provinces = $4::text[],
                is_active = true
          where id = $5`,
        [zone.rate_idr, zone.eta_min_days, zone.eta_max_days, zone.provinces, rows[0].id],
      );
      updated += 1;
    } else {
      await client.query(
        `insert into public.shipping_zones (name, rate_idr, eta_min_days, eta_max_days, provinces, is_active)
         values ($1, $2, $3, $4, $5::text[], true)`,
        [zone.name, zone.rate_idr, zone.eta_min_days, zone.eta_max_days, zone.provinces],
      );
      created += 1;
    }
  }

  await client.query('commit');
  console.log(`Zona ongkir aktif: ${created} baru, ${updated} diperbarui`);
  console.log('Store config OK');
} catch (error) {
  await client.query('rollback').catch(() => {});
  console.error('Store config FAIL:', error.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
