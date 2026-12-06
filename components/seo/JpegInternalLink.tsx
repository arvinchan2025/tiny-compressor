import Link from 'next/link';

import StandardContainer from '@/components/ui/StandardContainer';
import { getLocalizedPath, type Locale } from '@/lib/i18n';

interface JpegLinkCopy {
  lead: string;
  anchor: string;
  tail: string;
}

const COPY: Record<'en' | 'fr' | 'ru' | 'ar' | 'pt' | 'de', JpegLinkCopy> = {
  en: {
    lead: 'Need a smaller photo? You can',
    anchor: 'compress jpeg',
    tail: 'in your browser — no upload, no sign-up.',
  },
  fr: {
    lead: 'Besoin d’une photo plus légère ? Vous pouvez',
    anchor: 'compresser jpeg',
    tail: 'dans votre navigateur — sans envoi ni inscription.',
  },
  ru: {
    lead: 'Нужна фотография легче? Вы можете',
    anchor: 'сжать jpeg',
    tail: 'в браузере — без загрузки и регистрации.',
  },
  ar: {
    lead: 'تحتاج إلى صورة أصغر؟ يمكنك',
    anchor: 'ضغط JPEG',
    tail: 'في متصفحك — بلا رفع وبلا تسجيل.',
  },
  pt: {
    lead: 'Precisa de uma foto menor? Você pode',
    anchor: 'comprimir JPEG',
    tail: 'no seu navegador — sem upload e sem cadastro.',
  },
  de: {
    lead: 'Brauchen Sie ein kleineres Foto? Sie können',
    anchor: 'JPEG komprimieren',
    tail: 'direkt im Browser — ohne Upload und ohne Anmeldung.',
  },
};

function copyFor(locale: Locale): JpegLinkCopy {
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

interface JpegInternalLinkProps {
  locale: Locale;
  variant?: 'inline' | 'strip';
  className?: string;
}

/**
 * One contextual internal link from the homepage and every compression /
 * conversion page to the JPEG compressor. The English anchor is exactly
 * "compress jpeg"; French and Russian use the equivalent localized phrase.
 */
export default function JpegInternalLink({
  locale,
  variant = 'strip',
  className = '',
}: JpegInternalLinkProps) {
  const copy = copyFor(locale);
  const href = getLocalizedPath('/compressor/compress-jpeg', locale);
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
            JPEG
          </span>
        </div>
      </StandardContainer>
    </aside>
  );
}
