'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface StandardButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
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
  // 基础样式
  const baseStyles = `
    inline-flex items-center justify-center
    font-medium rounded-lg
    transition-all duration-200 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    ${fullWidth ? 'w-full' : ''}
  `;

  // 尺寸样式
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  // 变体样式（支持暗黑模式）
  const variantStyles = {
    primary: `
      bg-blue-600 dark:bg-blue-700 text-white
      hover:bg-blue-700 dark:hover:bg-blue-600
      focus:ring-blue-500
      active:bg-blue-800 dark:active:bg-blue-900
    `,
    secondary: `
      bg-gray-600 dark:bg-gray-700 text-white
      hover:bg-gray-700 dark:hover:bg-gray-600
      focus:ring-gray-500
      active:bg-gray-800 dark:active:bg-gray-900
    `,
    outline: `
      border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200
      hover:bg-gray-50 dark:hover:bg-gray-700
      focus:ring-blue-500
      active:bg-gray-100 dark:active:bg-gray-600
    `,
    ghost: `
      bg-transparent text-gray-700 dark:text-gray-200
      hover:bg-gray-100 dark:hover:bg-gray-800
      focus:ring-blue-500
      active:bg-gray-200 dark:active:bg-gray-700
    `,
    danger: `
      bg-red-600 dark:bg-red-700 text-white
      hover:bg-red-700 dark:hover:bg-red-600
      focus:ring-red-500
      active:bg-red-800 dark:active:bg-red-900
    `
  };

  const buttonClasses = `
    ${baseStyles}
    ${sizeStyles[size]}
    ${variantStyles[variant]}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  const isDisabled = disabled || loading;

  return (
    <motion.button
      whileHover={!isDisabled ? { scale: 1.02 } : {}}
      whileTap={!isDisabled ? { scale: 0.98 } : {}}
      className={buttonClasses}
      disabled={isDisabled}
      {...(props as any)}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4"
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
      )}
      
      {icon && !loading && (
        <span className="mr-2">{icon}</span>
      )}
      
      {children}
    </motion.button>
  );
}