import React from 'react';
import PropTypes from 'prop-types';
import './CraftProvenanceCard.css';

function resolveOrigin(pattern = '', name = '') {
  const hay = `${pattern} ${name}`.toLowerCase();
  if (hay.includes('mega mendung') || hay.includes('cirebon')) return 'Cirebon, Jawa Barat';
  if (hay.includes('kawung') || hay.includes('yogyakarta')) return 'Yogyakarta';
  if (
    hay.includes('parang') ||
    hay.includes('truntum') ||
    hay.includes('sidomukti') ||
    hay.includes('surakarta') ||
    hay.includes('solo')
  ) {
    return 'Surakarta (Solo)';
  }
  return 'Nusantara';
}

function resolveMaterial(name = '', details = '', category = '') {
  const hay = `${name} ${details}`.toLowerCase();
  if (hay.includes('sutra atbm') || hay.includes('sutra')) return 'Sutra ATBM';
  if (hay.includes('primisima')) return 'Katun Primisima';
  if (hay.includes('bamboo')) return 'Katun Bamboo Blend';
  if (hay.includes('viscose')) return 'Viscose Blend';
  if (category === 'Batik Tulis' || category === 'Batik Cap') return 'Katun Primisima';
  return 'Katun Pilihan';
}

function resolveCraftTime(details = '', category = '') {
  const match = String(details).match(/(\d+\s*-\s*\d+\s*bulan|\d+\s*bulan)/i);
  if (match) return match[1];
  if (category === 'Batik Tulis') return '2-4 bulan canting';
  if (category === 'Batik Cap') return 'Cap tembaga manual';
  return 'Cetak presisi modern';
}

const CraftProvenanceCard = ({ product }) => {
  if (!product) return null;

  const entries = [
    { label: 'Sentra Asal', value: resolveOrigin(product.pattern, product.name) },
    { label: 'Teknik', value: product.category || 'Batik Nusantara' },
    {
      label: 'Material Serat',
      value: resolveMaterial(product.name, product.details, product.category),
    },
    { label: 'Pengerjaan', value: resolveCraftTime(product.details, product.category) },
  ];

  return (
    <section className="craft-passport" aria-label="Paspor Warisan dan Material">
      <p className="craft-passport__kicker">Paspor Warisan & Material</p>
      <dl className="craft-passport__grid">
        {entries.map((entry) => (
          <div key={entry.label}>
            <dt>{entry.label}</dt>
            <dd>{entry.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

CraftProvenanceCard.propTypes = {
  product: PropTypes.shape({
    name: PropTypes.string,
    category: PropTypes.string,
    pattern: PropTypes.string,
    details: PropTypes.string,
  }),
};

export default CraftProvenanceCard;
