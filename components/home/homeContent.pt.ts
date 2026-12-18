import type { HomeContent } from './homeContent';

/**
 * Brazilian Portuguese homepage copy. Mirrors the English structure so every
 * section, ordered list and card shape stays in sync across locales.
 */
export const HOME_PT: HomeContent = {
  seo: {
    title: 'Comprimir Imagem Online Grátis, sem Upload | TinyCompressor',
    description:
      'Comprimir imagem no navegador: solte um JPG, PNG, WebP ou AVIF, ajuste a qualidade e baixe o resultado — sem upload e sem cadastro.',
  },
  structuredData: {
    features: [
      'Processamento local no navegador',
      'Sem upload de arquivo',
      'Compressão de JPG, PNG, WebP e AVIF',
      'Controle de qualidade e comparação de tamanho antes/depois',
      'Processamento em lote, conversão de formatos e redimensionamento de imagens',
    ],
  },
  hero: {
    eyebrow: 'Compressor de imagens online grátis',
    title: 'Comprimir imagem',
    subtitle:
      'Comprimir imagem no navegador: solte um JPG, PNG, WebP ou AVIF, ajuste a qualidade e baixe o resultado sem enviar o arquivo a um servidor.',
    trust: [
      { label: 'Sem upload' },
      { label: 'Sem cadastro' },
      { label: 'Sem marca d’água' },
    ],
    browseLabel:
      'Ver todas as {count} ferramentas + {experimental} experimentais',
    imageAlt: 'Imagem de teste usada pelo compressor rápido do TinyCompressor',
  },
  quick: {
    quickLabel: 'Compressão rápida',
    localLabel: 'Local',
    dropTitle: 'Solte uma imagem aqui',
    dropHint: 'ou navegue pelos arquivos',
    browse: 'Navegar por arquivos',
    formatsHint: 'JPG, PNG, WebP, AVIF',
    gifBmpHint: 'GIF/BMP?',
    fullTool: 'Abrir o compressor completo',
    quality: 'Qualidade',
    smaller: 'Menor',
    sharper: 'Mais nítida',
    lossless: 'Otimização sem perdas',
    losslessValue: 'Sem perdas',
    compress: 'Comprimir imagem',
    processing: 'Comprimindo localmente…',
    output: 'Resultado',
    download: 'Baixar',
    downloadOriginal: 'Baixar original',
    another: 'Comprimir outra imagem',
    advanced: 'Configurações avançadas',
    original: 'original',
    savedLabel: 'Economia de',
    largerLabel: 'Aumento de',
    percentSmaller: '{percent}% menor',
    percentLarger: '{percent}% maior',
    keepOriginal: 'Resultado não menor — original mantido.',
    localNote: 'Os arquivos ficam no seu dispositivo.',
    batchOpening: 'Abrindo o compressor completo…',
    errorUnsupported:
      'Formato não suportado. Escolha JPG, PNG, WebP ou AVIF para uma compressão rápida.',
    errorMixed:
      'Selecione imagens do mesmo formato. Comprima formatos diferentes em lotes separados.',
    errorFailed: 'Não foi possível processar a imagem. Tente outro arquivo.',
    errorOpening: 'Não foi possível abrir o compressor completo. Tente novamente.',
  },
  shelf: {
    eyebrow: 'Ferramentas',
    title: 'Uma prateleira. Todos os formatos.',
    allLabel:
      'Todas as {count} ferramentas + {experimental} experimentais',
    compressLabel: 'Comprimir',
    convertLabel: 'Converter',
    experimentalLabel: 'Experimental',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: 'Fotos, e-mail, a escolha segura.',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: 'Capturas de tela, logotipos, transparência.',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: 'Imagens modernas para web, menores que JPG.',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: 'Compressão de nova geração, suporte mais recente.',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: 'Animações simples; compressão experimental.',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: 'Bitmaps antigos; converta para PNG ou WebP.',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: 'Converter', meta: '10 pares', href: '/converter' },
      { label: 'Redimensionar', meta: 'Lado mais longo', href: '/compressor/resize' },
      { label: 'PDF', meta: 'Reduzir tamanho', href: '/compressor/compress-pdf' },
      { label: 'Vídeo', meta: 'MP4 e WebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: 'Como fazer',
    title: 'Tarefas comuns, respondidas.',
    subtitle: 'Respostas curtas, passo a passo, para tarefas comuns com imagens.',
    browseLabel: 'Navegar por todas as ferramentas',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / Comprimir',
        format: 'JPG',
        question: 'Como comprimir um JPEG para a web?',
        answer:
          'Use o compressor JPEG, ajuste a qualidade para cerca de 75–85, compare a prévia e baixe. Valores mais baixos reduzem mais, mas removem detalhes.',
        steps: ['Enviar', 'Ajustar qualidade', 'Baixar'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Abrir compressor JPEG',
      },
      {
        id: 'png-lossless',
        tag: '02 / Comprimir',
        format: 'PNG',
        question: 'Como reduzir um PNG sem perder transparência?',
        answer:
          'A compressão PNG é sem perdas, então o controle de qualidade não se aplica. Recodifique o PNG ou converta para WebP quando precisar de um arquivo menor.',
        steps: ['Enviar', 'Otimizar', 'Baixar'],
        href: '/compressor/compress-png',
        linkLabel: 'Abrir compressor PNG',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / Converter',
        format: 'PNG → JPG',
        question: 'Como converter PNG para JPG?',
        answer:
          'Use o conversor PNG para JPG para fotos ou arquivos menores. JPG não suporta transparência, então verifique a prévia antes de baixar.',
        steps: ['Enviar', 'Converter', 'Baixar'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Abrir PNG → JPG',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / Converter',
        format: 'JPG → WebP',
        question: 'Como converter JPG para WebP?',
        answer:
          'Use o conversor JPG para WebP para imagens web menores. WebP é suportado por navegadores modernos; mantenha um JPG alternativo para navegadores antigos.',
        steps: ['Enviar', 'Converter', 'Baixar'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Abrir JPG → WebP',
      },
      {
        id: 'resize-web',
        tag: '05 / Redimensionar',
        format: 'JPG · PNG · WebP',
        question: 'Como redimensionar uma imagem para um site?',
        answer:
          'Defina o lado mais longo para o tamanho que o layout precisa; a ferramenta de redimensionamento mantém a proporção.',
        steps: ['Enviar', 'Definir tamanho máximo', 'Baixar'],
        href: '/compressor/resize',
        linkLabel: 'Abrir redimensionador',
      },
      {
        id: 'batch',
        tag: '06 / Lote',
        format: 'Vários arquivos',
        question: 'Como comprimir várias imagens de uma vez?',
        answer:
          'Abra o compressor completo, adicione arquivos a um lote, ajuste a qualidade global, substitua arquivos individuais se necessário e inicie uma execução.',
        steps: ['Adicionar arquivos', 'Ajustar qualidade', 'Iniciar'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Abrir compressor em lote',
      },
    ],
  },
  proof: {
    eyebrow: 'Dentro da ferramenta',
    title: 'Esta é a ferramenta real.',
    subtitle:
      'Fila em lote, qualidade por arquivo e prévia antes/depois — capturadas da área de trabalho real.',
    caption: 'marketing-landscape.jpg · 612,0 KB → 72,7 KB · 88% menor',
    callouts: [
      {
        title: 'Fila em lote',
        description:
          'Adicione várias imagens e inicie uma execução. A fila mantém cada lote separado.',
      },
      {
        title: 'Qualidade por arquivo',
        description:
          'Use uma qualidade global e depois substitua qualquer arquivo que precise de tratamento diferente.',
      },
      {
        title: 'Prévia antes/depois',
        description:
          'Compare o resultado real, confira os bytes economizados e baixe apenas quando estiver satisfeito.',
      },
    ],
    linkLabel: 'Abrir o compressor completo',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: 'Área de trabalho móvel do TinyCompressor mostrando uma compressão JPEG concluída',
    },
  },
  faq: {
    eyebrow: 'Perguntas frequentes',
    title: 'Perguntas, respondidas.',
    subtitle: 'Compressão, privacidade e detalhes de formato — sem labirinto de letras miúdas.',
    items: [
      {
        question: 'O TinyCompressor é realmente grátis?',
        answer: 'Sim. Não há conta, assinatura nem marca d’água.',
      },
      {
        question: 'Meus arquivos são enviados?',
        answer:
          'As ferramentas de imagem rodam no seu navegador, então suas imagens ficam no seu dispositivo. Nenhum upload é necessário para comprimir, converter ou redimensionar.',
      },
      {
        question: 'Quais formatos de imagem posso comprimir?',
        answer:
          'JPG, PNG, WebP e AVIF são os formatos de compressão verificados. GIF e BMP estão disponíveis nas ferramentas completas, mas são marcados como experimentais; para esses formatos, a conversão é o caminho mais seguro.',
      },
      {
        question: 'Posso processar mais de uma imagem?',
        answer:
          'Sim. Abra o compressor completo para usar a fila em lote, as configurações globais de qualidade e as substituições por arquivo.',
      },
      {
        question: 'Como escolho a qualidade certa?',
        answer:
          'JPEG, WebP e AVIF usam o controle de qualidade. PNG é otimizado sem perdas, então o mesmo controle não se aplica.',
      },
      {
        question: 'O que acontece se o resultado for maior?',
        answer:
          'Você sempre vê o tamanho real antes e depois antes de baixar. Se a saída não for menor, mantenha o original.',
      },
    ],
  },
  cta: {
    title: 'Deixe a próxima imagem menor.',
    subtitle: 'Grátis, local no navegador e sem cadastro.',
    primary: 'Comprimir uma imagem',
    secondary: 'Navegar por todas as ferramentas',
  },
};
