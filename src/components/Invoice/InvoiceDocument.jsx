import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from '../../hooks/useTranslation';
import { buildQrisPayload, renderQrisSvg } from '../../lib/qris';
import { getColorPreview } from '../../lib/colorPreview';
import { loadOrderReceipt, saveOrderReceipt } from '../../lib/receiptStore';
import Icon from '../ui/Icon';
import './InvoiceDocument.css';

const ALLOWED_PROOF_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PROOF_BYTES = 3 * 1024 * 1024; // 3 MB

const DEFAULT_BUSINESS = {
  name: 'Janoer Koening Batik Atelier',
  tagline: 'Rumah Batik Nusantara',
  address: 'Jl. Slamet Riyadi No. 188, Surakarta & Kemang, Jakarta Selatan',
  email: 'atelier@janoerkoening.id',
  phone: '+62 812-3456-7890',
};

const DEFAULT_PAYMENT = {
  qris: {
    enabled: true,
    merchant_name: 'JANOER KOENING ATELIER',
    merchant_city: 'SURAKARTA',
    nmid: 'ID1026000018942',
    label: 'QRIS (GoPay, OVO, DANA, ShopeePay, Mobile Banking)',
    note: 'Pindai kode QRIS dengan aplikasi e-wallet atau mobile banking Anda. Nominal otomatis mengikuti total tagihan.',
  },
  bank_accounts: [
    {
      code: 'BCA',
      bank: 'Bank BCA',
      account_number: '0158 2940 11',
      account_holder: 'PT Janoer Koening Atelier',
      branch: 'KCU Surakarta',
    },
    {
      code: 'MANDIRI',
      bank: 'Bank Mandiri',
      account_number: '1380 0241 9088 2',
      account_holder: 'PT Janoer Koening Atelier',
      branch: 'KC Solo Slamet Riyadi',
    },
    {
      code: 'BNI',
      bank: 'Bank BNI',
      account_number: '0891 4420 55',
      account_holder: 'PT Janoer Koening Atelier',
      branch: 'KC Yogyakarta',
    },
  ],
};

const normalizeBankAccounts = (payment) =>
  Array.isArray(payment?.bank_accounts) && payment.bank_accounts.length > 0
    ? payment.bank_accounts
    : DEFAULT_PAYMENT.bank_accounts;

