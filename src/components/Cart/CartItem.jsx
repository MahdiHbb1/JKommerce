import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import Icon from '../ui/Icon';

/**
 * CartItem Component
 * Renders one item in the slide-over cart drawer with variant info,
 * tabular-nums price, and 44px touch-friendly quantity/remove controls.
 */

const CartItem = ({ item, onUpdateQuantity, onRemove, onNavigate }) => {
  const itemKey = item.cartItemId || item.id;
  const displaySize = item.selectedSize ?? item.size ?? null;
  const displayColor = item.selectedColor ?? item.color ?? null;
  const imageSrc = item.images?.[0] || item.image || '';
  const { name, price, quantity, slug, id } = item;
  const [imageError, setImageError] = useState(false);
  const { t, formatCurrency } = useTranslation();
  const maxQuantity = Number.isFinite(item.stock) && item.stock > 0 ? item.stock : 10;
  const productPath = `/product/${slug || id}`;

  const handleDecrease = () => {
    if (quantity > 1) {
      onUpdateQuantity(itemKey, quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < maxQuantity) {
      onUpdateQuantity(itemKey, quantity + 1);
    }
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value, 10);
    if (!Number.isNaN(value) && value > 0) {
      onUpdateQuantity(itemKey, Math.min(value, maxQuantity));
    }
  };

  const formatLinePrice = (amount) =>
    formatCurrency
      ? formatCurrency(amount)
      : new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0,
        }).format(amount);

  return (
    <div className="flex gap-4 border-b border-[var(--color-line)] py-5 last:border-b-0">
      <Link
        to={productPath}
        onClick={onNavigate}
        className="block h-24 w-20 flex-shrink-0 overflow-hidden rounded-[var(--radius-xs)] border border-[var(--color-line)] bg-[var(--color-paper-deep)]"
        aria-label={name}
      >
        {imageSrc && !imageError ? (
          <img
            src={imageSrc}
            alt={name}
            width={80}
            height={96}
            className="h-full w-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-2 text-center text-[11px] leading-tight text-[var(--color-ink-soft)]">
            {t('product.noImage')}
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={productPath}
            onClick={onNavigate}
            className="font-serif text-base font-medium leading-snug text-[var(--color-ink)] underline-offset-4 transition-colors duration-150 hover:text-[var(--color-gold-deep)] hover:underline"
          >
            {name}
          </Link>
        </div>

        {(displaySize || displayColor) && (
          <p className="mt-1 text-xs text-[var(--color-ink-soft)]">
            {[
              displaySize ? `${t('product.size')}: ${displaySize}` : null,
              displayColor ? `${t('product.color')}: ${displayColor}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}

        <p className="mt-2 text-sm font-semibold tabular-nums text-[var(--color-brown-ink)]">
          {formatLinePrice(price)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="inline-flex items-center overflow-hidden rounded-[var(--radius-xs)] border border-[var(--color-line-strong)] bg-[var(--color-paper-raised)]">
            <button
              type="button"
              onClick={handleDecrease}
              disabled={quantity <= 1}
              className="inline-flex h-11 w-11 items-center justify-center text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] disabled:opacity-40"
              aria-label={t('cart.decreaseQuantity')}
            >
              <Icon name="minus" size={15} />
            </button>

            <input
              type="number"
              id={`cart-quantity-${itemKey}`}
              name="quantity"
              min="1"
              max={maxQuantity}
              value={quantity}
              onChange={handleQuantityChange}
              className="h-11 w-11 border-x border-[var(--color-line)] bg-transparent text-center text-sm font-medium tabular-nums text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[var(--color-gold-deep)]"
              aria-label={t('cart.quantityFor', { name })}
            />

            <button
              type="button"
              onClick={handleIncrease}
              disabled={quantity >= maxQuantity}
              className="inline-flex h-11 w-11 items-center justify-center text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] disabled:opacity-40"
              aria-label={t('cart.increaseQuantity')}
            >
              <Icon name="plus" size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemove(itemKey)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-xs)] px-2.5 text-xs font-medium text-[var(--color-danger)] transition-colors duration-150 hover:bg-[#fdf3f0]"
            aria-label={t('cart.removeItem')}
          >
            <Icon name="trash" size={16} />
            <span>{t('cart.remove')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

CartItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    cartItemId: PropTypes.string,
    slug: PropTypes.string,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    image: PropTypes.string,
    images: PropTypes.arrayOf(PropTypes.string),
    size: PropTypes.string,
    color: PropTypes.string,
    selectedSize: PropTypes.string,
    selectedColor: PropTypes.string,
    stock: PropTypes.number,
    quantity: PropTypes.number.isRequired,
  }).isRequired,
  onUpdateQuantity: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onNavigate: PropTypes.func,
};

export default CartItem;
