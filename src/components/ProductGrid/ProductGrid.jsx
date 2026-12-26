import React from 'react';
import ProductCard from '../ProductCard/ProductCard';
import Icon from '../ui/Icon';

/**
 * ProductGrid Component
 * Fluid responsive grid supporting 'gallery' (4-col) and 'editorial' (2-col) modes.
 */
const ProductGrid = ({
  products,
  onAddToCart,
  onQuickView,
  emptyMessage,
  density = 'gallery',
}) => {
  if (!products || products.length === 0) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] px-6 py-12">
        <div className="max-w-md text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-paper-deep)] text-[var(--color-ink-soft)]">
            <Icon name="bagOpen" size={26} />
          </span>

          <h3 className="font-serif text-2xl font-semibold text-[var(--color-brown-ink)]">
            {emptyMessage || 'Produk tidak ditemukan'}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">
            Sesuaikan pilihan filter atau kata kunci pencarian untuk melihat koleksi lain.
          </p>
        </div>
      </div>
    );
  }

  const gridClass =
    density === 'editorial'
      ? 'grid grid-cols-1 gap-8 md:grid-cols-2'
      : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className={gridClass}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
