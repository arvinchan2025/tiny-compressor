import type { Locale } from '@/lib/i18n';

export interface WebpProofContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel: string;
  afterLabel: string;
  dragLabel: string;
  dimensions: string;
  result: string;
  note: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface WebpFormatCard {
  title: string;
  body: string;
  badge?: string;
  href?: string;
  linkLabel?: string;
}

export interface WebpFormatsContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  cards: WebpFormatCard[];
  note: string;
}

export interface WebpExampleRow {
  sample: string;
  dimensions: string;
  quality: string;
  before: string;
  after: string;
  saved: string;
}

export interface WebpExamplesContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  columns: {
    sample: string;
    dimensions: string;
    quality: string;
    before: string;
    after: string;
    saved: string;
  };
  rows: WebpExampleRow[];
  note: string;
  sourceNote: string;
}

export interface WebpPageContent {
  proof: WebpProofContent;
  formats: WebpFormatsContent;
  examples: WebpExamplesContent;
}

// Sample photo: Unsplash landscape (photo-1470071459604-3b5ec3a7fe05).
// Before is the q95 WebP source; after is the measured q80 output from this page.
const PROOF_BEFORE = '/design/webp-sample-photo-before.webp';
const PROOF_AFTER = '/design/webp-sample-photo-after.webp';

const EN: WebpPageContent = {
  proof: {
    eyebrow: 'Before / after',
    title: 'The same WebP, 53% lighter.',
    subtitle:
      'A real 1600 × 953 landscape, re-encoded in the browser at quality 80. Drag the divider to compare detail, not a mock-up.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Original WebP landscape photo before compression',
    afterAlt: 'Compressed WebP landscape photo after compression',
    beforeLabel: 'Original · 400.4 KB',
    afterLabel: 'Compressed · 186.5 KB',
    dragLabel: 'Drag to compare the original and compressed WebP',
    dimensions: '1600 × 953 · quality 80',
    result: '400.4 KB → 186.5 KB · 53% smaller',
    note: 'Measured in the current Chromium build. Your output depends on the image and browser.',
    ctaLabel: 'Compress your own WebP',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Supported formats',
    title: 'WebP in, WebP out.',
    subtitle:
      'This page compresses existing WebP files. When your source is JPG or PNG, use the converter first.',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'Still WebP images stay WebP. Width and height are preserved unless you set a maximum dimension.',
        badge: 'Native',
      },
      {
        title: 'JPG → WebP',
        body: 'Convert a JPG, then compress the WebP. Useful when replacing older web images.',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Open JPG → WebP',
      },
      {
        title: 'PNG → WebP',
        body: 'Convert screenshots and graphics to WebP when you want a smaller web asset. Transparency depends on the encoder.',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'Open PNG → WebP',
      },
      {
        title: 'Browser support',
        body: 'WebP encoding is performed by the browser. Chromium-based browsers and Firefox can encode WebP; Safari/WebKit may not. If the encoder is unavailable, verify the result before publishing.',
        badge: 'Encoder-dependent',
      },
    ],
    note: 'Files stay on your device. No upload is needed for compression or conversion.',
  },
  examples: {
    eyebrow: 'Size examples',
    title: 'Real measurements, not estimates.',
    subtitle:
      'Five actual runs on this page, at the stated quality. Every result is shown before you download it.',
    columns: {
      sample: 'Sample',
      dimensions: 'Dimensions',
      quality: 'Quality',
      before: 'Original',
      after: 'Compressed',
      saved: 'Saved',
    },
    rows: [
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400.4 KB',
        after: '296.2 KB',
        saved: '26%',
      },
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400.4 KB',
        after: '186.5 KB',
        saved: '53%',
      },
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400.4 KB',
        after: '122.2 KB',
        saved: '69%',
      },
      {
        sample: 'Branded graphic',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43.2 KB',
        after: '22.6 KB',
        saved: '48%',
      },
      {
        sample: 'Transparent logo',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37.7 KB',
        after: '25.7 KB',
        saved: '32%',
      },
    ],
    note: 'Measured with Chromium’s WebP encoder. Results vary by image, browser, and settings; the workspace shows your actual before/after size.',
    sourceNote:
      'Sample photo from Unsplash. Logo and branded graphic are TinyCompressor assets.',
  },
};

