import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../../context/LanguageContext';
import InvoiceDocument from '../InvoiceDocument';

vi.mock('../../../lib/qris', () => ({
  buildQrisPayload: () => 'MOCK_QRIS_PAYLOAD',
  renderQrisSvg: async () => '<svg data-testid="mock-qris"></svg>',
}));

const renderInvoice = (props = {}) =>
  render(
    <LanguageProvider>
      <InvoiceDocument
        orderNumber="JK-20261226-0014"
        status="pending_payment"
        createdAt="2026-12-26T08:00:00Z"
        expiresAt="2026-12-27T08:00:00Z"
        customer={{ name: 'Budi Santoso', email: 'budi@example.com', phone: '081234567890' }}
        address={{
          recipient: 'Budi Santoso',
          full_address: 'Jl. Malioboro No. 10',
          city: 'Yogyakarta',
          province: 'DI Yogyakarta',
          postal_code: '55271',
        }}
        items={[
          { name: 'Kain Batik Tulis Sutra Parang', qty: 1, unit_price_idr: 5850000, size: 'M', color: 'Obsidian Soga' },
          { name: 'Kemeja Batik Cap Kawung', qty: 1, unit_price_idr: 485000, size: 'L', color: 'Sogan' },
        ]}
        totals={{
          subtotal_idr: 6335000,
          shipping_idr: 25000,
          discount_idr: 0,
          tax_idr: 630261,
          total_idr: 6360000,
          tax_mode: 'included',
        }}
        {...props}
      />
    </LanguageProvider>,
  );

describe('InvoiceDocument', () => {
  it('renders commercial invoice number, No./Satuan columns, Terbilang, e-Meterai, and Unduh PDF', async () => {
    renderInvoice();

    expect(screen.getAllByText('INV/2026/12/0014').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('No.')).toBeInTheDocument();
    expect(screen.getByText('Satuan')).toBeInTheDocument();
    expect(screen.getByText('Helai')).toBeInTheDocument();
    expect(screen.getByText('Pcs')).toBeInTheDocument();
    expect(screen.getByText('Enam Juta Tiga Ratus Enam Puluh Ribu Rupiah')).toBeInTheDocument();
    expect(screen.getByText(/Catatan Bea Meterai/i)).toBeInTheDocument();
    expect(screen.getByText(/Harap cantumkan nomor invoice pada berita transfer/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Unduh PDF' })).toBeInTheDocument();
  });

  it('hides e-Meterai notice below Rp 5.000.000 and renders optional B2B details', () => {
    renderInvoice({
      b2b: {
        companyName: 'PT Nusantara Jaya',
        buyerNpwp: '01.234.567.8-012.000',
        poNumber: 'PO/2026/12/88',
      },
      totals: {
        subtotal_idr: 485000,
        shipping_idr: 20000,
        discount_idr: 0,
        tax_idr: 50045,
        total_idr: 505000,
        tax_mode: 'included',
      },
    });

    expect(screen.getByText('PT Nusantara Jaya')).toBeInTheDocument();
    expect(screen.getByText(/01\.234\.567\.8-012\.000/)).toBeInTheDocument();
    expect(screen.getByText('PO/2026/12/88')).toBeInTheDocument();
    expect(screen.queryByText(/Catatan Bea Meterai/i)).not.toBeInTheDocument();
  });

  it('switches to KWITANSI mode with KWT number and LUNAS seal when paid', () => {
    renderInvoice({ status: 'paid', paidAt: '2026-12-26T09:00:00Z' });

    expect(screen.getByRole('heading', { name: 'KWITANSI' })).toBeInTheDocument();
    expect(screen.getByText('KWT/2026/12/0014')).toBeInTheDocument();
    expect(screen.getByText('INV/2026/12/0014')).toBeInTheDocument();
    expect(screen.getByText('LUNAS')).toBeInTheDocument();
  });
});
