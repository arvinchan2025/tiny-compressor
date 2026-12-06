import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';

import ToolBeforeAfter from './ToolBeforeAfter';
import type { ToolDepthChangeTone, ToolDepthContent } from './toolDepthContent';

interface ToolDepthSectionsProps {
  content: ToolDepthContent;
  locale: Locale;
}

function changeBadgeClass(tone: ToolDepthChangeTone | undefined): string {
  if (tone === 'warning') {
    return 'bg-warning-100 text-warning-800';
  }
  if (tone === 'neutral') {
    return 'bg-canvas-soft text-ink-secondary';
  }
  return 'bg-success-100 text-success-800';
}

/**
 * Tool-specific depth sections: before/after proof, supported-format
 * boundaries, and real measured size examples. Rendered between the shared
 * specifications and FAQ blocks on the selected tool page.
 */
export default function ToolDepthSections({ content, locale }: ToolDepthSectionsProps) {
  const { proof, formats, examples } = content;

  return (
    <>
      <section
        id="before-after"
        className="border-b border-hairline bg-paper py-14 md:py-[88px]"
      >
        <StandardContainer variant="content" size="xl" center>
          <div className="mb-8 flex flex-col items-start justify-between gap-4 md:mb-9 md:flex-row md:items-start">
            <div>
              <p className="text-mono-label text-brand-deep">
                {proof.eyebrow}
              </p>
              <h2 className="text-display-section mt-2.5 max-w-[620px] text-ink">
                {proof.title}
              </h2>
            </div>
            <p className="max-w-[420px] text-[15px] leading-[1.55] text-ink-secondary">
              {proof.subtitle}
            </p>
          </div>

          <figure className="rounded-[18px] border border-hairline bg-white p-1.5 shadow-[0_34px_80px_-68px_rgba(16,17,20,0.55)] md:p-2">
            <ToolBeforeAfter
              beforeSrc={proof.beforeSrc}
              afterSrc={proof.afterSrc}
              beforeAlt={proof.beforeAlt}
              afterAlt={proof.afterAlt}
              beforeLabel={proof.beforeLabel}
              afterLabel={proof.afterLabel}
              dragLabel={proof.dragLabel}
              width={proof.width}
              height={proof.height}
            />
            <figcaption className="flex flex-col gap-3 px-2.5 pb-2 pt-3 md:flex-row md:items-center md:justify-between md:px-3">
              <div>
                <p className="text-[12px] font-semibold text-ink">
                  {proof.result}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-mute">
                  {proof.dimensions}
                </p>
                {proof.time !== undefined ? (
                  <p className="mt-0.5 text-[11px] tabular-nums text-ink-mute">
                    <span aria-hidden="true">⏱ </span>
                    {proof.time}
                  </p>
                ) : null}
              </div>
              <a
                href={proof.ctaHref}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-deep transition-colors hover:text-brand"
              >
                {proof.ctaLabel}
                <span aria-hidden="true">→</span>
              </a>
            </figcaption>
          </figure>
          <p className="mt-3 max-w-[720px] text-[11px] leading-[1.5] text-ink-mute">
            {proof.note}
          </p>
          {proof.links !== undefined && proof.links.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px]">
              {proof.links.map((link) => (
                <Link
                  key={link.href}
                  href={getLocalizedPath(link.href, locale)}
                  className="font-semibold text-brand-deep underline decoration-brand/30 underline-offset-2 transition-colors hover:text-brand"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ) : null}
        </StandardContainer>
      </section>

      <section
        id="supported-formats"
        className="border-b border-hairline bg-white py-14 md:py-[84px]"
      >
        <StandardContainer variant="content" size="xl" center>
          <div className="mb-7 flex flex-col items-start justify-between gap-4 md:mb-[34px] md:flex-row md:items-start">
            <div>
              <p className="text-mono-label text-brand-deep">
                {formats.eyebrow}
              </p>
              <h2 className="text-display-section mt-2.5 text-ink">
                {formats.title}
              </h2>
            </div>
            <p className="max-w-[440px] text-[15px] leading-[1.55] text-ink-secondary">
              {formats.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {formats.cards.map((card) => (
              <article
                key={card.title}
                className="flex flex-col rounded-surface border border-hairline bg-canvas p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">
                    {card.title}
                  </h3>
                  {card.badge !== undefined ? (
                    <span className="rounded border border-lavender-line bg-lavender px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-brand-deep">
                      {card.badge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 flex-1 text-[13px] leading-[1.55] text-ink-secondary">
                  {card.body}
                </p>
                {card.href !== undefined && card.linkLabel !== undefined ? (
                  <Link
                    href={getLocalizedPath(card.href, locale)}
                    className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-deep transition-colors hover:text-brand"
                  >
                    {card.linkLabel}
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
          <p className="mt-4 text-[11.5px] leading-[1.5] text-ink-mute">
            {formats.note}
          </p>
        </StandardContainer>
      </section>

      <section
        id="size-examples"
        className="border-b border-hairline bg-canvas-soft py-14 md:py-[84px]"
      >
        <StandardContainer variant="content" size="xl" center>
          <div className="mb-7 flex flex-col items-start justify-between gap-4 md:mb-[34px] md:flex-row md:items-start">
            <div>
              <p className="text-mono-label text-brand-deep">
                {examples.eyebrow}
              </p>
              <h2 className="text-display-section mt-2.5 text-ink">
                {examples.title}
              </h2>
            </div>
            <p className="max-w-[440px] text-[15px] leading-[1.55] text-ink-secondary">
              {examples.subtitle}
            </p>
          </div>

          <div className="hidden overflow-x-auto rounded-surface border border-hairline bg-white md:block">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-hairline bg-canvas-soft">
                  {[
                    examples.columns.sample,
                    examples.columns.dimensions,
                    examples.columns.quality,
                    examples.columns.before,
                    examples.columns.after,
                    examples.columns.change,
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-4 py-3 font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink-mute2"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {examples.rows.map((row, index) => (
                  <tr
                    key={`${row.sample}-${row.quality}`}
                    className={
                      index === examples.rows.length - 1
                        ? ''
                        : 'border-b border-hairline'
                    }
                  >
                    <th
                      scope="row"
                      className="px-4 py-3 text-[13px] font-medium text-ink"
                    >
                      {row.sample}
                    </th>
                    <td className="whitespace-nowrap px-4 py-3 text-[12.5px] tabular-nums text-ink-secondary">
                      {row.dimensions}
                    </td>
                    <td className="px-4 py-3 text-[12.5px] tabular-nums text-ink-secondary">
                      {row.quality}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[12.5px] tabular-nums text-ink-secondary">
                      {row.before}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[12.5px] tabular-nums text-ink-secondary">
                      {row.after}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`rounded-md px-2 py-1 text-[11.5px] font-semibold tabular-nums ${changeBadgeClass(row.changeTone)}`}
                      >
                        {row.change}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2.5 md:hidden">
            {examples.rows.map((row, index) => (
              <article
                key={`${row.sample}-${row.quality}-${index}`}
                className="rounded-surface border border-hairline bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-ink">
                      {row.sample}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-ink-mute">
                      {row.dimensions} · {examples.columns.quality} {row.quality}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold tabular-nums ${changeBadgeClass(row.changeTone)}`}
                  >
                    {row.change}
                  </span>
                </div>
                <div className="mt-3 flex items-end gap-3 text-[12.5px] tabular-nums">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-ink-mute2">
                      {examples.columns.before}
                    </p>
                    <p className="mt-0.5 text-ink-secondary">{row.before}</p>
                  </div>
                  <span className="pb-0.5 text-ink-mute" aria-hidden="true">
                    →
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-ink-mute2">
                      {examples.columns.after}
                    </p>
                    <p className="mt-0.5 font-semibold text-ink">
                      {row.after}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-3 space-y-1">
            <p className="text-[11px] leading-[1.5] text-ink-mute">
              {examples.note}
            </p>
            <p className="text-[11px] leading-[1.5] text-ink-mute">
              {examples.sourceNote}
            </p>
          </div>
        </StandardContainer>
      </section>
    </>
  );
}
