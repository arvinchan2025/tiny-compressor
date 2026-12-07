'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Locale } from '@/lib/i18n';
import ThemeSwitcher from '../ThemeSwitcher';
import StandardIcon from './StandardIcon';
import StandardContainer from './StandardContainer';
import Image from 'next/image';
import {
  getCleanPath,
  getNavigationPath,
} from '@/lib/i18n/path-utils';
import {
  createTranslator,
  type Dictionary,
} from '@/lib/i18n/ssr-optimization';
import { SUPPORT_EMAIL } from '@/lib/legal/site';
import type { ToolMenu } from '@/lib/navigation/tool-menu';
import LanguageSwitcher from '../LanguageSwitcher';

interface StandardHeaderProps {
  translations: Dictionary;
  currentLocale: Locale;
  toolMenu: ToolMenu;
}

export default function StandardHeader({
  translations,
  currentLocale,
  toolMenu,
}: StandardHeaderProps) {
  const pathname = usePathname();
  const { t } = createTranslator(translations);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const cleanPathname = getCleanPath(pathname);
  const isHomePage =
    pathname === `/${currentLocale}` ||
    (currentLocale === 'en' && pathname === '/');
  const isToolsPage =
    cleanPathname.startsWith('/tools') ||
    cleanPathname.startsWith('/compressor') ||
    cleanPathname.startsWith('/converter');
  const toolsHref = getNavigationPath('/tools', currentLocale);
  const experimentalLabel = t('compressorNavigation.labels.experimental');

  useEffect(() => {
    setIsToolsOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isToolsOpen) {
      return undefined;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setIsToolsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsToolsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isToolsOpen]);

  const closeMenus = () => {
    setIsToolsOpen(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-hairline bg-white/95 backdrop-blur-sm transition-colors dark:border-gray-800 dark:bg-gray-950/95"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href={getNavigationPath('/', currentLocale)}
            className="flex items-center gap-2"
          >
            <span className="relative h-8 w-8">
              <Image
                src="/logo-mark.svg"
                alt="TinyCompressor"
                width={405}
                height={470}
                unoptimized
                className="h-8 w-8 object-contain"
              />
            </span>
            <span className="text-xl font-bold tracking-tight text-ink dark:text-white">
              TinyCompressor
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden h-16 items-center gap-8 md:flex">
            <Link
              href={getNavigationPath('/', currentLocale)}
              aria-current={isHomePage ? 'page' : undefined}
              onClick={closeMenus}
              className={`flex h-full items-center border-b-2 px-1 text-sm font-medium transition-colors ${
                isHomePage
                  ? 'border-brand text-brand'
                  : 'border-transparent text-ink-secondary hover:text-ink dark:text-gray-300 dark:hover:text-white'
              }`}
            >
              {t('nav.home')}
            </Link>

            <button
              type="button"
              onClick={() => setIsToolsOpen((open) => !open)}
              aria-expanded={isToolsOpen}
              aria-haspopup="menu"
              aria-controls="tools-menu"
              className={`flex h-full items-center gap-1.5 border-b-2 px-1 text-sm font-medium transition-colors ${
                isToolsPage
                  ? 'border-brand text-brand'
                  : 'border-transparent text-ink-secondary hover:text-ink dark:text-gray-300 dark:hover:text-white'
              }`}
            >
              {toolMenu.label}
              <svg
                aria-hidden="true"
                focusable="false"
                className={`h-4 w-4 transition-transform ${
                  isToolsOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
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
              aria-label={isMobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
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
      </StandardContainer>

      {/* Desktop Tools menu */}
      {isToolsOpen ? (
        <div
          id="tools-menu"
          className="absolute inset-x-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-hairline bg-canvas shadow-card-hover dark:border-gray-800 dark:bg-gray-950"
        >
          <StandardContainer variant="content" size="xl" center>
            <div className="grid gap-8 py-6 lg:grid-cols-2">
              {toolMenu.groups.map((group) => (
                <div key={group.id}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-500">
                      {group.label}
                    </h2>
                    <Link
                      href={group.categoryHref}
                      onClick={closeMenus}
                      className="text-xs font-medium text-brand hover:text-brand-deep dark:text-brand-soft"
                    >
                      {group.label} →
                    </Link>
                  </div>
                  <ul className="grid gap-1 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={closeMenus}
                          className="group block rounded-lg px-3 py-2 transition-colors hover:bg-canvas-soft dark:hover:bg-gray-900"
                        >
                          <span className="flex items-center gap-2 text-sm font-medium text-ink group-hover:text-brand dark:text-white dark:group-hover:text-brand-soft">
                            {item.label}
                            {item.experimental ? (
                              <span className="rounded-md bg-ink-mute2/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-secondary dark:bg-gray-800 dark:text-gray-300">
                                {experimentalLabel}
                              </span>
                            ) : null}
                          </span>
                          {item.description ? (
                            <span className="mt-0.5 line-clamp-1 block text-xs text-ink-mute2 dark:text-gray-400">
                              {item.description}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-hairline py-3 dark:border-gray-800">
              <p className="text-xs text-ink-mute2 dark:text-gray-400">
                {toolMenu.label}
              </p>
              <Link
                href={toolsHref}
                onClick={closeMenus}
                className="text-sm font-medium text-brand hover:text-brand-deep dark:text-brand-soft"
              >
                {toolMenu.label} →
              </Link>
            </div>
          </StandardContainer>
        </div>
      ) : null}

      {/* Mobile Navigation */}
      {isMobileMenuOpen ? (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-hairline bg-canvas dark:border-gray-800 dark:bg-gray-950 md:hidden"
        >
          <nav className="space-y-4 py-3">
            <Link
              href={getNavigationPath('/', currentLocale)}
              aria-current={isHomePage ? 'page' : undefined}
              onClick={closeMenus}
              className={`mx-2 flex w-[calc(100%-1rem)] items-center rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors ${
                isHomePage
                  ? 'bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-soft'
                  : 'text-ink-secondary hover:bg-canvas-soft hover:text-ink dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'
              }`}
            >
              {t('nav.home')}
            </Link>

            <div className="mx-2 flex items-center justify-between rounded-lg border border-hairline px-3 py-2 dark:border-gray-800">
              <span className="text-sm font-medium text-ink-secondary dark:text-gray-300">
                Theme
              </span>
              <ThemeSwitcher />
            </div>

            {toolMenu.groups.map((group) => (
              <div key={group.id}>
                <p className="px-4 text-xs font-semibold uppercase tracking-[0.08em] text-gray-500">
                  {group.label}
                </p>
                <div className="mt-1 space-y-1">
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-canvas-soft hover:text-ink dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
                    >
                      {item.label}
                      {item.experimental ? (
                        <span className="rounded-md bg-ink-mute2/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-secondary dark:bg-gray-800 dark:text-gray-300">
                          {experimentalLabel}
                        </span>
                      ) : null}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            <Link
              href={toolsHref}
              onClick={closeMenus}
              className="mx-2 flex w-[calc(100%-1rem)] items-center justify-between rounded-lg border border-hairline px-3 py-3 text-sm font-medium text-brand dark:border-gray-700 dark:text-brand-soft"
            >
              {toolMenu.label}
              <span aria-hidden="true">→</span>
            </Link>

            <div className="mx-2 flex items-center gap-4 border-t border-hairline px-3 pt-3 text-xs text-ink-mute2 dark:border-gray-800 dark:text-gray-400">
              <Link
                href={getNavigationPath('/privacy', currentLocale)}
                onClick={closeMenus}
                className="hover:text-ink dark:hover:text-white"
              >
                {t('footer.links.privacy')}
              </Link>
              <Link
                href={getNavigationPath('/terms', currentLocale)}
                onClick={closeMenus}
                className="hover:text-ink dark:hover:text-white"
              >
                {t('footer.links.terms')}
              </Link>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                onClick={closeMenus}
                className="hover:text-ink dark:hover:text-white"
              >
                Contact
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
