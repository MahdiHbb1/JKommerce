import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../hooks/useTranslation';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import ClothTiltStage from '../ClothStage/ClothTiltStage';
import { getColorPreview } from '../../lib/colorPreview';

/**
 * QuickView Modal Component
 * Editorial product preview with focus trap, Escape dismissal, and variant selection.
 */

const QuickView = ({ product, onClose }) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { success } = useToast();
  const { t, formatCurrency } = useTranslation();

  useEffect(() => {
    if (product) {
      setSelectedImage(0);
      setSelectedSize(product.sizes?.[0] || '');
      setSelectedColor(product.colors?.[0] || '');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (product) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [product]);

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedSize || null, selectedColor || null);
    success(t('cart.addedToCart', { quantity, name: product.name }));
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product);
    if (isInWishlist(product.id)) {
      success(t('wishlist.removedFromWishlist'));
    } else {
      success(t('wishlist.addedToWishlist'));
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  useEffect(() => {
    const handleEscapeKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscapeKey);
    return () => document.removeEventListener('keydown', handleEscapeKey);
  }, [onClose]);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      const previous = previousFocusRef.current;
      if (previous && typeof previous.focus === 'function') {
        previous.focus();
      }
    };
  }, []);

  const handleDialogKeyDown = (event) => {
    if (event.key !== 'Tab') return;

    const focusable = Array.from(
      dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) || [],
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!product) return null;

  const productImages = product.images || [];
  const currentImage = productImages[selectedImage];
  const inWishlist = isInWishlist(product.id);
  const activeColorPreview = getColorPreview(selectedColor);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(28,25,23,0.58)] p-4 animate-fade-in"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quickview-title"
        tabIndex={-1}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] text-[var(--color-ink)] shadow-[var(--shadow-panel)] animate-scale-in"
        onKeyDown={handleDialogKeyDown}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-paper-raised)] text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)]"
          onClick={onClose}
          aria-label={t('common.close')}
        >
          <Icon name="close" size={20} />
        </button>

        <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-2 md:p-8">
          {/* Images with 3D Tilt & Weave Loupe */}
          <div className="space-y-3">
            {currentImage ? (
              <ClothTiltStage
                src={currentImage}
                alt={product.name}
                width={640}
                height={800}
                aspectRatio="4 / 5"
                imageFilter={activeColorPreview.filter}
                tintOverlay={activeColorPreview.overlay}
                tintOpacity={activeColorPreview.overlayOpacity}
                colorLabel={selectedColor || undefined}
                onModeChange={(nextMode) => {
                  if (nextMode === 'loupe' && selectedImage !== 0) {
                    setSelectedImage(0);
                  }
                }}
              >
                {product.featured && (
                  <span className="liquid-glass-dark absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-xs font-semibold text-[var(--color-gold-on-dark)]">
                    {t('product.featured')}
                  </span>
                )}
              </ClothTiltStage>
            ) : (
              <div className="relative flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-deep)] px-6 text-center text-[var(--color-ink-soft)]">
                <Icon name="imageOff" size={28} />
                <p className="text-sm font-medium text-[var(--color-ink)]">{t('product.noImage')}</p>
              </div>
            )}

            {productImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {productImages.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    aria-current={selectedImage === index ? 'true' : undefined}
                    className={`aspect-[4/5] overflow-hidden rounded-[var(--radius-xs)] border transition-colors duration-150 ${
                      selectedImage === index
                        ? 'border-[var(--color-brown-ink)] ring-1 ring-[var(--color-gold-deep)]'
                        : 'border-[var(--color-line)] hover:border-[var(--color-line-strong)]'
                    }`}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col space-y-5 pt-2 md:pt-0">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {product.category && (
                  <span className="rounded-[var(--radius-xs)] border border-[var(--color-line)] bg-[var(--color-paper-deep)] px-2 py-0.5 text-xs font-medium text-[var(--color-ink-soft)]">
                    {product.category}
                  </span>
                )}
                {product.pattern && (
                  <span className="rounded-[var(--radius-xs)] border border-[var(--color-line)] bg-[var(--color-paper)] px-2 py-0.5 text-xs font-medium text-[var(--color-brown-ink)]">
                    {product.pattern}
                  </span>
                )}
              </div>

              <h2 id="quickview-title" className="font-serif text-2xl font-semibold text-[var(--color-brown-ink)] md:text-3xl">
                {product.name}
              </h2>

              <div className="mt-3 flex flex-wrap items-baseline gap-3 border-y border-[var(--color-line)] py-3">
                <span className="text-2xl font-semibold tabular-nums text-[var(--color-brown-ink)]">
                  {formatCurrency(product.price)}
                </span>
                {product.stock > 0 ? (
                  <span className="text-xs font-medium tabular-nums text-[var(--color-ink-soft)]">
                    {t('product.stockAvailable', { stock: product.stock })}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-[var(--color-danger)]">
                    {t('product.outOfStock')}
                  </span>
                )}
              </div>
            </div>

            {product.description && (
              <p className="text-sm leading-relaxed text-[var(--color-ink-soft)]">
                {product.description}
              </p>
            )}

            {product.sizes && product.sizes.length > 0 && (
              <div>
                <span id="quickview-size" className="mb-2 block text-xs font-semibold text-[var(--color-ink)]">
                  {t('product.size')}: <span className="font-normal text-[var(--color-ink-soft)]">{selectedSize}</span>
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="quickview-size">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`inline-flex min-h-[44px] min-w-[48px] items-center justify-center rounded-[var(--radius-sm)] border px-4 text-sm font-medium transition-colors duration-150 ${
                        selectedSize === size
                          ? 'border-[var(--color-brown-ink)] bg-[var(--color-brown-ink)] text-[var(--color-paper)]'
                          : 'border-[var(--color-line-strong)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:border-[var(--color-brown-ink)]'
                      }`}
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors && product.colors.length > 0 && (
              <div>
                <span id="quickview-color" className="mb-2 block text-xs font-semibold text-[var(--color-ink)]">
                  {t('product.color')}: <span className="font-normal text-[var(--color-ink-soft)]">{selectedColor}</span>
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="quickview-color">
                  {product.colors.map((color) => {
                    const preview = getColorPreview(color);
                    return (
                      <button
                        key={color}
                        type="button"
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border px-3 text-xs font-medium transition-colors duration-150 ${
                          selectedColor === color
                            ? 'border-[var(--color-brown-ink)] bg-[var(--color-paper-deep)] text-[var(--color-brown-ink)]'
                            : 'border-[var(--color-line-strong)] bg-[var(--color-paper)] text-[var(--color-ink-soft)] hover:border-[var(--color-brown-ink)]'
                        }`}
                        onClick={() => {
                          setSelectedColor(color);
                          if (selectedImage !== 0 && productImages.length > 0) {
                            setSelectedImage(0);
                          }
                        }}
                        aria-pressed={selectedColor === color}
                      >
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 rounded-full border border-[var(--color-line-strong)]"
                          style={{
                            background: `linear-gradient(135deg, ${preview.swatch} 55%, ${preview.accent} 55%)`,
                          }}
                        />
                        <span>{color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <span id="quickview-quantity" className="mb-2 block text-xs font-semibold text-[var(--color-ink)]">
                {t('product.quantity')}
              </span>
              <div className="inline-flex items-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-paper)]" role="group" aria-labelledby="quickview-quantity">
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] disabled:opacity-40"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  aria-label={t('cart.decreaseQuantity')}
                >
                  <Icon name="minus" size={16} />
                </button>
                <span className="flex h-11 w-12 items-center justify-center border-x border-[var(--color-line)] text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] disabled:opacity-40"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={product.stock > 0 && quantity >= product.stock}
                  aria-label={t('cart.increaseQuantity')}
                >
                  <Icon name="plus" size={16} />
                </button>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                icon={<Icon name="bag" size={18} />}
                className="flex-1"
              >
                {product.stock === 0 ? t('product.outOfStock') : t('product.addToCart')}
              </Button>
              <button
                type="button"
                className={`inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-sm)] border transition-colors duration-150 ${
                  inWishlist
                    ? 'border-[var(--color-danger)] bg-[#fdf3f0] text-[var(--color-danger)]'
                    : 'border-[var(--color-line-strong)] bg-[var(--color-paper)] text-[var(--color-ink-soft)] hover:border-[var(--color-brown-ink)] hover:text-[var(--color-brown-ink)]'
                }`}
                onClick={handleWishlistToggle}
                aria-pressed={inWishlist}
                aria-label={inWishlist ? t('product.removeFromWishlist') : t('product.addToWishlist')}
              >
                <Icon name="heart" size={20} weight={inWishlist ? 'fill' : 'regular'} />
              </button>
            </div>

            <Link
              to={`/product/${product.slug || product.id}`}
              className="inline-flex min-h-[44px] w-full items-center justify-center text-sm font-semibold text-[var(--color-brown-ink)] underline decoration-[var(--color-line-strong)] underline-offset-4 transition-colors duration-150 hover:text-[var(--color-gold-deep)] hover:decoration-current"
              onClick={onClose}
            >
              {t('product.viewDetails')}
            </Link>

            <div className="mt-auto space-y-2 border-t border-[var(--color-line)] pt-4 text-xs text-[var(--color-ink-soft)]">
              <div className="flex items-center gap-2.5">
                <Icon name="truck" size={16} className="flex-shrink-0 text-[var(--color-gold-deep)]" />
                <span>{t('product.shippingNote')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Icon name="shield" size={16} className="flex-shrink-0 text-[var(--color-gold-deep)]" />
                <span>{t('features.authenticBatik')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickView;
