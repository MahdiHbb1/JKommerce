import { describe, expect, it } from 'vitest';
import { buildQrisPayload, computeCrc16Ccitt, renderQrisSvg } from '../qris';

describe('qris helper', () => {
  it('builds a valid EMVCo QRIS payload with dynamic amount, IDR currency, and CRC16', () => {
    const payload = buildQrisPayload({
      merchantName: 'JANOER KOENING ATELIER',
      merchantCity: 'SURAKARTA',
      nmid: 'ID1026000018942',
      amountIdr: 5868000,
      reference: 'JK-20261226-0001',
    });

    expect(payload.startsWith('000201')).toBe(true);
    expect(payload).toContain('010212'); // dynamic QR
    expect(payload).toContain('5303360'); // IDR
    expect(payload).toContain('54075868000'); // exact amount tag 54
    expect(payload).toContain('5802ID');
    expect(payload).toContain('ID.CO.QRIS.WWW');
    expect(payload).toContain('ID1026000018942');

    // Verify trailing CRC16-CCITT tag 63
    const bodyWithoutCrc = payload.slice(0, -4);
    const crc = payload.slice(-4);
    expect(bodyWithoutCrc.endsWith('6304')).toBe(true);
    expect(crc).toBe(computeCrc16Ccitt(bodyWithoutCrc));
  });

  it('renders a crisp inline SVG string for QRIS', async () => {
    const payload = buildQrisPayload({ amountIdr: 1850000, reference: 'JK-TEST-1' });
    const svg = await renderQrisSvg(payload);
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });
});
