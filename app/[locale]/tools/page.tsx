import type { Metadata } from 'next';
import StandardPageLayout from '@/components/layout/StandardPageLayout';
import StandardContainer from '@/components/ui/StandardContainer';
import StructuredData from '@/components/seo/StructuredData';
import { getToolCounts } from '@/config/tools';
import { getToolMenu } from '@/lib/navigation/tool-menu';
import {
  getTranslationString,
  loadServerTranslations,
} from '@/lib/i18n/ssr-optimization';
import {
  buildCanonical,
  buildHreflangs,
  cleanSiteUrl,
} from '@/lib/seo/seo-url';
import type { Locale } from '@/lib/i18n';

interface ToolsPageProps {
  params: {
    locale: Locale;
  };
}

const FALLBACK_DESCRIPTION =
  'Browse every TinyCompressor tool by category: image compression, resizing, PDF and video tools, and image format conversion. All tools run in your browser.';

async function getPageCopy(locale: Locale): Promise<{
  description: string;
  openTool: string;
  toolCount: string;
}> {
  const navigation = await loadServerTranslations('common/navigation', locale);
  const counts = getToolCounts(locale);
  return {
    description:
      getTranslationString(navigation, 'toolsPage.description') ??
      FALLBACK_DESCRIPTION,
    openTool:
      getTranslationString(navigation, 'toolsPage.openTool') ?? 'Open tool',
    toolCount: (
      getTranslationString(navigation, 'toolsPage.toolCount') ??
      '{count} tools + {experimental} experimental'
    )
      .replace('{count}', String(counts.indexable))
      .replace('{experimental}', String(counts.experimental)),
  };
}

export async function generateMetadata({
  params,
}: ToolsPageProps): Promise<Metadata> {
  const { locale } = params;
  const [menu, copy] = await Promise.all([
    getToolMenu(locale),
    getPageCopy(locale),
  ]);
  const title = `${menu.label} - TinyCompressor`;
  const description = copy.description;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale,
      siteName: 'TinyCompressor',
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
      title,
      description,
      images: ['/og-image.jpg'],
    },
    alternates: {
      canonical: buildCanonical('/tools', locale),
      languages: buildHreflangs('/tools'),
    },
  };
}

export default async function ToolsPage({ params }: ToolsPageProps) {
  const { locale } = params;
  const [menu, copy] = await Promise.all([
    getToolMenu(locale),
    getPageCopy(locale),
  ]);
  const description = copy.description;

  const allItems = menu.groups.flatMap((group) => group.items);
  const pageUrl = `${cleanSiteUrl()}${buildCanonical('/tools', locale)}`;
  const collection = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${menu.label} - TinyCompressor`,
    description,
    url: pageUrl,
    inLanguage: locale,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: allItems.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.label,
        url: new URL(item.href, cleanSiteUrl()).toString(),
      })),
    },
  };

  return (
    <StandardPageLayout locale={locale}>
      <StructuredData blocks={[{ script: JSON.stringify(collection) }]} />
      <div className="min-h-screen bg-canvas dark:bg-gray-950">
        <section className="border-b border-hairline bg-canvas-soft dark:border-gray-800 dark:bg-gray-900">
          <StandardContainer variant="content" size="xl" center>
            <div className="pb-16 pt-20 text-center">
              <h1 className="text-display-xxl mx-auto mb-6 max-w-4xl text-ink dark:text-white">
                {menu.label}
              </h1>
              <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
                {description}
              </p>
              <p className="mt-4 inline-flex rounded-full border border-hairline bg-canvas px-3 py-1 text-sm font-semibold text-ink-secondary dark:border-gray-700 dark:bg-gray-850 dark:text-gray-300">
                {copy.toolCount}
              </p>
            </div>
          </StandardContainer>
        </section>

        <StandardContainer variant="content" size="xl" center>
          <div className="py-14 md:py-20">
            {menu.groups.map((group) => (
              <section
                key={group.id}
                id={group.id}
                aria-labelledby={`tools-${group.id}-title`}
                className="border-t border-hairline py-12 first:border-t-0 first:pt-0 dark:border-gray-800"
              >
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <h2
                    id={`tools-${group.id}-title`}
                    className="text-display-lg text-ink dark:text-white"
                  >
                    {group.label}
                  </h2>
                  <a
                    href={group.categoryHref}
                    className="text-sm font-medium text-brand hover:text-brand-deep dark:text-brand-soft"
                  >
                    {group.label} →
                  </a>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="card-surface flex flex-col p-5 transition-shadow duration-200 hover:shadow-card-hover"
                    >
                      <span className="flex flex-wrap items-center gap-2 text-base font-semibold text-ink dark:text-white">
                        {item.label}
                        {item.experimental ? (
                          <span className="rounded-md bg-ink-mute2/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-secondary dark:bg-gray-800 dark:text-gray-300">
                            {menu.experimentalLabel}
                          </span>
                        ) : null}
                      </span>
                      {item.description ? (
                        <span className="mt-2 text-sm leading-relaxed text-ink-secondary dark:text-gray-300">
                          {item.description}
                        </span>
                      ) : null}
                      <span className="mt-auto pt-4 text-sm font-medium text-brand dark:text-brand-soft">
                        {copy.openTool} →
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </StandardContainer>
      </div>
    </StandardPageLayout>
  );
}
