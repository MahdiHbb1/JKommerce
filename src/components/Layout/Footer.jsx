import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="container-custom">
        <div className="footer-content">
          {/* Brand colophon */}
          <div className="footer-section footer-section--brand">
            <p className="footer-brand">Janoer Koening</p>
            <p className="footer-tagline">{t('footer.tagline')}</p>
            <p className="footer-description">{t('footer.description')}</p>
          </div>

          {/* Collection links */}
          <div className="footer-section">
            <h2 className="footer-title">{t('footer.collectionHeading')}</h2>
            <ul className="footer-links">
              <li>
                <Link to="/shop">{t('footer.shopCollection')}</Link>
              </li>
              <li>
                <Link to="/shop?category=Batik Tulis">{t('home.batikTulis')}</Link>
              </li>
              <li>
                <Link to="/shop?category=Batik Cap">{t('home.batikCap')}</Link>
              </li>
              <li>
                <Link to="/shop?category=Batik Printing">{t('home.batikPrinting')}</Link>
              </li>
            </ul>
          </div>

          {/* Service & Account links */}
          <div className="footer-section">
            <h2 className="footer-title">{t('footer.accountArea')}</h2>
            <ul className="footer-links">
              <li>
                <Link to="/about">{t('nav.about')}</Link>
              </li>
              <li>
                <Link to="/order-lookup">{t('footer.trackOrder')}</Link>
              </li>
              <li>
                <Link to="/orders">{t('nav.orders')}</Link>
              </li>
              <li>
                <Link to="/wishlist">{t('nav.wishlist')}</Link>
              </li>
              <li>
                <Link to="/account">{t('nav.account')}</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p>{t('footer.copyright', { year: currentYear })}</p>
          <p className="footer-bottom-note">{t('footer.colophonNote')}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
