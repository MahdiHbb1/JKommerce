import React from 'react';
import PropTypes from 'prop-types';

/**
 * Editorial Button Component (Tailwind CSS)
 * Styled to match Heritage Editorial Hangat design tokens.
 */

const SIZE_MAP = {
  small: 'sm',
  medium: 'md',
  large: 'lg',
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'xl',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon = null,
  onClick,
  type = 'button',
  className = '',
  ...props
}) => {
  const normalizedSize = SIZE_MAP[size] || 'md';

  const baseClasses =
    'inline-flex items-center justify-center font-medium rounded-[var(--radius-sm)] border transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold-deep)] disabled:opacity-50 disabled:cursor-not-allowed active:enabled:scale-[0.98]';

  const variantClasses = {
    primary:
      'border-[var(--color-brown-ink)] bg-[var(--color-brown-ink)] text-[var(--color-paper)] hover:border-[var(--color-brown-deep)] hover:bg-[var(--color-brown-deep)]',
    secondary:
      'border-[var(--color-brown-ink)] bg-transparent text-[var(--color-brown-ink)] hover:bg-[var(--color-paper-deep)]',
    outline:
      'border-[var(--color-brown-ink)] bg-transparent text-[var(--color-brown-ink)] hover:bg-[var(--color-paper-deep)]',
    accent:
      'border-[var(--color-gold-deep)] bg-[var(--color-gold-deep)] text-[var(--color-paper)] hover:border-[var(--color-brown-ink)] hover:bg-[var(--color-brown-ink)]',
    ghost:
      'border-transparent bg-transparent text-[var(--color-brown-ink)] hover:bg-[var(--color-paper-deep)]',
    danger:
      'border-[var(--color-danger)] bg-[var(--color-danger)] text-[var(--color-paper)] hover:opacity-90',
    icon:
      'border-transparent bg-transparent text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-brown-ink)] rounded-full p-2',
  };

  const sizeClasses = {
    sm: variant === 'icon' ? 'min-w-[44px] min-h-[44px]' : 'min-h-[44px] px-3.5 py-2 text-sm',
    md: variant === 'icon' ? 'min-w-[44px] min-h-[44px]' : 'min-h-[44px] px-5 py-2.5 text-sm',
    lg: variant === 'icon' ? 'min-w-[48px] min-h-[48px]' : 'min-h-[48px] px-6 py-3 text-base',
    xl: variant === 'icon' ? 'min-w-[52px] min-h-[52px]' : 'min-h-[52px] px-8 py-3.5 text-base',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  const buttonClasses = [
    baseClasses,
    variantClasses[variant] || variantClasses.primary,
    sizeClasses[normalizedSize],
    widthClass,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const LoadingSpinner = () => (
    <svg
      className="animate-spin -ml-1 mr-2 h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );

  return (
    <button
      type={type}
      className={buttonClasses}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && <LoadingSpinner />}
      {icon && !loading && <span className={children ? 'mr-2 inline-flex' : 'inline-flex'}>{icon}</span>}
      {children}
    </button>
  );
};

Button.propTypes = {
  children: PropTypes.node,
  variant: PropTypes.oneOf(['primary', 'secondary', 'outline', 'accent', 'ghost', 'danger', 'icon']),
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl', 'small', 'medium', 'large']),
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  fullWidth: PropTypes.bool,
  icon: PropTypes.node,
  onClick: PropTypes.func,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  className: PropTypes.string,
};

export default Button;
