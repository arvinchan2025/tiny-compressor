import type { Locale } from '@/lib/i18n';
import { toolRegistry } from '@/config/tools';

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
  const toolCount = toolRegistry.length;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <HomeHero locale={locale} toolCount={toolCount} />
      <ToolShelf locale={locale} toolCount={toolCount} />
      <UseCasesSection locale={locale} />
      <ProofSection locale={locale} />
      <HomeFaq locale={locale} />
      <HomeCta locale={locale} />
    </div>
  );
}
