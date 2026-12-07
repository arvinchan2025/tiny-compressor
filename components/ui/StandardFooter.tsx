import Link from 'next/link';
import Image from 'next/image';

import CookieSettingsButton from '@/components/legal/CookieSettingsButton';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import { SUPPORT_EMAIL } from '@/lib/legal/site';
import StandardContainer from './StandardContainer';
import {
  createTranslator,
  type Dictionary,
} from '@/lib/i18n/ssr-optimization';

interface StandardFooterProps {
  translations: Dictionary;
  currentLocale: Locale;
}

const columnHeadingClass =
  'mb-4 text-xs font-semibold uppercase tracking-[0.08em] text-gray-400';

const linkClass =
  'text-sm text-gray-400 transition-colors hover:text-white';

export default function StandardFooter({
  translations,
  currentLocale,
}: StandardFooterProps) {
  const currentYear = new Date().getFullYear();
  const { t } = createTranslator(translations);

  const toolLinks = [
    {
      name: t('links.home'),
      path: getLocalizedPath('/', currentLocale),
    },
    {
      name: t('links.allTools'),
      path: getLocalizedPath('/tools', currentLocale),
    },
    {
      name: t('links.compressor'),
      path: getLocalizedPath('/compressor', currentLocale),
    },
    {
      name: t('links.converter'),
      path: getLocalizedPath('/converter', currentLocale),
    },
  ];

  const formatLinks = [
    {
      name: t('formats.jpegLink'),
      path: getLocalizedPath('/compressor/compress-jpeg', currentLocale),
    },
    {
      name: t('formats.compressorName', { format: t('formats.png') }),
      path: getLocalizedPath('/compressor/compress-png', currentLocale),
    },
    {
      name: t('formats.compressorName', { format: t('formats.webp') }),
      path: getLocalizedPath('/compressor/compress-webp', currentLocale),
    },
    {
      name: t('links.imageResizer'),
      path: getLocalizedPath('/compressor/resize', currentLocale),
    },
  ];

  const legalLinks = [
    {
      name: t('legal.privacy'),
      path: getLocalizedPath('/privacy', currentLocale),
    },
    {
      name: t('legal.terms'),
      path: getLocalizedPath('/terms', currentLocale),
    },
  ];

  return (
    <footer className="bg-brand-dark text-white">
      <StandardContainer variant="content" size="xl" center>
        <div className="py-14 md:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link
                href={getLocalizedPath('/', currentLocale)}
                className="mb-4 inline-flex items-center gap-2"
              >
                <span className="relative h-8 w-8">
                  <Image
                    src="/logo-mark.svg"
                    alt=""
                    width={405}
                    height={470}
                    unoptimized
                    className="h-8 w-8 object-contain"
                  />
                </span>
                <span className="text-lg font-bold tracking-tight">
                  {t('brand.name')}
                </span>
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-gray-400">
                {t('brand.description')}
              </p>
              <p className="mt-4 text-xs leading-relaxed text-gray-500">
                {t('brand.tagline')}
              </p>
            </div>

            <div>
              <h3 className={columnHeadingClass}>{t('sections.quickLinks')}</h3>
              <ul className="space-y-2.5">
                {toolLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.path} className={linkClass}>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={columnHeadingClass}>{t('sections.formats')}</h3>
              <ul className="space-y-2.5">
                {formatLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.path} className={linkClass}>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={columnHeadingClass}>{t('sections.legal')}</h3>
              <ul className="space-y-2.5">
                {legalLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.path} className={linkClass}>
                      {link.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <CookieSettingsButton
                    label={t('legal.cookieSettings')}
                    fallbackHref={`${getLocalizedPath('/privacy', currentLocale)}#cookies`}
                    className={`${linkClass} w-full text-left`}
                  />
                </li>
                <li>
                  <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>
                    {t('legal.contact')}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-gray-400 md:mt-12 md:flex-row md:items-center md:justify-between">
            <p>{t('copyright', { year: currentYear })}</p>
            <p>
              {t('madeWith')} <span className="text-brand-soft">♥</span>{' '}
              {t('by')} {t('author')}
            </p>
          </div>
        </div>
      </StandardContainer>
    </footer>
  );
}
