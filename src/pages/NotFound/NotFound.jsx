import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import PageMeta from '../../components/Seo/PageMeta';
import './NotFound.css';

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <div className="not-found-page">
      <PageMeta
        title={t('notFound.title')}
        description={t('notFound.description')}
        noIndex={true}
      />
      <div className="container">
        <div className="not-found-content">
          <div className="not-found-numeral" aria-hidden="true">
            <span>404</span>
          </div>

          <div className="not-found-text">
            <p className="not-found-kicker">{t('notFound.kicker')}</p>
            <h1>{t('notFound.heading')}</h1>
            <p className="subtitle">{t('notFound.subtitle')}</p>
            <p className="description">{t('notFound.body')}</p>

            <div className="not-found-actions">
              <Link to="/" className="btn btn-primary btn-large">
                {t('notFound.backHome')}
              </Link>
              <Link to="/shop" className="btn btn-outline btn-large">
                {t('notFound.browseCollection')}
              </Link>
            </div>

            <div className="suggestions">
              <h2>{t('notFound.suggestionsTitle')}</h2>
              <ul>
                <li>
                  <Link to="/shop">{t('notFound.linkShop')}</Link>
                </li>
                <li>
                  <Link to="/about">{t('notFound.linkAbout')}</Link>
                </li>
                <li>
                  <Link to="/cart">{t('notFound.linkCart')}</Link>
                </li>
                <li>
                  <Link to="/wishlist">{t('notFound.linkWishlist')}</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