const FR: WebpPageContent = {
  proof: {
    eyebrow: 'Avant / après',
    title: 'Le même WebP, 53 % plus léger.',
    subtitle:
      'Un paysage réel de 1600 × 953, réencodé dans le navigateur à qualité 80. Faites glisser le séparateur pour comparer les détails, pas une maquette.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Photo de paysage WebP originale avant compression',
    afterAlt: 'Photo de paysage WebP compressée après compression',
    beforeLabel: 'Original · 400,4 Ko',
    afterLabel: 'Compressé · 186,5 Ko',
    dragLabel:
      'Faites glisser pour comparer le WebP original et compressé',
    dimensions: '1600 × 953 · qualité 80',
    result: '400,4 Ko → 186,5 Ko · 53 % plus léger',
    note: 'Mesuré dans la version actuelle de Chromium. Le résultat dépend de l’image et du navigateur.',
    ctaLabel: 'Compresser votre WebP',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formats pris en charge',
    title: 'WebP en entrée, WebP en sortie.',
    subtitle:
      'Cette page compresse des fichiers WebP existants. Si votre source est JPG ou PNG, utilisez d’abord le convertisseur.',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'Les images WebP fixes restent au format WebP. La largeur et la hauteur sont conservées, sauf si vous définissez une dimension maximale.',
        badge: 'Natif',
      },
      {
        title: 'JPG → WebP',
        body: 'Convertissez un JPG, puis compressez le WebP. Utile pour remplacer d’anciennes images web.',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Ouvrir JPG → WebP',
      },
      {
        title: 'PNG → WebP',
        body: 'Convertissez captures d’écran et graphiques en WebP pour un fichier web plus léger. La transparence dépend de l’encodeur.',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'Ouvrir PNG → WebP',
      },
      {
        title: 'Prise en charge navigateur',
        body: 'L’encodage WebP est effectué par le navigateur. Les navigateurs basés sur Chromium et Firefox peuvent encoder WebP ; Safari/WebKit peut ne pas le prendre en charge. Si l’encodeur est indisponible, vérifiez le résultat avant publication.',
        badge: 'Selon l’encodeur',
      },
    ],
    note: 'Les fichiers restent sur votre appareil. Aucun envoi n’est nécessaire pour la compression ou la conversion.',
  },
  examples: {
    eyebrow: 'Exemples de taille',
    title: 'Des mesures réelles, pas des estimations.',
    subtitle:
      'Cinq exécutions réelles sur cette page, à la qualité indiquée. Chaque résultat est affiché avant le téléchargement.',
    columns: {
      sample: 'Échantillon',
      dimensions: 'Dimensions',
      quality: 'Qualité',
      before: 'Original',
      after: 'Compressé',
      saved: 'Économisé',
    },
    rows: [
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400,4 Ko',
        after: '296,2 Ko',
        saved: '26 %',
      },
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400,4 Ko',
        after: '186,5 Ko',
        saved: '53 %',
      },
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400,4 Ko',
        after: '122,2 Ko',
        saved: '69 %',
      },
      {
        sample: 'Graphique de marque',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43,2 Ko',
        after: '22,6 Ko',
        saved: '48 %',
      },
      {
        sample: 'Logo transparent',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37,7 Ko',
        after: '25,7 Ko',
        saved: '32 %',
      },
    ],
    note: 'Mesuré avec l’encodeur WebP de Chromium. Les résultats varient selon l’image, le navigateur et les réglages ; l’espace de travail affiche la taille réelle avant/après.',
    sourceNote:
      'Photo d’exemple : Unsplash. Le logo et le graphique sont des ressources TinyCompressor.',
  },
};

const RU: WebpPageContent = {
  proof: {
    eyebrow: 'До / после',
    title: 'Тот же WebP, на 53 % легче.',
    subtitle:
      'Реальный пейзаж 1600 × 953, перекодированный в браузере с качеством 80. Перетащите разделитель, чтобы сравнить детали, а не макет.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Исходная фотография WebP до сжатия',
    afterAlt: 'Сжатая фотография WebP после сжатия',
    beforeLabel: 'Оригинал · 400,4 КБ',
    afterLabel: 'Сжатый · 186,5 КБ',
    dragLabel: 'Перетащите, чтобы сравнить исходный и сжатый WebP',
    dimensions: '1600 × 953 · качество 80',
    result: '400,4 КБ → 186,5 КБ · на 53 % меньше',
    note: 'Измерено в текущей сборке Chromium. Результат зависит от изображения и браузера.',
    ctaLabel: 'Сжать свой WebP',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Поддерживаемые форматы',
    title: 'WebP на входе, WebP на выходе.',
    subtitle:
      'Эта страница сжимает существующие WebP. Если исходник JPG или PNG, сначала используйте конвертер.',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'Статичные WebP остаются WebP. Ширина и высота сохраняются, если не задан максимальный размер.',
        badge: 'Нативный',
      },
      {
        title: 'JPG → WebP',
        body: 'Сначала конвертируйте JPG, затем сожмите WebP. Удобно для замены старых веб-изображений.',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Открыть JPG → WebP',
      },
      {
        title: 'PNG → WebP',
        body: 'Конвертируйте скриншоты и графику в WebP для меньшего веб-файла. Прозрачность зависит от кодировщика.',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'Открыть PNG → WebP',
      },
      {
        title: 'Поддержка браузера',
        body: 'Кодирование WebP выполняет браузер. Браузеры на Chromium и Firefox поддерживают кодирование WebP; Safari/WebKit может не поддерживать его. Если кодировщик недоступен, проверьте результат перед публикацией.',
        badge: 'Зависит от кодировщика',
      },
    ],
    note: 'Файлы остаются на вашем устройстве. Для сжатия и конвертации загрузка не требуется.',
  },
  examples: {
    eyebrow: 'Примеры размера',
    title: 'Реальные измерения, а не оценки.',
    subtitle:
      'Пять реальных запусков на этой странице с указанным качеством. Каждый результат показывается до скачивания.',
    columns: {
      sample: 'Образец',
      dimensions: 'Размеры',
      quality: 'Качество',
      before: 'Оригинал',
      after: 'Сжатый',
      saved: 'Экономия',
    },
    rows: [
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400,4 КБ',
        after: '296,2 КБ',
        saved: '26 %',
      },
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400,4 КБ',
        after: '186,5 КБ',
        saved: '53 %',
      },
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400,4 КБ',
        after: '122,2 КБ',
        saved: '69 %',
      },
      {
        sample: 'Брендовый графический файл',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43,2 КБ',
        after: '22,6 КБ',
        saved: '48 %',
      },
      {
        sample: 'Прозрачный логотип',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37,7 КБ',
        after: '25,7 КБ',
        saved: '32 %',
      },
    ],
    note: 'Измерено кодировщиком WebP в Chromium. Результаты зависят от изображения, браузера и настроек; рабочее пространство показывает реальный размер до/после.',
    sourceNote:
      'Пример фото: Unsplash. Логотип и графическое изображение — материалы TinyCompressor.',
  },
};

export function getWebpPageContent(locale: Locale): WebpPageContent {
  if (locale === 'fr') {
    return FR;
  }
  if (locale === 'ru') {
    return RU;
  }
  return EN;
}
