import React, { useState, useRef, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from '../../hooks/useTranslation';
import Icon from '../ui/Icon';
import './ClothTiltStage.css';

const LOUPE_SIZE = 172;
const LOUPE_ZOOM = 2.4;

/**
 * Interactive 3D Cloth Inspection Stage.
 * Offers:
 *  - 3D Tilt mode: pointer-tracked spring perspective + golden satin sheen.
 *  - Loupe ("Serat / Weave") mode: pixel-exact 2.4x optical magnifier lens
 *    backed by a synchronized <img> so non-square aspect ratios stay undistorted.
 *  - Per-color preview filter + subtle tint overlay applied identically to both
 *    the base photograph and the magnified optical loupe view.
 *  - Optional fullscreen zoom button trigger.
 */
const ClothTiltStage = ({
  src,
  alt,
  width = 800,
  height = 1000,
  aspectRatio = '4 / 5',
  objectPosition = 'center center',
  priority = false,
  imageFilter = 'none',
  tintOverlay = 'transparent',
  tintOpacity = 0,
  colorLabel = '',
  onModeChange,
  onZoom,
  zoomButtonRef,
  className = '',
  children,
}) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState('tilt'); // 'tilt' | 'loupe'
  const [loupeVisible, setLoupeVisible] = useState(false);
  const frameRef = useRef(null);
  const loupeRef = useRef(null);
  const loupeImgRef = useRef(null);
  const loupeTintRef = useRef(null);
  const targetRef = useRef({ rx: 0, ry: 0, sx: 50, sy: 40 });
  const currentRef = useRef({ rx: 0, ry: 0, sx: 50, sy: 40 });
  const rafRef = useRef(null);
  const canHoverRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    canHoverRef.current = finePointer && !reduceMotion;
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runLoop = useCallback(() => {
    const el = frameRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }
    const cur = currentRef.current;
    const tgt = targetRef.current;
    cur.rx += (tgt.rx - cur.rx) * 0.14;
    cur.ry += (tgt.ry - cur.ry) * 0.14;
    cur.sx += (tgt.sx - cur.sx) * 0.18;
    cur.sy += (tgt.sy - cur.sy) * 0.18;

    el.style.setProperty('--cloth-rx', `${cur.rx.toFixed(2)}deg`);
    el.style.setProperty('--cloth-ry', `${cur.ry.toFixed(2)}deg`);
    el.style.setProperty('--cloth-sx', `${cur.sx.toFixed(1)}%`);
    el.style.setProperty('--cloth-sy', `${cur.sy.toFixed(1)}%`);

    const settled =
      Math.abs(tgt.rx - cur.rx) < 0.05 &&
      Math.abs(tgt.ry - cur.ry) < 0.05 &&
      Math.abs(tgt.sx - cur.sx) < 0.2 &&
      Math.abs(tgt.sy - cur.sy) < 0.2;

    if (!settled) {
      rafRef.current = window.requestAnimationFrame(runLoop);
    } else {
      rafRef.current = null;
    }
  }, []);

  useEffect(() => () => stopRaf(), [stopRaf]);

  const updateLoupePosition = useCallback((clientX, clientY) => {
    const el = frameRef.current;
    const loupe = loupeRef.current;
    const loupeImg = loupeImgRef.current;
    if (!el || !loupe || !loupeImg) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const cursorX = Math.min(rect.width, Math.max(0, clientX - rect.left));
    const cursorY = Math.min(rect.height, Math.max(0, clientY - rect.top));

    const zoomedW = rect.width * LOUPE_ZOOM;
    const zoomedH = rect.height * LOUPE_ZOOM;
    const offsetX = LOUPE_SIZE / 2 - cursorX * LOUPE_ZOOM;
    const offsetY = LOUPE_SIZE / 2 - cursorY * LOUPE_ZOOM;

    loupe.style.left = `${cursorX.toFixed(1)}px`;
    loupe.style.top = `${cursorY.toFixed(1)}px`;

    loupeImg.style.width = `${zoomedW.toFixed(1)}px`;
    loupeImg.style.height = `${zoomedH.toFixed(1)}px`;
    loupeImg.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;

    if (loupeTintRef.current) {
      loupeTintRef.current.style.width = `${zoomedW.toFixed(1)}px`;
      loupeTintRef.current.style.height = `${zoomedH.toFixed(1)}px`;
      loupeTintRef.current.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
    }
  }, []);

  const handlePointerMove = (event) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    if (mode === 'loupe') {
      setLoupeVisible(true);
      updateLoupePosition(event.clientX, event.clientY);
      return;
    }

    if (!canHoverRef.current) return;
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    targetRef.current = {
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 12,
      sx: px * 100,
      sy: py * 100,
    };

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(runLoop);
    }
  };

  const handlePointerLeave = () => {
    setLoupeVisible(false);
    targetRef.current = { rx: 0, ry: 0, sx: 50, sy: 40 };
    if (canHoverRef.current && !rafRef.current) {
      rafRef.current = window.requestAnimationFrame(runLoop);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setLoupeVisible(false);
    targetRef.current = { rx: 0, ry: 0, sx: 50, sy: 40 };
    if (frameRef.current) {
      frameRef.current.style.setProperty('--cloth-rx', '0deg');
      frameRef.current.style.setProperty('--cloth-ry', '0deg');
    }
    onModeChange?.(nextMode);
  };

  const hasTint = tintOpacity > 0 && tintOverlay && tintOverlay !== 'transparent';
  const imgStyle = {
    objectPosition,
    filter: imageFilter && imageFilter !== 'none' ? imageFilter : undefined,
  };

  return (
    <div className={`cloth-stage ${className}`}>
      <div
        ref={frameRef}
        className={`cloth-stage__frame${mode === 'loupe' ? ' is-loupe' : ''}`}
        style={{ aspectRatio }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          {...(priority ? { fetchpriority: 'high' } : { loading: 'lazy' })}
          className="cloth-stage__img"
          style={imgStyle}
          draggable={false}
        />

        {hasTint && (
          <span
            className="cloth-stage__tint"
            style={{ backgroundColor: tintOverlay, opacity: tintOpacity }}
            aria-hidden="true"
          />
        )}

        <span className="cloth-stage__sheen" aria-hidden="true" />

        {colorLabel && (
          <span className="cloth-stage__color-pill liquid-glass-dark" aria-live="polite">
            <span
              className="cloth-stage__color-dot"
              style={{ backgroundColor: hasTint ? tintOverlay : 'var(--color-gold-on-dark)' }}
              aria-hidden="true"
            />
            {colorLabel}
          </span>
        )}

        {mode === 'loupe' && (
          <div
            ref={loupeRef}
            className={`cloth-stage__loupe${loupeVisible ? ' is-visible' : ''}`}
            style={{ width: `${LOUPE_SIZE}px`, height: `${LOUPE_SIZE}px` }}
            aria-hidden="true"
          >
            <img
              ref={loupeImgRef}
              src={src}
              alt=""
              className="cloth-stage__loupe-img"
              style={imgStyle}
              draggable={false}
            />
            {hasTint && (
              <span
                ref={loupeTintRef}
                className="cloth-stage__loupe-tint"
                style={{ backgroundColor: tintOverlay, opacity: tintOpacity }}
              />
            )}
            <span className="cloth-stage__loupe-reticle" />
            <span className="cloth-stage__loupe-badge">2.4×</span>
          </div>
        )}

        {children}

        {/* Floating Liquid Glass Inspection Controls */}
        <div
          className="cloth-stage__dock liquid-glass-dark liquid-glass-pill"
          role="group"
          aria-label={t('product.inspectLabel')}
        >
          <button
            type="button"
            aria-pressed={mode === 'tilt'}
            onClick={() => switchMode('tilt')}
            className={`cloth-stage__btn${mode === 'tilt' ? ' is-active' : ''}`}
          >
            {t('product.inspect3d')}
          </button>
          <button
            type="button"
            aria-pressed={mode === 'loupe'}
            onClick={() => switchMode('loupe')}
            className={`cloth-stage__btn${mode === 'loupe' ? ' is-active' : ''}`}
          >
            {t('product.inspectWeave')}
          </button>
          {onZoom && (
            <button
              ref={zoomButtonRef}
              type="button"
              onClick={onZoom}
              className="cloth-stage__btn cloth-stage__btn--icon"
              aria-label={t('product.zoomImage')}
            >
              <Icon name="zoomIn" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

ClothTiltStage.propTypes = {
  src: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
  width: PropTypes.number,
  height: PropTypes.number,
  aspectRatio: PropTypes.string,
  objectPosition: PropTypes.string,
  priority: PropTypes.bool,
  imageFilter: PropTypes.string,
  tintOverlay: PropTypes.string,
  tintOpacity: PropTypes.number,
  colorLabel: PropTypes.string,
  onModeChange: PropTypes.func,
  onZoom: PropTypes.func,
  zoomButtonRef: PropTypes.object,
  className: PropTypes.string,
  children: PropTypes.node,
};

export default ClothTiltStage;
