import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';

interface PdfMetadataLinkCopy {
  lead: string;
  anchor: string;
  tail: string;
}

const COPY: Record<
  'en' | 'fr' | 'ru' | 'ar' | 'pt' | 'de',
  PdfMetadataLinkCopy
> = {
  en: {
    lead: 'Sharing a PDF outside your team? Use the',
    anchor: 'PDF metadata remover',
    tail: 'to clear author and software properties first.',
  },
  fr: {
    lead: 'Vous partagez un PDF hors de votre équipe ? Utilisez le',
    anchor: 'suppresseur de métadonnées PDF',
    tail: 'pour effacer d’abord l’auteur et les propriétés logicielles.',
  },
  ru: {
    lead: 'Делитесь PDF за пределами команды? Используйте',
    anchor: 'удаление метаданных PDF',
    tail: 'чтобы сначала очистить автора и данные программы.',
  },
  ar: {
    lead: 'هل تشارك ملف PDF خارج فريقك؟ استخدم',
    anchor: 'أداة إزالة بيانات PDF الوصفية',
    tail: 'لمسح المؤلف وبيانات البرنامج أولاً.',
  },
  pt: {
    lead: 'Vai compartilhar um PDF fora da equipe? Use o',
    anchor: 'removedor de metadados de PDF',
    tail: 'para limpar autor e software antes.',
  },
  de: {
    lead: 'Teilen Sie ein PDF außerhalb Ihres Teams? Nutzen Sie den',
    anchor: 'PDF-Metadaten-Entferner',
    tail: 'um Autor und Softwareangaben vorher zu löschen.',
  },
};

function copyFor(locale: Locale): PdfMetadataLinkCopy {
  if (locale === 'fr') {
    return COPY.fr;
  }
  if (locale === 'ru') {
    return COPY.ru;
  }
  if (locale === 'ar') {
    return COPY.ar;
  }
  if (locale === 'pt') {
    return COPY.pt;
  }
  if (locale === 'de') {
    return COPY.de;
  }
  return COPY.en;
}

interface PdfMetadataLinkProps {
  locale: Locale;
  variant?: 'inline' | 'strip';
  className?: string;
}

/**
 * Contextual link from the compressor hub to the English-only PDF metadata
 * remover. The target redirects non-English locales back to the English
 * route, so the English fallback copy stays truthful on every locale.
 */
export default function PdfMetadataLink({
  locale,
  variant = 'strip',
  className = '',
}: PdfMetadataLinkProps) {
  const copy = copyFor(locale);
  const href = getLocalizedPath('/compressor/remove-pdf-metadata', locale);
  const sentence = (
    <>
      {copy.lead}{' '}
      <Link
        href={href}
        className="font-semibold text-brand-deep underline decoration-brand/30 underline-offset-2 transition-colors hover:text-brand"
      >
        {copy.anchor}
      </Link>{' '}
      {copy.tail}
    </>
  );

  if (variant === 'inline') {
    return (
      <p
        className={`text-[12.5px] leading-[1.5] text-ink-mute ${className}`}
      >
        {sentence}
      </p>
    );
  }

  return (
    <aside className={`border-y border-hairline bg-canvas-soft ${className}`}>
      <StandardContainer variant="content" size="xl" center>
        <div className="flex flex-col gap-1.5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] leading-[1.5] text-ink-secondary">
            {sentence}
          </p>
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-brand-deep">
            PDF
          </span>
        </div>
      </StandardContainer>
    </aside>
  );
}
