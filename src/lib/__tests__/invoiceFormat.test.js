import { describe, expect, it } from 'vitest';
import {
  formatCommercialInvoiceNumber,
  resolveItemUnit,
  terbilangIdr,
  computeTaxBreakdown,
  requiresEMeterai,
} from '../invoiceFormat';

describe('invoiceFormat', () => {
  it('formats standard order numbers as INV/YYYY/MM/NNNN and KWT when paid', () => {
    expect(formatCommercialInvoiceNumber('JK-20261226-0014')).toBe('INV/2026/12/0014');
    expect(formatCommercialInvoiceNumber('JK-20261226-0014', null, { isPaid: true })).toBe(
      'KWT/2026/12/0014',
    );
  });

  it('falls back cleanly for non-standard order numbers using createdAt', () => {
    expect(formatCommercialInvoiceNumber('ORDER-99', '2026-05-10T08:00:00Z')).toBe(
      'INV/2026/05/ORDER99',
    );
  });

  it('resolves commercial unit labels accurately', () => {
    expect(resolveItemUnit('Kain Batik Tulis Sutra Parang')).toBe('Helai');
    expect(resolveItemUnit('Selendang Sekar Jagad')).toBe('Helai');
    expect(resolveItemUnit('Kemeja Batik Cap Kawung')).toBe('Pcs');
    expect(resolveItemUnit('Outer Kimono Sogan')).toBe('Pcs');
  });

  it('spells Indonesian Rupiah amounts cleanly including edge cases', () => {
    expect(terbilangIdr(0)).toBe('Nol Rupiah');
    expect(terbilangIdr(11)).toBe('Sebelas Rupiah');
    expect(terbilangIdr(1000)).toBe('Seribu Rupiah');
    expect(terbilangIdr(1180000)).toBe('Satu Juta Seratus Delapan Puluh Ribu Rupiah');
    expect(terbilangIdr(5850000)).toBe('Lima Juta Delapan Ratus Lima Puluh Ribu Rupiah');
  });

  it('computes included and excluded PPN breakdowns accurately', () => {
    const incl = computeTaxBreakdown({
      subtotalIdr: 1_110_000,
      shippingIdr: 0,
      discountIdr: 0,
      taxIdr: 0,
      totalIdr: 1_110_000,
      taxMode: 'included',
      taxRatePercent: 11,
    });
    expect(incl.ppnIdr).toBe(110_000);
    expect(incl.dppIdr).toBe(1_000_000);

    const excl = computeTaxBreakdown({
      subtotalIdr: 8_000_000,
      shippingIdr: 0,
      discountIdr: 0,
      taxIdr: 880_000,
      totalIdr: 8_880_000,
      taxMode: 'excluded',
      taxRatePercent: 11,
    });
    expect(excl.dppIdr).toBe(8_000_000);
    expect(excl.ppnIdr).toBe(880_000);

    const none = computeTaxBreakdown({
      subtotalIdr: 500_000,
      shippingIdr: 25_000,
      taxMode: 'none',
      taxRatePercent: 11,
    });
    expect(none.ppnIdr).toBe(0);
    expect(none.dppIdr).toBe(525_000);
  });

  it('enforces the Rp 5.000.000 e-Meterai threshold boundary', () => {
    expect(requiresEMeterai(4_999_999)).toBe(false);
    expect(requiresEMeterai(5_000_000)).toBe(true);
    expect(requiresEMeterai(5_850_000)).toBe(true);
  });
});
