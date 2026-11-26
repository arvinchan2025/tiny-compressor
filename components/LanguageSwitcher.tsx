'use client';

import React, {useState, useRef, useEffect} from 'react';
import {Locale} from '@/lib/i18n';
import {usePathname, useRouter} from "next/navigation";
import {SUPPORTED_LOCALES} from "@/lib/language-config";

interface LanguageSwitcherProps {
  currentLocale: Locale;
  onLanguageChange?: (locale: string) => void;
}

const languages = [
  {code: 'en', name: 'English', flag: '🇺🇸'},
  {code: 'zh', name: '中文', flag: '🇨🇳'},
  {code: 'es', name: 'Español', flag: '🇪🇸'},
  {code: 'fr', name: 'Français', flag: '🇫🇷'},
  {code: 'de', name: 'Deutsch', flag: '🇩🇪'},
  {code: 'it', name: 'Italiano', flag: '🇮🇹'},
  {code: 'ja', name: '日本語', flag: '🇯🇵'},
  {code: 'ko', name: '한국어', flag: '🇰🇷'},
  {code: 'pt', name: 'Português', flag: '🇵🇹'},
  {code: 'ru', name: 'Русский', flag: '🇷🇺'},
  {code: 'ar', name: 'العربية', flag: '🇸🇦'}
];

export default function LanguageSwitcher({
                                           currentLocale,
                                           // onLanguageChange
                                         }: LanguageSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const onLanguageChange = (locale: string) => {
    if (!SUPPORTED_LOCALES.includes(locale as Locale)) {
      return;
    }

    const nextLocale = locale as Locale;

    if (nextLocale === currentLocale) {
      return;
    }

    // 保存用户语言偏好
    document.cookie = [
      `NEXT_LOCALE=${nextLocale}`,
      'Path=/',
      'Max-Age=31536000',
      'SameSite=Lax',
    ].join('; ');

    // 移除原语言前缀
    const segments = pathname.split('/').filter(Boolean);

    if (
      segments.length > 0 &&
      SUPPORTED_LOCALES.includes(segments[0] as Locale)
    ) {
      segments.shift();
    }

    // 英文不使用 URL 前缀
    const prefix = nextLocale === 'en' ? [] : [nextLocale];

    // 英文使用根路径
    const nextPath =
      nextLocale === 'en'
        ? `/${segments.join('/')}`
        : `/${nextLocale}/${segments.join('/')}`;

    router.push(
      nextPath + window.location.search + window.location.hash
    );
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const currentLanguage = languages.find(lang => lang.code === currentLocale);

  if (!currentLanguage) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Language: ${currentLanguage.name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="flex h-10 items-center gap-2 rounded-surface border border-hairline bg-canvas px-3 text-sm font-medium text-ink-secondary transition-colors hover:bg-canvas-soft hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand/40 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
      >
        <span className="text-base leading-none">{currentLanguage.flag}</span>
        <span className="hidden sm:block">{currentLanguage.name}</span>
        <svg
          aria-hidden="true"
          focusable="false"
          className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 max-h-80 w-56 overflow-y-auto rounded-surface border border-hairline bg-canvas py-1 shadow-card-hover dark:border-gray-700 dark:bg-gray-850">
          <div role="menu" aria-label="Language">
            {languages.map((language) => (
              <button
                key={language.code}
                type="button"
                role="menuitem"
                aria-current={language.code === currentLocale ? 'true' : undefined}
                onClick={() => {
                  onLanguageChange(language.code);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors ${
                  language.code === currentLocale
                    ? 'bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-soft'
                    : 'text-ink-secondary hover:bg-canvas-soft hover:text-ink dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'
                }`}
              >
                <span className="text-lg">{language.flag}</span>
                <span className="flex-1 text-left">{language.name}</span>
                {language.code === currentLocale && (
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    className="h-4 w-4 text-brand dark:text-brand-soft"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}