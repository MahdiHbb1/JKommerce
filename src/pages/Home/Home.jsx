import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../hooks/useTranslation';
import Hero3DShowcase from '../../components/Hero3D/Hero3DShowcase';
import ClothTiltStage from '../../components/ClothStage/ClothTiltStage';
import ProductGrid from '../../components/ProductGrid/ProductGrid';
import QuickView from '../../components/QuickView/QuickView';
import PageMeta from '../../components/Seo/PageMeta';
import { ProductGridSkeleton } from '../../components/Skeleton/Skeleton';
import { fetchProducts } from '../../lib/db/catalog';
import { toCardProduct } from '../../lib/db/presenters';
import parangImg from '../../assets/images/studio-parang-tulis.jpg';
import kawungImg from '../../assets/images/studio-kawung-sogan.jpg';
import megaMendungImg from '../../assets/images/studio-mega-mendung-silk.jpg';
import sekarJagadImg from '../../assets/images/studio-sekar-jagad.jpg';
import kontemporerImg from '../../assets/images/studio-blazer-lereng-noir.jpg';
import outerKimonoImg from '../../assets/images/studio-outer-kimono-sogan.jpg';
import soganImg from '../../assets/images/studio-truntum-sidomukti.jpg';
import lookCoupleImg from '../../assets/images/look-atelier-couple.jpg';
import lookMaleParangImg from '../../assets/images/look-male-parang.jpg';
import lookFemaleSekarImg from '../../assets/images/look-female-sekar-kebaya.jpg';
import './Home.css';

const INDEX_LINKS = [
  { label: 'Batik Tulis', to: '/shop?category=Batik Tulis' },
  { label: 'Batik Cap', to: '/shop?category=Batik Cap' },
  { label: 'Batik Printing', to: '/shop?category=Batik Printing' },
  { label: 'Parang', to: '/shop?pattern=Parang' },
  { label: 'Kawung', to: '/shop?pattern=Kawung' },
  { label: 'Mega Mendung', to: '/shop?pattern=Mega Mendung' },
  { label: 'Sekar Jagad', to: '/shop?pattern=Sekar Jagad' },
  { label: 'Sogan', to: '/shop?pattern=Sogan' },
];

