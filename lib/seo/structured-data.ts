import { cleanSiteUrl, absoluteUrl } from './seo-url';
import { getCleanPath } from '@/lib/i18n/path-utils';
import { SUPPORT_EMAIL } from '@/lib/legal/site';
import type { Locale } from '@/lib/i18n';

export interface StructuredFaqItem {
  question: string;
  answer: string;
}

export interface ToolMeta {
  name: string;
  description: string;
  path: string;
  locale: Locale;
  features?: string[];
  faq?: StructuredFaqItem[];
}

export interface StructuredHowToStep {
  name: string;
  text: string;
}

function jsonLd(l: Record<string, unknown>): string {
  return JSON.stringify({ '@context': 'https://schema.org', ...l });
}

export function organizationStructuredData(): { script: string } {
  const url = cleanSiteUrl();
  return {
    script: jsonLd({
      '@type': 'Organization',
      '@id': `${url}/#organization`,
      name: 'TinyCompressor',
      description:
        'Free browser-based image, PDF, and video compression and conversion tools',
      url,
      logo: `${url}/apple-touch-icon.png`,
      email: SUPPORT_EMAIL,
      contactPoint: {
        '@type': 'ContactPoint',
        email: SUPPORT_EMAIL,
        contactType: 'customer support',
      },
    }),
  };
}

export function websiteStructuredData(): { script: string } {
  const url = cleanSiteUrl();
  return {
    script: jsonLd({
      '@type': 'WebSite',
      '@id': `${url}/#website`,
      name: 'TinyCompressor',
      url,
      description:
        'Free browser-based image, PDF, and video compression and conversion tools',
      publisher: {
        '@id': `${url}/#organization`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${url}/?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    }),
  };
}

export function softwareApplicationStructuredData(
  meta: ToolMeta,
): { script: string } {
  const url = absoluteUrl(meta.path, meta.locale);
  return {
    script: jsonLd({
      '@type': ['SoftwareApplication', 'WebApplication'],
      '@id': `${url}#softwareapplication`,
      name: meta.name,
      description: meta.description,
      url,
      applicationCategory: 'MultimediaApplication',
      applicationSubCategory: 'File Compression and Conversion',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript. Requires HTML5.',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      featureList: meta.features ?? [],
      screenshot: `${cleanSiteUrl()}/og-image.jpg`,
      softwareVersion: '1.0',
      publisher: {
        '@id': `${cleanSiteUrl()}/#organization`,
      },
    }),
  };
}

export function webPageStructuredData(meta: ToolMeta): { script: string } {
  const url = absoluteUrl(meta.path, meta.locale);
  return {
    script: jsonLd({
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: meta.name,
      description: meta.description,
      inLanguage: meta.locale,
      isPartOf: {
        '@id': `${cleanSiteUrl()}/#website`,
      },
      mainEntity: {
        '@id': `${url}#softwareapplication`,
      },
    }),
  };
}

export function faqStructuredData(
  faq: StructuredFaqItem[],
  mainEntityOfPage?: string,
): { script: string } {
  return {
    script: jsonLd({
      '@type': 'FAQPage',
      mainEntityOfPage,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    }),
  };
}

export function howToStructuredData(
  name: string,
  steps: StructuredHowToStep[],
  mainEntityOfPage?: string,
): { script: string } {
  return {
    script: jsonLd({
      '@type': 'HowTo',
      name,
      ...(mainEntityOfPage !== undefined ? { mainEntityOfPage } : {}),
      step: steps.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.name,
        text: step.text,
      })),
    }),
  };
}

export function breadcrumbStructuredData(
  crumbs: { name: string; path: string }[],
  locale: Locale,
): { script: string } {
  return {
    script: jsonLd({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path, locale),
      })),
    }),
  };
}

export { getCleanPath };
