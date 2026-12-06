import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';

import { getHomeContent } from './homeContent';

interface ToolShelfProps {
  locale: Locale;
  toolCount: number;
  experimentalCount: number;
}

export default function ToolShelf({
  locale,
  toolCount,
  experimentalCount,
}: ToolShelfProps) {
  const shelf = getHomeContent(locale).shelf;
  const allLabel = shelf.allLabel
    .replace('{count}', String(toolCount))
    .replace('{experimental}', String(experimentalCount));

  return (
    <section id="tools" className="bg-brand-dark py-14 text-white md:py-[76px] md:pb-[58px]">
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-8 flex flex-col items-start justify-between gap-3 md:mb-[34px] md:flex-row md:items-end md:gap-6">
          <div>
            <p className="text-mono-label text-brand-soft">
              {shelf.eyebrow}
            </p>
            <h2 className="text-display-section mt-2.5 text-white">
              {shelf.title}
            </h2>
          </div>
          <Link
            href={getLocalizedPath('/tools', locale)}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white/80 transition-colors hover:text-white"
          >
            {allLabel}
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-6 lg:gap-3.5">
          {shelf.formats.map((format) => (
            <article
              key={format.id}
              className="group relative flex min-h-[150px] flex-col overflow-hidden rounded-[14px] border border-white/10 bg-white/[0.045] p-3.5 transition-colors hover:border-brand-soft hover:bg-brand-soft/10 md:min-h-[172px] md:p-4"
            >
              <span
                aria-hidden="true"
                className="absolute right-0 top-0 h-[27px] w-[27px] bg-white/10 [clip-path:polygon(100%_0,100%_100%,0_0)]"
              />
              <span className="text-[27px] font-bold leading-none tracking-[-0.045em] text-white md:text-[31px]">
                {format.label}
              </span>
              <span className="mt-2.5 text-[12px] leading-[1.45] text-white/60">
                {format.description}
              </span>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-[18px] text-[11px] font-semibold">
                <Link
                  href={getLocalizedPath(format.compressPath, locale)}
                  className="text-brand-soft transition-colors hover:text-white"
                >
                  {shelf.compressLabel}
                </Link>
                {format.convertPath !== undefined ? (
                  <>
                    <span aria-hidden="true" className="text-white/25">
                      ·
                    </span>
                    <Link
                      href={getLocalizedPath(format.convertPath, locale)}
                      className="text-brand-soft transition-colors hover:text-white"
                    >
                      {shelf.convertLabel}
                    </Link>
                  </>
                ) : null}
                {format.experimental ? (
                  <span className="ml-1 rounded border border-white/20 px-1.5 py-0.5 font-mono text-[8.5px] font-medium tracking-[0.07em] text-white/55 uppercase">
                    {shelf.experimentalLabel}
                  </span>
                ) : null}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-2 border-t border-white/10 md:mt-[34px] md:grid-cols-4">
          {shelf.tasks.map((task) => (
            <Link
              key={task.label}
              href={getLocalizedPath(task.href, locale)}
              className="flex min-h-[56px] items-center justify-between gap-2.5 border-b border-white/10 py-3.5 pr-3 text-[14px] font-semibold text-white transition-colors hover:text-brand-soft md:min-h-0 md:border-b-0 md:border-r md:py-[18px] md:pr-[18px] md:last:border-r-0 md:[&:not(:first-child)]:pl-[18px]"
            >
              <span>
                {task.label}{' '}
                <span className="text-[10.5px] font-normal text-white/55">
                  {task.meta}
                </span>
              </span>
              <span aria-hidden="true" className="text-brand-soft">
                →
              </span>
            </Link>
          ))}
        </div>
      </StandardContainer>
    </section>
  );
}
