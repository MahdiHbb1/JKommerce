import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Icon from '../ui/Icon';
import './SizeGuideModal.css';

const SIZE_ROWS_CM = [
  { size: 'S', chest: 100, shoulder: 44, length: 70, sleeve: 59 },
  { size: 'M', chest: 106, shoulder: 46, length: 72, sleeve: 61 },
  { size: 'L', chest: 112, shoulder: 48, length: 74, sleeve: 62 },
  { size: 'XL', chest: 118, shoulder: 50, length: 76, sleeve: 64 },
  { size: 'XXL', chest: 124, shoulder: 52, length: 78, sleeve: 65 },
];

const formatMeasure = (cm, unit) =>
  unit === 'in' ? `${(cm / 2.54).toFixed(1)}"` : `${cm} cm`;

const SizeGuideModal = ({ open, onClose }) => {
  const [unit, setUnit] = useState('cm');
  const closeRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    triggerRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleKeyDown);
      if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
        triggerRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="size-guide-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="size-guide-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-guide-title"
      >
        <div className="size-guide-head">
          <div>
            <p className="size-guide-kicker">Panduan Ukuran & Fit</p>
            <h2 id="size-guide-title">Dimensi Busana & Kain</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="size-guide-close"
            onClick={onClose}
            aria-label="Tutup panduan ukuran"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="size-guide-toolbar">
          <p className="size-guide-fit-note">
            Kemeja dan blazer berpotongan tailored rapi; outer kimono berpotongan rileks.
            Bila berada di antara dua ukuran, pilih satu tingkat lebih besar.
          </p>
          <div className="size-guide-units" role="group" aria-label="Satuan ukuran">
            <button
              type="button"
              aria-pressed={unit === 'cm'}
              className={unit === 'cm' ? 'is-active' : ''}
              onClick={() => setUnit('cm')}
            >
              cm
            </button>
            <button
              type="button"
              aria-pressed={unit === 'in'}
              className={unit === 'in' ? 'is-active' : ''}
              onClick={() => setUnit('in')}
            >
              inci
            </button>
          </div>
        </div>

        <div className="size-guide-table-wrap">
          <table className="size-guide-table">
            <thead>
              <tr>
                <th>Ukuran</th>
                <th>Lingkar Dada</th>
                <th>Lebar Bahu</th>
                <th>Panjang Baju</th>
                <th>Panjang Lengan</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_ROWS_CM.map((row) => (
                <tr key={row.size}>
                  <td className="is-size">{row.size}</td>
                  <td className="tabular-nums">{formatMeasure(row.chest, unit)}</td>
                  <td className="tabular-nums">{formatMeasure(row.shoulder, unit)}</td>
                  <td className="tabular-nums">{formatMeasure(row.length, unit)}</td>
                  <td className="tabular-nums">{formatMeasure(row.sleeve, unit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="size-guide-cloth">
          <h3>Ukuran Kain Lembaran</h3>
          <dl>
            <div>
              <dt>Kain Panjang Tulis</dt>
              <dd className="tabular-nums">
                {formatMeasure(240, unit)} x {formatMeasure(115, unit)}
              </dd>
            </div>
            <div>
              <dt>Kain Lilit Berkain</dt>
              <dd className="tabular-nums">
                {formatMeasure(210, unit)} x {formatMeasure(110, unit)}
              </dd>
            </div>
          </dl>
        </div>

        <p className="size-guide-model">
          Referensi model editorial: tinggi pria 179 cm mengenakan ukuran M; tinggi wanita
          168 cm mengenakan ukuran S atau kain lilit All Size.
        </p>
      </div>
    </div>
  );
};

SizeGuideModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default SizeGuideModal;
