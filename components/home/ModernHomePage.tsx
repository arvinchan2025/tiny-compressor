import type { Locale } from '@/lib/i18n';
import { getToolCounts } from '@/config/tools';

import HomeCta from './HomeCta';
import HomeFaq from './HomeFaq';
import HomeHero from './HomeHero';
import ProofSection from './ProofSection';
import ToolShelf from './ToolShelf';
import UseCasesSection from './UseCasesSection';

interface ModernHomePageProps {
  locale: Locale;
}

export default function ModernHomePage({ locale }: ModernHomePageProps) {
  const { indexable: toolCount, experimental: experimentalCount } =
    getToolCounts(locale);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <HomeHero
        locale={locale}
        toolCount={toolCount}
        experimentalCount={experimentalCount}
      />
      <ToolShelf
        locale={locale}
        toolCount={toolCount}
        experimentalCount={experimentalCount}
      />
      <UseCasesSection locale={locale} />
      <ProofSection locale={locale} />
      <HomeFaq locale={locale} />
      <HomeCta locale={locale} />
    </div>
  );
}
