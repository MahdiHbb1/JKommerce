import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  configured: true,
  calls: [],
  results: {},
  supabase: {
    from: vi.fn(),
    rpc: vi.fn(),
  },
}));

vi.mock('../../supabaseClient.js', () => ({
  get supabase() {
    return mocks.supabase;
  },
  get isSupabaseConfigured() {
    return mocks.configured;
  },
}));

function builderFor(table) {
  const result = mocks.results[table] ?? { data: [], error: null };
  const builder = {
    select: vi.fn((columns) => {
      mocks.calls.push({ table, op: 'select', columns });
      return builder;
    }),
    order: vi.fn((...args) => {
      mocks.calls.push({ table, op: 'order', args });
      return builder;
    }),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
  return builder;
}

import { fetchAdminProducts, setVariantStock } from '../admin.js';

const productRow = {
  id: 'p1',
  slug: 'batik-tulis-parang',
  name: 'Batik Tulis Parang',
  price_idr: 1850000,
  images: ['parang.jpg'],
  is_active: true,
  needs_verification: false,
  product_variants: [
    {
      id: 'v2',
      sku: 'SKU-2',
      size: 'M',
      color: 'Sogan',
      stock_on_hand: 5,
      stock_reserved: 2,
      is_active: true,
    },
    {
      id: 'v1',
      sku: 'SKU-1',
      size: 'L',
      color: 'Navy',
      stock_on_hand: 4,
      stock_reserved: 0,
      is_active: true,
    },
    {
      id: 'v3',
      sku: 'SKU-3',
      size: 'M',
      color: 'Indigo',
      stock_on_hand: 1,
      stock_reserved: 1,
      is_active: true,
    },
  ],
};

beforeEach(() => {
  mocks.configured = true;
  mocks.calls = [];
  mocks.results = {};
  mocks.supabase.from.mockReset();
  mocks.supabase.rpc.mockReset();
  mocks.supabase.from.mockImplementation((table) => builderFor(table));
});

describe('fetchAdminProducts', () => {
  it('memuat semua produk dan memetakan stok fisik, ditahan, serta tersedia', async () => {
    mocks.results.products = { data: [productRow], error: null };

    const products = await fetchAdminProducts();

    expect(products).toHaveLength(1);
    expect(products[0]).toMatchObject({
      id: 'p1',
      name: 'Batik Tulis Parang',
      price_idr: 1850000,
      is_active: true,
      needs_verification: false,
    });
    expect(products[0].variants.map((variant) => variant.sku)).toEqual([
      'SKU-1',
      'SKU-3',
      'SKU-2',
    ]);
    expect(products[0].variants.find((variant) => variant.sku === 'SKU-2')).toMatchObject({
      stock_on_hand: 5,
      stock_reserved: 2,
      stock_available: 3,
    });
    expect(
      mocks.calls.find((call) => call.op === 'eq' && call.column === 'is_active'),
    ).toBeUndefined();
    expect(mocks.calls.find((call) => call.op === 'select').columns).toContain(
      'stock_on_hand',
    );
  });

  it('tidak memotong stok tersedia di bawah nol saat data lama tidak konsisten', async () => {
    mocks.results.products = {
      data: [
        {
          ...productRow,
          product_variants: [
            {
              ...productRow.product_variants[0],
              stock_on_hand: 1,
              stock_reserved: 3,
            },
          ],
        },
      ],
      error: null,
    };

    const products = await fetchAdminProducts();

    expect(products[0].variants[0].stock_available).toBe(0);
  });

  it('melempar error yang jelas saat query gagal', async () => {
    mocks.results.products = { data: null, error: { message: 'boom' } };

    await expect(fetchAdminProducts()).rejects.toThrow(
      'Gagal memuat produk admin: boom',
    );
  });
});

describe('setVariantStock', () => {
  it('memanggil RPC dengan nama parameter dan nilai yang benar', async () => {
    const result = {
      variant_id: 'v1',
      stock_on_hand: 8,
      stock_reserved: 2,
      stock_available: 6,
      delta: 3,
    };
    mocks.supabase.rpc.mockResolvedValue({ data: result, error: null });

    const saved = await setVariantStock({
      variantId: 'v1',
      stockOnHand: 8,
      reason: 'Barang datang',
    });

    expect(mocks.supabase.rpc).toHaveBeenCalledWith('admin_set_variant_stock', {
      p_variant_id: 'v1',
      p_stock_on_hand: 8,
      p_reason: 'Barang datang',
    });
    expect(saved).toEqual(result);
  });

  it('melempar pesan RPC saat penyimpanan gagal', async () => {
    mocks.supabase.rpc.mockResolvedValue({
      data: null,
      error: { message: 'stock_below_reserved' },
    });

    await expect(
      setVariantStock({ variantId: 'v1', stockOnHand: 1, reason: 'Hitung ulang' }),
    ).rejects.toThrow('stock_below_reserved');
  });

  it('memakai pesan cadangan saat RPC tidak memberi pesan', async () => {
    mocks.supabase.rpc.mockResolvedValue({ data: null, error: {} });

    await expect(
      setVariantStock({ variantId: 'v1', stockOnHand: 8, reason: 'Barang datang' }),
    ).rejects.toThrow('Gagal menyimpan stok');
  });
});
