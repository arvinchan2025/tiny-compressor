import type { HomeContent } from './homeContent';

/**
 * Russian homepage copy. Mirrors the English structure so every section,
 * ordered list and card shape stays in sync across locales.
 */
export const HOME_RU: HomeContent = {
  seo: {
    title: 'Бесплатный онлайн-компрессор изображений | TinyCompressor',
    description:
      'Сжимайте изображения JPG, PNG, WebP и AVIF прямо в браузере. Настройте качество, сравните результат и скачайте файл — без загрузки на сервер и без регистрации.',
  },
  hero: {
    eyebrow: 'Бесплатный онлайн-компрессор изображений',
    title: 'Меньше вес — без загрузки на сервер.',
    subtitle:
      'Перетащите JPG, PNG, WebP или AVIF. Настройте качество, сравните результат и скачайте файл — всё происходит в вашем браузере.',
    trust: [
      { label: 'Без загрузки' },
      { label: 'Без регистрации' },
      { label: 'Без водяных знаков' },
    ],
    browseLabel: 'Все инструменты: {count}',
    imageAlt:
      'Тестовое изображение для быстрого компрессора TinyCompressor',
  },
  quick: {
    quickLabel: 'Быстрое сжатие',
    localLabel: 'Локально',
    dropTitle: 'Перетащите изображение сюда',
    dropHint: 'или выберите файлы',
    browse: 'Выбрать файлы',
    formatsHint: 'JPG, PNG, WebP, AVIF',
    gifBmpHint: 'GIF/BMP?',
    fullTool: 'Открыть полный компрессор',
    quality: 'Качество',
    smaller: 'Меньше вес',
    sharper: 'Больше деталей',
    lossless: 'Оптимизация без потерь',
    losslessValue: 'Без потерь',
    compress: 'Сжать изображение',
    processing: 'Сжатие локально…',
    output: 'Результат',
    download: 'Скачать',
    downloadOriginal: 'Скачать оригинал',
    another: 'Сжать другое изображение',
    advanced: 'Дополнительные настройки',
    original: 'оригинал',
    savedLabel: 'Экономия',
    largerLabel: 'Больше на',
    percentSmaller: '{percent}% меньше',
    percentLarger: '{percent}% больше',
    keepOriginal: 'Результат не меньше — оригинал сохранён.',
    localNote: 'Файлы остаются на вашем устройстве.',
    batchOpening: 'Открываем полный компрессор…',
    errorUnsupported:
      'Формат не поддерживается. Выберите JPG, PNG, WebP или AVIF для быстрого сжатия.',
    errorMixed:
      'Выберите изображения одного формата. Сжимайте разные форматы отдельными партиями.',
    errorFailed: 'Не удалось обработать изображение. Попробуйте другой файл.',
    errorOpening:
      'Не удалось открыть полный компрессор. Попробуйте ещё раз.',
  },
  shelf: {
    eyebrow: 'Инструменты',
    title: 'Одна полка. Все форматы.',
    allLabel: 'Все инструменты: {count}',
    compressLabel: 'Сжать',
    convertLabel: 'Конвертировать',
    experimentalLabel: 'Экспериментально',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: 'Фото, почта, надёжный выбор.',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: 'Скриншоты, логотипы, прозрачность.',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: 'Современные веб-изображения, легче JPG.',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: 'Сжатие нового поколения, новее поддержка.',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: 'Простые анимации; сжатие экспериментальное.',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: 'Устаревшие битмапы; конвертируйте в PNG или WebP.',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: 'Конвертировать', meta: '10 пар', href: '/converter' },
      {
        label: 'Изменить размер',
        meta: 'Длинная сторона',
        href: '/compressor/resize',
      },
      { label: 'PDF', meta: 'Уменьшить размер', href: '/compressor/compress-pdf' },
      { label: 'Видео', meta: 'MP4 и WebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: 'Как это сделать',
    title: 'Частые задачи — с ответами.',
    subtitle:
      'Короткие пошаговые ответы на частые задачи с изображениями.',
    browseLabel: 'Все инструменты',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / Сжатие',
        format: 'JPG',
        question: 'Как сжать JPEG для веба?',
        answer:
          'Откройте компрессор JPEG, установите качество около 75–85, сравните предпросмотр и скачайте файл. Меньшие значения сильнее уменьшают размер, но удаляют детали.',
        steps: ['Загрузить', 'Настроить качество', 'Скачать'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Открыть компрессор JPEG',
      },
      {
        id: 'png-lossless',
        tag: '02 / Сжатие',
        format: 'PNG',
        question: 'Как уменьшить PNG без потери прозрачности?',
        answer:
          'Сжатие PNG выполняется без потерь, поэтому ползунок качества не применяется. Перекодируйте PNG или конвертируйте его в WebP, если нужен файл меньшего размера.',
        steps: ['Загрузить', 'Оптимизировать', 'Скачать'],
        href: '/compressor/compress-png',
        linkLabel: 'Открыть компрессор PNG',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / Конвертация',
        format: 'PNG → JPG',
        question: 'Как конвертировать PNG в JPG?',
        answer:
          'Используйте конвертер PNG в JPG для фотографий или файлов меньшего размера. JPG не поддерживает прозрачность, поэтому проверьте предпросмотр перед скачиванием.',
        steps: ['Загрузить', 'Конвертировать', 'Скачать'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Открыть PNG → JPG',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / Конвертация',
        format: 'JPG → WebP',
        question: 'Как конвертировать JPG в WebP?',
        answer:
          'Используйте конвертер JPG в WebP для более лёгких веб-изображений. WebP поддерживается современными браузерами; сохраните JPG-резерв, если нужна поддержка старых браузеров.',
        steps: ['Загрузить', 'Конвертировать', 'Скачать'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Открыть JPG → WebP',
      },
      {
        id: 'resize-web',
        tag: '05 / Изменение размера',
        format: 'JPG · PNG · WebP',
        question: 'Как изменить размер изображения для сайта?',
        answer:
          'Укажите длинную сторону под размер вашего макета; инструмент сохраняет пропорции.',
        steps: ['Загрузить', 'Указать размер', 'Скачать'],
        href: '/compressor/resize',
        linkLabel: 'Открыть инструмент изменения размера',
      },
      {
        id: 'batch',
        tag: '06 / Пакет',
        format: 'Несколько файлов',
        question: 'Как сжать несколько изображений сразу?',
        answer:
          'Откройте полный компрессор, добавьте файлы в партию, задайте общее качество, при необходимости настройте отдельные файлы и запустите обработку.',
        steps: ['Добавить файлы', 'Настроить качество', 'Запустить'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Открыть пакетный компрессор',
      },
    ],
  },
  proof: {
    eyebrow: 'Внутри инструмента',
    title: 'Это настоящий инструмент.',
    subtitle:
      'Очередь обработки, качество для каждого файла и сравнение до/после — снято в реальном рабочем пространстве.',
    caption: 'marketing-landscape.jpg · 612.0 KB → 72.7 KB · на 88 % меньше',
    callouts: [
      {
        title: 'Очередь обработки',
        description:
          'Добавьте несколько изображений и запустите одну обработку. Очередь хранит каждую партию отдельно.',
      },
      {
        title: 'Качество для каждого файла',
        description:
          'Задайте общее качество, затем измените настройки для файлов, которым нужен другой подход.',
      },
      {
        title: 'Сравнение до/после',
        description:
          'Сравните реальный результат, проверьте сэкономленные байты и скачивайте только то, что вам подходит.',
      },
    ],
    linkLabel: 'Открыть полный компрессор',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: 'Мобильное рабочее пространство TinyCompressor с завершённым сжатием JPEG',
    },
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Частые вопросы.',
    subtitle:
      'Сжатие, конфиденциальность и форматы — без мелкого шрифта.',
    items: [
      {
        question: 'TinyCompressor действительно бесплатен?',
        answer: 'Да. Без аккаунта, подписки и водяных знаков.',
      },
      {
        question: 'Мои файлы загружаются на сервер?',
        answer:
          'Инструменты для изображений работают в браузере, поэтому изображения остаются на вашем устройстве. Для сжатия, конвертации и изменения размера загрузка не требуется.',
      },
      {
        question: 'Какие форматы можно сжимать?',
        answer:
          'JPG, PNG, WebP и AVIF — проверенные форматы сжатия. GIF и BMP доступны в полных инструментах, но помечены как экспериментальные; для них безопаснее конвертация.',
      },
      {
        question: 'Можно обработать несколько изображений?',
        answer:
          'Да. Откройте полный компрессор, чтобы использовать очередь, общие настройки качества и настройки для отдельных файлов.',
      },
      {
        question: 'Как выбрать качество?',
        answer:
          'JPEG, WebP и AVIF используют ползунок качества. PNG оптимизируется без потерь, поэтому тот же ползунок к нему не применяется.',
      },
      {
        question: 'Что если результат больше оригинала?',
        answer:
          'Вы всегда видите реальный размер до и после перед скачиванием. Если результат не меньше, сохраните оригинал.',
      },
    ],
  },
  cta: {
    title: 'Сделайте следующее изображение легче.',
    subtitle: 'Бесплатно, локально в браузере и без регистрации.',
    primary: 'Сжать изображение',
    secondary: 'Все инструменты',
  },
};