const Home = () => {
  const { addToCart } = useCart();
  const { success } = useToast();
  const { t } = useTranslation();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [activeMotifKey, setActiveMotifKey] = useState('Parang');

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchProducts();
      setProducts(data.map(toCardProduct));
    } catch (error) {
      console.error('Gagal memuat katalog:', error);
      setLoadError(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const featuredProducts = useMemo(
    () => products.filter((product) => product.featured).slice(0, 4),
    [products],
  );

  const lookbookProducts = useMemo(() => {
    const look1 = products.find((p) => p.pattern === 'Sogan') || products[0] || null;
    const look2 = products.find((p) => p.pattern === 'Parang') || products[1] || null;
    const look3 =
      products.find(
        (p) =>
          p.category === 'Batik Tulis' &&
          p.id !== look1?.id &&
          p.id !== look2?.id,
      ) ||
      products[2] ||
      null;
    return { look1, look2, look3 };
  }, [products]);

  // Hydrate the 3D Hero Showcase with live featured cloths, seamlessly backed by local archival plates.
  const hero3dItems = useMemo(() => {
    const fallbackPlates = [
      {
        id: 'plate-sogan',
        title: t('filter.sogan'),
        subtitle: 'Arsip Jawa',
        image: soganImg,
        fallbackImage: soganImg,
        alt: t('home.motifSoganAlt'),
        to: '/shop?pattern=Sogan',
      },
      {
        id: 'plate-parang',
        title: t('home.parang'),
        subtitle: t('home.batikTulis'),
        image: parangImg,
        fallbackImage: parangImg,
        alt: t('home.categoryTulisAlt'),
        to: '/shop?pattern=Parang',
      },
      {
        id: 'plate-kawung',
        title: t('home.kawung'),
        subtitle: t('home.batikCap'),
        image: kawungImg,
        fallbackImage: kawungImg,
        alt: t('home.categoryCapAlt'),
        to: '/shop?pattern=Kawung',
      },
      {
        id: 'plate-mega-mendung',
        title: t('home.megaMendung'),
        subtitle: 'Pesisir Cirebon',
        image: megaMendungImg,
        fallbackImage: megaMendungImg,
        alt: t('home.motifMegaMendungAlt'),
        to: '/shop?pattern=Mega Mendung',
      },
      {
        id: 'plate-sekar-jagad',
        title: t('home.sekarJagad'),
        subtitle: t('home.batikCap'),
        image: sekarJagadImg,
        fallbackImage: sekarJagadImg,
        alt: t('home.motifSekarJagadAlt'),
        to: '/shop?pattern=Sekar Jagad',
      },
    ];

    const liveCandidates = products
      .filter((product) => product.images?.[0])
      .sort((a, b) => Number(b.featured) - Number(a.featured))
      .slice(0, 5);

    if (liveCandidates.length === 0) {
      return fallbackPlates;
    }

    return fallbackPlates.map((plate, index) => {
      const live = liveCandidates[index];
      if (!live) return plate;
      return {
        id: String(live.id),
        title: live.name,
        subtitle: [live.category, live.pattern].filter(Boolean).join(' · '),
        price: live.price,
        image: live.images[0],
        fallbackImage: plate.fallbackImage,
        alt: live.name,
        to: `/product/${live.slug || live.id}`,
      };
    });
  }, [products, t]);

  const categories = [
    {
      index: '01',
      to: '/shop?category=Batik Tulis',
      titleKey: 'home.batikTulis',
      bodyKey: 'home.categoryTulisBody',
      altKey: 'home.categoryTulisAlt',
      image: parangImg,
    },
    {
      index: '02',
      to: '/shop?category=Batik Cap',
      titleKey: 'home.batikCap',
      bodyKey: 'home.categoryCapBody',
      altKey: 'home.categoryCapAlt',
      image: outerKimonoImg,
    },
    {
      index: '03',
      to: '/shop?category=Batik Printing',
      titleKey: 'home.batikPrinting',
      bodyKey: 'home.categoryPrintingBody',
      altKey: 'home.categoryPrintingAlt',
      image: kontemporerImg,
    },
  ];

  const motifs = [
    {
      key: 'Parang',
      title: t('home.parang'),
      body: t('home.motifParangBody'),
      image: parangImg,
      alt: t('home.categoryTulisAlt'),
    },
    {
      key: 'Kawung',
      title: t('home.kawung'),
      body: t('home.motifKawungBody'),
      image: kawungImg,
      alt: t('home.categoryCapAlt'),
    },
    {
      key: 'Mega Mendung',
      title: t('home.megaMendung'),
      body: t('home.motifMegaMendungBody'),
      image: megaMendungImg,
      alt: t('home.motifMegaMendungAlt'),
    },
    {
      key: 'Sekar Jagad',
      title: t('home.sekarJagad'),
      body: t('home.motifSekarJagadBody'),
      image: sekarJagadImg,
      alt: t('home.motifSekarJagadAlt'),
    },
    {
      key: 'Sogan',
      title: t('filter.sogan'),
      body: t('home.motifSoganBody'),
      image: soganImg,
      alt: t('home.motifSoganAlt'),
    },
  ];

  const activeMotif = motifs.find((motif) => motif.key === activeMotifKey) || motifs[0];

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    success(t('notifications.addedToCart', { name: product.name }));
  };

  const renderCollection = (items) => {
    if (isLoading) {
      return <ProductGridSkeleton count={4} />;
    }

    if (loadError) {
      return (
        <div role="alert" className="home-products__state">
          <h3>{t('shop.loadError')}</h3>
          <p>{t('shop.loadErrorHint')}</p>
          <button
            type="button"
            onClick={loadProducts}
            className="home-button home-button--primary"
          >
            {t('common.retry')}
          </button>
        </div>
      );
    }

    if (!isLoading && !loadError && items.length === 0) {
      return (
        <div className="home-products__state">
          <h3>{t('home.collectionEmptyTitle')}</h3>
          <p>{t('home.collectionEmptyBody')}</p>
          <Link to="/shop" className="home-button home-button--primary">
            {t('home.collectionEmptyCta')}
          </Link>
        </div>
      );
    }

    return (
      <ProductGrid
        products={items}
        onAddToCart={handleAddToCart}
        onQuickView={setQuickViewProduct}
      />
    );
  };

  return (
    <div className="home-page">
      <PageMeta
        title={t('home.metaTitle')}
        description={t('home.metaDescription')}
      />

      {/* Chapter 1: Obsidian Noir 3D Hero Stage */}
      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="home-hero__glow" aria-hidden="true" />
        <div className="home-container home-hero__inner">
          <div className="home-hero__copy">
            <p className="home-hero__kicker">{t('home.heroKicker')}</p>
            <h1 id="home-hero-title" className="home-hero__title">
              {t('home.heroHeadingPre') ? `${t('home.heroHeadingPre')} ` : ''}
              <span className="atelier-display-italic home-hero__italic">
                {t('home.heroHeadingItalic')}
              </span>{' '}
              {t('home.heroHeadingPost')}
            </h1>
            <p className="home-hero__body">{t('home.heroBody')}</p>

            <div className="home-hero__actions">
              <Link to="/shop" className="atelier-btn-gold">
                {t('home.heroCta')}
              </Link>
              <Link to="/about" className="atelier-btn-glass liquid-glass-dark">
                {t('home.heroSecondaryCta')}
              </Link>
            </div>

            <dl className="home-hero__specs">
              <div>
                <dt>{t('home.heroSpecTechniqueLabel')}</dt>
                <dd>{t('home.heroSpecTechniqueValue')}</dd>
              </div>
              <div>
                <dt>{t('home.heroSpecStockLabel')}</dt>
                <dd>{t('home.heroSpecStockValue')}</dd>
              </div>
              <div>
                <dt>{t('home.heroSpecOrderLabel')}</dt>
                <dd>{t('home.heroSpecOrderValue')}</dd>
              </div>
            </dl>
          </div>

          <div className="home-hero__showcase">
            <Hero3DShowcase items={hero3dItems} />
          </div>
        </div>
      </section>

      {/* Chapter 2: Architectural Craft Index Strip */}
      <nav className="home-index" aria-label={t('home.indexLabel')}>
        <div className="home-container home-index__inner">
          {INDEX_LINKS.map((item) => (
            <Link key={item.to} to={item.to} className="home-index__link">
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Chapter 3: Selected Catalog Gallery */}
      <section className="home-products" id="koleksi" aria-labelledby="home-products-title">
        <div className="home-container">
          <header className="home-section-head home-section-head--split">
            <div>
              <p className="home-kicker">{t('home.productsKicker')}</p>
              <h2 id="home-products-title">{t('home.productsHeading')}</h2>
              <p className="home-section-head__body">{t('home.productsBody')}</p>
            </div>
            <Link to="/shop" className="home-text-link">
              {t('home.productsCta')}
            </Link>
          </header>

          {renderCollection(featuredProducts)}
        </div>
      </section>

      {/* Chapter 4: Full-Bleed Obsidian Lookbook Spread */}
      <section className="home-lookbook" aria-labelledby="home-lookbook-title">
        <div className="home-container">
          <header className="home-lookbook__head">
            <div>
              <p className="home-lookbook__kicker">{t('home.lookbookKicker')}</p>
              <h2 id="home-lookbook-title" className="home-lookbook__title">
                {t('home.lookbookHeadingPre')}{' '}
                <span className="atelier-display-italic">{t('home.lookbookHeadingItalic')}</span>
              </h2>
            </div>
            <p className="home-lookbook__body">{t('home.lookbookBody')}</p>
          </header>

          <div className="home-lookbook__grid">
            <div className="lookbook-slot">
              <Link to="/shop?pattern=Sogan" className="lookbook-card lookbook-card--lead">
                <img
                  src={lookCoupleImg}
                  alt={t('home.lookbookLook1Title')}
                  width={1400}
                  height={788}
                  loading="lazy"
                />
                <div className="lookbook-card__vignette" aria-hidden="true" />
                <div className="lookbook-card__caption liquid-glass-dark">
                  <span>{t('home.lookbookLook1Kicker')}</span>
                  <h3>{t('home.lookbookLook1Title')}</h3>
                  <p>{t('home.lookbookLook1Cta')}</p>
                </div>
              </Link>
              {lookbookProducts.look1 ? (
                <button
                  type="button"
                  className="lookbook-shop-btn liquid-glass-dark"
                  onClick={() => setQuickViewProduct(lookbookProducts.look1)}
                  aria-label={`Belanja Look Ini: ${lookbookProducts.look1.name}`}
                >
                  Belanja Look Ini
                </button>
              ) : null}
            </div>

            <div className="home-lookbook__stack">
              <div className="lookbook-slot">
                <Link to="/shop?pattern=Parang" className="lookbook-card lookbook-card--side">
                  <img
                    src={lookMaleParangImg}
                    alt={t('home.lookbookLook2Title')}
                    width={1050}
                    height={1400}
                    loading="lazy"
                  />
                  <div className="lookbook-card__vignette" aria-hidden="true" />
                  <div className="lookbook-card__caption liquid-glass-dark">
                    <span>{t('home.lookbookLook2Kicker')}</span>
                    <h3>{t('home.lookbookLook2Title')}</h3>
                    <p>{t('home.lookbookLook2Cta')}</p>
                  </div>
                </Link>
                {lookbookProducts.look2 ? (
                  <button
                    type="button"
                    className="lookbook-shop-btn liquid-glass-dark"
                    onClick={() => setQuickViewProduct(lookbookProducts.look2)}
                    aria-label={`Belanja Look Ini: ${lookbookProducts.look2.name}`}
                  >
                    Belanja Look Ini
                  </button>
                ) : null}
              </div>

              <div className="lookbook-slot">
                <Link to="/shop?category=Batik Tulis" className="lookbook-card lookbook-card--side">
                  <img
                    src={lookFemaleSekarImg}
                    alt={t('home.lookbookLook3Title')}
                    width={1050}
                    height={1400}
                    loading="lazy"
                  />
                  <div className="lookbook-card__vignette" aria-hidden="true" />
                  <div className="lookbook-card__caption liquid-glass-dark">
                    <span>{t('home.lookbookLook3Kicker')}</span>
                    <h3>{t('home.lookbookLook3Title')}</h3>
                    <p>{t('home.lookbookLook3Cta')}</p>
                  </div>
                </Link>
                {lookbookProducts.look3 ? (
                  <button
                    type="button"
                    className="lookbook-shop-btn liquid-glass-dark"
                    onClick={() => setQuickViewProduct(lookbookProducts.look3)}
                    aria-label={`Belanja Look Ini: ${lookbookProducts.look3.name}`}
                  >
                    Belanja Look Ini
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 5: Three Disciplines of Craft */}
      <section className="home-categories" aria-labelledby="home-categories-title">
        <div className="home-container">
          <header className="home-section-head">
            <div>
              <p className="home-kicker">{t('home.categoriesKicker')}</p>
              <h2 id="home-categories-title">{t('home.categoriesHeading')}</h2>
            </div>
            <p className="home-section-head__body">{t('home.categoriesBody')}</p>
          </header>

          <div className="home-category-grid">
            {categories.map((category) => (
              <Link key={category.to} to={category.to} className="home-category">
                <div className="home-category__media">
                  <img
                    src={category.image}
                    alt={t(category.altKey)}
                    width={640}
                    height={800}
                    loading="lazy"
                  />
                </div>
                <div className="home-category__body">
                  <span className="home-category__index" aria-hidden="true">
                    {category.index}
                  </span>
                  <h3>{t(category.titleKey)}</h3>
                  <p>{t(category.bodyKey)}</p>
                  <span className="home-category__cue">
                    {t('home.viewCollection')}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 6: Interactive 3D & Macro Loupe Motif Archive */}
      <section className="home-motifs" aria-labelledby="home-motifs-title">
        <div className="home-container">
          <header className="home-section-head">
            <div>
              <p className="home-kicker">{t('home.motifKicker')}</p>
              <h2 id="home-motifs-title">{t('home.motifHeading')}</h2>
            </div>
            <p className="home-section-head__body">{t('home.motifBody')}</p>
          </header>

          <div className="home-motif-layout">
            <div className="home-motif-feature">
              <ClothTiltStage
                key={activeMotif.key}
                src={activeMotif.image}
                alt={activeMotif.alt}
                width={800}
                height={600}
                aspectRatio="4 / 3"
              />
              <div className="home-motif-feature__caption">
                <div>
                  <span className="home-motif-feature__name">{activeMotif.title}</span>
                  <p>{activeMotif.body}</p>
                </div>
                <Link
                  to={`/shop?pattern=${encodeURIComponent(activeMotif.key)}`}
                  className="home-text-link home-motif-feature__link"
                >
                  {t('home.motifViewPattern', { name: activeMotif.title })}
                </Link>
              </div>
            </div>

            <div className="home-motif-panel" role="group" aria-label={t('home.motifSelectHint')}>
              {motifs.map((motif, index) => {
                const isActive = motif.key === activeMotif.key;
                return (
                  <button
                    key={motif.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveMotifKey(motif.key)}
                    className={`home-motif-tab${isActive ? ' is-active' : ''}`}
                  >
                    <span className="home-motif-tab__index" aria-hidden="true">
                      0{index + 1}
                    </span>
                    <span className="home-motif-tab__content">
                      <span className="home-motif-tab__title">{motif.title}</span>
                      <span className="home-motif-tab__body">{motif.body}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 7: Atelier Manifesto & Buyer Care Triad */}
      <section className="home-manifesto" aria-labelledby="home-story-title">
        <div className="home-container">
          <div className="home-manifesto__top">
            <div>
              <p className="home-kicker">{t('home.storyKicker')}</p>
              <h2 id="home-story-title" className="home-manifesto__heading">
                {t('home.storyHeading')}
              </h2>
            </div>
            <div className="home-manifesto__copy">
              <p>{t('home.storyBody')}</p>
              <Link to="/about" className="home-text-link">
                {t('home.storyCta')}
              </Link>
            </div>
          </div>

          <div className="home-guide-grid">
            <article className="home-guide-item">
              <span className="home-guide-item__index" aria-hidden="true">01</span>
              <h3>{t('home.guideChooseTitle')}</h3>
              <p>{t('home.guideChooseBody')}</p>
            </article>
            <article className="home-guide-item">
              <span className="home-guide-item__index" aria-hidden="true">02</span>
              <h3>{t('home.guideCareTitle')}</h3>
              <p>{t('home.guideCareBody')}</p>
            </article>
            <article className="home-guide-item">
              <span className="home-guide-item__index" aria-hidden="true">03</span>
              <h3>{t('home.guideTrackTitle')}</h3>
              <p>{t('home.guideTrackBody')}</p>
              <Link to="/order-lookup" className="home-text-link">
                {t('home.guideTrackCta')}
              </Link>
            </article>
          </div>
        </div>
      </section>

      {quickViewProduct && (
        <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}
    </div>
  );
};

export default Home;
