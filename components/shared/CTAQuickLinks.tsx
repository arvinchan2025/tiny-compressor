import Link from 'next/link';

import StandardIcon from '@/components/ui/StandardIcon';
import { resolveIconName } from '@/components/ui/icon-from-emoji';

interface CTAQuickLinksProps {
  title: string;
  description?: string;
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
  items,
  className = '',
  maxItems = 6,
}: CTAQuickLinksProps) {
  const displayItems = items.slice(0, maxItems);

  return (
    <section className={`bg-brand py-14 md:py-[76px] ${className}`}>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl md:mb-10">
          <h2 className="text-display-section text-white">{title}</h2>
          {description ? (
            <p className="mt-3 text-[15px] leading-[1.55] text-white/80">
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
                className="group flex h-full flex-col rounded-xl border border-white/15 bg-white p-5 transition-colors hover:border-brand-soft"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lavender text-brand">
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
                  <span
                    aria-hidden="true"
                    className="text-brand-soft opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    →
                  </span>
                </div>
                <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.5] text-ink-secondary">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
