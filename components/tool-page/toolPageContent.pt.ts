import { PDF_FACTS } from '@/lib/pdf-processing/pdf-facts';
import type { ToolSpecs } from './toolPageContent';

const FORMAT_LABEL: Record<string, string> = {
  jpeg: 'JPEG',
  jpg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  gif: 'GIF',
  bmp: 'BMP',
  pdf: 'PDF',
  video: 'vídeo',
  resize: 'imagem',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : 'arquivo';
}

/**
 * Brazilian Portuguese version of the factual "At a glance" rows. Keep values
 * aligned with the English implementation: these statements describe real
 * tool behavior.
 */
export function getToolSpecsPt(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    'Comportamento atual da implementação da ferramenta. Os resultados dependem do arquivo de entrada e das configurações escolhidas.';

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const isLossyTarget =
      targetFormat === 'jpg' ||
      targetFormat === 'jpeg' ||
      targetFormat === 'webp';
    const heicSource = format === 'heic';
    const isExperimental = targetFormat === 'avif';
    const transparency =
      target === 'JPG'
        ? 'Não preservada — JPG não tem canal alfa'
        : `${target} pode preservar transparência; o alfa de origem é mantido quando presente`;

    return {
      title: `Especificações da conversão de ${source} para ${target}`,
      subtitle,
      rows: [
        { label: 'Origem', value: source, strong: true },
        { label: 'Destino', value: target, strong: true },
        {
          label: 'Qualidade',
          value: isLossyTarget
            ? '1–100; padrão 80, usado para saída com perdas'
            : 'Saída sem perdas; a qualidade não controla o codificador',
        },
        { label: 'Transparência', value: transparency },
        {
          label: 'Metadados',
          value: heicSource
            ? 'Não preservados pelo decodificador HEIC'
            : 'Manter ou remover',
        },
        {
          label: 'Processamento',
          value: 'Local no navegador; sem upload de arquivos',
        },
        {
          label: 'Lote',
          value: isLossyTarget
            ? 'Vários arquivos com configurações globais e por arquivo'
            : 'Vários arquivos com configurações globais',
        },
        ...(heicSource
          ? [
              {
                label: 'Decodificação HEIC',
                value:
                  'Decodificador libheif local (WebAssembly); o arquivo HEIC fica no seu dispositivo',
              },
            ]
          : []),
        ...(isExperimental
          ? [
              {
                label: 'Status',
                value:
                  'Experimental / não verificado — saída depende do codificador AVIF do navegador',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Especificações do redimensionador de imagens',
      subtitle,
      rows: [
        { label: 'Entrada', value: 'JPG, PNG, WebP, AVIF, GIF, BMP' },
        { label: 'Saída', value: 'Mesmo formato da entrada' },
        {
          label: 'Dimensão máxima',
          value: 'Lado mais longo, em pixels',
          strong: true,
        },
        { label: 'Proporção', value: 'Mantida' },
        {
          label: 'Processamento',
          value: 'Local no navegador; sem upload de arquivos',
        },
        {
          label: 'Lote',
          value: 'Vários arquivos com configurações globais e por arquivo',
        },
        { label: 'Qualidade', value: 'Depende do formato; verifique a saída' },
      ],
    };
  }

  if (format === 'remove-pdf-metadata') {
    return {
      title: 'Especificações do removedor de metadados de PDF',
      subtitle,
      rows: [
        { label: 'Entrada', value: 'PDF', strong: true },
        { label: 'Saída', value: 'PDF reescrito', strong: true },
        { label: 'Limite de arquivo', value: '100 MB' },
        {
          label: 'Processamento',
          value: 'Local no navegador; sem upload de arquivos',
        },
        {
          label: 'Campos limpos',
          value:
            'Título, Autor, Assunto, Palavras-chave, Criador, Produtor, CreationDate, ModDate',
        },
        {
          label: 'XMP',
          value:
            'Removido do catálogo, das páginas e de outros objetos que o referenciam',
        },
        {
          label: 'Conteúdo visível',
          value:
            'Inalterado: texto, imagens, links, anotações e campos de formulário são mantidos',
        },
        {
          label: 'Assinaturas digitais',
          value:
            'Assinaturas existentes deixam de validar após a reescrita do arquivo',
        },
        {
          label: 'PDFs criptografados',
          value: 'Não suportados; remova a senha antes',
        },
        {
          label: 'Tamanho da saída',
          value:
            'Pode ser menor ou maior; o tamanho real é mostrado após o processamento',
        },
        {
          label: 'PDF/A',
          value:
            'XMP é obrigatório para PDF/A; um arquivo limpo pode não validar',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'Especificações do compressor PDF',
      subtitle,
      rows: [
        { label: 'Entrada', value: 'PDF', strong: true },
        { label: 'Saída', value: 'PDF', strong: true },
        {
          label: 'Limite de arquivo',
          value: `${PDF_FACTS.maxFileSizeMb} MB`,
        },
        {
          label: 'Processamento',
          value: 'Local no navegador; sem upload de arquivos',
        },
        {
          label: 'OCR',
          value: PDF_FACTS.supportsOcr ? 'Suportado' : 'Não suportado',
        },
        { label: 'Metadados', value: 'Removidos durante a compressão' },
        {
          label: 'Recompressão de imagens',
          value: PDF_FACTS.recompressesEmbeddedImages
            ? 'Realizada — imagens incorporadas são recodificadas'
            : 'Não realizada — imagens incorporadas mantêm sua codificação original',
        },
        {
          label: 'Tamanho da saída',
          value: PDF_FACTS.outputMayBeUnchangedOrLarger
            ? 'Pode permanecer igual ou aumentar; o original é mantido quando o arquivo reconstruído não é menor'
            : 'Sempre menor que o original',
        },
        {
          label: 'Não indicado para',
          value: 'Extração de texto, OCR ou edição do conteúdo do documento',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Especificações do compressor de vídeo',
      subtitle,
      rows: [
        {
          label: 'Entrada',
          value: 'MP4 / WebM quando o navegador consegue decodificar o codec',
        },
        {
          label: 'Saída',
          value:
            'WebM pelo codificador padrão do navegador; o modo FFmpeg depende das configurações escolhidas',
        },
        { label: 'Limite de arquivo', value: '500 MB' },
        {
          label: 'Mecanismo',
          value:
            'Padrão: MediaRecorder do navegador. Avançado: FFmpeg.wasm (cerca de 31 MB no primeiro uso)',
        },
        {
          label: 'Processamento',
          value:
            'Local no navegador; o modo avançado FFmpeg carrega o runtime de um CDN',
        },
        {
          label: 'Tamanho da saída',
          value:
            'Pode aumentar em entradas já comprimidas; mantenha o original se necessário',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const qualityUsed =
    format === 'jpeg' || format === 'webp' || format === 'avif';
  const experimental = format === 'gif' || format === 'bmp';
  const qualityValue =
    format === 'png'
      ? 'Não usada — PNG é otimizado sem perdas'
      : format === 'gif'
        ? 'Não usada — o codificador GIF atual processa uma única imagem'
        : format === 'bmp'
          ? 'Não usada — a saída BMP é sem perdas'
          : '1–100; padrão 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'Não suportada pelo JPEG'
      : format === 'gif'
        ? 'Transparência GIF monocromática; verifique a saída codificada'
        : format === 'bmp'
          ? 'Não preservada pelo codificador BMP'
          : 'Suportada pelo formato; verifique a saída';

  return {
    title: `Especificações do compressor ${formatLabel}`,
    subtitle,
    rows: [
      { label: 'Entrada', value: formatLabel, strong: true },
      {
        label: 'Saída',
        value:
          format === 'gif'
            ? 'GIF apenas quando o navegador retorna image/gif; verifique a saída'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: 'Qualidade', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: 'Animação',
              value: 'Não preservada — apenas uma imagem é processada',
            },
          ]
        : []),
      {
        label: 'Dimensão máxima',
        value: 'Opcional; o lado mais longo é reduzido proporcionalmente',
      },
      {
        label: 'Metadados',
        value: experimental
          ? 'Não preservados por este codificador'
          : 'Manter ou remover',
      },
      {
        label: 'Processamento',
        value: 'Local no navegador; sem upload de arquivos',
      },
      {
        label: 'Lote',
        value: qualityUsed
          ? 'Vários arquivos com configurações globais e por arquivo'
          : 'Vários arquivos com configurações globais',
      },
      { label: 'Transparência', value: transparencyValue },
      {
        label: 'Entrada HEIC',
        value: 'Não suportada pelo pipeline atual do navegador',
      },
      ...(format === 'avif'
        ? [
            {
              label: 'Suporte do navegador',
              value: 'A codificação AVIF depende do navegador',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: 'Status',
              value: 'Experimental; verifique a saída antes de publicar',
            },
          ]
        : []),
    ],
  };
}
