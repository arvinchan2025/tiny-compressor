import type {
  GetToolHowToParams,
  ToolHowTo,
} from './howToContent';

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
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'JPG não suporta transparência, então as áreas transparentes não serão preservadas na conversão.',
  'jpg-to-png':
    'PNG é sem perdas e normalmente produz um arquivo maior que o JPG original.',
  'jpg-to-webp':
    'WebP é suportado por navegadores modernos; mantenha um JPG alternativo se precisar de compatibilidade com navegadores antigos.',
  'png-to-webp':
    'WebP pode preservar transparência e geralmente produz um arquivo menor que PNG.',
  'webp-to-jpg':
    'JPG não suporta transparência; verifique a prévia antes de baixar.',
  'webp-to-png':
    'PNG é sem perdas e pode produzir um arquivo maior que o WebP original.',
  'jpg-to-avif':
    'A saída AVIF depende do suporte de codificação do navegador; verifique o resultado antes de publicar.',
  'png-to-avif':
    'A saída AVIF depende do suporte de codificação do navegador; verifique o resultado antes de publicar.',
  'webp-to-avif':
    'A saída AVIF depende do suporte de codificação do navegador; verifique o resultado antes de publicar.',
  'heic-to-jpg':
    'O HEIC é decodificado localmente para um intermediário sem perdas e depois codificado como JPG. Os metadados do HEIC original não são copiados para o JPG.',
};

function label(value: string | undefined): string {
  if (!value) {
    return 'arquivo';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

/**
 * Brazilian Portuguese version of the shared how-to copy. The steps mirror
 * the English implementation and are reused verbatim in HowTo JSON-LD.
 */
export function getToolHowToPt({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'Decodificação local sem upload',
      description:
        'Decodifique fotos HEIC/HEIF do iPhone localmente no navegador e salve como JPG.',
      steps: [
        {
          name: 'Adicione arquivos HEIC/HEIF',
          text: 'Arraste uma ou mais fotos HEIC/HEIF do iPhone ou iPad para o espaço de trabalho. Os arquivos ficam no seu dispositivo.',
        },
        {
          name: 'Escolha a qualidade JPG',
          text: 'A primeira conversão baixa o decodificador HEIC local. Escolha a qualidade JPG; qualidade maior mantém mais detalhes, mas gera um arquivo maior.',
        },
        {
          name: 'Converta e baixe',
          text: 'Inicie o lote, compare os tamanhos original e de saída e baixe os arquivos JPG.',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      'Verifique a prévia antes de baixar o arquivo convertido.';

    return {
      title: `Como converter ${source} para ${target}`,
      description:
        'O conversor recodifica a imagem no seu navegador. Adicione um arquivo, inicie a conversão e baixe o resultado.',
      steps: [
        {
          name: `Adicionar um arquivo ${source}`,
          text: `Solte sua imagem ${source} na área de trabalho. Os arquivos permanecem no seu dispositivo.`,
        },
        {
          name: 'Iniciar a conversão',
          text: `O conversor recodifica a imagem como ${target}. ${note}`,
        },
        {
          name: 'Baixar o resultado',
          text: 'Compare a prévia e baixe o arquivo convertido quando estiver bom.',
        },
      ],
    };
  }

  if (format === 'remove-pdf-metadata') {
    return {
      title: 'Como remover metadados de um PDF',
      description:
        'Reescreva o PDF sem o dicionário de informações do documento nem os metadados XMP. O arquivo fica no seu navegador.',
      steps: [
        {
          name: 'Adicione seu PDF',
          text: 'Arraste um PDF de até 100 MB para a área de trabalho. O arquivo é aberto localmente e nunca é enviado.',
        },
        {
          name: 'Revise as propriedades encontradas',
          text: 'Confira título, autor, assunto, palavras-chave, criador, produtor e datas encontrados no dicionário de informações do documento.',
        },
        {
          name: 'Remova e baixe',
          text: 'Inicie a remoção, confira o tamanho real do resultado e baixe o PDF reescrito. O conteúdo visível não muda.',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Como redimensionar uma imagem',
      description:
        'Defina o lado mais longo desejado e mantenha a proporção original. O redimensionamento roda no seu navegador.',
      steps: [
        {
          name: 'Adicionar uma imagem',
          text: 'Solte um arquivo JPG, PNG, WebP, AVIF, GIF ou BMP na área de trabalho.',
        },
        {
          name: 'Definir o lado mais longo',
          text: 'Informe a dimensão máxima em pixels. A ferramenta escala o lado mais longo e mantém a proporção.',
        },
        {
          name: 'Baixar o resultado',
          text: 'Inicie o processamento, compare as dimensões de saída e baixe a imagem redimensionada.',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'Como comprimir um PDF',
      description:
        'Salve o PDF novamente com fluxos de objetos e remova os metadados do documento. Imagens incorporadas não são recomprimidas.',
      steps: [
        {
          name: 'Adicionar seu PDF',
          text: 'Solte um PDF de até 100 MB na área de trabalho. O arquivo é processado no seu navegador.',
        },
        {
          name: 'Iniciar a compressão',
          text: 'Reconstrua o PDF sem metadados. Nenhum OCR, extração de texto ou recodificação de imagens é realizado.',
        },
        {
          name: 'Baixar o resultado',
          text: 'Verifique o tamanho da saída. O original é mantido quando o arquivo reconstruído não é menor.',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Como comprimir um vídeo',
      description:
        'A ferramenta de vídeo recodifica no navegador. Os resultados dependem do codec de entrada, da duração e do desempenho do dispositivo.',
      steps: [
        {
          name: 'Adicionar seu vídeo',
          text: 'Solte um arquivo MP4 ou WebM na área de trabalho. Outros contêineres só funcionam se o navegador conseguir decodificá-los.',
        },
        {
          name: 'Escolher as configurações',
          text: 'O modo padrão usa o codificador do navegador. O modo avançado FFmpeg baixa um runtime (cerca de 31 MB no primeiro uso).',
        },
        {
          name: 'Iniciar e baixar',
          text: 'Inicie o processamento e verifique o tamanho real da saída. Vídeos já comprimidos podem gerar um arquivo maior; nesse caso, mantenha o original.',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'A compressão PNG é sem perdas; o controle de qualidade não se aplica.'
      : experimental
        ? `${formatLabel}: a compressão não usa o controle de qualidade. Defina uma dimensão máxima se precisar de um arquivo menor e verifique a saída antes de publicar.`
        : 'Escolha um nível de qualidade. Valores mais baixos reduzem mais o tamanho, mas removem detalhes.';

  return {
    title: experimental
      ? `Como usar o compressor ${formatLabel}`
      : `Como comprimir uma imagem ${formatLabel}`,
    description: experimental
      ? `A compressão ${formatLabel} é experimental. Converter para um formato moderno costuma ser o caminho mais seguro.`
      : 'Adicione uma ou mais imagens, ajuste a qualidade ou as dimensões e inicie o lote para baixar os resultados.',
    steps: [
      {
        name: `Adicionar seu arquivo ${formatLabel}`,
        text: `Solte uma ou mais imagens ${formatLabel} na área de trabalho. Os arquivos permanecem no seu navegador.`,
      },
      {
        name:
          format === 'png' || experimental
            ? 'Definir as dimensões'
            : 'Ajustar a qualidade ou as dimensões',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} Use as configurações por arquivo quando um lote precisar de tratamento diferente.`,
      },
      {
        name: 'Iniciar e baixar',
        text: 'Clique em Iniciar processamento, confira o tamanho real antes e depois e baixe o resultado.',
      },
    ],
  };
}
