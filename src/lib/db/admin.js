import { isSupabaseConfigured, supabase } from '../supabaseClient.js';

const ADMIN_PRODUCT_SELECT =
  'id, slug, name, price_idr, images, is_active, needs_verification, product_variants(id, sku, size, color, stock_on_hand, stock_reserved, is_active)';

function assertConfigured() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase belum dikonfigurasi');
  }
}

function mapVariant(row) {
  const onHand = Number(row?.stock_on_hand ?? 0);
  const reserved = Number(row?.stock_reserved ?? 0);
  return {
    id: row.id,
    sku: row.sku,
    size: row.size,
    color: row.color,
    is_active: row.is_active !== false,
    stock_on_hand: onHand,
    stock_reserved: reserved,
    stock_available: Math.max(0, onHand - reserved),
  };
}

function mapProduct(row) {
  const variants = Array.isArray(row.product_variants)
    ? row.product_variants.map(mapVariant)
    : [];

  variants.sort((a, b) => {
    const bySize = String(a.size).localeCompare(String(b.size));
    return bySize !== 0 ? bySize : String(a.color).localeCompare(String(b.color));
  });

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    price_idr: row.price_idr,
    images: Array.isArray(row.images) ? row.images : [],
    is_active: row.is_active !== false,
    needs_verification: Boolean(row.needs_verification),
    variants,
  };
}

export async function fetchAdminProducts() {
  assertConfigured();

  const { data, error } = await supabase
    .from('products')
    .select(ADMIN_PRODUCT_SELECT)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Gagal memuat produk admin: ${error.message}`);
  }
  return (data ?? []).map(mapProduct);
}

export async function setVariantStock({ variantId, stockOnHand, reason }) {
  assertConfigured();

  const { data, error } = await supabase.rpc('admin_set_variant_stock', {
    p_variant_id: variantId,
    p_stock_on_hand: stockOnHand,
    p_reason: reason,
  });

  if (error) {
    throw new Error(error.message || 'Gagal menyimpan stok');
  }
  return data;
}
