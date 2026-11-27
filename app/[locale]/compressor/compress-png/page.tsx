import {Metadata} from 'next';
import {SupportedLanguage} from '@/types/i18n';
import {getCompressorStaticProps} from "@/components/compressor/ModernCompressorLayout";
import ModernPageLayout from "@/components/layout/ModernPageLayout";
import {WorkspaceOperation} from "@/components/workspace";
import { COMPRESS_DEFAULT_GLOBALS } from '@/lib/image-processing/workspace/compress-pages';

// 强制动态渲染
// export const dynamic = 'force-dynamic';
export const revalidate = 0;
const format = 'png'


interface CompressPngPageProps {
  params: {
    locale: SupportedLanguage;
  };
}

export async function generateMetadata({params}: CompressPngPageProps): Promise<Metadata> {
  return await getCompressorStaticProps({params, format})
}

export default function CompressPngPage({params}: CompressPngPageProps) {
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
        defaultGlobals: COMPRESS_DEFAULT_GLOBALS.png
      }}
      i18nPath={`compressors/${format}`}
      pathname={`/compressor/compress-${format}`}
    />
  );
}
