import React from 'react';
import PropTypes from 'prop-types';

/**
 * Skeleton Loading Components
 * Styled with warm editorial paper tones to avoid jarring grey flashes.
 */

export const Skeleton = ({ className = '', width, height }) => {
  const style = {};
  if (width) style.width = width;
  if (height) style.height = height;

  return (
    <div
      className={`skeleton ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
};

Skeleton.propTypes = {
  className: PropTypes.string,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export const ProductCardSkeleton = () => {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] animate-pulse"
      aria-hidden="true"
    >
      <div className="aspect-[3/4] bg-[var(--color-paper-deep)]" />
      <div className="flex flex-1 flex-col p-4">
        <div className="h-3 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-1/3 mb-2.5" />
        <div className="h-5 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-full mb-2" />
        <div className="h-5 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-2/3 mb-5" />
        <div className="mt-auto">
          <div className="h-6 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-1/2 mb-3" />
          <div className="h-11 bg-[var(--color-paper-deep)] rounded-[var(--radius-sm)] w-full" />
        </div>
      </div>
    </div>
  );
};

export const ProductGridSkeleton = ({ count = 8 }) => {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      role="status"
      aria-label="Memuat produk..."
    >
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
};

ProductGridSkeleton.propTypes = {
  count: PropTypes.number,
};

export const ProductDetailSkeleton = () => {
  return (
    <div className="animate-pulse py-6" role="status" aria-label="Memuat detail produk...">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        <div>
          <div className="aspect-[4/5] bg-[var(--color-paper-deep)] rounded-[var(--radius-sm)] mb-4" />
          <div className="flex gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="w-16 aspect-[4/5] bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)]"
              />
            ))}
          </div>
        </div>

        <div className="pt-2">
          <div className="h-3.5 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-1/4 mb-4" />
          <div className="h-9 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-full mb-2" />
          <div className="h-9 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-3/4 mb-6" />
          <div className="h-8 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-1/3 mb-6" />
          <div className="space-y-3 mb-8">
            <div className="h-4 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-full" />
            <div className="h-4 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-full" />
            <div className="h-4 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-5/6" />
          </div>
          <div className="h-12 bg-[var(--color-paper-deep)] rounded-[var(--radius-sm)] w-full mb-3" />
          <div className="h-12 bg-[var(--color-paper-deep)] rounded-[var(--radius-sm)] w-full" />
        </div>
      </div>
    </div>
  );
};

export const CartItemSkeleton = () => {
  return (
    <div className="flex gap-4 py-4 border-b border-[var(--color-line)] animate-pulse" aria-hidden="true">
      <div className="w-20 h-24 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] flex-shrink-0" />
      <div className="flex-1">
        <div className="h-4 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-3/4 mb-2" />
        <div className="h-3 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-1/2 mb-3" />
        <div className="h-5 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)] w-1/3" />
      </div>
    </div>
  );
};

export const ListSkeleton = ({ rows = 5, height = 16 }) => {
  return (
    <div className="space-y-3 animate-pulse" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)]"
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  );
};

ListSkeleton.propTypes = {
  rows: PropTypes.number,
  height: PropTypes.number,
};

export const TextSkeleton = ({ lines = 3, className = '' }) => {
  return (
    <div className={`space-y-2 animate-pulse ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="h-4 bg-[var(--color-paper-deep)] rounded-[var(--radius-xs)]"
          style={{ width: index === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
};

TextSkeleton.propTypes = {
  lines: PropTypes.number,
  className: PropTypes.string,
};

export const ButtonSkeleton = ({ className = '', fullWidth = false }) => {
  return (
    <div
      className={`h-11 bg-[var(--color-paper-deep)] rounded-[var(--radius-sm)] animate-pulse ${
        fullWidth ? 'w-full' : 'w-32'
      } ${className}`}
      aria-hidden="true"
    />
  );
};

ButtonSkeleton.propTypes = {
  className: PropTypes.string,
  fullWidth: PropTypes.bool,
};

export const ImageSkeleton = ({ aspectRatio = '3/4', className = '' }) => {
  return (
    <div
      className={`bg-[var(--color-paper-deep)] rounded-[var(--radius-sm)] animate-pulse ${className}`}
      style={{ aspectRatio }}
      aria-hidden="true"
    />
  );
};

ImageSkeleton.propTypes = {
  aspectRatio: PropTypes.string,
  className: PropTypes.string,
};
