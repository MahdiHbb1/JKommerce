import React, { useState, useRef, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import Icon from '../ui/Icon';
import './Hero3DShowcase.css';

/**
 * Interactive 3D orbital fan showcasing multiple batik cloths on an obsidian stage.
 * Supports drag/swipe, clicking flanking plates, keyboard arrow navigation,
 * pointer-tracked spring tilt with satin sheen, and a Liquid Glass artwork plaque.
 */

const getCircularOffset = (index, active, total) => {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
};

const Hero3DShowcase = ({ items }) => {
  const { t, formatCurrency } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [brokenImages, setBrokenImages] = useState({});
  const dragStartXRef = useRef(null);
  const activeCardRef = useRef(null);
  const targetTiltRef = useRef({ rx: 0, ry: 0, sx: 50, sy: 40 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, sx: 50, sy: 40 });
  const rafRef = useRef(null);
  const canTiltRef = useRef(false);

  const count = items.length;
  const activeItem = items[activeIndex] || items[0];

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    canTiltRef.current = finePointer && !reduceMotion;
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runTiltLoop = useCallback(() => {
    const el = activeCardRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }

    const cur = currentTiltRef.current;
    const tgt = targetTiltRef.current;
    cur.rx += (tgt.rx - cur.rx) * 0.14;
    cur.ry += (tgt.ry - cur.ry) * 0.14;
    cur.sx += (tgt.sx - cur.sx) * 0.18;
    cur.sy += (tgt.sy - cur.sy) * 0.18;

    el.style.setProperty('--tilt-x', `${cur.rx.toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${cur.ry.toFixed(2)}deg`);
    el.style.setProperty('--sheen-x', `${cur.sx.toFixed(1)}%`);
    el.style.setProperty('--sheen-y', `${cur.sy.toFixed(1)}%`);

    const settled =
      Math.abs(tgt.rx - cur.rx) < 0.05 &&
      Math.abs(tgt.ry - cur.ry) < 0.05 &&
      Math.abs(tgt.sx - cur.sx) < 0.2 &&
      Math.abs(tgt.sy - cur.sy) < 0.2;

    if (!settled) {
      rafRef.current = window.requestAnimationFrame(runTiltLoop);
    } else {
      rafRef.current = null;
    }
  }, []);

  useEffect(() => () => stopRaf(), [stopRaf]);

  const handleStagePointerMove = (event) => {
    if (!canTiltRef.current || !activeCardRef.current) return;
    const rect = activeCardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    targetTiltRef.current = {
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      sx: px * 100,
      sy: py * 100,
    };

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(runTiltLoop);
    }
  };

  const resetTilt = () => {
    targetTiltRef.current = { rx: 0, ry: 0, sx: 50, sy: 40 };
    if (canTiltRef.current && !rafRef.current) {
      rafRef.current = window.requestAnimationFrame(runTiltLoop);
    }
  };

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const handlePointerDown = (event) => {
    dragStartXRef.current = event.clientX;
  };

  const handlePointerUp = (event) => {
    if (dragStartXRef.current == null) return;
    const delta = event.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    }
  };

  if (!items || count === 0) return null;

  return (
    <div
      className="hero3d"
      role="region"
      aria-roledescription="carousel"
      aria-label={t('home.hero3dLabel')}
      onKeyDown={handleKeyDown}
    >
      <div
        className="hero3d__stage"
        onPointerMove={handleStagePointerMove}
        onPointerLeave={resetTilt}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {items.map((item, index) => {
          const offset = getCircularOffset(index, activeIndex, count);
          const isActive = offset === 0;
          const clampedOffset = Math.max(-2, Math.min(2, offset));
          const src = brokenImages[item.id] ? item.fallbackImage : item.image;

          return (
            <button
              key={item.id}
              type="button"
              ref={isActive ? activeCardRef : null}
              onClick={() => {
                if (!isActive) setActiveIndex(index);
              }}
              aria-label={t('home.hero3dSelectPlate', {
                index: `0${index + 1}`,
                name: item.title,
              })}
              aria-pressed={isActive}
              data-offset={clampedOffset}
              className={`hero3d__card${isActive ? ' is-active' : ''}`}
            >
              <div className="hero3d__frame">
                <img
                  src={src}
                  alt={item.alt || item.title}
                  width={640}
                  height={800}
                  {...(isActive ? { fetchpriority: 'high' } : { loading: 'lazy' })}
                  draggable={false}
                  onError={() => {
                    if (item.fallbackImage && !brokenImages[item.id]) {
                      setBrokenImages((prev) => ({ ...prev, [item.id]: true }));
                    }
                  }}
                />
                <span className="hero3d__sheen" aria-hidden="true" />
                <span className="hero3d__rim" aria-hidden="true" />
                <span className="hero3d__index-tag" aria-hidden="true">
                  0{index + 1}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Liquid Glass Artwork Plaque & Orbital Controls */}
      <div className="hero3d__plaque liquid-glass-dark">
        <div className="hero3d__plaque-copy">
          <div className="hero3d__plaque-meta">
            <span className="hero3d__plaque-num">
              0{activeIndex + 1} / 0{count}
            </span>
            <span className="hero3d__plaque-dot" aria-hidden="true">
              ·
            </span>
            <span className="hero3d__plaque-kicker">{activeItem.subtitle}</span>
          </div>
          <p className="hero3d__plaque-title">{activeItem.title}</p>
          {Number.isFinite(activeItem.price) && activeItem.price > 0 && (
            <p className="hero3d__plaque-price">
              {formatCurrency(activeItem.price)}
            </p>
          )}
        </div>

        <div className="hero3d__plaque-actions">
          <Link to={activeItem.to} className="hero3d__cta">
            <span>{t('home.hero3dViewPiece')}</span>
            <Icon name="arrowUpRight" size={16} />
          </Link>

          <div className="hero3d__nav">
            <button
              type="button"
              onClick={goPrev}
              className="hero3d__nav-btn"
              aria-label={t('product.prevImage')}
            >
              <Icon name="caretLeft" size={16} />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="hero3d__nav-btn"
              aria-label={t('product.nextImage')}
            >
              <Icon name="caretRight" size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Numbered plate indicators */}
      <div className="hero3d__dots" role="group" aria-label={t('home.hero3dLabel')}>
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-pressed={isActive}
              aria-label={`0${index + 1} ${item.title}`}
              className={`hero3d__dot${isActive ? ' is-active' : ''}`}
            >
              <span className="hero3d__dot-label">0{index + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

Hero3DShowcase.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      subtitle: PropTypes.string,
      price: PropTypes.number,
      image: PropTypes.string.isRequired,
      fallbackImage: PropTypes.string,
      alt: PropTypes.string,
      to: PropTypes.string.isRequired,
    }),
  ).isRequired,
};

export default Hero3DShowcase;
