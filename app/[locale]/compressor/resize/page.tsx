import {Metadata} from 'next';
import {SupportedLanguage} from '@/types/i18n';
import {getResizeStaticProps} from "@/components/compressor/ModernCompressorLayout";
import ModernPageLayout from "@/components/layout/ModernPageLayout";
import {WorkspaceOperation} from "@/components/workspace";

// 强制动态渲染
// export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ResizePageProps {
  params: {
    locale: SupportedLanguage;
  };
}

export async function generateMetadata(props: any): Promise<Metadata> {
  return await getResizeStaticProps(props)
}

export default function ResizePage({params}: ResizePageProps) {
  return (
    <ModernPageLayout
      locale={params.locale}
      category="compressors"
      format="resize"
      operation={WorkspaceOperation}
      operationProps={{
        locale: params.locale,
        toolId: 'resize',
        defaultGlobals: { maxDimension: 1920 }
      }}
      i18nPath="resize"
      pathname="/compressor/resize"
    />
  );
}
