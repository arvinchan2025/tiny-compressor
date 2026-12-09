
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import Script from 'next/script';

import '@/app/globals.css';

import { ClientProviders } from '@/components/providers/ClientProviders';
import PerformanceMonitor from '@/components/performance/PerformanceMonitor';

import {
  supportedLocales,
  isValidLocale,
  Locale,
} from '@/lib/i18n';
import {createTranslator, loadServerTranslations} from "@/lib/i18n/ssr-optimization";
import { SITE_URL } from '@/lib/seo/seo-url';

const PVUV_SITE_ID = 'H6SVwHkA';

const languageInfo = {
  en: {
    direction: 'ltr',
    openGraphLocale: 'en_US',
  },
  zh: {
    direction: 'ltr',
    openGraphLocale: 'zh_CN',
  },
  es: {
    direction: 'ltr',
    openGraphLocale: 'es_ES',
  },
  de: {
    direction: 'ltr',
    openGraphLocale: 'de_DE',
  },
  fr: {
    direction: 'ltr',
    openGraphLocale: 'fr_FR',
  },
  ar: {
    direction: 'rtl',
    openGraphLocale: 'ar_SA',
  },
  ja: {
    direction: 'ltr',
    openGraphLocale: 'ja_JP',
  },
  ko: {
    direction: 'ltr',
    openGraphLocale: 'ko_KR',
  },
  pt: {
    direction: 'ltr',
    openGraphLocale: 'pt_BR',
  },
  ru: {
    direction: 'ltr',
    openGraphLocale: 'ru_RU',
  },
  it: {
    direction: 'ltr',
    openGraphLocale: 'it_IT',
  },
} as const satisfies Record<
  Locale,
  {
    direction: 'ltr' | 'rtl';
    openGraphLocale: string;
  }
>;

interface LocaleLayoutProps {
  children: ReactNode;
  params: {
    locale: string;
  };
}

export function generateStaticParams() {
  return supportedLocales.map((locale) => ({ locale }));
}

// 不允许未声明的语言参数
export const dynamicParams = false;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  if (!isValidLocale(locale)) {
    notFound();
  }

  const langInfo = languageInfo[locale];
  const translations = await loadServerTranslations('home', locale);
  const {t} = createTranslator(translations)
  const title = `${t('hero.title')} - ${t('hero.subtitle')}`
  const description = t('hero.description');

  return {
    metadataBase: new URL(SITE_URL),

    title: title,

    description:description,

    keywords:
      'image compression, online compressor, JPG, PNG, WebP, free tool',

    authors: [{ name: 'TinyCompressor Team' }],
    creator: 'TinyCompressor',
    publisher: 'TinyCompressor',

    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },

    openGraph: {
      type: 'website',
      locale: langInfo.openGraphLocale,
      siteName: 'TinyCompressor',
      title: title,
      description:description,
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: 'TinyCompressor - Image Compression Tool',
        },
      ],
    },

    twitter: {
      card: 'summary_large_image',
      title: title,
      description: description,
      images: ['/og-image.jpg'],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },

    // canonical 和 hreflang 交给具体页面定义
    // 避免子页面继承首页 URL
  };
}

export default function LocaleLayout({
  children,
  params: { locale },
}: LocaleLayoutProps) {
  if (!isValidLocale(locale)) {
    notFound();
  }

  const langInfo = languageInfo[locale];
  const htmlLang = locale === 'pt' ? 'pt-BR' : locale;

  return (
    <html
      lang={htmlLang}
      dir={langInfo.direction}
      suppressHydrationWarning
    >
      <head>
        {/* 自托管字体：Fontsource latin 子集，许可证见 public/fonts/OFL.txt */}
        <link
          rel="preload"
          href="/fonts/ibm-plex-sans-latin-wght-normal-v23.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://www.googletagmanager.com"
        />
        <link
          rel="preconnect"
          href="https://www.googletagmanager.com"
        />
        <link
          rel="dns-prefetch"
          href="https://cdn.jsdelivr.net"
        />
        <link
          rel="preconnect"
          href="https://cdn.jsdelivr.net"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://unpkg.com"
        />

        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link
          rel="icon"
          href="/favicon-16x16.svg"
          type="image/svg+xml"
          sizes="16x16"
        />
        <link
          rel="icon"
          href="/favicon-32x32.svg"
          type="image/svg+xml"
          sizes="32x32"
        />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
        <link rel="manifest" href="/site.webmanifest" />

        {/* 保留你原来的主题防闪烁脚本 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const STORAGE_KEY = 'tinycompressor-theme';
                  const savedTheme = localStorage.getItem(STORAGE_KEY);
                  const systemDark = window.matchMedia(
                    '(prefers-color-scheme: dark)'
                  ).matches;

                  const theme =
                    savedTheme === 'dark' ||
                    (!savedTheme && systemDark)
                      ? 'dark'
                      : 'light';

                  document.documentElement.classList.add(theme);
                  document.documentElement.setAttribute(
                    'data-theme',
                    theme
                  );
                } catch (e) {
                  document.documentElement.classList.add('light');
                }
              })();
            `,
          }}
        />

        {/*
          Google Consent Mode v2 defaults.
          EEA, UK, and Switzerland start denied until Google's certified CMP
          records a choice. Other regions keep ad/analytics storage enabled,
          while ad personalization remains disabled to match the GA tag.
        */}
        <script
          id="google-consent-default"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                wait_for_update: 500,
                region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']
              });
              gtag('consent', 'default', {
                ad_storage: 'granted',
                ad_user_data: 'granted',
                ad_personalization: 'denied',
                analytics_storage: 'granted'
              });
            `,
          }}
        />
      </head>

      <body suppressHydrationWarning>
        <ClientProviders>
            {children}
          <PerformanceMonitor />
        </ClientProviders>

        <Script
          id="pvuv-analytics"
          src="https://www.pvuv.ai/f.js"
          data-site={PVUV_SITE_ID}
          data-api="https://in.pvuv.ai"
          strategy="afterInteractive"
        />

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-R23Y0Z9XSP"
          strategy="afterInteractive"
        />

        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8179572160013109"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-R23Y0Z9XSP', {
              page_title: document.title,
              page_location: window.location.href,
              anonymize_ip: true,
              allow_google_signals: true,
              allow_ad_personalization_signals: false
            });
          `}
        </Script>
      </body>
    </html>
  );
}
