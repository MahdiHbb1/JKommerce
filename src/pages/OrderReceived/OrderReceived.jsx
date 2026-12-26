import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import Button from '../../components/Button/Button';
import PageMeta from '../../components/Seo/PageMeta';
import InvoiceDocument from '../../components/Invoice/InvoiceDocument';
import { loadOrderReceipt } from '../../lib/receiptStore';
import { fetchPublicSettings } from '../../lib/db/catalog.js';
import './OrderReceived.css';

const OrderReceived = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();

  const routeState = location.state || {};
  const queryOrderNumber = searchParams.get('order')?.trim() || '';
  const cachedReceipt =
    !routeState.order?.order_number && queryOrderNumber
      ? loadOrderReceipt(queryOrderNumber)
      : null;

  const receipt = routeState.order?.order_number ? routeState : cachedReceipt || {};
  const order = receipt.order;
  const items = Array.isArray(receipt.items) ? receipt.items : [];
  const [liveSettings, setLiveSettings] = useState(receipt.settings || null);

  useEffect(() => {
    if (liveSettings) return undefined;
    let active = true;
    fetchPublicSettings()
      .then((data) => {
        if (active && data) setLiveSettings(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [liveSettings]);

  if (!order?.order_number) {
    return (
      <div className="order-received-page">
        <PageMeta title={t('checkout.receivedEyebrow')} noIndex />
        <div className="order-received-container">
          <div className="order-received-missing">
            <h1>{t('checkout.receivedNotFoundTitle')}</h1>
            <p>{t('checkout.receivedNotFoundBody')}</p>
            <Button onClick={() => navigate('/order-lookup')}>
              {t('checkout.openLookup')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-received-page">
      <PageMeta title={t('checkout.receivedEyebrow')} noIndex />

      <div className="order-received-container">
        <header className="order-received-header no-print">
          <p className="order-received-eyebrow">
            {t('checkout.receivedEyebrow')}
          </p>
          <h1>{t('checkout.receivedTitle')}</h1>
          <p className="order-received-lead">{t('checkout.receivedLead')}</p>
        </header>

        <InvoiceDocument
          orderNumber={order.order_number}
          status={order.status}
          createdAt={receipt.createdAt || order.created_at}
          expiresAt={order.expires_at}
          paidAt={order.paid_at}
          customer={receipt.customer || { email: receipt.email }}
          address={receipt.address}
          b2b={receipt.b2b}
          shippingZoneName={receipt.shippingZoneName}
          items={items}
          totals={order.totals}
          settings={liveSettings}
          initialMethod={receipt.paymentChannel || 'qris'}
          initialBankCode={receipt.selectedBankCode || 'BCA'}
        />

        <div className="order-received-actions no-print">
          <Button
            onClick={() =>
              navigate(
                `/order-lookup?order=${encodeURIComponent(order.order_number)}`,
                { state: { email: receipt.email || receipt.customer?.email || '' } },
              )
            }
          >
            {t('checkout.trackOrder')}
          </Button>
          <Button variant="outline" onClick={() => navigate('/shop')}>
            {t('cart.continueShopping')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderReceived;
