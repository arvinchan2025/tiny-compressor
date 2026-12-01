import {Metadata} from 'next';
import {SupportedLanguage} from '@/types/i18n';
import {getCompressorStaticProps} from "@/components/compressor/ModernCompressorLayout";
import ModernPageLayout from "@/components/layout/ModernPageLayout";
import {WorkspaceOperation} from "@/components/workspace";
import ToolDepthSections from '@/components/tool-page/ToolDepthSections';
import JpegTargetSizeSection from '@/components/tool-page/JpegTargetSizeSection';
import { getJpegPageContent } from '@/components/tool-page/jpegPageContent';
import type { Locale } from '@/lib/i18n';
import { COMPRESS_DEFAULT_GLOBALS } from '@/lib/image-processing/workspace/compress-pages';

// 强制动态渲染
// export const dynamic = 'force-dynamic';
export const revalidate = 0;
const format = 'jpeg'


interface CompressJpegPageProps {
  params: {
    locale: SupportedLanguage;
  };
}

export async function generateMetadata(props: any): Promise<Metadata> {
  return await getCompressorStaticProps({...props, format})
}

export default function CompressPage({params}: CompressJpegPageProps) {
  return (
    <ModernPageLayout
      locale={params.locale}
      category="compressors"
      format={format}
      operation={WorkspaceOperation}
      operationProps={{
        locale: params.locale,
        toolId: 'compress',
        format,
        defaultGlobals: COMPRESS_DEFAULT_GLOBALS.jpeg
      }}
      i18nPath={`compressors/${format}`}
      pathname={`/compressor/compress-${format}`}
      sectionsAfterSpecs={
        <>
          <ToolDepthSections
            locale={params.locale as Locale}
            content={getJpegPageContent(params.locale)}
          />
          <JpegTargetSizeSection locale={params.locale as Locale} />
        </>
      }
    />
  );
}
