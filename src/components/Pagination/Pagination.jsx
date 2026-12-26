import React from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from '../../hooks/useTranslation';
import Icon from '../ui/Icon';

/**
 * Editorial Pagination Component
 * 44x44px hit areas, tabular-nums page indices, warm paper palette.
 */

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  totalItems,
  onItemsPerPageChange,
}) => {
  const { t } = useTranslation();

  if (totalPages <= 1) {
    return null;
  }

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 7;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else if (currentPage <= 3) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - 4; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      pages.push('...');
      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const navBtnClass =
    'inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-paper-raised)] text-[var(--color-brown-ink)] transition-colors duration-150 hover:border-[var(--color-brown-ink)] hover:bg-[var(--color-paper-deep)] disabled:opacity-40';

  return (
    <nav
      aria-label={t('pagination.page')}
      className="flex flex-col items-center justify-between gap-4 border-t border-[var(--color-line)] pt-6 sm:flex-row"
    >
      <div className="text-sm tabular-nums text-[var(--color-ink-soft)]">
        {t('pagination.showing', { shown: `${startItem}-${endItem}`, total: totalItems })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={navBtnClass}
          aria-label={t('pagination.previous')}
        >
          <Icon name="caretLeft" size={18} />
        </button>

        {pageNumbers.map((page, index) => {
          if (page === '...') {
            return (
              <span
                key={`ellipsis-${index}`}
                className="px-2 text-sm text-[var(--color-ink-faint)]"
                aria-hidden="true"
              >
                ...
              </span>
            );
          }

          const isCurrent = currentPage === page;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`min-h-[44px] min-w-[44px] rounded-[var(--radius-sm)] border px-3 text-sm font-medium tabular-nums transition-colors duration-150 ${
                isCurrent
                  ? 'border-[var(--color-brown-ink)] bg-[var(--color-brown-ink)] text-[var(--color-paper)]'
                  : 'border-[var(--color-line-strong)] bg-[var(--color-paper-raised)] text-[var(--color-ink)] hover:border-[var(--color-brown-ink)] hover:bg-[var(--color-paper-deep)]'
              }`}
              aria-label={`${t('pagination.page')} ${page}`}
              aria-current={isCurrent ? 'page' : undefined}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={navBtnClass}
          aria-label={t('pagination.next')}
        >
          <Icon name="caretRight" size={18} />
        </button>
      </div>

      {onItemsPerPageChange && (
        <div className="flex items-center gap-2">
          <label htmlFor="items-per-page" className="text-sm text-[var(--color-ink-soft)]">
            {t('pagination.perPage')}:
          </label>
          <select
            id="items-per-page"
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(parseInt(e.target.value, 10))}
            className="min-h-[44px] rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-paper-raised)] px-3 py-2 text-sm tabular-nums text-[var(--color-ink)] focus:border-[var(--color-gold-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold-deep)]/20"
          >
            <option value={8}>8</option>
            <option value={16}>16</option>
            <option value={24}>24</option>
            <option value={32}>32</option>
          </select>
        </div>
      )}
    </nav>
  );
};

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  itemsPerPage: PropTypes.number.isRequired,
  totalItems: PropTypes.number.isRequired,
  onItemsPerPageChange: PropTypes.func,
};

export default Pagination;
