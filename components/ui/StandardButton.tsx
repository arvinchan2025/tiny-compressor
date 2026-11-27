'use client';

import React from 'react';

interface StandardButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'ghost'
    | 'danger'
    | 'danger-outline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export default function StandardButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: StandardButtonProps) {
  const baseStyles = `
    inline-flex items-center justify-center
    rounded-surface font-medium
    transition-colors duration-200
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:cursor-not-allowed disabled:opacity-50
    ${fullWidth ? 'w-full' : ''}
  `;

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-[13px] text-base',
    lg: 'px-6 py-3.5 text-base font-semibold',
  };

  const variantStyles = {
    primary:
      'bg-brand text-white hover:bg-brand-deep active:bg-brand-press focus:ring-brand/40',
    secondary:
      'bg-ink-mute2/10 text-ink hover:bg-ink-mute2/15 focus:ring-brand/30 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700',
    outline:
      'border border-brand-deep bg-canvas text-brand-deep hover:bg-brand/5 focus:ring-brand/40 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800',
    ghost:
      'bg-transparent text-ink-secondary hover:bg-canvas-soft hover:text-ink focus:ring-brand/30 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white',
    danger:
      'bg-error-600 text-white hover:bg-error-700 focus:ring-error-500/40 active:bg-error-800',
    'danger-outline':
      'border border-error-200 bg-canvas text-error-700 hover:bg-error-50 focus:ring-error-500/30 dark:border-error-800 dark:bg-gray-900 dark:text-error-400 dark:hover:bg-error-900/20',
  };

  const buttonClasses = `
    ${baseStyles}
    ${sizeStyles[size]}
    ${variantStyles[variant]}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  const isDisabled = disabled || loading;

  return (
    <button className={buttonClasses} disabled={isDisabled} {...props}>
      {loading ? (
        <svg
          aria-hidden="true"
          className="-ml-1 mr-2 h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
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
      ) : icon ? (
        <span className="mr-2">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
