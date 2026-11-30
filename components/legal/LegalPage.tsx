import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';
import { SUPPORT_EMAIL } from '@/lib/legal/site';
import type { LegalDocument, LegalSection } from '@/lib/legal/types';
import CookieSettingsButton from './CookieSettingsButton';

interface LegalPageProps {
  locale: Locale;
  document: LegalDocument;
}

function SectionTable({ section }: { section: LegalSection }) {
  if (!section.table) {
    return null;
  }

  return (
    <div className="mt-5">
      <div className="space-y-3 md:hidden">
        {section.table.rows.map((row, rowIndex) => (
          <div
            key={`${section.id}-mobile-row-${rowIndex}`}
            className="rounded-surface border border-hairline bg-canvas-soft p-4 dark:border-gray-800 dark:bg-gray-900"
          >
            {section.table?.headers.map((header, cellIndex) => (
              <div
                key={`${section.id}-mobile-cell-${rowIndex}-${cellIndex}`}
                className="flex flex-col gap-1 border-t border-hairline py-2 first:border-t-0 first:py-0 dark:border-gray-800"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-mute2 dark:text-gray-400">
                  {header}
                </span>
                <span className="break-words text-sm leading-6 text-ink-secondary dark:text-gray-300">
                  {row[cellIndex] ?? ''}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-surface border border-hairline dark:border-gray-800 md:block">
        <table
          aria-label={section.title}
          className="w-full min-w-[680px] border-collapse text-left text-sm"
        >
          <thead className="bg-canvas-soft dark:bg-gray-900">
            <tr>
              {section.table.headers.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-mute2 dark:text-gray-400"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.table.rows.map((row, rowIndex) => (
              <tr
                key={`${section.id}-row-${rowIndex}`}
                className="border-t border-hairline align-top dark:border-gray-800"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${section.id}-cell-${rowIndex}-${cellIndex}`}
                    className="px-4 py-3 leading-6 text-ink-secondary dark:text-gray-300"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LegalSectionBlock({
  section,
  index,
  locale,
  showCookieSettings,
}: {
  section: LegalSection;
  index: number;
  locale: Locale;
  showCookieSettings: boolean;
}) {
  const fallbackHref = `${getLocalizedPath('/privacy', locale)}#cookies`;

  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-24 border-t border-hairline pt-8 first:border-t-0 first:pt-0 dark:border-gray-800"
    >
      <div className="flex items-baseline gap-3">
        <span className="text-xs font-semibold tabular-nums text-brand dark:text-brand-soft">
          {String(index + 1).padStart(2, '0')}
        </span>
        <h2
          id={`${section.id}-heading`}
          className="text-xl font-semibold tracking-tight text-ink dark:text-white sm:text-2xl"
        >
          {section.title}
        </h2>
      </div>

      {section.paragraphs?.map((paragraph, paragraphIndex) => (
        <p
          key={`${section.id}-paragraph-${paragraphIndex}`}
          className="mt-4 text-[15px] leading-7 text-ink-secondary dark:text-gray-300"
        >
          {paragraph}
        </p>
      ))}

      {section.bullets ? (
        <ul className="mt-4 space-y-2.5 text-[15px] leading-7 text-ink-secondary dark:text-gray-300">
          {section.bullets.map((item, itemIndex) => (
            <li
              key={`${section.id}-bullet-${itemIndex}`}
              className="flex gap-3"
            >
              <span
                aria-hidden="true"
                className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand/70 dark:bg-brand-soft/80"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <SectionTable section={section} />

      {section.paragraphsAfterTable?.map((paragraph, paragraphIndex) => (
        <p
          key={`${section.id}-after-table-${paragraphIndex}`}
          className="mt-4 text-[15px] leading-7 text-ink-secondary dark:text-gray-300"
        >
          {paragraph}
        </p>
      ))}

      {section.note ? (
        <div className="mt-5 rounded-surface border border-lavender-line bg-lavender px-4 py-3 text-sm leading-6 text-ink-secondary dark:border-brand/30 dark:bg-brand/10 dark:text-gray-300">
          {section.note}
        </div>
      ) : null}

      {section.links ? (
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
          {section.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand underline decoration-brand/30 underline-offset-4 hover:text-brand-deep dark:text-brand-soft dark:hover:text-white"
            >
              {link.label}
              <span aria-hidden="true"> ↗</span>
            </a>
          ))}
        </div>
      ) : null}

      {section.id === 'cookies' && showCookieSettings ? (
        <div className="mt-5">
          <CookieSettingsButton
            label="Manage cookie choices"
            fallbackHref={fallbackHref}
            className="inline-flex items-center justify-center rounded-surface border border-brand-deep bg-canvas px-4 py-2.5 text-sm font-medium text-brand-deep transition-colors hover:bg-brand/5 focus:outline-none focus:ring-2 focus:ring-brand/40 focus:ring-offset-2 dark:bg-gray-850 dark:text-white dark:hover:bg-gray-800"
          />
        </div>
      ) : null}
    </section>
  );
}

export default function LegalPage({ locale, document }: LegalPageProps) {
  const supportEmail = SUPPORT_EMAIL;

  return (
    <div lang="en" dir="ltr">
      <header className="border-b border-hairline bg-paper dark:border-gray-800 dark:bg-gray-925">
        <StandardContainer variant="content" size="xl" center>
          <div className="py-12 sm:py-16">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.08em]">
              <span className="rounded-full bg-brand/10 px-3 py-1 text-brand dark:bg-brand/20 dark:text-brand-soft">
                Legal
              </span>
              <span className="text-ink-mute2 dark:text-gray-400">
                Last updated {document.updated}
              </span>
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-ink dark:text-white sm:text-5xl">
              {document.title}
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-ink-secondary dark:text-gray-300">
              {document.description}
            </p>

            {locale !== 'en' ? (
              <p className="mt-5 max-w-3xl rounded-surface border border-hairline bg-canvas px-4 py-3 text-sm leading-6 text-ink-secondary dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
                This legal document is currently provided in English only. If
                you need help understanding it, contact us at{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-medium text-brand underline decoration-brand/30 underline-offset-4 dark:text-brand-soft"
                >
                  {supportEmail}
                </a>
                .
              </p>
            ) : null}

            <dl className="mt-8 grid gap-3 sm:grid-cols-3">
              {document.summary.map((item) => (
                <div
                  key={item.label}
                  className="rounded-surface border border-hairline bg-canvas px-4 py-3 dark:border-gray-800 dark:bg-gray-900"
                >
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-ink dark:text-white">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </StandardContainer>
      </header>

      <div className="bg-canvas dark:bg-gray-950">
        <StandardContainer variant="content" size="xl" center>
          <div className="grid gap-10 py-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16 lg:py-16">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <details className="rounded-surface border border-hairline bg-canvas-soft px-4 py-3 dark:border-gray-800 dark:bg-gray-900 lg:hidden">
                <summary className="cursor-pointer text-sm font-semibold text-ink dark:text-white">
                  On this page
                </summary>
                <ol className="mt-3 space-y-2 text-sm">
                  {document.sections.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="flex gap-3 text-ink-secondary hover:text-brand dark:text-gray-300 dark:hover:text-brand-soft"
                      >
                        <span className="tabular-nums text-ink-mute2 dark:text-gray-500">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href="#contact"
                      className="flex gap-3 text-ink-secondary hover:text-brand dark:text-gray-300 dark:hover:text-brand-soft"
                    >
                      <span className="tabular-nums text-ink-mute2 dark:text-gray-500">
                        {String(document.sections.length + 1).padStart(2, '0')}
                      </span>
                      <span>Contact</span>
                    </a>
                  </li>
                </ol>
              </details>

              <nav
                aria-label="On this page"
                className="hidden lg:block lg:border-l lg:border-hairline lg:pl-5 dark:lg:border-gray-800"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400">
                  On this page
                </p>
                <ol className="mt-3 space-y-1.5 text-sm">
                  {document.sections.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="flex gap-3 py-1 text-ink-secondary transition-colors hover:text-brand dark:text-gray-300 dark:hover:text-brand-soft"
                      >
                        <span className="tabular-nums text-ink-mute2 dark:text-gray-500">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href="#contact"
                      className="flex gap-3 py-1 text-ink-secondary transition-colors hover:text-brand dark:text-gray-300 dark:hover:text-brand-soft"
                    >
                      <span className="tabular-nums text-ink-mute2 dark:text-gray-500">
                        {String(document.sections.length + 1).padStart(2, '0')}
                      </span>
                      <span>Contact</span>
                    </a>
                  </li>
                </ol>
              </nav>
            </aside>

            <article className="min-w-0">
              <div className="space-y-8">
                {document.sections.map((section, index) => (
                  <LegalSectionBlock
                    key={section.id}
                    section={section}
                    index={index}
                    locale={locale}
                    showCookieSettings={document.showCookieSettings === true}
                  />
                ))}
              </div>

              <div
                id="contact"
                className="mt-12 scroll-mt-24 rounded-surface border border-hairline bg-paper p-6 dark:border-gray-800 dark:bg-gray-900"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-mute2 dark:text-gray-400">
                  Contact
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink dark:text-white">
                  {document.contactTitle}
                </h2>
                <p className="mt-2 max-w-2xl text-[15px] leading-7 text-ink-secondary dark:text-gray-300">
                  {document.contactDescription}
                </p>
                <a
                  href={`mailto:${supportEmail}`}
                  className="mt-5 inline-flex items-center justify-center rounded-surface bg-brand px-4 py-[13px] text-sm font-medium text-white shadow-card transition-colors hover:bg-brand-deep focus:outline-none focus:ring-2 focus:ring-brand/40 focus:ring-offset-2"
                >
                  Email {supportEmail}
                </a>

                <p className="mt-5 border-t border-hairline pt-4 text-xs leading-5 text-ink-mute2 dark:border-gray-800 dark:text-gray-400">
                  TinyCompressor is an independent, ad-supported website. For
                  privacy or legal questions, use the email address above.
                </p>
              </div>

              <div className="mt-8">
                <Link
                  href={getLocalizedPath('/tools', locale)}
                  className="text-sm font-medium text-brand hover:text-brand-deep dark:text-brand-soft dark:hover:text-white"
                >
                  Browse all tools →
                </Link>
              </div>
            </article>
          </div>
        </StandardContainer>
      </div>
    </div>
  );
}
