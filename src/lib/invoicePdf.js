import {
  formatCommercialInvoiceNumber,
  resolveItemUnit,
  terbilangIdr,
  computeTaxBreakdown,
  requiresEMeterai,
} from './invoiceFormat';

const formatIdr = (amount) => {
  const num = Math.round(Number(amount) || 0);
  return `Rp ${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
};

const formatDateId = (raw) => {
  if (!raw) return '-';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
};

/**
 * Generates and downloads a true non-editable vector A4 PDF invoice or receipt
 * (`INVOICE-YYYY-MM-NNNN.pdf` or `KWITANSI-YYYY-MM-NNNN.pdf`).
 * `jsPDF` is dynamically imported so initial storefront load stays unaffected.
 */
export async function downloadInvoicePdf({
  orderNumber,
  status = 'pending_payment',
  createdAt,
  expiresAt,
  paidAt,
  customer,
  address,
  b2b,
  shippingZoneName,
  items = [],
  totals,
  settings,
  activeMethod = 'qris',
  selectedBank,
  qrisMerchantName = 'JANOER KOENING ATELIER',
}) {
  const { jsPDF } = await import('jspdf');

  const isPaid = ['paid', 'shipped', 'delivered'].includes(status);
  const docTitle = isPaid ? 'KWITANSI' : 'INVOICE';
  const invoiceNo = formatCommercialInvoiceNumber(orderNumber, createdAt, { isPaid: false });
  const receiptNo = isPaid
    ? formatCommercialInvoiceNumber(orderNumber, paidAt || createdAt, { isPaid: true })
    : '';
  const activeDocNo = isPaid ? receiptNo : invoiceNo;

  const business = {
    name: 'Janoer Koening Batik Atelier',
    tagline: 'Rumah Batik Nusantara',
    address: 'Jl. Slamet Riyadi No. 188, Surakarta & Kemang, Jakarta Selatan',
    email: 'noreply@janoerkoening.my.id',
    phone: '+62 812-3456-7890',
    website: 'www.janoerkoening.my.id',
    ...(settings?.business ?? {}),
  };

  const subtotalIdr = Number(totals?.subtotal_idr ?? 0);
  const shippingIdr = Number(totals?.shipping_idr ?? 0);
  const discountIdr = Number(totals?.discount_idr ?? 0);
  const taxIdr = Number(totals?.tax_idr ?? 0);
  const totalIdr = Number(totals?.total_idr ?? 0);
  const taxMode = totals?.tax_mode ?? settings?.tax?.mode ?? 'included';
  const taxRate = settings?.tax?.rate_percent ?? 11;
  const taxInfo = computeTaxBreakdown({
    subtotalIdr,
    shippingIdr,
    discountIdr,
    taxIdr,
    totalIdr,
    taxMode,
    taxRatePercent: taxRate,
  });

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const pageH = 297;
  const marginX = 16;
  const contentW = pageW - marginX * 2;
  const rightX = pageW - marginX;

  // Color palette matching Keraton Noir v3
  const obsidian = [28, 22, 18];
  const gold = [154, 118, 46];
  const muted = [98, 88, 78];
  const border = [220, 211, 198];
  const paper = [248, 244, 237];
  const paidGreen = [33, 78, 46];

  // Top accent bar
  doc.setFillColor(...gold);
  doc.rect(0, 0, pageW, 3.2, 'F');

  let y = 18;

  // Monogram box
  doc.setFillColor(...obsidian);
  doc.rect(marginX, y - 3, 13, 13, 'F');
  doc.setTextColor(223, 185, 99);
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.text('JK', marginX + 6.5, y + 5.2, { align: 'center' });

  // Issuer identity
  doc.setTextColor(...obsidian);
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.text(business.name, marginX + 16.5, y + 1.5);

  doc.setTextColor(...gold);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(String(business.tagline || '').toUpperCase(), marginX + 16.5, y + 5.8);

  doc.setTextColor(...muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const addrLines = doc.splitTextToSize(business.address, 90);
  doc.text(addrLines, marginX + 16.5, y + 10);
  const contactY = y + 10 + addrLines.length * 3.8;
  doc.text(`${business.phone} | ${business.email}`, marginX + 16.5, contactY);
  doc.text(
    `${business.website || 'www.janoerkoening.my.id'} | ${
      business.npwp ? `NPWP: ${business.npwp}` : 'Status Pajak: Non-PKP'
    }`,
    marginX + 16.5,
    contactY + 3.8,
  );

  // Right document metadata
  doc.setTextColor(...obsidian);
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.text(docTitle, rightX, y + 2, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...gold);
  doc.text(activeDocNo, rightX, y + 7.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...muted);
  let metaY = y + 12.5;
  const metaRows = [
    ...(isPaid ? [['Ref. Invoice', invoiceNo]] : []),
    ['No. Pesanan', orderNumber],
    ['Tanggal Terbit', formatDateId(createdAt || Date.now())],
    ...(isPaid && paidAt
      ? [['Tanggal Lunas', formatDateId(paidAt)]]
      : expiresAt
        ? [['Jatuh Tempo', formatDateId(expiresAt)]]
        : []),
    ...(b2b?.poNumber ? [['No. PO / Ref', b2b.poNumber]] : []),
  ];
  metaRows.forEach(([label, val]) => {
    doc.text(`${label} : ${val}`, rightX, metaY, { align: 'right' });
    metaY += 4;
  });

  // Status pill
  const statusText = isPaid
    ? 'LUNAS'
    : status === 'cancelled'
      ? 'DIBATALKAN'
      : 'MENUNGGU PEMBAYARAN';
  doc.setFillColor(...(isPaid ? [237, 244, 238] : paper));
  doc.setDrawColor(...(isPaid ? [154, 184, 160] : border));
  const pillW = Math.max(26, doc.getTextWidth(statusText) + 8);
  doc.roundedRect(rightX - pillW, metaY - 2.6, pillW, 5.5, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...(isPaid ? paidGreen : obsidian));
  doc.text(statusText, rightX - pillW / 2, metaY + 1.1, { align: 'center' });

  y = Math.max(contactY + 10, metaY + 10);
  doc.setDrawColor(...border);
  doc.setLineWidth(0.3);
  doc.line(marginX, y, rightX, y);
  y += 7;

  // Recipient block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...gold);
  doc.text(isPaid ? 'DITERIMA DARI:' : 'DITAGIHKAN KEPADA:', marginX, y);
  y += 4.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...obsidian);
  const recipientName = b2b?.companyName
    ? `${b2b.companyName} (u.p. ${address?.recipient || customer?.name || '-'})`
    : address?.recipient || customer?.name || '-';
  doc.text(recipientName, marginX, y);
  y += 4.3;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(...muted);
  if (address?.full_address) {
    const recAddr = [
      address.full_address,
      [address.city, address.province, address.postal_code].filter(Boolean).join(', '),
    ].join('\n');
    const recLines = doc.splitTextToSize(recAddr, contentW * 0.68);
    doc.text(recLines, marginX, y);
    y += recLines.length * 4;
  }
  const contactLine = [address?.phone || customer?.phone, customer?.email]
    .filter(Boolean)
    .join(' | ');
  if (contactLine) {
    doc.text(contactLine, marginX, y);
    y += 4;
  }
  if (b2b?.buyerNpwp) {
    doc.setTextColor(...obsidian);
    doc.text(`NPWP Pembeli: ${b2b.buyerNpwp}`, marginX, y);
    y += 4.2;
  }

  y += 4;

  // Table header
  const col = {
    no: marginX + 1.5,
    desc: marginX + 10,
    qty: marginX + 102,
    unit: marginX + 114,
    price: marginX + 148,
    total: rightX - 1.5,
  };

  const drawTableHeader = (topY) => {
    doc.setFillColor(...paper);
    doc.rect(marginX, topY, contentW, 7.5, 'F');
    doc.setDrawColor(...obsidian);
    doc.setLineWidth(0.35);
    doc.line(marginX, topY + 7.5, rightX, topY + 7.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...obsidian);
    doc.text('No.', col.no, topY + 5);
    doc.text('Deskripsi Karya & Varian', col.desc, topY + 5);
    doc.text('Qty', col.qty, topY + 5, { align: 'right' });
    doc.text('Satuan', col.unit, topY + 5);
    doc.text('Harga Satuan', col.price, topY + 5, { align: 'right' });
    doc.text('Total', col.total, topY + 5, { align: 'right' });
    return topY + 12;
  };

  y = drawTableHeader(y);

  // Table rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  items.forEach((item, index) => {
    const qty = Number(item.qty ?? item.quantity ?? 1);
    const unitPrice = Number(item.unit_price_idr ?? item.price ?? 0);
    const unitLabel = item.unit || resolveItemUnit(item.name, item.category);
    const variantMeta = [item.size || item.selectedSize, item.color || item.selectedColor]
      .filter(Boolean)
      .join(' · ');
    const fullDesc = variantMeta ? `${item.name}\nVarian: ${variantMeta}` : String(item.name || '-');
    const wrapped = doc.splitTextToSize(fullDesc, 84);
    const rowH = Math.max(8, wrapped.length * 4 + 3.5);

    if (y + rowH > pageH - 68) {
      doc.addPage();
      y = 20;
      y = drawTableHeader(y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
    }

    doc.setTextColor(...muted);
    doc.text(String(index + 1), col.no, y);
    doc.setTextColor(...obsidian);
    doc.text(wrapped, col.desc, y);
    doc.text(String(qty), col.qty, y, { align: 'right' });
    doc.setTextColor(...muted);
    doc.text(unitLabel, col.unit, y);
    doc.setTextColor(...obsidian);
    doc.text(formatIdr(unitPrice), col.price, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(formatIdr(unitPrice * qty), col.total, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');

    doc.setDrawColor(...border);
    doc.setLineWidth(0.2);
    doc.line(marginX, y + rowH - 3.5, rightX, y + rowH - 3.5);
    y += rowH;
  });

  y += 4;

  // Check space for totals + payment + signature
  if (y > pageH - 96) {
    doc.addPage();
    y = 22;
  }

  // Totals block (right-aligned)
  const totalsLeft = marginX + 98;
  const drawTotalRow = (label, value, { bold = false } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 10.5 : 8.5);
    doc.setTextColor(...(bold ? obsidian : muted));
    doc.text(label, totalsLeft, y);
    doc.setTextColor(...obsidian);
    doc.text(value, rightX, y, { align: 'right' });
    y += bold ? 6.5 : 5;
  };

  drawTotalRow('Subtotal', formatIdr(subtotalIdr));
  drawTotalRow('Diskon', discountIdr > 0 ? `-${formatIdr(discountIdr)}` : formatIdr(0));
  drawTotalRow(
    shippingZoneName ? `Ongkos Kirim (${shippingZoneName})` : 'Ongkos Kirim',
    formatIdr(shippingIdr),
  );
  if (taxInfo.mode === 'excluded') {
    drawTotalRow(`PPN (${taxInfo.ratePercent}%)`, formatIdr(taxInfo.ppnIdr));
  } else if (taxInfo.mode === 'included') {
    drawTotalRow(`DPP (sebelum PPN ${taxInfo.ratePercent}%)`, formatIdr(taxInfo.dppIdr));
    drawTotalRow(`PPN (${taxInfo.ratePercent}%, termasuk)`, formatIdr(taxInfo.ppnIdr));
  }
  doc.setDrawColor(...obsidian);
  doc.setLineWidth(0.4);
  doc.line(totalsLeft, y - 1.5, rightX, y - 1.5);
  y += 2;
  drawTotalRow('TOTAL', formatIdr(totalIdr), { bold: true });

  // Terbilang box
  y += 1.5;
  const terbilangText = `Terbilang: ${terbilangIdr(totalIdr)}`;
  const terbilangLines = doc.splitTextToSize(terbilangText, contentW - 8);
  const terbH = terbilangLines.length * 4 + 5;
  doc.setFillColor(...paper);
  doc.setDrawColor(...border);
  doc.rect(marginX, y, contentW, terbH, 'FD');
  doc.setFont('times', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(...obsidian);
  doc.text(terbilangLines, marginX + 4, y + 4.8);
  y += terbH + 7;

  // Payment Instructions
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...gold);
  doc.text('METODE & INSTRUKSI PEMBAYARAN', marginX, y);
  y += 4.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...obsidian);

  if (activeMethod === 'qris') {
    doc.text(
      `QRIS (${qrisMerchantName}) - pindai kode QRIS pada halaman invoice online.`,
      marginX,
      y,
    );
    y += 4.2;
  } else if (selectedBank) {
    doc.text(
      `Transfer ${selectedBank.bank} - No. Rek: ${selectedBank.account_number} a.n. ${selectedBank.account_holder}`,
      marginX,
      y,
    );
    y += 4.2;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...muted);
  doc.text(
    `*Harap cantumkan nomor invoice (${invoiceNo}) pada berita transfer untuk percepatan verifikasi.`,
    marginX,
    y,
  );
  y += 6;

  // Statutory e-Meterai note if >= Rp 5.000.000
  if (requiresEMeterai(totalIdr)) {
    const meteraiMsg =
      'Catatan Bea Meterai (UU No. 10/2020): Nilai dokumen Rp 5.000.000 atau lebih dapat memerlukan pembubuhan e-Meterai Rp 10.000 untuk transaksi korporasi/penerimaan uang resmi.';
    const mLines = doc.splitTextToSize(meteraiMsg, contentW - 8);
    const mH = mLines.length * 3.8 + 4.5;
    doc.setFillColor(253, 248, 236);
    doc.setDrawColor(...gold);
    doc.rect(marginX, y, contentW, mH, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(92, 69, 25);
    doc.text(mLines, marginX + 4, y + 4.4);
    y += mH + 7;
  } else {
    y += 4;
  }

  // Signature & Atelier Stamp
  const sigX = rightX - 24;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...muted);
  doc.text('Hormat kami,', sigX, y, { align: 'center' });

  const stampY = y + 12;
  doc.setDrawColor(...(isPaid ? paidGreen : gold));
  doc.setLineWidth(0.5);
  doc.circle(sigX, stampY, 10, 'S');
  doc.setLineWidth(0.2);
  doc.circle(sigX, stampY, 8.2, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  doc.setTextColor(...(isPaid ? paidGreen : gold));
  doc.text(isPaid ? 'LUNAS' : 'ATELIER', sigX, stampY - 0.5, { align: 'center' });
  doc.setFontSize(5);
  doc.text('JANOER KOENING', sigX, stampY + 2.8, { align: 'center' });

  doc.setDrawColor(...obsidian);
  doc.setLineWidth(0.25);
  doc.line(sigX - 22, y + 24, sigX + 22, y + 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...obsidian);
  doc.text(business.name, sigX, y + 28, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(...muted);
  doc.text('Divisi Keuangan & Verifikasi Atelier', sigX, y + 31.5, { align: 'center' });

  // Bottom footnote distinguishing PO, Invoice, and Kwitansi
  doc.setDrawColor(...border);
  doc.setLineWidth(0.2);
  doc.line(marginX, pageH - 16, rightX, pageH - 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(...muted);
  doc.text(
    'Dokumen ini diterbitkan secara elektronik. PO diterbitkan pembeli untuk memesan, Invoice untuk menagih, dan Kwitansi diterbitkan setelah pembayaran lunas.',
    marginX,
    pageH - 11.5,
  );
  doc.text(activeDocNo, rightX, pageH - 11.5, { align: 'right' });

  const safeFile = activeDocNo.replace(/\//g, '-');
  doc.save(`${isPaid ? 'KWITANSI' : 'INVOICE'}-${safeFile.replace(/^(INV|KWT)-/, '')}.pdf`);
}
