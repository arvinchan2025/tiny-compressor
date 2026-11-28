import StandardContainer from '@/components/ui/StandardContainer';

import { HOME_FAQ } from './homeV2Content';

export default function HomeFaq() {
  return (
    <section
      id="faq"
      className="border-b border-hairline bg-white py-14 md:py-[88px]"
    >
      <StandardContainer variant="content" size="xl" center>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24">
            <p className="text-mono-label text-brand-deep">
              {HOME_FAQ.eyebrow}
            </p>
            <h2 className="text-display-section mt-2.5 text-ink">
              {HOME_FAQ.title}
            </h2>
            <p className="mt-4 max-w-[330px] text-[14px] leading-[1.55] text-ink-secondary">
              {HOME_FAQ.subtitle}
            </p>
          </div>

          <div className="border-t border-hairline">
            {HOME_FAQ.items.map((item, index) => (
              <details
                key={item.question}
                open={index === 0}
                className="group border-b border-hairline"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-[17px] text-[15px] font-semibold tracking-[-0.01em] text-ink [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="flex-none text-[19px] font-normal leading-none text-ink-mute transition-transform group-open:rotate-45 group-open:text-brand"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-[620px] pb-5 pr-7 text-[14px] leading-[1.6] text-ink-secondary">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </StandardContainer>
    </section>
  );
}
