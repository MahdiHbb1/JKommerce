import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { useRecentlyViewed } from '../../context/RecentlyViewedContext';
import { useTranslation } from '../../hooks/useTranslation';
import Button from '../../components/Button/Button';
import ProductGrid from '../../components/ProductGrid/ProductGrid';
import { ProductDetailSkeleton } from '../../components/Skeleton/Skeleton';
import PageMeta from '../../components/Seo/PageMeta';
import Icon from '../../components/ui/Icon';
import ClothTiltStage from '../../components/ClothStage/ClothTiltStage';
import SizeGuideModal from '../../components/SizeGuide/SizeGuideModal';
import CraftProvenanceCard from '../../components/Provenance/CraftProvenanceCard';
import { getColorPreview } from '../../lib/colorPreview';
import { fetchProductBySlug, fetchProducts } from '../../lib/db/catalog';
import { toCardProduct } from '../../lib/db/presenters';
import './ProductDetail.css';

const uniqueValues = (values) => [...new Set(values.filter(Boolean))];

const ProductDetail = () => {
  const { id: slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { success, error } = useToast();
  const { addToRecentlyViewed, getRecentlyViewed } = useRecentlyViewed();
  const { t, formatCurrency } = useTranslation();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  const lightboxCloseRef = useRef(null);
  const zoomTriggerRef = useRef(null);
  const addToRecentlyViewedRef = useRef(addToRecentlyViewed);
  const getRecentlyViewedRef = useRef(getRecentlyViewed);

  useEffect(() => {
    addToRecentlyViewedRef.current = addToRecentlyViewed;
    getRecentlyViewedRef.current = getRecentlyViewed;
  });

  const loadProduct = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    setRelatedProducts([]);
    setIsLightboxOpen(false);

    try {
      const found = await fetchProductBySlug(slug);
      if (!found) {
        navigate('/shop', { replace: true });
        return;
      }

      const sizes = uniqueValues(found.variants.map((variant) => variant.size));
      const colors = uniqueValues(found.variants.map((variant) => variant.color));

      setProduct(found);
      setSelectedSize(sizes[0] ?? '');
      setSelectedColor(colors[0] ?? '');
      setSelectedImage(0);
      setQuantity(1);

      addToRecentlyViewedRef.current(toCardProduct(found));

      try {
        const all = await fetchProducts();
        const related = all
          .filter((item) => item.slug !== found.slug)
          .sort(
            (a, b) =>
              Number(b.category === found.category) -
              Number(a.category === found.category),
          )
          .slice(0, 4)
          .map(toCardProduct);
        setRelatedProducts(related);
      } catch (relatedError) {
        console.error('Gagal memuat produk serupa:', relatedError);
      }
    } catch (loadFailure) {
      console.error('Gagal memuat produk:', loadFailure);
      setLoadError(loadFailure);
    } finally {
      setIsLoading(false);
    }
  }, [slug, navigate]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    if (!isLightboxOpen) return undefined;

    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      lightboxCloseRef.current?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsLightboxOpen(false);
      } else if (event.key === 'ArrowRight' && product?.images?.length > 1) {
        setSelectedImage((prev) => (prev + 1) % product.images.length);
      } else if (event.key === 'ArrowLeft' && product?.images?.length > 1) {
        setSelectedImage((prev) => (prev - 1 + product.images.length) % product.images.length);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleKeyDown);
      zoomTriggerRef.current?.focus();
    };
  }, [isLightboxOpen, product?.images?.length]);

  const sizes = useMemo(
    () => uniqueValues((product?.variants ?? []).map((variant) => variant.size)),
    [product],
  );
  const colors = useMemo(
    () => uniqueValues((product?.variants ?? []).map((variant) => variant.color)),
    [product],
  );

  const selectedVariant = useMemo(() => {
    if (!product) {
      return null;
    }
    return (
      product.variants.find(
        (variant) =>
          variant.is_active !== false &&
          variant.size === selectedSize &&
          variant.color === selectedColor,
      ) ?? null
    );
  }, [product, selectedSize, selectedColor]);

  const stockAvailable = selectedVariant?.stock_available ?? 0;
  const isAvailable = stockAvailable > 0;

  useEffect(() => {
    setQuantity((current) => Math.min(current, Math.max(1, stockAvailable)));
  }, [stockAvailable]);

  const cardProduct = useMemo(
    () => (product ? toCardProduct(product) : null),
    [product],
  );

  const recentItems = getRecentlyViewedRef
    .current(6)
    .filter((item) => item.slug !== product?.slug);

  const handleAddToCart = () => {
    if (!selectedVariant || !isAvailable) {
      error(t('product.outOfStockMessage'));
      return;
    }
    addToCart(product, quantity, selectedSize, selectedColor, selectedVariant);
    success(t('cart.addedToCart', { quantity, name: product.name }));
  };

  const handleQuantityChange = (change) => {
    const nextQuantity = quantity + change;
    if (nextQuantity >= 1 && nextQuantity <= stockAvailable) {
      setQuantity(nextQuantity);
    }
  };

  const handleRelatedProductClick = (relatedProduct) => {
    navigate(`/product/${relatedProduct.slug || relatedProduct.id}`);
  };

  const handleAddRelatedToCart = (relatedProduct) => {
    addToCart(
      relatedProduct,
      1,
      relatedProduct.sizes?.[0] ?? null,
      relatedProduct.colors?.[0] ?? null,
    );
    success(t('cart.addedToCart', { quantity: 1, name: relatedProduct.name }));
  };

  const handleWishlistToggle = () => {
    toggleWishlist(cardProduct);
    if (isInWishlist(cardProduct.id)) {
      success(t('wishlist.removedFromWishlist'));
    } else {
      success(t('wishlist.addedToWishlist'));
    }
  };

  const handleShare = (platform) => {
    const url = window.location.href;
    const text = t('product.shareText', { name: product.name });

    switch (platform) {
      case 'facebook':
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
          '_blank',
          'noopener,noreferrer',
        );
        break;
      case 'whatsapp':
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
          '_blank',
          'noopener,noreferrer',
        );
        break;
      case 'twitter':
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
          '_blank',
          'noopener,noreferrer',
        );
        break;
      case 'copy':
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(url);
        }
        success(t('notifications.copied'));
        break;
      default:
        break;
    }
  };

  if (isLoading) {
    return (
      <div className="product-detail-page">
        <PageMeta title={t('product.details')} />
        <div className="container">
          <ProductDetailSkeleton />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="product-detail-page">
        <PageMeta title={t('product.details')} />
        <div className="container">
          <div className="detail-state" role="alert">
            <h1>{t('product.loadError')}</h1>
            <p>{t('product.loadErrorHint')}</p>
            <Button variant="primary" size="large" onClick={loadProduct}>
              {t('common.retry')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const inWishlist = isInWishlist(cardProduct.id);
  const hasImages = product.images.length > 0;
  const activeImage = hasImages ? product.images[selectedImage] : null;
  const activeColorPreview = getColorPreview(selectedColor);
  const totalAvailable = (product.variants ?? []).reduce(
    (sum, variant) => sum + Number(variant.stock_available ?? 0),
    0,
  );
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || undefined,
    image: product.images.length > 0 ? product.images : undefined,
    category: product.category || undefined,
    brand: { '@type': 'Brand', name: 'Janoer Koening' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'IDR',
      price: product.price_idr,
      availability:
        totalAvailable > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="product-detail-page">
      <PageMeta title={product.name} description={product.description} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(productJsonLd)}</script>
      </Helmet>

      <div className="container">
        {/* Breadcrumb */}
        <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span aria-hidden="true">/</span>
          <Link to="/shop">{t('nav.shop')}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="pdp-breadcrumb__current">
            {product.name}
          </span>
        </nav>

        {/* Split Editorial Layout */}
        <div className="product-detail">
          {/* Interactive 3D & Macro Loupe Gallery */}
          <div className="product-gallery">
            {activeImage ? (
              <ClothTiltStage
                src={activeImage}
                alt={product.name}
                width={800}
                height={1000}
                aspectRatio="4 / 5"
                objectPosition={selectedImage === 0 ? 'center center' : 'center 15%'}
                priority
                imageFilter={activeColorPreview.filter}
                tintOverlay={activeColorPreview.overlay}
                tintOpacity={activeColorPreview.overlayOpacity}
                colorLabel={selectedColor || undefined}
                onModeChange={(nextMode) => {
                  if (nextMode === 'loupe' && selectedImage !== 0) {
                    setSelectedImage(0);
                  }
                }}
                onZoom={() => setIsLightboxOpen(true)}
                zoomButtonRef={zoomTriggerRef}
              >
                {product.is_featured && (
                  <span className="liquid-glass-dark pdp-badge pdp-badge--featured">
                    {t('product.featured')}
                  </span>
                )}
              </ClothTiltStage>
            ) : (
              <div className="main-image">
                <div
                  className="main-image-placeholder"
                  role="img"
                  aria-label={product.name}
                >
                  <Icon name="imageOff" size={32} />
                  <span>{t('product.noImage')}</span>
                </div>
              </div>
            )}

            {product.images.length > 1 && (
              <div className="image-thumbnails">
                {product.images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    aria-current={selectedImage === index ? 'true' : undefined}
                    className={`thumbnail${selectedImage === index ? ' active' : ''}`}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      width={80}
                      height={100}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Info Panel */}
          <div className="product-info">
            <div className="product-header">
              <p className="product-category">
                {[product.category, product.pattern].filter(Boolean).join(' · ')}
              </p>
              <h1>{product.name}</h1>
            </div>

            <div className="product-price">
              <span className="price-value">{formatCurrency(product.price_idr)}</span>
              <span className="price-note">{t('product.shippingNote')}</span>
            </div>

            {product.description && (
              <div className="product-description">
                <p>{product.description}</p>
              </div>
            )}

            {/* Size Selector */}
            {sizes.length > 0 && (
              <div className="product-option">
                <div className="option-label-row">
                  <span id="pdp-size-label" className="option-label">
                    {t('product.size')}: <strong>{selectedSize}</strong>
                  </span>
                  <button
                    type="button"
                    className="size-guide-trigger"
                    onClick={() => setIsSizeGuideOpen(true)}
                  >
                    Panduan Ukuran
                  </button>
                </div>
                <div className="option-buttons" role="group" aria-labelledby="pdp-size-label">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={selectedSize === size}
                      className={`option-btn${selectedSize === size ? ' active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selector with Visual Preview Tiles */}
            {colors.length > 0 && (
              <div className="product-option">
                <span id="pdp-color-label" className="option-label">
                  {t('product.color')}: <strong>{selectedColor}</strong>
                  {activeColorPreview.toneLabel ? (
                    <span className="option-tone-note"> · {activeColorPreview.toneLabel}</span>
                  ) : null}
                </span>
                <div className="option-buttons option-buttons--colors" role="group" aria-labelledby="pdp-color-label">
                  {colors.map((color) => {
                    const preview = getColorPreview(color);
                    const isSelected = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        aria-pressed={isSelected}
                        className={`option-btn option-btn--color${isSelected ? ' active' : ''}`}
                        onClick={() => {
                          setSelectedColor(color);
                          if (selectedImage !== 0 && product.images.length > 0) {
                            setSelectedImage(0);
                          }
                        }}
                      >
                        {hasImages ? (
                          <span className="option-color-thumb" aria-hidden="true">
                            <img
                              src={product.images[0]}
                              alt=""
                              width={40}
                              height={48}
                              style={{ filter: preview.filter }}
                            />
                            <span
                              className="option-color-thumb__tint"
                              style={{
                                backgroundColor: preview.overlay,
                                opacity: preview.overlayOpacity,
                              }}
                            />
                          </span>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="option-swatch"
                            style={{
                              background: `linear-gradient(135deg, ${preview.swatch} 55%, ${preview.accent} 55%)`,
                            }}
                          />
                        )}
                        <span className="option-color-meta">
                          <span className="option-color-name">{color}</span>
                          <span className="option-color-tone">
                            <span
                              aria-hidden="true"
                              className="option-swatch-mini"
                              style={{
                                background: `linear-gradient(135deg, ${preview.swatch} 55%, ${preview.accent} 55%)`,
                              }}
                            />
                            {preview.toneLabel}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="product-option">
              <span id="pdp-qty-label" className="option-label">
                {t('product.quantity')}
              </span>
              <div className="quantity-row">
                <div className="quantity-selector" role="group" aria-labelledby="pdp-qty-label">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={!isAvailable || quantity <= 1}
                    className="quantity-btn"
                    aria-label={t('cart.decreaseQuantity')}
                  >
                    <Icon name="minus" size={16} />
                  </button>
                  <span className="quantity-value">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(1)}
                    disabled={!isAvailable || quantity >= stockAvailable}
                    className="quantity-btn"
                    aria-label={t('cart.increaseQuantity')}
                  >
                    <Icon name="plus" size={16} />
                  </button>
                </div>

                <span className={`stock-info${isAvailable ? '' : ' stock-info-empty'}`}>
                  {isAvailable
                    ? t('product.stockAvailable', { stock: stockAvailable })
                    : t('product.outOfStockMessage')}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="product-actions">
              <Button
                variant="primary"
                size="large"
                fullWidth
                onClick={handleAddToCart}
                disabled={!isAvailable}
              >
                {isAvailable ? t('product.addToCart') : t('product.outOfStock')}
              </Button>

              <button
                type="button"
                className={`wishlist-action-btn${inWishlist ? ' in-wishlist' : ''}`}
                onClick={handleWishlistToggle}
                aria-pressed={inWishlist}
                aria-label={inWishlist ? t('product.removeFromWishlist') : t('product.addToWishlist')}
              >
                <Icon name="heart" size={20} weight={inWishlist ? 'fill' : 'regular'} />
                <span>{inWishlist ? t('wishlist.saved') : t('wishlist.save')}</span>
              </button>
            </div>

            {/* Craft Provenance Passport */}
            <CraftProvenanceCard product={product} />

            {/* Editorial Accordions */}
            <div className="pdp-accordions">
              {product.heritage && (
                <details className="pdp-accordion" open>
                  <summary className="pdp-accordion__summary">
                    <span>{t('product.heritageAndMeaning')}</span>
                    <Icon name="caretDown" size={16} className="pdp-accordion__caret" />
                  </summary>
                  <div className="pdp-accordion__body">
                    <p>{product.heritage}</p>
                  </div>
                </details>
              )}

              {product.details && (
                <details className="pdp-accordion">
                  <summary className="pdp-accordion__summary">
                    <span>{t('product.craftsmanshipDetails')}</span>
                    <Icon name="caretDown" size={16} className="pdp-accordion__caret" />
                  </summary>
                  <div className="pdp-accordion__body">
                    <p>{product.details}</p>
                  </div>
                </details>
              )}

              {product.pattern && (
                <details className="pdp-accordion">
                  <summary className="pdp-accordion__summary">
                    <span>{t('product.pattern')}</span>
                    <Icon name="caretDown" size={16} className="pdp-accordion__caret" />
                  </summary>
                  <div className="pdp-accordion__body">
                    <p>{product.pattern}</p>
                  </div>
                </details>
              )}

              <details className="pdp-accordion">
                <summary className="pdp-accordion__summary">
                  <span>{t('product.careInstructions')}</span>
                  <Icon name="caretDown" size={16} className="pdp-accordion__caret" />
                </summary>
                <div className="pdp-accordion__body">
                  <p>{t('product.careBody')}</p>
                </div>
              </details>
            </div>

            {/* Monochrome Atelier Share */}
            <div className="social-share">
              <p className="social-share__label">{t('product.shareProduct')}</p>
              <div className="share-buttons">
                <button
                  type="button"
                  onClick={() => handleShare('copy')}
                  className="share-btn"
                  aria-label={t('product.copyLink')}
                >
                  <Icon name="copy" size={17} />
                  <span>{t('product.copyLink')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('whatsapp')}
                  className="share-btn"
                  aria-label={t('product.shareOnWhatsApp')}
                >
                  <Icon name="share" size={17} />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('facebook')}
                  className="share-btn"
                  aria-label={t('product.shareOnFacebook')}
                >
                  <span>Facebook</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('twitter')}
                  className="share-btn"
                  aria-label={t('product.shareOnX')}
                >
                  <span>X</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Reviews Placeholder (no fabricated reviews per R-18) */}
        <section className="reviews-section" aria-labelledby="reviews-heading">
          <div className="reviews-header">
            <h2 id="reviews-heading">{t('product.customerReviews')}</h2>
          </div>
          <p className="no-reviews">{t('product.noReviews')}</p>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="related-products" aria-labelledby="related-heading">
            <h2 id="related-heading">{t('product.youMayAlsoLike')}</h2>
            <ProductGrid
              products={relatedProducts}
              onAddToCart={handleAddRelatedToCart}
              onQuickView={handleRelatedProductClick}
            />
          </section>
        )}

        {/* Recently Viewed */}
        {recentItems.length > 0 && (
          <section className="related-products" aria-labelledby="recent-heading">
            <h2 id="recent-heading">{t('product.recentlyViewed')}</h2>
            <ProductGrid
              products={recentItems}
              onAddToCart={handleAddRelatedToCart}
              onQuickView={handleRelatedProductClick}
            />
          </section>
        )}
      </div>

      {/* Image Lightbox */}
      {isLightboxOpen && activeImage && (
        <div
          className="pdp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsLightboxOpen(false);
            }
          }}
        >
          <button
            ref={lightboxCloseRef}
            type="button"
            className="pdp-lightbox__close liquid-glass-dark"
            onClick={() => setIsLightboxOpen(false)}
            aria-label={t('common.close')}
          >
            <Icon name="close" size={24} />
          </button>

          {product.images.length > 1 && (
            <button
              type="button"
              className="pdp-lightbox__nav pdp-lightbox__nav--prev liquid-glass-dark"
              onClick={() =>
                setSelectedImage((prev) => (prev - 1 + product.images.length) % product.images.length)
              }
              aria-label={t('product.prevImage')}
            >
              <Icon name="caretLeft" size={24} />
            </button>
          )}

          <img
            src={activeImage}
            alt={product.name}
            className="pdp-lightbox__img"
            style={{
              filter: activeColorPreview.filter !== 'none' ? activeColorPreview.filter : undefined,
            }}
          />

          {product.images.length > 1 && (
            <button
              type="button"
              className="pdp-lightbox__nav pdp-lightbox__nav--next liquid-glass-dark"
              onClick={() => setSelectedImage((prev) => (prev + 1) % product.images.length)}
              aria-label={t('product.nextImage')}
            >
              <Icon name="caretRight" size={24} />
            </button>
          )}
        </div>
      )}

      {/* Mobile Sticky Quick Add Bar */}
      <div className="pdp-sticky-bar liquid-glass-light" aria-label="Aksi cepat produk">
        <div className="pdp-sticky-bar__meta">
          <strong className="tabular-nums">{formatCurrency(product.price_idr)}</strong>
          <span>
            {[selectedSize, selectedColor].filter(Boolean).join(' · ')}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!isAvailable}
          aria-label={isAvailable ? 'Tambah cepat ke keranjang' : 'Varian habis'}
          className="pdp-sticky-bar__btn"
        >
          {isAvailable ? 'Beli Cepat' : 'Habis'}
        </button>
      </div>

      <SizeGuideModal
        open={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
      />
    </div>
  );
};

export default ProductDetail;
