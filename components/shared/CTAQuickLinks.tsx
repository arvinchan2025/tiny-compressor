import Link from 'next/link';

import StandardIcon from '@/components/ui/StandardIcon';
import { resolveIconName } from '@/components/ui/icon-from-emoji';

interface CTAQuickLinksProps {
  title: string;
  description?: string;
  eyebrow?: string;
  openToolLabel?: string;
  items: Array<{
    title: string;
    description: string;
    url?: string;
    path?: string;
    icon?: string;
  }>;
  className?: string;
  maxItems?: number;
}

export default function CTAQuickLinks({
  title,
  description,
  eyebrow = 'Related',
  openToolLabel = 'Open tool',
  items,
  className = '',
  maxItems = 6,
}: CTAQuickLinksProps) {
  const displayItems = items.slice(0, maxItems);

  return (
    <section
      className={`border-t border-hairline bg-canvas py-14 md:py-[72px] ${className}`}
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 md:mb-9">
          <p className="text-mono-label text-brand-deep">{eyebrow}</p>
          <h2 className="mt-2.5 text-display-section text-ink">{title}</h2>
          {description ? (
            <p className="mt-2 max-w-[520px] text-[15px] leading-[1.55] text-ink-secondary">
              {description}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {displayItems.map((item, index) => {
            const iconName = resolveIconName(item.icon);
            return (
              <Link
                key={index}
                href={item.url ?? item.path ?? '/'}
                className="group flex h-full flex-col rounded-surface border border-hairline bg-canvas p-5 transition-colors hover:border-brand/40 hover:shadow-card dark:border-gray-700 dark:bg-gray-850"
              >
                <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-lavender text-brand">
                  {iconName ? (
                    <StandardIcon
                      name={iconName}
                      size="sm"
                      variant="brand"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="text-sm" aria-hidden="true">
                      {item.icon || '→'}
                    </span>
                  )}
                </span>
                <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 flex-1 text-[12.5px] leading-[1.5] text-ink-secondary dark:text-gray-300">
                  {item.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-deep dark:text-brand-soft">
                  {openToolLabel}
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
