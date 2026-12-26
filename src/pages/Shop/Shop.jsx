import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../hooks/useTranslation';
import ProductGrid from '../../components/ProductGrid/ProductGrid';
import QuickView from '../../components/QuickView/QuickView';
import ProductFilter from '../../components/ProductFilter/ProductFilter';
import Pagination from '../../components/Pagination/Pagination';
import { ProductGridSkeleton } from '../../components/Skeleton/Skeleton';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import PageMeta from '../../components/Seo/PageMeta';
import { fetchProducts } from '../../lib/db/catalog';
import { toCardProduct } from '../../lib/db/presenters';
import './Shop.css';

const EMPTY_FILTERS = {
  categories: [],
  patterns: [],
  priceRange: { min: null, max: null },
};

const QUICK_CATEGORIES = [
  { value: '', labelKey: 'filter.allCategories' },
  { value: 'Batik Tulis', labelKey: 'home.batikTulis' },
  { value: 'Batik Cap', labelKey: 'home.batikCap' },
  { value: 'Batik Printing', labelKey: 'home.batikPrinting' },
];

const Shop = () => {
  const { addToCart } = useCart();
  const { success } = useToast();
  const { t, formatCurrency } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || '';
  const patternParam = searchParams.get('pattern') || '';
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState('featured');
  const [gridDensity, setGridDensity] = useState('gallery');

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

  // Apply category query param from Home/Header/Footer links.
  useEffect(() => {
    if (!categoryParam) return;
    setFilters((prev) =>
      prev.categories.includes(categoryParam)
        ? prev
        : { ...prev, categories: [...prev.categories, categoryParam] },
    );
  }, [categoryParam]);

  // Apply pattern query param from Home's interactive Motif Archive.
  useEffect(() => {
    if (!patternParam) return;
    setFilters((prev) =>
      prev.patterns.includes(patternParam)
        ? prev
        : { ...prev, patterns: [...prev.patterns, patternParam] },
    );
  }, [patternParam]);

  const productStats = useMemo(() => {
    const categoryCount = {};
    const patternCount = {};
    for (const product of products) {
      if (product.category) {
        categoryCount[product.category] = (categoryCount[product.category] || 0) + 1;
      }
      if (product.pattern) {
        patternCount[product.pattern] = (patternCount[product.pattern] || 0) + 1;
      }
    }
    return { categoryCount, patternCount };
  }, [products]);

  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          (product.pattern || '').toLowerCase().includes(query) ||
          (product.description || '').toLowerCase().includes(query),
      );
    }

    if (filters.categories.length > 0) {
      filtered = filtered.filter((product) =>
        filters.categories.includes(product.category),
      );
    }

    if (filters.patterns.length > 0) {
      filtered = filtered.filter((product) =>
        filters.patterns.includes(product.pattern),
      );
    }

    if (filters.priceRange.min !== null && filters.priceRange.min !== '') {
      filtered = filtered.filter(
        (product) => product.price >= Number(filters.priceRange.min),
      );
    }
    if (filters.priceRange.max !== null && filters.priceRange.max !== '') {
      filtered = filtered.filter(
        (product) => product.price <= Number(filters.priceRange.max),
      );
    }

    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        break;
      case 'featured':
      default:
        filtered.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          if (a.bestseller && !b.bestseller) return -1;
          if (!a.bestseller && b.bestseller) return 1;
          return 0;
        });
        break;
    }

    return filtered;
  }, [products, filters, sortBy, searchQuery]);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy, searchQuery, itemsPerPage]);

  useEffect(() => {
    if (searchQuery) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [searchQuery]);

  const activeCategoryTab =
    filters.categories.length === 1 ? filters.categories[0] : filters.categories.length === 0 ? '' : null;

  const handleQuickCategory = (value) => {
    setFilters((prev) => ({
      ...prev,
      categories: value ? [value] : [],
    }));
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set('category', value);
    } else {
      nextParams.delete('category');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleClearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSortBy('featured');
    if (categoryParam || patternParam || searchQuery) {
      setSearchParams({}, { replace: true });
    }
  };

  const activeChips = useMemo(() => {
    const chips = [];
    if (searchQuery.trim()) {
      chips.push({
        key: `search-${searchQuery}`,
        label: `"${searchQuery}"`,
        onRemove: () => {
          const next = new URLSearchParams(searchParams);
          next.delete('search');
          setSearchParams(next, { replace: true });
        },
      });
    }
    filters.categories.forEach((cat) => {
      chips.push({
        key: `cat-${cat}`,
        label: cat,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            categories: prev.categories.filter((c) => c !== cat),
          })),
      });
    });
    filters.patterns.forEach((pat) => {
      chips.push({
        key: `pat-${pat}`,
        label: pat,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            patterns: prev.patterns.filter((p) => p !== pat),
          })),
      });
    });
    if (filters.priceRange.min != null) {
      chips.push({
        key: 'price-min',
        label: `>= ${formatCurrency(filters.priceRange.min)}`,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            priceRange: { ...prev.priceRange, min: null },
          })),
      });
    }
    if (filters.priceRange.max != null) {
      chips.push({
        key: 'price-max',
        label: `<= ${formatCurrency(filters.priceRange.max)}`,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            priceRange: { ...prev.priceRange, max: null },
          })),
      });
    }
    return chips;
  }, [filters, searchQuery, searchParams, setSearchParams, formatCurrency]);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    success(t('notifications.addedToCart', { name: product.name }));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCatalog = () => {
    if (isLoading) {
      return <ProductGridSkeleton count={itemsPerPage} />;
    }

    if (loadError) {
      return (
        <div role="alert" className="shop-state">
          <h2>{t('shop.loadError')}</h2>
          <p>{t('shop.loadErrorHint')}</p>
          <Button variant="primary" size="lg" onClick={loadProducts}>
            {t('common.retry')}
          </Button>
        </div>
      );
    }

    if (products.length === 0) {
      return (
        <div className="shop-state">
          <h2>{t('shop.emptyTitle')}</h2>
          <p>{t('shop.emptyBody')}</p>
        </div>
      );
    }

    if (paginatedProducts.length === 0) {
      return (
        <div className="shop-state">
          <span className="shop-state__icon">
            <Icon name="bagOpen" size={26} />
          </span>
          <h2>{t('search.noProducts')}</h2>
          <p>{t('search.tryAdjusting')}</p>
          <Button variant="primary" size="lg" onClick={handleClearFilters}>
            {t('filter.clearAll')}
          </Button>
        </div>
      );
    }

    return (
      <>
        <ProductGrid
          products={paginatedProducts}
          onAddToCart={handleAddToCart}
          onQuickView={setQuickViewProduct}
          density={gridDensity}
        />

        {totalPages > 1 && (
          <div className="mt-10">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              itemsPerPage={itemsPerPage}
              totalItems={filteredProducts.length}
              onPageChange={handlePageChange}
              onItemsPerPageChange={setItemsPerPage}
            />
          </div>
        )}
      </>
    );
  };

  return (
    <div className="shop-page">
      <PageMeta title={t('shop.title')} description={t('shop.description')} />

      <header className="shop-header">
        <div className="container-custom">
          <nav aria-label="Breadcrumb" className="shop-breadcrumb">
            <Link to="/">{t('nav.home')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t('nav.shop')}</span>
          </nav>

          <h1 className="shop-title">{t('shop.title')}</h1>

          {searchQuery ? (
            <div className="shop-search-summary">
              <p>
                {t('search.resultsFor')} &ldquo;
                <strong>{searchQuery}</strong>&rdquo;
              </p>
              <p className="shop-search-count">
                {filteredProducts.length > 0
                  ? t('search.found', { count: filteredProducts.length })
                  : t('search.noResults')}
              </p>
            </div>
          ) : (
            <p className="shop-subtitle">{t('shop.description')}</p>
          )}

          {/* Quick technique tabs */}
          <div className="shop-tabs" role="tablist" aria-label={t('filter.category')}>
            {QUICK_CATEGORIES.map((cat) => {
              const isSelected = activeCategoryTab === cat.value;
              return (
                <button
                  key={cat.value || 'all'}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleQuickCategory(cat.value)}
                  className={`shop-tab${isSelected ? ' is-active' : ''}`}
                >
                  {t(cat.labelKey)}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="container-custom shop-body">
        <div className="shop-layout">
          {/* Mobile filter toggle */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setIsMobileFiltersOpen((prev) => !prev)}
              aria-expanded={isMobileFiltersOpen}
              aria-controls="shop-filter-panel"
              className="shop-mobile-filter-btn"
            >
              <Icon name="filter" size={18} />
              <span>{t('filter.toggleFilters')}</span>
              {activeChips.length > 0 && (
                <span className="shop-mobile-filter-count">{activeChips.length}</span>
              )}
            </button>
          </div>

          {/* Keep ProductFilter mounted so desktop & test queries always see checkboxes */}
          <aside
            id="shop-filter-panel"
            className={`shop-sidebar ${isMobileFiltersOpen ? 'block' : 'hidden lg:block'}`}
          >
            <ProductFilter
              filters={filters}
              onFilterChange={setFilters}
              onClearFilters={handleClearFilters}
              productStats={productStats}
            />
          </aside>

          <div className="shop-main">
            {/* Toolbar */}
            <div className="shop-toolbar liquid-glass-light">
              <div className="text-sm tabular-nums text-[var(--color-ink-soft)]">
                {t('pagination.showing', {
                  shown: paginatedProducts.length,
                  total: filteredProducts.length,
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="shop-density" role="group" aria-label="Tampilan grid">
                  <button
                    type="button"
                    aria-pressed={gridDensity === 'gallery'}
                    onClick={() => setGridDensity('gallery')}
                    className={gridDensity === 'gallery' ? 'is-active' : ''}
                  >
                    Galeri
                  </button>
                  <button
                    type="button"
                    aria-pressed={gridDensity === 'editorial'}
                    onClick={() => setGridDensity('editorial')}
                    className={gridDensity === 'editorial' ? 'is-active' : ''}
                  >
                    Editorial
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor="sort"
                    className="text-sm font-medium text-[var(--color-ink-soft)]"
                  >
                    {t('sort.sortBy')}:
                  </label>
                  <select
                    id="sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="min-h-[44px] rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-paper-raised)] px-3.5 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-gold-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold-deep)]/20"
                  >
                    <option value="featured">{t('sort.featured')}</option>
                    <option value="newest">{t('sort.newest')}</option>
                    <option value="price-asc">{t('sort.priceLowHigh')}</option>
                    <option value="price-desc">{t('sort.priceHighLow')}</option>
                    <option value="name-asc">{t('sort.nameAZ')}</option>
                    <option value="name-desc">{t('sort.nameZA')}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active filter chips */}
            {activeChips.length > 0 && (
              <div className="shop-chips" aria-label={t('filter.activeFilters')}>
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="shop-chip"
                    aria-label={t('filter.removeFilter', { label: chip.label })}
                  >
                    <span>{chip.label}</span>
                    <Icon name="close" size={14} />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="shop-chip-clear"
                >
                  {t('filter.clearAll')}
                </button>
              </div>
            )}

            {renderCatalog()}
          </div>
        </div>
      </div>

      {quickViewProduct && (
        <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}
    </div>
  );
};

export default Shop;
