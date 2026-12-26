import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../hooks/useTranslation';
import Button from '../../components/Button/Button';
import PageMeta from '../../components/Seo/PageMeta';
import Icon from '../../components/ui/Icon';
import { getColorPreview } from '../../lib/colorPreview';
import './Cart.css';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();
  const { success, info } = useToast();
  const { t, formatCurrency } = useTranslation();
  const [confirmingClear, setConfirmingClear] = useState(false);

  const handleQuantityChange = (cartItemId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity > 0) {
      updateQuantity(cartItemId, newQuantity);
    }
  };

  const handleRemoveItem = (cartItemId, productName) => {
    removeFromCart(cartItemId);
    info(t('cart.itemRemoved', { name: productName }));
  };

  const handleClearCart = () => {
    clearCart();
    setConfirmingClear(false);
    success(t('cart.cartCleared'));
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <PageMeta title={t('cart.title')} description={t('cart.metaDescription')} />
        <div className="container">
          <div className="empty-cart">
            <span className="empty-cart-icon">
              <Icon name="bagOpen" size={34} />
            </span>
            <h1>{t('cart.empty')}</h1>
            <p>{t('cart.emptyMessage')}</p>
            <Link to="/shop" className="btn btn-primary btn-large">
              {t('cart.startShopping')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = getTotalPrice();

  return (
    <div className="cart-page">
      <PageMeta title={t('cart.title')} description={t('cart.metaDescription')} />
      <div className="container">
        <div className="cart-header">
          <h1>{t('cart.title')}</h1>

          {confirmingClear ? (
            <div className="cart-clear-confirm" role="group" aria-label={t('cart.confirmClearPrompt')}>
              <span>{t('cart.confirmClearPrompt')}</span>
              <button
                type="button"
                onClick={handleClearCart}
                className="clear-cart-btn is-danger"
              >
                {t('cart.confirmClearYes')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="clear-cart-cancel"
              >
                {t('common.cancel')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="clear-cart-btn"
            >
              {t('cart.clearCart')}
            </button>
          )}
        </div>

        <div className="cart-content">
          {/* Cart Items */}
          <div className="cart-items">
            {cartItems.map((item) => {
              const itemKey = item.cartItemId || item.id;
              const imgSrc = item.images?.[0] || item.image || '';
              return (
                <article key={itemKey} className="cart-item">
                  <Link
                    to={`/product/${item.slug || item.id}`}
                    className="cart-item-image"
                    aria-label={item.name}
                  >
                    {imgSrc ? (
                      <img src={imgSrc} alt={item.name} width={112} height={140} />
                    ) : (
                      <span className="cart-item-no-image">{t('product.noImage')}</span>
                    )}
                  </Link>

                  <div className="cart-item-details">
                    <Link to={`/product/${item.slug || item.id}`} className="cart-item-name">
                      {item.name}
                    </Link>
                    {item.category && <p className="cart-item-category">{item.category}</p>}

                    {(item.selectedSize || item.selectedColor) && (
                      <div className="cart-item-variants">
                        {item.selectedSize && (
                          <span className="variant-tag">
                            {t('product.size')}: {item.selectedSize}
                          </span>
                        )}
                        {item.selectedColor && (
                          <span className="variant-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span
                              aria-hidden="true"
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '999px',
                                border: '1px solid var(--color-line-strong)',
                                backgroundColor: getColorPreview(item.selectedColor).swatch,
                              }}
                            />
                            {t('product.color')}: {item.selectedColor}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Price always visible across breakpoints */}
                    <div className="cart-item-price-inline">
                      <span className="item-price">{formatCurrency(item.price)}</span>
                      {item.quantity > 1 && (
                        <span className="item-subtotal">
                          {t('cart.subtotal')}: {formatCurrency(item.price * item.quantity)}
                        </span>
                      )}
                    </div>

                    <div className="cart-item-controls">
                      <div className="quantity-controls">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(itemKey, item.quantity, -1)}
                          disabled={item.quantity <= 1}
                          aria-label={t('cart.decreaseQuantity')}
                        >
                          <Icon name="minus" size={15} />
                        </button>
                        <span className="quantity-value">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(itemKey, item.quantity, 1)}
                          aria-label={t('cart.increaseQuantity')}
                        >
                          <Icon name="plus" size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(itemKey, item.name)}
                        className="remove-item-btn"
                        aria-label={t('cart.removeItem')}
                      >
                        <Icon name="trash" size={16} />
                        <span>{t('cart.remove')}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Order Summary */}
          <aside className="cart-summary">
            <h2>{t('cart.orderSummary')}</h2>

            <div className="summary-row">
              <span>{t('cart.subtotal')}</span>
              <span className="tabular-nums">{formatCurrency(subtotal)}</span>
            </div>

            <div className="summary-row">
              <span>{t('cart.shipping')}</span>
              <span>{t('cart.shippingCalculated')}</span>
            </div>

            <div className="summary-row">
              <span>{t('cart.tax')}</span>
              <span>{t('cart.taxIncluded')}</span>
            </div>

            <div className="summary-divider" />

            <div className="shipping-notice">
              <p>{t('cart.shippingNotice')}</p>
            </div>

            <div className="cart-summary-actions">
              <Link to="/checkout">
                <Button variant="primary" size="large" fullWidth>
                  {t('cart.proceedCheckout')}
                </Button>
              </Link>

              <Link to="/shop">
                <Button variant="outline" size="medium" fullWidth>
                  {t('cart.continueShopping')}
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Cart;
