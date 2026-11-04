import React, { useEffect, useState } from 'react';
import Button from '../../components/ui/Button';
import { fetchAdminProducts, setVariantStock } from '../../lib/db/admin';
import { formatIDR } from '../../lib/money';
import StockEditor from './StockEditor';

function priceLabel(value) {
  try {
    return formatIDR(value);
  } catch {
    return '-';
  }
}

function stockState(available) {
  if (available === 0) {
    return { label: 'Habis', className: 'text-[var(--color-danger)]' };
  }
  if (available <= 2) {
    return { label: 'Menipis', className: 'text-[var(--color-gold)]' };
  }
  return null;
}

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [editingVariantId, setEditingVariantId] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchAdminProducts()
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Gagal memuat produk.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleReload = () => {
    setNotice('');
    setEditingVariantId(null);
    setReloadKey((key) => key + 1);
  };

  const handleOpenEditor = (variantId) => {
    setNotice('');
    setEditingVariantId((current) => (current === variantId ? null : variantId));
  };

  const handleSave = async ({ variantId, stockOnHand, reason }) => {
    const saved = await setVariantStock({ variantId, stockOnHand, reason });

    const variant = products
      .flatMap((product) => product.variants)
      .find((item) => item.id === variantId);

    setProducts((current) =>
      current.map((product) => ({
        ...product,
        variants: product.variants.map((item) =>
          item.id === variantId
            ? {
                ...item,
                stock_on_hand: saved.stock_on_hand,
                stock_reserved: saved.stock_reserved,
                stock_available: saved.stock_available,
              }
            : item,
        ),
      })),
    );

    setEditingVariantId(null);
    setNotice(`Stok ${variant?.sku ?? 'varian'} diperbarui.`);
  };

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Produk</h2>
          {!loading && !error && (
            <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
              {products.length} produk
            </p>
          )}
        </div>
        <Button
          variant="outline"
          size="md"
          className="min-h-[44px]"
          onClick={handleReload}
        >
          Muat ulang
        </Button>
      </div>

      {notice && (
        <p
          role="status"
          className="mb-4 rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-paper-raised)] px-3 py-2 text-sm text-[var(--color-ink)]"
        >
          {notice}
        </p>
      )}

      {loading && (
        <p role="status" className="text-sm text-[var(--color-ink-soft)]">
          Memuat produk...
        </p>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[var(--color-line-strong)] bg-[var(--color-paper-raised)] p-4"
        >
          <p className="text-sm font-medium text-[var(--color-danger)]">{error}</p>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
            Periksa koneksi, lalu coba lagi.
          </p>
          <Button
            variant="outline"
            size="md"
            className="mt-3 min-h-[44px]"
            onClick={handleReload}
          >
            Coba lagi
          </Button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-4 text-sm text-[var(--color-ink-soft)]">
          Belum ada produk.
        </p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="space-y-4">
          {products.map((product) => (
            <article
              key={product.id}
              className="rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt=""
                    className="h-16 w-16 flex-none rounded-[var(--radius-sm)] border border-[var(--color-line)] object-cover"
                    loading="lazy"
                  />
                ) : (
                  <span className="flex h-16 w-16 flex-none items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-[var(--color-line-strong)] bg-[var(--color-paper)] px-2 text-center text-xs leading-tight text-[var(--color-ink-soft)]">
                    Tanpa foto
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="break-words font-display text-lg leading-snug">
                        {product.name}
                      </h3>
                      <p className="break-words text-sm text-[var(--color-ink-soft)]">
                        {product.slug}
                      </p>
                    </div>
                    <p className="flex-none text-sm font-medium tabular-nums">
                      {priceLabel(product.price_idr)}
                    </p>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <span
                      className={`inline-flex items-center rounded-[var(--radius-xs)] border px-2 py-1 text-xs font-medium ${
                        product.is_active
                          ? 'border-[var(--color-line-strong)] bg-[var(--color-paper)] text-[var(--color-ink)]'
                          : 'border-[var(--color-line-strong)] bg-[var(--color-paper-deep)] text-[var(--color-ink-soft)]'
                      }`}
                    >
                      {product.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                    {product.needs_verification && (
                      <span className="inline-flex items-center rounded-[var(--radius-xs)] border border-[var(--color-gold)] px-2 py-1 text-xs font-medium text-[var(--color-gold)]">
                        Perlu verifikasi
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {product.variants.length === 0 ? (
                <p className="mt-4 border-t border-[var(--color-line)] pt-3 text-sm text-[var(--color-ink-soft)]">
                  Belum ada varian.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[var(--color-line)] border-t border-[var(--color-line)]">
                  {product.variants.map((variant) => {
                    const isOpen = editingVariantId === variant.id;
                    const state = stockState(variant.stock_available);
                    const editorId = `stock-editor-${variant.id}`;

                    return (
                      <li key={variant.id} className="py-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="break-words font-medium">
                              {variant.size} / {variant.color}
                            </p>
                            <p className="break-words text-xs text-[var(--color-ink-soft)]">
                              SKU {variant.sku}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="md"
                            className="min-h-[44px]"
                            aria-expanded={isOpen}
                            aria-controls={isOpen ? editorId : undefined}
                            onClick={() => handleOpenEditor(variant.id)}
                          >
                            {isOpen ? 'Tutup' : 'Ubah stok'}
                          </Button>
                        </div>

                        <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                          <div className="rounded-[var(--radius-xs)] bg-[var(--color-paper)] px-2 py-2">
                            <dt className="text-xs text-[var(--color-ink-soft)]">Fisik</dt>
                            <dd className="font-semibold tabular-nums">
                              {variant.stock_on_hand}
                            </dd>
                          </div>
                          <div className="rounded-[var(--radius-xs)] bg-[var(--color-paper)] px-2 py-2">
                            <dt className="text-xs text-[var(--color-ink-soft)]">Ditahan</dt>
                            <dd className="font-semibold tabular-nums">
                              {variant.stock_reserved}
                            </dd>
                          </div>
                          <div className="rounded-[var(--radius-xs)] bg-[var(--color-paper)] px-2 py-2">
                            <dt className="text-xs text-[var(--color-ink-soft)]">Tersedia</dt>
                            <dd className="font-semibold tabular-nums">
                              {variant.stock_available}
                            </dd>
                          </div>
                        </dl>

                        {state && (
                          <p className={`mt-2 text-sm font-medium ${state.className}`}>
                            {state.label}
                          </p>
                        )}

                        {isOpen && (
                          <div id={editorId}>
                            <StockEditor
                              variant={variant}
                              onSave={(values) =>
                                handleSave({ ...values, variantId: variant.id })
                              }
                              onCancel={() => setEditingVariantId(null)}
                            />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default AdminProducts;
