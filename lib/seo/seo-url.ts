import { Locale, defaultLocale, supportedLocales } from '@/lib/i18n';
import { getCleanPath } from '@/lib/i18n/path-utils';

export const SITE_URL =
  process.env['NEXT_PUBLIC_SITE_URL'] || 'https://tinycompressor.com';

export function cleanSiteUrl(): string {
  return SITE_URL.replace(/\/+$/, '');
}

export function absoluteUrl(cleanPath: string, locale?: Locale): string {
  const clean = getCleanPath(cleanPath);
  const path =
    locale && locale !== defaultLocale ? `/${locale}${clean}` : clean;
  const normalized =
    path === '/'
      ? '/'
      : path.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  return `${cleanSiteUrl()}${normalized}`;
}

export function buildCanonical(cleanPath: string, locale: Locale): string {
  return absoluteUrl(cleanPath, locale);
}

export function buildHreflangs(cleanPath: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const lang of supportedLocales) {
    languages[lang] = absoluteUrl(cleanPath, lang);
  }
  languages['x-default'] = absoluteUrl(cleanPath, defaultLocale);
  return languages;
}
