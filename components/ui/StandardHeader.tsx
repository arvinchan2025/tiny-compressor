'use client';

import {useState} from 'react';
import {usePathname} from 'next/navigation';
import {Locale} from '@/lib/i18n';
import ThemeSwitcher from '../ThemeSwitcher';
import StandardIcon from './StandardIcon';
import StandardContainer from './StandardContainer';
import Image from 'next/image';
import {getNavigationPath} from '@/lib/i18n/path-utils';
import {
  createTranslator,
  type Dictionary,
} from '@/lib/i18n/ssr-optimization';
import LanguageSwitcher from '../LanguageSwitcher';

interface StandardHeaderProps {
  translations: Dictionary;
  currentLocale: Locale;
}

export default function StandardHeader({
  translations,
  currentLocale,
}: StandardHeaderProps) {
  const pathname = usePathname();
  const {t} = createTranslator(translations);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 页面状态检测
  const isHomePage =
    pathname === `/${currentLocale}` ||
    (currentLocale === 'en' && pathname === '/');
  const isCompressorPage = pathname.includes('/compressor');
  const isConverterPage = pathname.includes('/converter');

  const navigationItems = [
    {
      name: t('nav.home'),
      path: '/',
      isActive: isHomePage,
    },
    {
      name: t('nav.compressor'),
      path: '/compressor',
      isActive: isCompressorPage,
    },
    {
      name: t('nav.converter'),
      path: '/converter',
      isActive: isConverterPage,
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-white/95 backdrop-blur-sm transition-colors dark:border-gray-800 dark:bg-gray-950/95">
      <StandardContainer variant="content" size="lg" center>
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <a
            href={getNavigationPath('/', currentLocale)}
            className="flex items-center gap-2"
          >
            <span className="relative h-8 w-8">
              <Image
                src="/logo.svg"
                alt="TinyCompressor"
                fill
                className="object-contain"
              />
            </span>
            <span className="text-xl font-bold tracking-tight text-ink dark:text-white">
              TinyCompressor
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden h-16 items-center gap-8 md:flex">
            {navigationItems.map((item) => (
              <a
                key={item.path}
                href={getNavigationPath(item.path, currentLocale)}
                aria-current={item.isActive ? 'page' : undefined}
                className={`flex h-full items-center border-b-2 px-1 text-sm font-medium transition-colors ${
                  item.isActive
                    ? 'border-brand text-brand'
                    : 'border-transparent text-ink-secondary hover:text-ink dark:text-gray-300 dark:hover:text-white'
                }`}
              >
                {item.name}
              </a>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:block">
              <ThemeSwitcher />
            </div>

            <LanguageSwitcher currentLocale={currentLocale} />

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="flex h-10 w-10 items-center justify-center rounded-surface border border-hairline bg-canvas text-ink-secondary transition-colors hover:bg-canvas-soft hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand/40 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white md:hidden"
            >
              <StandardIcon
                name={isMobileMenuOpen ? 'close' : 'menu'}
                size="md"
                variant="default"
                className="h-5 w-5"
              />
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen ? (
          <div
            id="mobile-navigation"
            className="border-t border-hairline dark:border-gray-800 md:hidden"
          >
            <nav className="space-y-1 py-3">
              {navigationItems.map((item) => (
                <a
                  key={item.path}
                  href={getNavigationPath(item.path, currentLocale)}
                  aria-current={item.isActive ? 'page' : undefined}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex w-full items-center rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors ${
                    item.isActive
                      ? 'bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-soft'
                      : 'text-ink-secondary hover:bg-canvas-soft hover:text-ink dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'
                  }`}
                >
                  {item.name}
                </a>
              ))}
            </nav>
          </div>
        ) : null}
      </StandardContainer>
    </header>
  );
}
