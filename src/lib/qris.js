import QRCode from 'qrcode';

/**
 * Formats a single EMVCo TLV (Tag-Length-Value) field.
 */
function tlv(tag, rawValue) {
  const value = String(rawValue ?? '');
  const length = String(value.length).padStart(2, '0');
  return `${tag}${length}${value}`;
}

/**
 * Computes CRC16-CCITT (FALSE): poly 0x1021, initial 0xFFFF.
 * Required by Bank Indonesia QRIS / EMVCo specification in tag 63.
 */
export function computeCrc16Ccitt(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Builds a dynamic EMVCo / QRIS payload string for display in Janoer Koening
 * invoices and order confirmation screens.
 */
export function buildQrisPayload({
  merchantName = 'JANOER KOENING ATELIER',
  merchantCity = 'SURAKARTA',
  nmid = 'ID1026000018942',
  amountIdr = 0,
  reference = 'JK-ORDER',
} = {}) {
  const cleanName = String(merchantName).trim().toUpperCase().slice(0, 25) || 'JANOER KOENING';
  const cleanCity = String(merchantCity).trim().toUpperCase().slice(0, 15) || 'SURAKARTA';
  const cleanNmid = String(nmid).trim().slice(0, 32) || 'ID1026000018942';
  const cleanRef = String(reference).replace(/[^A-Za-z0-9-]/g, '').slice(0, 25) || 'JK-ORDER';
  const safeAmount = Math.max(0, Math.round(Number(amountIdr) || 0));

  const merchantAccountInfo =
    tlv('00', 'ID.CO.QRIS.WWW') +
    tlv('01', cleanNmid) +
    tlv('03', 'UMI');

  const additionalData = tlv('05', cleanRef);

  const segments = [
    tlv('00', '01'),
    tlv('01', safeAmount > 0 ? '12' : '11'),
    tlv('26', merchantAccountInfo),
    tlv('52', '5691'), // Men's & Women's Ready-to-Wear Apparel / Atelier
    tlv('53', '360'),  // IDR
    ...(safeAmount > 0 ? [tlv('54', String(safeAmount))] : []),
    tlv('58', 'ID'),
    tlv('59', cleanName),
    tlv('60', cleanCity),
    tlv('62', additionalData),
  ];

  const unsigned = `${segments.join('')}6304`;
  return `${unsigned}${computeCrc16Ccitt(unsigned)}`;
}

/**
 * Generates a crisp inline SVG markup string for a QRIS payload.
 */
export async function renderQrisSvg(payload) {
  return QRCode.toString(payload, {
    type: 'svg',
    margin: 2,
    width: 240,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#14110f',
      light: '#ffffff',
    },
  });
}
