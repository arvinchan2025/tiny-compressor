import {Metadata} from 'next';
import {SupportedLanguage} from '@/types/i18n';
import {getCompressorStaticProps} from "@/components/compressor/ModernCompressorLayout";
import ModernPageLayout from "@/components/layout/ModernPageLayout";
import {WorkspaceOperation} from "@/components/workspace";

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
        defaultGlobals: { quality: 80, progressive: true }
      }}
      i18nPath={`compressors/${format}`}
      pathname={`/compressor/compress-${format}`}
    />
  );
}
