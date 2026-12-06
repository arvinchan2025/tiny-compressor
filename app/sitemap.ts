import { MetadataRoute } from 'next'
import { getSitemapPages } from '@/config/tools';
import { supportedLocales, defaultLocale } from '@/lib/i18n';
import { cleanSiteUrl, getHreflangCode } from '@/lib/seo/seo-url';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = cleanSiteUrl();
  const lastModified = new Date();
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

      urls.push({
        url,
        lastModified,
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