const InvoiceDocument = ({
  orderNumber,
  status = 'pending_payment',
  createdAt,
  expiresAt,
  customer,
  address,
  shippingZoneName,
  items = [],
  totals,
  settings,
  initialMethod = 'qris',
  initialBankCode = 'BCA',
}) => {
  const { t, language, formatCurrency } = useTranslation();
  const business = { ...DEFAULT_BUSINESS, ...(settings?.business ?? {}) };
  const paymentConfig = settings?.payment ?? {};
  const qrisConfig = { ...DEFAULT_PAYMENT.qris, ...(paymentConfig.qris ?? {}) };
  const bankAccounts = normalizeBankAccounts(paymentConfig);

  const [activeMethod, setActiveMethod] = useState(
    initialMethod === 'bank_transfer' ? 'bank_transfer' : 'qris',
  );
  const [selectedBankCode, setSelectedBankCode] = useState(
    initialBankCode || bankAccounts[0]?.code || 'BCA',
  );
  const [qrisSvg, setQrisSvg] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [proofOpen, setProofOpen] = useState(false);
  const [proofSender, setProofSender] = useState(customer?.name || '');
  const [proofBank, setProofBank] = useState(
    initialMethod === 'bank_transfer' ? initialBankCode || 'BCA' : 'QRIS',
  );
  const [proofRef, setProofRef] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [proofPreviewUrl, setProofPreviewUrl] = useState('');
  const [proofError, setProofError] = useState('');
  const [savedProof, setSavedProof] = useState(
    () => loadOrderReceipt(orderNumber)?.manualProof || null,
  );

  const totalIdr = Number(totals?.total_idr ?? 0);
  const subtotalIdr = Number(totals?.subtotal_idr ?? 0);
  const shippingIdr = Number(totals?.shipping_idr ?? 0);
  const discountIdr = Number(totals?.discount_idr ?? 0);
  const taxIdr = Number(totals?.tax_idr ?? 0);
  const taxMode = totals?.tax_mode ?? settings?.tax?.mode ?? 'included';
  const invoiceId = `INV-${orderNumber}`;

  const qrisPayload = useMemo(
    () =>
      buildQrisPayload({
        merchantName: qrisConfig.merchant_name,
        merchantCity: qrisConfig.merchant_city,
        nmid: qrisConfig.nmid,
        amountIdr: totalIdr,
        reference: orderNumber,
      }),
    [qrisConfig.merchant_name, qrisConfig.merchant_city, qrisConfig.nmid, totalIdr, orderNumber],
  );

  useEffect(() => {
    let active = true;
    renderQrisSvg(qrisPayload)
      .then((svg) => {
        if (active) setQrisSvg(svg);
      })
      .catch((error) => {
        console.error('Gagal membuat kode QRIS:', error);
      });
    return () => {
      active = false;
    };
  }, [qrisPayload]);

  const formatDateTime = (raw) => {
    if (!raw) return '-';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '-';
    return new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-US', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(d);
  };

  const statusLabel = (() => {
    if (status === 'pending_payment') return t('invoice.statusPending');
    if (status === 'paid') return t('invoice.statusPaid');
    if (status === 'shipped') return t('orders.statusShipped');
    if (status === 'delivered') return t('orders.statusDelivered');
    if (status === 'cancelled') return t('orders.statusCancelled');
    return status;
  })();

  const copyValue = async (key, text) => {
    try {
      await navigator.clipboard?.writeText(String(text));
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  const selectedBank =
    bankAccounts.find((b) => b.code === selectedBankCode) ?? bankAccounts[0];

  const handleProofFileChange = (event) => {
    setProofError('');
    const file = event.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_PROOF_TYPES.includes(file.type)) {
      setProofError('Format file harus JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > MAX_PROOF_BYTES) {
      setProofError('Ukuran file maksimal 3 MB.');
      return;
    }
    setProofFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProofPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProofSubmit = (event) => {
    event.preventDefault();
    setProofError('');
    if (proofSender.trim().length < 2) {
      setProofError('Masukkan nama pengirim sesuai rekening/e-wallet.');
      return;
    }
    if (!proofBank.trim()) {
      setProofError('Pilih atau tulis bank / e-wallet asal.');
      return;
    }

    const proofRecord = {
      senderName: proofSender.trim(),
      sourceChannel: proofBank.trim(),
      reference: proofRef.trim(),
      amountIdr: totalIdr,
      fileName: proofFileName,
      previewDataUrl: proofPreviewUrl.length <= 400_000 ? proofPreviewUrl : '',
      submittedAt: new Date().toISOString(),
    };
    const existing = loadOrderReceipt(orderNumber) || {};
    saveOrderReceipt(orderNumber, { ...existing, manualProof: proofRecord });
    setSavedProof(proofRecord);
    setProofOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyInvoiceSummary = () => {
    const methodLabel =
      activeMethod === 'qris'
        ? `QRIS (${qrisConfig.merchant_name})`
        : `Transfer Bank ${selectedBank?.bank} - ${selectedBank?.account_number} a.n. ${selectedBank?.account_holder}`;
    const itemLines = items
      .map((item) => {
        const meta = [item.size || item.selectedSize, item.color || item.selectedColor]
          .filter(Boolean)
          .join(', ');
        const qty = Number(item.qty ?? item.quantity ?? 1);
        const unit = Number(item.unit_price_idr ?? item.price ?? 0);
        return `- ${item.name}${meta ? ` (${meta})` : ''} x${qty}: ${formatCurrency(unit * qty)}`;
      })
      .join('\n');

    const text = [
      `${business.name} - INVOICE ${invoiceId}`,
      `No. Pesanan: ${orderNumber}`,
      `Status: ${statusLabel}`,
      `Tanggal: ${formatDateTime(createdAt || Date.now())}`,
      '',
      'Rincian Karya:',
      itemLines,
      '',
      `Subtotal: ${formatCurrency(subtotalIdr)}`,
      `Ongkos Kirim: ${formatCurrency(shippingIdr)}`,
      ...(discountIdr > 0 ? [`Diskon: -${formatCurrency(discountIdr)}`] : []),
      `Total Tagihan: ${formatCurrency(totalIdr)}`,
      `Metode Pembayaran: ${methodLabel}`,
    ].join('\n');

    copyValue('summary', text);
  };

  const whatsappNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Halo ${business.name}, saya ingin konfirmasi pembayaran untuk Invoice ${invoiceId} (Pesanan ${orderNumber}) sebesar ${formatCurrency(totalIdr)} melalui ${
          activeMethod === 'qris' ? 'QRIS' : `Transfer Bank ${selectedBank?.bank || ''}`
        }.`,
      )}`
    : '';

  return (
    <article className="atelier-invoice" aria-labelledby="invoice-heading">
      {/* Header */}
      <header className="atelier-invoice__head">
        <div>
          <p className="atelier-invoice__brand">{business.name}</p>
          <p className="atelier-invoice__tagline">{business.tagline}</p>
          <p className="atelier-invoice__contact">
            {business.address}
            <br />
            {business.email} · {business.phone}
          </p>
        </div>

        <div className="atelier-invoice__meta">
          <h2 id="invoice-heading" className="atelier-invoice__title">
            {t('invoice.title')}
          </h2>
          <p className="atelier-invoice__id">{invoiceId}</p>
          <span className={`atelier-invoice__status is-${status}`}>{statusLabel}</span>
        </div>
      </header>

      {/* Order & Customer Details */}
      <div className="atelier-invoice__grid">
        <dl className="atelier-invoice__facts">
          <div>
            <dt>{t('checkout.orderNumber')}</dt>
            <dd className="tabular-nums">{orderNumber}</dd>
          </div>
          <div>
            <dt>{t('invoice.issueDate')}</dt>
            <dd>{formatDateTime(createdAt || Date.now())}</dd>
          </div>
          {expiresAt && status === 'pending_payment' && (
            <div>
              <dt>{t('checkout.paymentDeadline')}</dt>
              <dd>{formatDateTime(expiresAt)}</dd>
            </div>
          )}
        </dl>

        <div className="atelier-invoice__recipient">
          <p className="atelier-invoice__section-label">{t('invoice.billTo')}</p>
          <p className="atelier-invoice__recipient-name">
            {address?.recipient || customer?.name || '-'}
          </p>
          {(customer?.email || customer?.phone || address?.phone) && (
            <p className="atelier-invoice__recipient-meta">
              {[address?.phone || customer?.phone, customer?.email]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
          {address?.full_address && (
            <p className="atelier-invoice__recipient-addr">
              {address.full_address}
              <br />
              {[address.city, address.province].filter(Boolean).join(', ')}{' '}
              {address.postal_code || ''}
            </p>
          )}
        </div>
      </div>

      {/* Itemized Table */}
      <div className="atelier-invoice__table-wrap">
        <table className="atelier-invoice__table">
          <thead>
            <tr>
              <th>{t('invoice.colItem')}</th>
              <th>{t('invoice.colVariant')}</th>
              <th className="is-num">{t('invoice.colQty')}</th>
              <th className="is-num">{t('invoice.colUnit')}</th>
              <th className="is-num">{t('invoice.colTotal')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const qty = Number(item.qty ?? item.quantity ?? 1);
              const unit = Number(item.unit_price_idr ?? item.price ?? 0);
              const size = item.size || item.selectedSize;
              const color = item.color || item.selectedColor;
              const colorPreview = color ? getColorPreview(color) : null;
              return (
                <tr key={`${item.name}-${idx}`}>
                  <td className="atelier-invoice__item-name">{item.name}</td>
                  <td>
                    <span className="atelier-invoice__variant">
                      {colorPreview && (
                        <span
                          className="atelier-invoice__swatch"
                          style={{ backgroundColor: colorPreview.swatch }}
                          aria-hidden="true"
                        />
                      )}
                      {[size, color].filter(Boolean).join(' · ') || '-'}
                    </span>
                  </td>
                  <td className="is-num tabular-nums">{qty}</td>
                  <td className="is-num tabular-nums">{formatCurrency(unit)}</td>
                  <td className="is-num tabular-nums">{formatCurrency(unit * qty)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <dl className="atelier-invoice__totals">
        <div>
          <dt>{t('checkout.subtotal')}</dt>
          <dd className="tabular-nums">{formatCurrency(subtotalIdr)}</dd>
        </div>
        <div>
          <dt>
            {t('checkout.shipping')}
            {shippingZoneName ? ` (${shippingZoneName})` : ''}
          </dt>
          <dd className="tabular-nums">{formatCurrency(shippingIdr)}</dd>
        </div>
        {discountIdr > 0 && (
          <div>
            <dt>{t('checkout.discount')}</dt>
            <dd className="tabular-nums">-{formatCurrency(discountIdr)}</dd>
          </div>
        )}
        {taxMode === 'excluded' && (
          <div>
            <dt>{t('checkout.taxLine', { rate: settings?.tax?.rate_percent ?? 11 })}</dt>
            <dd className="tabular-nums">{formatCurrency(taxIdr)}</dd>
          </div>
        )}
        <div className="is-grand">
          <dt>{t('invoice.grandTotal')}</dt>
          <dd className="tabular-nums">{formatCurrency(totalIdr)}</dd>
        </div>
        {taxMode === 'included' && (
          <p className="atelier-invoice__tax-note">
            {t('checkout.taxIncludedNote')}
            {taxIdr > 0 ? ` (${formatCurrency(taxIdr)})` : ''}
          </p>
        )}
      </dl>

      {/* Interactive Payment Instructions (QRIS & Bank Transfer) */}
      {status === 'pending_payment' && (
        <section className="atelier-invoice__payment" aria-label={t('invoice.paymentInstructions')}>
          <div className="atelier-invoice__payment-head">
            <h3>{t('invoice.paymentInstructions')}</h3>
            <div className="atelier-invoice__method-tabs no-print" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeMethod === 'qris'}
                className={activeMethod === 'qris' ? 'is-active' : ''}
                onClick={() => setActiveMethod('qris')}
              >
                {t('checkout.methodQrisShort')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMethod === 'bank_transfer'}
                className={activeMethod === 'bank_transfer' ? 'is-active' : ''}
                onClick={() => setActiveMethod('bank_transfer')}
              >
                {t('checkout.methodBankShort')}
              </button>
            </div>
          </div>

          {activeMethod === 'qris' ? (
            <div className="atelier-invoice__qris">
              <div className="atelier-invoice__qris-card">
                <div className="atelier-invoice__qris-top">
                  <strong>QRIS</strong>
                  <span>{qrisConfig.nmid}</span>
                </div>
                {qrisSvg ? (
                  <div
                    className="atelier-invoice__qris-svg"
                    dangerouslySetInnerHTML={{ __html: qrisSvg }}
                    aria-label={`QRIS ${qrisConfig.merchant_name} ${formatCurrency(totalIdr)}`}
                  />
                ) : (
                  <div className="atelier-invoice__qris-loading">{t('common.loading')}</div>
                )}
                <p className="atelier-invoice__qris-merchant">{qrisConfig.merchant_name}</p>
                <p className="atelier-invoice__qris-city">{qrisConfig.merchant_city}</p>
              </div>

              <div className="atelier-invoice__qris-info">
                <p className="atelier-invoice__amount-label">{t('invoice.exactAmount')}</p>
                <div className="atelier-invoice__copy-row">
                  <strong className="atelier-invoice__amount tabular-nums">
                    {formatCurrency(totalIdr)}
                  </strong>
                  <button
                    type="button"
                    className="atelier-invoice__copy-btn no-print"
                    onClick={() => copyValue('amount-qris', totalIdr)}
                  >
                    <Icon name={copiedKey === 'amount-qris' ? 'check' : 'copy'} size={14} />
                    <span>{copiedKey === 'amount-qris' ? t('invoice.copied') : t('invoice.copy')}</span>
                  </button>
                </div>
                <p className="atelier-invoice__pay-note">{qrisConfig.note}</p>
                <p className="atelier-invoice__apps">
                  GoPay · OVO · DANA · ShopeePay · BCA Mobile · Livin&apos; Mandiri · BNI Mobile
                </p>
              </div>
            </div>
          ) : (
            <div className="atelier-invoice__banks">
              <div className="atelier-invoice__bank-list">
                {bankAccounts.map((acct) => {
                  const isSelected = selectedBank?.code === acct.code;
                  return (
                    <div
                      key={acct.code}
                      className={`atelier-invoice__bank-card${isSelected ? ' is-selected' : ''}`}
                    >
                      <button
                        type="button"
                        className="atelier-invoice__bank-select"
                        onClick={() => setSelectedBankCode(acct.code)}
                        aria-pressed={isSelected}
                      >
                        <strong>{acct.bank}</strong>
                        <span>{acct.branch}</span>
                      </button>
                      <div className="atelier-invoice__bank-num-row">
                        <span className="atelier-invoice__bank-num tabular-nums">
                          {acct.account_number}
                        </span>
                        <button
                          type="button"
                          className="atelier-invoice__copy-btn no-print"
                          onClick={() =>
                            copyValue(`bank-${acct.code}`, acct.account_number.replace(/\s+/g, ''))
                          }
                        >
                          <Icon name={copiedKey === `bank-${acct.code}` ? 'check' : 'copy'} size={14} />
                          <span>
                            {copiedKey === `bank-${acct.code}`
                              ? t('invoice.copied')
                              : t('invoice.copyAccount')}
                          </span>
                        </button>
                      </div>
                      <p className="atelier-invoice__bank-holder">a.n. {acct.account_holder}</p>
                    </div>
                  );
                })}
              </div>

              <div className="atelier-invoice__bank-total">
                <span>{t('invoice.exactAmount')}</span>
                <div className="atelier-invoice__copy-row">
                  <strong className="tabular-nums">{formatCurrency(totalIdr)}</strong>
                  <button
                    type="button"
                    className="atelier-invoice__copy-btn no-print"
                    onClick={() => copyValue('amount-bank', totalIdr)}
                  >
                    <Icon name={copiedKey === 'amount-bank' ? 'check' : 'copy'} size={14} />
                    <span>{copiedKey === 'amount-bank' ? t('invoice.copied') : t('invoice.copy')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          <p className="atelier-invoice__demo-note">{t('invoice.verificationNote')}</p>

          {/* Manual Payment Proof Confirmation */}
          <div className="atelier-invoice__proof no-print">
            {savedProof ? (
              <div className="atelier-invoice__proof-done" role="status">
                <strong>Konfirmasi Pembayaran Tercatat</strong>
                <p>
                  Pengirim: {savedProof.senderName} ({savedProof.sourceChannel}) ·{' '}
                  {formatCurrency(savedProof.amountIdr)}
                  {savedProof.reference ? ` · Ref: ${savedProof.reference}` : ''}
                  {savedProof.fileName ? ` · Lampiran: ${savedProof.fileName}` : ''}
                </p>
                <p className="atelier-invoice__proof-hint">
                  Simpan bukti transfer asli Anda. Tim atelier akan memverifikasi mutasi
                  dan memperbarui status pesanan ke Lunas.
                </p>
                <button
                  type="button"
                  className="atelier-invoice__copy-btn"
                  onClick={() => setProofOpen((prev) => !prev)}
                >
                  {proofOpen ? 'Tutup Form' : 'Ubah Konfirmasi'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="atelier-invoice__proof-toggle"
                aria-expanded={proofOpen}
                onClick={() => setProofOpen((prev) => !prev)}
              >
                {proofOpen
                  ? 'Tutup Form Konfirmasi Pembayaran'
                  : 'Sudah Transfer / Scan QRIS? Konfirmasi & Unggah Bukti Bayar'}
              </button>
            )}

            {proofOpen ? (
              <form className="atelier-invoice__proof-form" onSubmit={handleProofSubmit} noValidate>
                <div className="atelier-invoice__proof-grid">
                  <div className="atelier-invoice__proof-field">
                    <label htmlFor={`proof-sender-${orderNumber}`}>Nama Pengirim *</label>
                    <input
                      id={`proof-sender-${orderNumber}`}
                      type="text"
                      value={proofSender}
                      onChange={(e) => setProofSender(e.target.value)}
                      placeholder="Sesuai rekening atau e-wallet"
                      required
                    />
                  </div>
                  <div className="atelier-invoice__proof-field">
                    <label htmlFor={`proof-bank-${orderNumber}`}>Bank / E-Wallet Asal *</label>
                    <input
                      id={`proof-bank-${orderNumber}`}
                      type="text"
                      value={proofBank}
                      onChange={(e) => setProofBank(e.target.value)}
                      placeholder="Contoh: BCA, Mandiri, GoPay"
                      required
                    />
                  </div>
                  <div className="atelier-invoice__proof-field">
                    <label htmlFor={`proof-ref-${orderNumber}`}>No. Referensi (Opsional)</label>
                    <input
                      id={`proof-ref-${orderNumber}`}
                      type="text"
                      value={proofRef}
                      onChange={(e) => setProofRef(e.target.value)}
                      placeholder="Kode referensi transaksi"
                    />
                  </div>
                  <div className="atelier-invoice__proof-field">
                    <label htmlFor={`proof-file-${orderNumber}`}>
                      Unggah Bukti (JPG/PNG/WebP, maks. 3 MB)
                    </label>
                    <input
                      id={`proof-file-${orderNumber}`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProofFileChange}
                    />
                  </div>
                </div>

                {proofPreviewUrl ? (
                  <div className="atelier-invoice__proof-preview">
                    <img src={proofPreviewUrl} alt="Pratinjau bukti transfer" />
                    <span>{proofFileName}</span>
                  </div>
                ) : null}

                {proofError ? (
                  <p className="atelier-invoice__proof-error" role="alert">
                    {proofError}
                  </p>
                ) : null}

                <button type="submit" className="atelier-invoice__action-primary">
                  Kirim Konfirmasi Pembayaran
                </button>
              </form>
            ) : null}
          </div>
        </section>
      )}

      {/* Action Bar (hidden when printing) */}
      <footer className="atelier-invoice__actions no-print">
        <button
          type="button"
          className="atelier-invoice__action-primary"
          onClick={handlePrint}
        >
          <span>{t('invoice.printPdf')}</span>
        </button>
        <button
          type="button"
          className="atelier-invoice__action-outline"
          onClick={handleCopyInvoiceSummary}
        >
          <Icon name={copiedKey === 'summary' ? 'check' : 'copy'} size={16} />
          <span>{copiedKey === 'summary' ? t('invoice.copiedSummary') : t('invoice.copySummary')}</span>
        </button>
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="atelier-invoice__action-outline"
          >
            <Icon name="share" size={16} />
            <span>{t('invoice.confirmWhatsapp')}</span>
          </a>
        )}
      </footer>
    </article>
  );
};

InvoiceDocument.propTypes = {
  orderNumber: PropTypes.string.isRequired,
  status: PropTypes.string,
  createdAt: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  expiresAt: PropTypes.string,
  customer: PropTypes.object,
  address: PropTypes.object,
  shippingZoneName: PropTypes.string,
  items: PropTypes.array,
  totals: PropTypes.object,
  settings: PropTypes.object,
  initialMethod: PropTypes.string,
  initialBankCode: PropTypes.string,
};

export default InvoiceDocument;
