import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../hooks/useTranslation';
import Button from '../../components/Button/Button';
import PageMeta from '../../components/Seo/PageMeta';
import '../Account/Account.css';

const hasStrongPassword = (value) =>
  value.length >= 8 &&
  /[A-Z]/.test(value) &&
  /[a-z]/.test(value) &&
  /\d/.test(value);

const ResetPassword = () => {
  const { user, loading, isSupabaseConfigured, updatePassword } = useAuth();
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const rules = [
    { key: 'len', ok: password.length >= 8, label: t('account.ruleLength') },
    { key: 'upper', ok: /[A-Z]/.test(password), label: t('account.ruleUpper') },
    { key: 'lower', ok: /[a-z]/.test(password), label: t('account.ruleLower') },
    { key: 'digit', ok: /\d/.test(password), label: t('account.ruleDigit') },
  ];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!hasStrongPassword(password)) {
      setError(t('account.passwordWeak'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('account.passwordMismatch'));
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(password);
      setDone(true);
    } catch {
      setError(t('account.resetFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="account-page">
      <PageMeta title={t('account.resetTitle')} noIndex />
      <div className="container">
        <div className="account-container">
          <h1>{t('account.resetTitle')}</h1>

          {!isSupabaseConfigured ? (
            <p className="auth-not-configured">{t('account.notConfigured')}</p>
          ) : loading ? (
            <p className="auth-helper" role="status">
              {t('common.loading')}
            </p>
          ) : done ? (
            <div className="auth-notice" role="status">
              <h2>{t('account.resetSuccessTitle')}</h2>
              <p>{t('account.resetSuccessBody')}</p>
              <Link to="/account" className="btn btn-primary btn-medium">
                {t('account.backToSignIn')}
              </Link>
            </div>
          ) : !user ? (
            <div className="auth-notice" role="status">
              <h2>{t('account.resetExpiredTitle')}</h2>
              <p>{t('account.resetExpiredBody')}</p>
              <Link to="/account" className="btn btn-outline btn-medium">
                {t('account.requestNewReset')}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <p className="auth-helper">{t('account.resetLead')}</p>

              <div className="form-group">
                <label htmlFor="new-password">{t('account.newPasswordLabel')}</label>
                <input
                  id="new-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>

              <ul className="password-rules" aria-label={t('account.passwordRulesLabel')}>
                {rules.map((rule) => (
                  <li key={rule.key} className={rule.ok ? 'is-ok' : ''}>
                    {rule.label}
                  </li>
                ))}
              </ul>

              <div className="form-group">
                <label htmlFor="confirm-password">
                  {t('account.confirmPasswordLabel')}
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>

              {error ? (
                <p className="error-message" role="alert">
                  {error}
                </p>
              ) : null}

              <Button
                variant="primary"
                size="large"
                type="submit"
                fullWidth
                disabled={submitting}
              >
                {submitting ? t('account.processing') : t('account.saveNewPassword')}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
