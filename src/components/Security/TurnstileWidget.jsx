import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import './TurnstileWidget.css';

const TURNSTILE_SCRIPT_ID = 'cf-turnstile-script';
const TURNSTILE_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptPromise = null;

function loadTurnstileScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('no_window'));
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(TURNSTILE_SCRIPT_ID);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.turnstile));
      existing.addEventListener('error', () => reject(new Error('turnstile_load_failed')));
      return;
    }

    const script = document.createElement('script');
    script.id = TURNSTILE_SCRIPT_ID;
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        reject(new Error('turnstile_missing'));
      }
    };
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('turnstile_load_failed'));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Explicit Cloudflare Turnstile widget.
 * Renders nothing when no site key is configured so local dev and unit tests
 * continue to run cleanly until the owner sets VITE_TURNSTILE_SITE_KEY.
 */
const TurnstileWidget = ({
  siteKey,
  onVerify,
  onExpire,
  onError,
  theme = 'light',
  language = 'id',
  resetKey = 0,
}) => {
  const effectiveKey = siteKey ?? import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '';
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const callbacksRef = useRef({ onVerify, onExpire, onError });

  useEffect(() => {
    callbacksRef.current = { onVerify, onExpire, onError };
  }, [onVerify, onExpire, onError]);

  useEffect(() => {
    if (!effectiveKey || !containerRef.current) {
      return undefined;
    }

    let cancelled = false;
    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current || !turnstile) return;
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: effectiveKey,
          theme,
          language,
          callback: (token) => callbacksRef.current.onVerify?.(token),
          'expired-callback': () => {
            callbacksRef.current.onVerify?.('');
            callbacksRef.current.onExpire?.();
          },
          'error-callback': (code) => {
            callbacksRef.current.onVerify?.('');
            callbacksRef.current.onError?.(code);
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          callbacksRef.current.onError?.('load_failed');
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore already-disposed widget errors during route unmount.
        }
        widgetIdRef.current = null;
      }
    };
  }, [effectiveKey, theme, language]);

  useEffect(() => {
    if (resetKey > 0 && widgetIdRef.current !== null && window.turnstile?.reset) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // Ignore reset failures on detached widgets.
      }
    }
  }, [resetKey]);

  if (!effectiveKey) {
    return null;
  }

  return <div ref={containerRef} className="turnstile-widget" />;
};

TurnstileWidget.propTypes = {
  siteKey: PropTypes.string,
  onVerify: PropTypes.func,
  onExpire: PropTypes.func,
  onError: PropTypes.func,
  theme: PropTypes.oneOf(['light', 'dark', 'auto']),
  language: PropTypes.string,
  resetKey: PropTypes.number,
};

export default TurnstileWidget;
