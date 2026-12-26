import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../hooks/useTranslation';
import Button from '../../components/Button/Button';
import PageMeta from '../../components/Seo/PageMeta';
import TurnstileWidget from '../../components/Security/TurnstileWidget';
import './Account.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const hasStrongPassword = (value) =>
  value.length >= 8 &&
  /[A-Z]/.test(value) &&
  /[a-z]/.test(value) &&
  /\d/.test(value);

const TURNSTILE_ENABLED = Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);

const Account = () => {
  const {
    user,
    signIn,
    signUp,
    signOut,
    resendVerification,
    resetPassword,
    isSupabaseConfigured,
  } = useAuth();
  const { t, language } = useTranslation();
  const [searchParams] = useSearchParams();
  const verifiedParam = searchParams.get('verified') === '1';

  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const getAuthErrorKey = (message = '') => {
    if (/invalid login credentials/i.test(message)) {
      return 'account.invalidCredentials';
    }
    if (/email not confirmed/i.test(message)) {
      return 'account.emailNotConfirmed';
    }
    if (/user already registered/i.test(message)) {
      return 'account.userExists';
    }
    if (/password should be at least/i.test(message)) {
      return 'account.passwordWeak';
    }
    if (/captcha/i.test(message)) {
      return 'account.captchaRequired';
    }
    if (/rate limit/i.test(message)) {
      return 'account.rateLimited';
    }
    return 'account.authFailed';
  };

  const resetFeedback = () => {
    setError('');
    setNotice('');
    setForgotSent(false);
    setCaptchaToken('');
    setCaptchaResetKey((k) => k + 1);
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setPendingVerifyEmail('');
    resetFeedback();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError(t('validation.emailInvalid'));
      return;
    }

    if (mode === 'signup' && !hasStrongPassword(password)) {
      setError(t('account.passwordWeak'));
      return;
    }

    if (TURNSTILE_ENABLED && !captchaToken) {
      setError(t('account.captchaRequired'));
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(cleanEmail, password, { captchaToken });
      } else if (mode === 'signup') {
        const result = await signUp(cleanEmail, password, { captchaToken });
        if (!result?.session) {
          setPendingVerifyEmail(cleanEmail);
          setResendCooldown(60);
        }
      } else if (mode === 'forgot') {
        await resetPassword(cleanEmail, { captchaToken });
        setForgotSent(true);
      }
    } catch (err) {
      const msg = err?.message || '';
      if (mode === 'login' && /email not confirmed/i.test(msg)) {
        setPendingVerifyEmail(cleanEmail);
      }
      setError(t(getAuthErrorKey(msg)));
      setCaptchaToken('');
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    const targetEmail = (pendingVerifyEmail || email).trim();
    if (!targetEmail || resendCooldown > 0 || resending) return;

    setResending(true);
    setError('');
    setNotice('');
    try {
      await resendVerification(targetEmail, { captchaToken });
      setNotice(t('account.resendSuccess'));
      setResendCooldown(60);
    } catch (err) {
      setError(t(getAuthErrorKey(err?.message)));
    } finally {
      setResending(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      setError(t('account.signOutFailed'));
    }
  };

  const passwordRules = [
    { key: 'len', ok: password.length >= 8, label: t('account.ruleLength') },
    { key: 'upper', ok: /[A-Z]/.test(password), label: t('account.ruleUpper') },
    { key: 'lower', ok: /[a-z]/.test(password), label: t('account.ruleLower') },
    { key: 'digit', ok: /\d/.test(password), label: t('account.ruleDigit') },
  ];

  if (!isSupabaseConfigured) {
    return (
      <div className="account-page">
        <PageMeta
          title={t('account.title')}
          description={t('account.metaDescription')}
        />
        <div className="container">
          <div className="account-container">
            <h1>{t('account.title')}</h1>
            <p className="auth-not-configured">{t('account.notConfigured')}</p>
            <div className="account-quick-links">
              <Link to="/order-lookup" className="account-quick-link">
                {t('footer.trackOrder')}
              </Link>
              <Link to="/wishlist" className="account-quick-link">
                {t('nav.wishlist')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (user) {
    const isVerified = Boolean(user.email_confirmed_at);
    return (
      <div className="account-page">
        <PageMeta
          title={t('account.title')}
          description={t('account.metaDescription')}
        />
        <div className="container">
          <div className="account-container">
            <h1>{t('nav.account')}</h1>
            <div className="account-details">
              <div className="account-info">
                <h2>{t('account.profileTitle')}</h2>
                <p>
                  <strong>{t('account.emailLabel')}:</strong> {user.email}{' '}
                  <span className={`auth-badge${isVerified ? ' is-verified' : ''}`}>
                    {isVerified ? t('account.verifiedBadge') : t('account.unverifiedBadge')}
                  </span>
                </p>
                <p className="account-uid">
                  <strong>{t('account.userIdLabel')}:</strong> {user.id}
                </p>
              </div>

              <div className="account-quick-links">
                <Link to="/orders" className="account-quick-link">
                  {t('nav.orders')}
                </Link>
                <Link to="/wishlist" className="account-quick-link">
                  {t('nav.wishlist')}
                </Link>
              </div>

              {error ? (
                <p className="error-message" role="alert">
                  {error}
                </p>
              ) : null}

              <div className="account-actions">
                <Button variant="outline" size="large" onClick={handleSignOut}>
                  {t('account.signOut')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pageHeading =
    mode === 'signup'
      ? t('account.createAccount')
      : mode === 'forgot'
        ? t('account.forgotTitle')
        : t('account.signIn');

  return (
    <div className="account-page">
      <PageMeta title={pageHeading} description={t('account.metaDescription')} />
      <div className="container">
        <div className="account-container">
          <h1>{pageHeading}</h1>

          {verifiedParam ? (
            <p className="auth-success" role="status">
              {t('account.emailVerifiedBanner')}
            </p>
          ) : null}

          {pendingVerifyEmail ? (
            <div className="auth-notice" role="status">
              <h2>{t('account.verifyEmailTitle')}</h2>
              <p>{t('account.verifyEmailBody', { email: pendingVerifyEmail })}</p>
              {notice ? <p className="auth-success">{notice}</p> : null}
              {error ? (
                <p className="error-message" role="alert">
                  {error}
                </p>
              ) : null}
              <div className="auth-notice__actions">
                <Button
                  type="button"
                  variant="outline"
                  size="medium"
                  onClick={handleResendVerification}
                  disabled={resendCooldown > 0 || resending}
                >
                  {resendCooldown > 0
                    ? t('account.resendCooldown', { seconds: resendCooldown })
                    : t('account.resendVerification')}
                </Button>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => switchMode('login')}
                >
                  {t('account.backToSignIn')}
                </button>
              </div>
            </div>
          ) : forgotSent ? (
            <div className="auth-notice" role="status">
              <h2>{t('account.forgotSentTitle')}</h2>
              <p>{t('account.forgotSentBody')}</p>
              <button
                type="button"
                className="link-button"
                onClick={() => switchMode('login')}
              >
                {t('account.backToSignIn')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {mode === 'forgot' ? (
                <p className="auth-helper">{t('account.forgotLead')}</p>
              ) : null}

              <div className="form-group">
                <label htmlFor="email">{t('account.emailLabel')}</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              {mode !== 'forgot' ? (
                <div className="form-group">
                  <div className="auth-label-row">
                    <label htmlFor="password">{t('account.passwordLabel')}</label>
                    {mode === 'login' ? (
                      <button
                        type="button"
                        className="auth-forgot-link"
                        onClick={() => switchMode('forgot')}
                      >
                        {t('account.forgotPasswordLink')}
                      </button>
                    ) : null}
                  </div>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    minLength={mode === 'signup' ? 8 : 6}
                  />
                </div>
              ) : null}

              {mode === 'signup' ? (
                <ul className="password-rules" aria-label={t('account.passwordRulesLabel')}>
                  {passwordRules.map((rule) => (
                    <li key={rule.key} className={rule.ok ? 'is-ok' : ''}>
                      {rule.label}
                    </li>
                  ))}
                </ul>
              ) : null}

              <TurnstileWidget
                language={language === 'en' ? 'en' : 'id'}
                resetKey={captchaResetKey}
                onVerify={(token) => {
                  setCaptchaToken(token);
                  if (token && error === t('account.captchaRequired')) {
                    setError('');
                  }
                }}
              />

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
                disabled={loading}
              >
                {loading
                  ? t('account.processing')
                  : mode === 'login'
                    ? t('account.signIn')
                    : mode === 'signup'
                      ? t('account.createAccount')
                      : t('account.sendResetLink')}
              </Button>
            </form>
          )}

          {!pendingVerifyEmail && !forgotSent ? (
            <p className="auth-switch">
              {mode === 'login' ? (
                <>
                  {t('account.switchToSignUp')}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="link-button"
                  >
                    {t('account.signUp')}
                  </button>
                </>
              ) : (
                <>
                  {t('account.switchToSignIn')}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="link-button"
                  >
                    {t('account.signIn')}
                  </button>
                </>
              )}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default Account;
