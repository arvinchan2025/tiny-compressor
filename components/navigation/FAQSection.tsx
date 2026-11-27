/**
 * FAQSection - hub 页常见问题
 *
 * 批次 7h：迁移到 Kraken 静态问答卡片；问答内容不变。
 */

import React from 'react';
import StandardContainer from '@/components/ui/StandardContainer';
import type { NavigationFaq } from './types';

interface FAQSectionProps {
  title: string;
  subtitle: string;
  faqs: NavigationFaq[];
}

export default function FAQSection({ title, subtitle, faqs }: FAQSectionProps) {
  return (
    <section className="bg-canvas py-20 dark:bg-gray-950 md:py-24">
      <StandardContainer variant="content" size="xl" center>
        <div className="mb-12 text-center md:mb-16">
          <h2 className="text-display-xl mb-4 text-ink dark:text-white">
            {title}
          </h2>
          <p className="text-body-lg mx-auto max-w-3xl text-ink-secondary dark:text-gray-300">
            {subtitle}
          </p>
        </div>

        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          {faqs.map((faq, index) => (
            <article key={index} className="card-surface p-6">
              <h3 className="mb-3 text-lg font-semibold text-ink dark:text-white">
                {faq.question}
              </h3>
              <p className="text-body-md text-ink-secondary dark:text-gray-300">
                {faq.answer}
              </p>
            </article>
          ))}
        </div>
      </StandardContainer>
    </section>
  );
}
