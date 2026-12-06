import { MetadataRoute } from 'next'
import { getSitemapPages } from '@/config/tools';
import { supportedLocales, defaultLocale, type Locale } from '@/lib/i18n';
import { cleanSiteUrl, getHreflangCode } from '@/lib/seo/seo-url';
import sitemapLastmod from '@/lib/seo/sitemap-lastmod.json';

const lastmodByPage = sitemapLastmod as Record<string, string>;

function getLastModified(
  locale: Locale,
  pagePath: string
): string | undefined {
  return lastmodByPage[`${locale}:${pagePath}`];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = cleanSiteUrl();
  const pages = getSitemapPages();

  const urls: MetadataRoute.Sitemap = [];

  for (const page of pages) {
    const pageLocales = page.locales ?? supportedLocales;
    const defaultForPage = pageLocales.includes(defaultLocale)
      ? defaultLocale
      : pageLocales[0]!;

    for (const locale of pageLocales) {
      const path =
        locale === defaultLocale
          ? page.path
          : `/${locale}${page.path === '/' ? '' : page.path}`;
      const url = `${baseUrl}${path === '/' ? '/' : path}`;

      const lastModified = getLastModified(locale, page.path);

      urls.push({
        url,
        ...(lastModified !== undefined ? { lastModified } : {}),
        changeFrequency: page.changefreq,
        priority: page.priority,
        alternates: {
          languages: {
            ...Object.fromEntries(
              pageLocales.map((lang) => [
                getHreflangCode(lang),
                `${baseUrl}${lang === defaultLocale
                  ? (page.path === '/' ? '/' : page.path)
                  : `/${lang}${page.path === '/' ? '' : page.path}`}`,
              ]),
            ),
            'x-default': `${baseUrl}${defaultForPage === defaultLocale
              ? (page.path === '/' ? '/' : page.path)
              : `/${defaultForPage}${page.path === '/' ? '' : page.path}`}`,
          },
        },
      });
    }
  }

  return urls;
}
