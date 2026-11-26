/**
 * Converter page metadata helper.
 *
 * The converter pages render the shared WorkspaceOperation directly; only the
 * static metadata builder remains here.
 */

import {getPageStaticProps} from "@/components/layout/ModernPageLayout";

const category = 'converters';

export async function getConverterStaticProps({params, format, targetFormat}: any) {
  const pathname = `/converter/convert-${format}-to-${targetFormat}`
  const i18nPath = `${category}/${format}-to-${targetFormat}`
  return await getPageStaticProps({
    params,
    category,
    format,
    targetFormat,
    pathname,
    i18nPath
  })
}