import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../data/products';
import { getColorPreview } from '../../lib/colorPreview';
import { useWishlist } from '../../context/WishlistContext';
import { useTranslation } from '../../hooks/useTranslation';
import Icon from '../ui/Icon';
import './ProductCard.css';

const ProductCard = ({ product, onAddToCart, onQuickView }) => {
  const [imageError, setImageError] = useState(false);
  const [secondaryError, setSecondaryError] = useState(false);
  const [previewColor, setPreviewColor] = useState(null);
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { t } = useTranslation();

  const {
    id,
    name,
    slug,
    price,
    pattern,
    category,
    images,
    stock,
    featured,
  } = product;

  const imageSrc = images?.[0];
  const secondarySrc = images?.[1];
  const productPath = `/product/${slug || id}`;
  const isOutOfStock = stock === 0;
  const inWishlist = isInWishlist(id);
  const hasImage = Boolean(imageSrc) && !imageError;
  const hasSecondary = Boolean(secondarySrc) && !secondaryError && hasImage;
  const activePreview = previewColor ? getColorPreview(previewColor) : null;

  const controlClass =
    'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--color-ink)] transition-[color,background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-[rgba(255,255,255,0.65)] active:scale-[0.94]';

  return (
    <article className="editorial-card group flex h-full flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] transition-[border-color,box-shadow] duration-250 hover:border-[var(--color-line-strong)] hover:shadow-[var(--shadow-lift)]">
      <div className="relative aspect-[3/4] overflow-hidden bg-[var(--color-paper-deep)]">
        <Link
          to={productPath}
          className="block h-full"
          aria-label={`${t('product.viewDetails')}: ${name}`}
        >
          {hasImage ? (
            <>
              <img
                src={imageSrc}
                alt={name}
                width={600}
                height={800}
                loading="lazy"
                style={
                  activePreview?.filter && activePreview.filter !== 'none'
                    ? { filter: activePreview.filter }
                    : undefined
                }
                className="editorial-card__img-primary h-full w-full object-cover"
                onError={() => setImageError(true)}
              />
              {activePreview?.overlayOpacity > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundColor: activePreview.overlay,
                    opacity: activePreview.overlayOpacity,
                    mixBlendMode: 'soft-light',
                  }}
                />
              )}
              {hasSecondary && !previewColor && (
                <img
                  src={secondarySrc}
                  alt=""
                  aria-hidden="true"
                  width={600}
                  height={800}
                  loading="lazy"
                  className="editorial-card__img-secondary pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
                  onError={() => setSecondaryError(true)}
                />
              )}
              <span className="editorial-card__sheen pointer-events-none absolute inset-0" aria-hidden="true" />
            </>
          ) : (
            <span className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-[var(--color-ink-soft)]">
              <Icon name="imageOff" size={28} />
              <span className="text-sm font-medium text-[var(--color-ink)]">
                {t('product.noImage')}
              </span>
            </span>
          )}
        </Link>

        {(pattern || featured) && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-1.5">
            {pattern ? (
              <span className="liquid-glass-light inline-flex max-w-full items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-tight text-[var(--color-ink)]">
                {pattern}
              </span>
            ) : (
              <span />
            )}

            {featured && (
              <span className="liquid-glass-dark inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-tight text-[var(--color-gold-on-dark)]">
                {t('product.featured')}
              </span>
            )}
          </div>
        )}

        {/* Floating Liquid Glass Quick-Action Pill */}
        <div className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-0.5 rounded-full p-0.5 liquid-glass-light">
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className={controlClass}
              aria-label={t('product.quickView')}
            >
              <Icon name="quickView" size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            className={`${controlClass} ${
              inWishlist ? 'text-[var(--color-danger)]' : ''
            }`}
            aria-label={
              inWishlist
                ? t('product.removeFromWishlist')
                : t('product.addToWishlist')
            }
            aria-pressed={inWishlist}
          >
            <Icon name="heart" size={18} weight={inWishlist ? 'fill' : 'regular'} />
          </button>
        </div>

        {isOutOfStock && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[rgba(18,14,11,0.68)]">
            <span className="liquid-glass-dark rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-ink-on-dark)]">
              {t('product.outOfStock')}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-[0.04em] text-[var(--color-gold-deep)]">
            {category}
          </p>
          {Array.isArray(product.colors) && product.colors.length > 0 && (
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label={t('product.color')}
              onMouseLeave={() => setPreviewColor(null)}
            >
              {product.colors.slice(0, 4).map((color) => {
                const preview = getColorPreview(color);
                const isSelected = previewColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    aria-label={`${t('product.color')}: ${color}`}
                    aria-pressed={isSelected}
                    title={color}
                    onMouseEnter={() => setPreviewColor(color)}
                    onClick={() => setPreviewColor((prev) => (prev === color ? null : color))}
                    className={`h-4 w-4 rounded-full border transition-transform duration-150 ${
                      isSelected
                        ? 'scale-110 border-[var(--color-brown-ink)] ring-1 ring-[var(--color-gold-deep)]'
                        : 'border-[var(--color-line-strong)] hover:scale-110'
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${preview.swatch} 55%, ${preview.accent} 55%)`,
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

        <h3 className="mt-1.5 font-serif text-lg leading-snug text-[var(--color-brown-ink)]">
          <Link
            to={productPath}
            className="underline-offset-4 transition-colors duration-150 hover:text-[var(--color-gold-deep)] hover:underline"
          >
            {name}
          </Link>
        </h3>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between gap-2 border-t border-[var(--color-line)] pt-3">
            <p className="text-base font-semibold tabular-nums text-[var(--color-brown-ink)] sm:text-lg">
              {formatPrice(price)}
            </p>
            <p className="text-xs tabular-nums text-[var(--color-ink-soft)]">
              {isOutOfStock
                ? t('product.outOfStock')
                : t('product.stockAvailable', { stock })}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAddToCart?.(product)}
            disabled={isOutOfStock}
            className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--color-brown-ink)] bg-[var(--color-brown-ink)] px-4 text-sm font-semibold text-[var(--color-paper)] transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out)] enabled:hover:border-[var(--color-brown-deep)] enabled:hover:bg-[var(--color-brown-deep)] active:enabled:scale-[0.98] disabled:cursor-not-allowed disabled:border-[var(--color-line-strong)] disabled:bg-[var(--color-paper-deep)] disabled:text-[var(--color-ink-soft)]"
          >
            <Icon name="bag" size={16} />
            <span>{isOutOfStock ? t('product.outOfStock') : t('product.addToCart')}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
