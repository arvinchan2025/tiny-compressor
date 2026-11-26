'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/hooks/useTranslation';

export default function ThemeSwitcher() {
  const { theme, actualTheme, toggleTheme } = useTheme();
  const { t, isLoading: translationLoading } = useTranslation('common/ui');

  // 显示当前实际主题（解析system后的结果）
  const isDark = actualTheme === 'dark';

  // 工具提示文本
  const getTooltip = () => {
    if (translationLoading) {
      return theme === 'system' ? 'System' : isDark ? 'Dark' : 'Light';
    }
    if (theme === 'system') {
      return `${t('theme.system')} (${isDark ? t('theme.dark') : t('theme.light')})`;
    }
    return isDark ? t('theme.dark') : t('theme.light');
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="relative flex h-10 w-10 items-center justify-center rounded-surface border border-hairline bg-canvas text-ink-secondary transition-colors hover:bg-canvas-soft hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand/40 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
      title={getTooltip()}
      aria-label={translationLoading ? 'Toggle theme' : t('theme.toggle')}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        className="h-5 w-5 transition-transform duration-300"
        style={{ transform: isDark ? 'rotate(180deg) scale(0.85)' : 'none' }}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        viewBox="0 0 24 24"
      >
        {isDark ? (
          <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </>
        )}
      </svg>

      {/* 跟随系统指示器 */}
      {theme === 'system' ? (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-canvas bg-brand dark:border-gray-900"
          title={translationLoading ? 'Following system' : t('theme.system')}
        />
      ) : null}
    </button>
  );
}
