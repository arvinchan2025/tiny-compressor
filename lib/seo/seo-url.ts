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

/**
 * URL locale `pt` serves Brazilian Portuguese content. Hreflang uses the
 * language-region tag `pt-BR` while canonical URLs remain `/pt/...`.
 */
export function getHreflangCode(locale: Locale): string {
  return locale === 'pt' ? 'pt-BR' : locale;
}

export function buildHreflangs(
  cleanPath: string,
  locales: readonly Locale[] = supportedLocales
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const lang of locales) {
    languages[getHreflangCode(lang)] = absoluteUrl(cleanPath, lang);
  }
  languages['x-default'] =
    locales.includes(defaultLocale) || locales.length === 0
      ? absoluteUrl(cleanPath, defaultLocale)
      : absoluteUrl(cleanPath, locales[0]!);
  return languages;
}
