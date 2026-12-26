import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useTranslation } from '../../hooks/useTranslation';
import CartItem from './CartItem';
import Button from '../ui/Button';
import Icon from '../ui/Icon';

/**
 * CartDrawer Component
 * Editorial slide-over shopping bag with focus management, Escape close,
 * warm archival paper surfaces, and proper cartItemId handling.
 */

const CartDrawer = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { t, formatCurrency } = useTranslation();
  const { cartItems: cart, updateQuantity, removeFromCart, getTotalPrice, getTotalItems } = useCart();
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      document.body.style.overflow = 'hidden';
      const timer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 0);
      return () => {
        window.clearTimeout(timer);
        document.body.style.overflow = 'unset';
        if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
          previousFocusRef.current.focus();
        }
      };
    }

    document.body.style.overflow = 'unset';
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  const handleContinueShopping = () => {
    onClose();
    navigate('/shop');
  };

  const formattedSubtotal = formatCurrency
    ? formatCurrency(getTotalPrice())
    : new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
      }).format(getTotalPrice());

  const totalItems = getTotalItems();

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-[rgba(28,25,23,0.48)] transition-opacity duration-300 ease-[var(--ease-out)] ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`fixed right-0 top-0 z-50 flex h-full w-full flex-col border-l border-[var(--color-line)] bg-[var(--color-paper)] shadow-[var(--shadow-panel)] transition-transform duration-[340ms] ease-[var(--ease-drawer)] sm:w-[440px] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        aria-hidden={!isOpen}
        inert={!isOpen ? '' : undefined}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-line)] bg-[var(--color-paper-raised)] px-6 py-4">
          <h2
            id="cart-drawer-title"
            className="flex items-center gap-2.5 font-serif text-xl font-semibold text-[var(--color-brown-ink)]"
          >
            <Icon name="bag" size={20} />
            <span>{t('cart.title')}</span>
            {totalItems > 0 && (
              <span className="font-sans text-sm font-normal tabular-nums text-[var(--color-ink-soft)]">
                ({totalItems})
              </span>
            )}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--color-ink-soft)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-ink)]"
            aria-label={t('common.close')}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-paper-raised)] text-[var(--color-ink-soft)]">
                <Icon name="bagOpen" size={28} />
              </span>
              <h3 className="font-serif text-xl font-semibold text-[var(--color-brown-ink)]">
                {t('cart.empty')}
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--color-ink-soft)]">
                {t('cart.emptyMessage')}
              </p>
              <Button
                variant="primary"
                size="lg"
                onClick={handleContinueShopping}
                className="mt-6"
              >
                {t('cart.startShopping')}
              </Button>
            </div>
          ) : (
            <div>
              {cart.map((item) => (
                <CartItem
                  key={item.cartItemId || item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                  onNavigate={onClose}
                />
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="space-y-4 border-t border-[var(--color-line)] bg-[var(--color-paper-raised)] px-6 py-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium text-[var(--color-ink-soft)]">
                {t('cart.subtotal')}
              </span>
              <span className="font-serif text-2xl font-semibold tabular-nums text-[var(--color-brown-ink)]">
                {formattedSubtotal}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[var(--color-ink-soft)]">
              {t('cart.shippingNotice')}
            </p>

            <div className="space-y-2.5">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleCheckout}
              >
                {t('cart.proceedCheckout')}
              </Button>
              <div className="flex items-center justify-between gap-2">
                <Link
                  to="/cart"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] px-3 text-sm font-medium text-[var(--color-brown-ink)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)]"
                >
                  {t('cart.viewFullCart')}
                </Link>
                <button
                  type="button"
                  onClick={handleContinueShopping}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[var(--radius-sm)] px-3 text-sm font-medium text-[var(--color-ink-soft)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-brown-ink)]"
                >
                  {t('cart.continueShopping')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

CartDrawer.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default CartDrawer;
