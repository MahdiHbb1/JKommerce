const STORAGE_PREFIX = 'jk-receipt:';

export function saveOrderReceipt(orderNumber, data) {
  if (!orderNumber || typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      `${STORAGE_PREFIX}${orderNumber}`,
      JSON.stringify({ ...data, savedAt: Date.now() }),
    );
  } catch {
    // Storage full or disabled; fall back silently to live route state.
  }
}

export function loadOrderReceipt(orderNumber) {
  if (!orderNumber || typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${orderNumber}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
