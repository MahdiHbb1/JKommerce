import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Checkbox } from '../ui/Input';
import { useTranslation } from '../../hooks/useTranslation';
import Icon from '../ui/Icon';

/**
 * ProductFilter Component
 * Editorial filter sidebar with category, pattern, and price range controls.
 */

const ProductFilter = ({ filters, onFilterChange, onClearFilters, productStats }) => {
  const { t } = useTranslation();
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    patterns: true,
    priceRange: true,
  });

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleCategoryChange = (category) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter((c) => c !== category)
      : [...filters.categories, category];

    onFilterChange({ ...filters, categories: newCategories });
  };

  const handlePatternChange = (pattern) => {
    const newPatterns = filters.patterns.includes(pattern)
      ? filters.patterns.filter((p) => p !== pattern)
      : [...filters.patterns, pattern];

    onFilterChange({ ...filters, patterns: newPatterns });
  };

  const handlePriceChange = (type, value) => {
    const parsed = value === '' ? null : Number.parseInt(value, 10);
    onFilterChange({
      ...filters,
      priceRange: {
        ...filters.priceRange,
        [type]: Number.isNaN(parsed) ? null : parsed,
      },
    });
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);

  const categories = [
    { value: 'Batik Tulis', label: 'Batik Tulis', count: productStats?.categoryCount?.['Batik Tulis'] || 0 },
    { value: 'Batik Cap', label: 'Batik Cap', count: productStats?.categoryCount?.['Batik Cap'] || 0 },
    { value: 'Batik Printing', label: 'Batik Printing', count: productStats?.categoryCount?.['Batik Printing'] || 0 },
  ];

  const patterns = [
    { value: 'Parang', label: 'Parang', count: productStats?.patternCount?.['Parang'] || 0 },
    { value: 'Kawung', label: 'Kawung', count: productStats?.patternCount?.['Kawung'] || 0 },
    { value: 'Mega Mendung', label: 'Mega Mendung', count: productStats?.patternCount?.['Mega Mendung'] || 0 },
    { value: 'Sekar Jagad', label: 'Sekar Jagad', count: productStats?.patternCount?.['Sekar Jagad'] || 0 },
    { value: 'Truntum', label: 'Truntum', count: productStats?.patternCount?.['Truntum'] || 0 },
    { value: 'Sidomukti', label: 'Sidomukti', count: productStats?.patternCount?.['Sidomukti'] || 0 },
    { value: 'Sogan', label: 'Sogan', count: productStats?.patternCount?.['Sogan'] || 0 },
    { value: 'Lereng', label: 'Lereng', count: productStats?.patternCount?.['Lereng'] || 0 },
  ];

  const pricePresets = [
    { label: '< Rp 750rb', min: null, max: 750000 },
    { label: 'Rp 750rb - 1,5jt', min: 750000, max: 1500000 },
    { label: 'Rp 1,5jt - 3,5jt', min: 1500000, max: 3500000 },
    { label: '> Rp 3,5jt', min: 3500000, max: null },
  ];

  const handlePricePreset = (preset) => {
    const isSame =
      filters.priceRange.min === preset.min && filters.priceRange.max === preset.max;
    onFilterChange({
      ...filters,
      priceRange: isSame ? { min: null, max: null } : { min: preset.min, max: preset.max },
    });
  };

  const minPrice = filters.priceRange.min;
  const maxPrice = filters.priceRange.max;
  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.patterns.length > 0 ||
    minPrice != null ||
    maxPrice != null;

  const priceRangeLabel =
    minPrice == null && maxPrice == null
      ? t('filter.allPrices')
      : `${minPrice == null ? t('filter.noLimit') : formatPrice(minPrice)} - ${
          maxPrice == null ? t('filter.noLimit') : formatPrice(maxPrice)
        }`;

  return (
    <div className="rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-5 lg:sticky lg:top-24">
      <div className="mb-5 flex items-center justify-between gap-2 border-b border-[var(--color-line)] pb-4">
        <h2 className="font-serif text-lg font-semibold text-[var(--color-brown-ink)]">
          {t('filter.filters')}
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-[36px] text-xs font-semibold text-[var(--color-gold-deep)] underline underline-offset-4 transition-colors duration-150 hover:text-[var(--color-brown-ink)]"
          >
            {t('filter.clearAll')}
          </button>
        )}
      </div>

      <div className="space-y-5">
        {/* Categories */}
        <div className="border-b border-[var(--color-line)] pb-5">
          <button
            type="button"
            onClick={() => toggleSection('categories')}
            aria-expanded={expandedSections.categories}
            className="flex min-h-[44px] w-full items-center justify-between text-left text-sm font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:text-[var(--color-gold-deep)]"
          >
            <span>{t('filter.category')}</span>
            <Icon
              name="caretDown"
              size={16}
              className={`transition-transform duration-200 ease-[var(--ease-out)] ${
                expandedSections.categories ? 'rotate-180' : ''
              }`}
            />
          </button>

          {expandedSections.categories && (
            <div className="mt-2 space-y-2.5">
              {categories.map((category) => (
                <Checkbox
                  key={category.value}
                  name={`category-${category.value}`}
                  label={
                    <span className="flex w-full items-center justify-between gap-3">
                      <span>{category.label}</span>
                      <span className="text-xs tabular-nums text-[var(--color-ink-faint)]">
                        ({category.count})
                      </span>
                    </span>
                  }
                  checked={filters.categories.includes(category.value)}
                  onChange={() => handleCategoryChange(category.value)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Patterns */}
        <div className="border-b border-[var(--color-line)] pb-5">
          <button
            type="button"
            onClick={() => toggleSection('patterns')}
            aria-expanded={expandedSections.patterns}
            className="flex min-h-[44px] w-full items-center justify-between text-left text-sm font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:text-[var(--color-gold-deep)]"
          >
            <span>{t('filter.pattern')}</span>
            <Icon
              name="caretDown"
              size={16}
              className={`transition-transform duration-200 ease-[var(--ease-out)] ${
                expandedSections.patterns ? 'rotate-180' : ''
              }`}
            />
          </button>

          {expandedSections.patterns && (
            <div className="mt-2 space-y-2.5">
              {patterns.map((pattern) => (
                <Checkbox
                  key={pattern.value}
                  name={`pattern-${pattern.value}`}
                  label={
                    <span className="flex w-full items-center justify-between gap-3">
                      <span>{pattern.label}</span>
                      <span className="text-xs tabular-nums text-[var(--color-ink-faint)]">
                        ({pattern.count})
                      </span>
                    </span>
                  }
                  checked={filters.patterns.includes(pattern.value)}
                  onChange={() => handlePatternChange(pattern.value)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Price Range */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('priceRange')}
            aria-expanded={expandedSections.priceRange}
            className="flex min-h-[44px] w-full items-center justify-between text-left text-sm font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:text-[var(--color-gold-deep)]"
          >
            <span>{t('filter.priceRange')}</span>
            <Icon
              name="caretDown"
              size={16}
              className={`transition-transform duration-200 ease-[var(--ease-out)] ${
                expandedSections.priceRange ? 'rotate-180' : ''
              }`}
            />
          </button>

          {expandedSections.priceRange && (
            <div className="mt-3 space-y-3.5">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('filter.priceRange')}>
                {pricePresets.map((preset) => {
                  const isActive =
                    filters.priceRange.min === preset.min &&
                    filters.priceRange.max === preset.max;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handlePricePreset(preset)}
                      className={`min-h-[36px] rounded-[var(--radius-xs)] border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors duration-150 ${
                        isActive
                          ? 'border-[var(--color-brown-ink)] bg-[var(--color-brown-ink)] text-[var(--color-paper)]'
                          : 'border-[var(--color-line-strong)] bg-[var(--color-paper)] text-[var(--color-ink-soft)] hover:border-[var(--color-gold-deep)] hover:text-[var(--color-brown-ink)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="filter-price-min"
                  className="mb-1.5 block text-xs font-medium text-[var(--color-ink-soft)]"
                >
                  {t('filter.minPrice')}
                </label>
                <input
                  type="number"
                  id="filter-price-min"
                  name="price-min"
                  min="0"
                  step="100000"
                  value={filters.priceRange.min ?? ''}
                  onChange={(e) => handlePriceChange('min', e.target.value)}
                  className="min-h-[44px] w-full rounded-[var(--radius-xs)] border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm tabular-nums text-[var(--color-ink)] focus:border-[var(--color-gold-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold-deep)]/20"
                  placeholder="Rp 0"
                  autoComplete="off"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-price-max"
                  className="mb-1.5 block text-xs font-medium text-[var(--color-ink-soft)]"
                >
                  {t('filter.maxPrice')}
                </label>
                <input
                  type="number"
                  id="filter-price-max"
                  name="price-max"
                  min="0"
                  step="100000"
                  value={filters.priceRange.max ?? ''}
                  onChange={(e) => handlePriceChange('max', e.target.value)}
                  className="min-h-[44px] w-full rounded-[var(--radius-xs)] border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm tabular-nums text-[var(--color-ink)] focus:border-[var(--color-gold-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold-deep)]/20"
                  placeholder="Rp 10.000.000"
                  autoComplete="off"
                />
              </div>

              <p className="pt-1 text-center text-xs tabular-nums text-[var(--color-ink-soft)]">
                {priceRangeLabel}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

ProductFilter.propTypes = {
  filters: PropTypes.shape({
    categories: PropTypes.arrayOf(PropTypes.string).isRequired,
    patterns: PropTypes.arrayOf(PropTypes.string).isRequired,
    priceRange: PropTypes.shape({
      min: PropTypes.number,
      max: PropTypes.number,
    }).isRequired,
  }).isRequired,
  onFilterChange: PropTypes.func.isRequired,
  onClearFilters: PropTypes.func.isRequired,
  productStats: PropTypes.shape({
    categoryCount: PropTypes.object,
    patternCount: PropTypes.object,
  }),
};

export default ProductFilter;
