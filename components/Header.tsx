// 'use client';

import { SupportedLanguage } from '@/types/i18n';
import StandardHeader from './ui/StandardHeader';
import {loadServerTranslations} from "@/lib/i18n/ssr-optimization";
import { getToolMenu } from '@/lib/navigation/tool-menu';

interface HeaderProps {
  currentLocale: SupportedLanguage;
  // onLanguageChange: (locale: string) => void;
}

export default async function Header({ currentLocale }: HeaderProps) {
  const [translations, toolMenu] = await Promise.all([
    loadServerTranslations('common/navigation', currentLocale),
    getToolMenu(currentLocale),
  ]);
  return (
    <StandardHeader
      translations={translations}
      currentLocale={currentLocale}
      toolMenu={toolMenu}
      // onLanguageChange={onLanguageChange || (() => {})}
    />
  );
}
