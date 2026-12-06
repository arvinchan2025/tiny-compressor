import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';

import ModernPageLayout, {
  getPageStaticProps,
} from '@/components/layout/ModernPageLayout';
import { PdfMetadataRemoverOperation } from '@/components/operations/PdfMetadataRemoverOperation';
import PdfMetadataScenarios from '@/components/tool-page/PdfMetadataScenarios';
import type { Locale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const PATHNAME = '/compressor/remove-pdf-metadata';
const I18N_PATH = 'compressors/remove-pdf-metadata';
const CATEGORY = 'compressors';
const FORMAT = 'remove-pdf-metadata';

interface RemovePdfMetadataPageProps {
  params: {
    locale: Locale;
  };
}

export async function generateMetadata(
  props: RemovePdfMetadataPageProps
): Promise<Metadata> {
  // The tool is English-only for now. Other locales are permanently
  // redirected below, so there is no localized copy to expose in metadata.
  if (props.params.locale !== 'en') {
    return {};
  }

  return await getPageStaticProps({
    params: props.params,
    category: CATEGORY,
    format: FORMAT,
    pathname: PATHNAME,
    i18nPath: I18N_PATH,
  });
}

export default function RemovePdfMetadataPage({
  params,
}: RemovePdfMetadataPageProps) {
  if (params.locale !== 'en') {
    permanentRedirect(PATHNAME);
  }

  return (
    <ModernPageLayout
      locale={params.locale}
      category={CATEGORY}
      format={FORMAT}
      i18nPath={I18N_PATH}
      pathname={PATHNAME}
      operation={PdfMetadataRemoverOperation}
      maxFiles={1}
      sectionsAfterSpecs={<PdfMetadataScenarios locale={params.locale} />}
    />
  );
}
