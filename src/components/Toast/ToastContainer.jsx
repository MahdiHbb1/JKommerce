import React, { useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../hooks/useTranslation';
import Icon from '../ui/Icon';

/**
 * Editorial Toast Notifications
 * Warm paper surfaces with crisp semantic borders and 44px dismiss controls.
 */

const TOAST_STYLES = {
  success: {
    border: 'border-l-[3px] border-l-[#2f5e3e]',
    iconName: 'checkCircle',
    iconColor: 'text-[#2f5e3e]',
  },
  error: {
    border: 'border-l-[3px] border-l-[var(--color-danger)]',
    iconName: 'warningCircle',
    iconColor: 'text-[var(--color-danger)]',
  },
  warning: {
    border: 'border-l-[3px] border-l-[var(--color-gold-deep)]',
    iconName: 'warningCircle',
    iconColor: 'text-[var(--color-gold-deep)]',
  },
  info: {
    border: 'border-l-[3px] border-l-[var(--color-brown-ink)]',
    iconName: 'info',
    iconColor: 'text-[var(--color-brown-ink)]',
  },
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div
      className="fixed top-[calc(var(--header-height)+0.75rem)] right-4 z-[60] flex max-w-[calc(100vw-2rem)] flex-col gap-2.5 pointer-events-none"
      role="status"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const Toast = ({ toast, onClose }) => {
  const { message, type } = toast;
  const { t } = useTranslation();

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, toast.duration);

    return () => clearTimeout(timer);
  }, [toast.duration, onClose]);

  const style = TOAST_STYLES[type] || TOAST_STYLES.info;

  return (
    <div
      className={`pointer-events-auto flex w-80 max-w-full items-center gap-3 rounded-none border border-[var(--color-line-strong)] bg-[var(--color-paper-raised)] pl-4 pr-1 py-2 text-[var(--color-ink)] shadow-[var(--shadow-lift)] animate-slide-in-right ${style.border}`}
    >
      <span className={`flex-shrink-0 ${style.iconColor}`}>
        <Icon name={style.iconName} size={18} weight="fill" />
      </span>

      <p className="flex-1 min-w-0 text-sm font-medium leading-snug text-[var(--color-ink)]">
        {message}
      </p>

      <button
        type="button"
        onClick={onClose}
        className="inline-flex min-h-[44px] min-w-[44px] flex-shrink-0 items-center justify-center rounded-[var(--radius-xs)] text-[var(--color-ink-soft)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-ink)]"
        aria-label={t('common.close')}
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  );
};

export default ToastContainer;
