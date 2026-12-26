/**
 * Pure helpers for Indonesian commercial Invoice & Kwitansi formatting.
 * Zero browser/DOM dependencies so they run identically in React and Vitest.
 */

const ONES = [
  '',
  'Satu',
  'Dua',
  'Tiga',
  'Empat',
  'Lima',
  'Enam',
  'Tujuh',
  'Delapan',
  'Sembilan',
  'Sepuluh',
  'Sebelas',
];

const TEXTILE_UNIT_PATTERN = /\b(kain|selendang|stola|jarik|lilit)\b/i;

export const E_METERAI_THRESHOLD_IDR = 5_000_000;

/**
 * Maps internal order numbers like `JK-20261226-0014` to sequential commercial
 * document numbers like `INV/2026/12/0014` (or `KWT/2026/12/0014` when paid).
 */
export function formatCommercialInvoiceNumber(
  orderNumber,
  createdAt,
  { isPaid = false } = {},
) {
  const prefix = isPaid ? 'KWT' : 'INV';
  const raw = String(orderNumber ?? '').trim();

  const stdMatch = raw.match(/^JK-(\d{4})(\d{2})\d{2}-([A-Za-z0-9]+)$/i);
  if (stdMatch) {
    const [, year, month, seq] = stdMatch;
    return `${prefix}/${year}/${month}/${seq.toUpperCase()}`;
  }

  const parsedDate = createdAt ? new Date(createdAt) : new Date();
  const validDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
  const year = String(validDate.getFullYear());
  const month = String(validDate.getMonth() + 1).padStart(2, '0');
  const tail =
    raw
      .replace(/^JK[-_/]?/i, '')
      .replace(/[^A-Za-z0-9]/g, '')
      .slice(-8)
      .toUpperCase() || '0001';

  return `${prefix}/${year}/${month}/${tail}`;
}

/**
 * Determines commercial unit label for a batik line item.
 */
export function resolveItemUnit(itemName, category = '') {
  const haystack = `${String(itemName ?? '')} ${String(category ?? '')}`;
  return TEXTILE_UNIT_PATTERN.test(haystack) ? 'Helai' : 'Pcs';
}

function spellIntegerId(n) {
  if (n < 12) return ONES[n];
  if (n < 20) return `${spellIntegerId(n - 10)} Belas`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const rem = n % 10;
    return `${spellIntegerId(tens)} Puluh${rem > 0 ? ` ${spellIntegerId(rem)}` : ''}`;
  }
  if (n < 200) {
    const rem = n - 100;
    return `Seratus${rem > 0 ? ` ${spellIntegerId(rem)}` : ''}`;
  }
  if (n < 1000) {
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;
    return `${spellIntegerId(hundreds)} Ratus${rem > 0 ? ` ${spellIntegerId(rem)}` : ''}`;
  }
  if (n < 2000) {
    const rem = n - 1000;
    return `Seribu${rem > 0 ? ` ${spellIntegerId(rem)}` : ''}`;
  }
  if (n < 1_000_000) {
    const thousands = Math.floor(n / 1000);
    const rem = n % 1000;
    return `${spellIntegerId(thousands)} Ribu${rem > 0 ? ` ${spellIntegerId(rem)}` : ''}`;
  }
  if (n < 1_000_000_000) {
    const millions = Math.floor(n / 1_000_000);
    const rem = n % 1_000_000;
    return `${spellIntegerId(millions)} Juta${rem > 0 ? ` ${spellIntegerId(rem)}` : ''}`;
  }
  if (n < 1_000_000_000_000) {
    const billions = Math.floor(n / 1_000_000_000);
    const rem = n % 1_000_000_000;
    return `${spellIntegerId(billions)} Miliar${rem > 0 ? ` ${spellIntegerId(rem)}` : ''}`;
  }
  const trillions = Math.floor(n / 1_000_000_000_000);
  const rem = n % 1_000_000_000_000;
  return `${spellIntegerId(trillions)} Triliun${rem > 0 ? ` ${spellIntegerId(rem)}` : ''}`;
}

/**
 * Converts a non-negative IDR integer amount into Indonesian words ending with "Rupiah".
 */
export function terbilangIdr(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  if (num === 0) return 'Nol Rupiah';
  return `${spellIntegerId(num).replace(/\s+/g, ' ').trim()} Rupiah`;
}

/**
 * Computes consistent DPP & PPN figures without floating-point drift.
 */
export function computeTaxBreakdown({
  subtotalIdr = 0,
  shippingIdr = 0,
  discountIdr = 0,
  taxIdr = 0,
  totalIdr = 0,
  taxMode = 'included',
  taxRatePercent = 11,
} = {}) {
  const subtotal = Math.max(0, Math.round(Number(subtotalIdr) || 0));
  const shipping = Math.max(0, Math.round(Number(shippingIdr) || 0));
  const discount = Math.max(0, Math.round(Number(discountIdr) || 0));
  const providedTax = Math.max(0, Math.round(Number(taxIdr) || 0));
  const rate = Math.max(0, Number(taxRatePercent) || 0);
  const total =
    totalIdr !== undefined && Number(totalIdr) > 0
      ? Math.round(Number(totalIdr))
      : Math.max(0, subtotal - discount + shipping + (taxMode === 'excluded' ? providedTax : 0));

  if (taxMode === 'none' || rate === 0) {
    return { dppIdr: Math.max(0, subtotal - discount + shipping), ppnIdr: 0, ratePercent: 0, mode: 'none' };
  }

  if (taxMode === 'excluded') {
    const dpp = Math.max(0, subtotal - discount + shipping);
    const ppn = providedTax > 0 ? providedTax : Math.round((dpp * rate) / 100);
    return { dppIdr: dpp, ppnIdr: ppn, ratePercent: rate, mode: 'excluded' };
  }

  // Included tax: PPN is already embedded in `total`
  const ppn =
    providedTax > 0
      ? providedTax
      : Math.round((total * rate) / (100 + rate));
  const dpp = Math.max(0, total - ppn);
  return { dppIdr: dpp, ppnIdr: ppn, ratePercent: rate, mode: 'included' };
}

/**
 * UU No. 10 Tahun 2020: stamp duty (Bea Meterai Rp 10.000) applies to
 * payment receipt / commercial documents declaring values above Rp 5.000.000.
 */
export function requiresEMeterai(totalIdr) {
  return Number(totalIdr) >= E_METERAI_THRESHOLD_IDR;
}
