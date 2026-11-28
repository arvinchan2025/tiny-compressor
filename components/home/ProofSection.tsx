import Image from 'next/image';
import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';

import { HOME_PROOF } from './homeV2Content';

interface ProofSectionProps {
  locale: Locale;
}

export default function ProofSection({ locale }: ProofSectionProps) {
  return (
    <section className="border-b border-hairline bg-paper py-14 md:py-[88px]">
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:mb-9 md:flex-row md:items-start">
          <div>
            <p className="text-mono-label text-brand-deep">
              {HOME_PROOF.eyebrow}
            </p>
            <h2 className="text-display-section mt-2.5 text-ink">
              {HOME_PROOF.title}
            </h2>
          </div>
          <p className="max-w-[420px] text-[15px] leading-[1.55] text-ink-secondary">
            {HOME_PROOF.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.42fr)_minmax(0,0.88fr)] lg:gap-12">
          <figure className="rounded-[18px] border border-hairline bg-white p-1.5 shadow-[0_34px_80px_-68px_rgba(16,17,20,0.55)] md:p-2">
            <Image
              src={HOME_PROOF.desktopImage.src}
              width={HOME_PROOF.desktopImage.width}
              height={HOME_PROOF.desktopImage.height}
              alt={HOME_PROOF.desktopImage.alt}
              sizes="(min-width: 1080px) 58vw, 100vw"
              className="hidden h-auto w-full rounded-xl border border-hairline md:block"
            />
            <Image
              src={HOME_PROOF.mobileImage.src}
              width={HOME_PROOF.mobileImage.width}
              height={HOME_PROOF.mobileImage.height}
              alt={HOME_PROOF.mobileImage.alt}
              sizes="100vw"
              className="h-auto w-full rounded-xl border border-hairline md:hidden"
            />
            <figcaption className="px-1.5 pb-1 pt-2.5 text-[10.5px] tabular-nums text-ink-mute md:px-1.5">
              {HOME_PROOF.caption}
            </figcaption>
          </figure>

          <div>
            <ol className="border-t border-hairline">
              {HOME_PROOF.callouts.map((callout, index) => (
                <li
                  key={callout.title}
                  className="grid grid-cols-[30px_minmax(0,1fr)] gap-2.5 border-b border-hairline py-[18px]"
                >
                  <span className="pt-0.5 font-mono text-[10px] tracking-[0.08em] text-brand">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                      {callout.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-[1.5] text-ink-secondary">
                      {callout.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              href={getLocalizedPath('/compressor/compress-jpeg', locale)}
              className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-deep transition-colors hover:text-brand"
            >
              {HOME_PROOF.linkLabel}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </StandardContainer>
    </section>
  );
}
