import { Metadata } from 'next';
import { SupportedLanguage } from '@/types/i18n';
import {getConverterStaticProps} from "@/components/converter/ModernConverterLayout";
import ModernPageLayout from "@/components/layout/ModernPageLayout";
import {WorkspaceOperation} from "@/components/workspace";

interface ConvertHeicToJpgPageProps {
  params: {
    locale: SupportedLanguage;
  };
}

const format = 'heic'
const targetFormat = 'jpg'
export async function generateMetadata({ params }: any): Promise<Metadata> {
  const { locale } = params;
  return await getConverterStaticProps({
    params,
    format,
    targetFormat
  })
}

export default function ConvertPage({ params }: any) {
  return (
    <ModernPageLayout
      locale={params.locale}
      category="converters"
      format={format}
      targetFormat={targetFormat}
      operation={WorkspaceOperation}
      operationProps={{
        locale: params.locale,
        toolId: 'convert',
        format,
        targetFormat,
        defaultGlobals: { quality: 80 }
      }}
      i18nPath={`converters/${format}-to-${targetFormat}`}
      pathname={`/converter/convert-${format}-to-${targetFormat}`}
    />
  );
}
