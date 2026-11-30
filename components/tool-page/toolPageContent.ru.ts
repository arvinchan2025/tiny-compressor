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
  video: 'видео',
  resize: 'изображение',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : 'файл';
}

/**
 * Russian version of the factual "At a glance" rows. Keep values aligned with
 * the English implementation: these statements describe real tool behavior.
 */
export function getToolSpecsRu(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    'Текущее поведение инструмента. Результат зависит от исходного файла и выбранных настроек.';

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const isLossyTarget =
      targetFormat === 'jpg' ||
      targetFormat === 'jpeg' ||
      targetFormat === 'webp';
    const isExperimental = format === 'heic' || targetFormat === 'avif';
    const transparency =
      target === 'JPG'
        ? 'Не сохраняется — в JPG нет альфа-канала'
        : `${target} может сохранять прозрачность; исходная альфа сохраняется, если она есть`;

    return {
      title: `Характеристики конвертации ${source} в ${target}`,
      subtitle,
      rows: [
        { label: 'Источник', value: source, strong: true },
        { label: 'Результат', value: target, strong: true },
        {
          label: 'Качество',
          value: isLossyTarget
            ? '1–100; по умолчанию 80, используется для сжатия с потерями'
            : 'Сжатие без потерь; качество не управляет кодировщиком',
        },
        { label: 'Прозрачность', value: transparency },
        { label: 'Метаданные', value: 'Сохранить или удалить' },
        {
          label: 'Обработка',
          value: 'Локально в браузере; файл не загружается',
        },
        {
          label: 'Пакет',
          value: isLossyTarget
            ? 'Несколько файлов с общими настройками и настройками для каждого файла'
            : 'Несколько файлов с общими настройками',
        },
        ...(isExperimental
          ? [
              {
                label: 'Статус',
                value:
                  format === 'heic'
                    ? 'Экспериментально / не проверено — декодирование HEIC недоступно'
                    : 'Экспериментально / не проверено — результат зависит от кодирования AVIF в браузере',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Характеристики изменения размера',
      subtitle,
      rows: [
        { label: 'Вход', value: 'JPG, PNG, WebP, AVIF, GIF, BMP' },
        { label: 'Выход', value: 'Тот же формат, что и на входе' },
        {
          label: 'Макс. размер',
          value: 'Длинная сторона в пикселях',
          strong: true,
        },
        { label: 'Пропорции', value: 'Сохраняются' },
        {
          label: 'Обработка',
          value: 'Локально в браузере; файл не загружается',
        },
        {
          label: 'Пакет',
          value:
            'Несколько файлов с общими настройками и настройками для каждого файла',
        },
        { label: 'Качество', value: 'Зависит от формата; проверьте результат' },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'Характеристики компрессора PDF',
      subtitle,
      rows: [
        { label: 'Вход', value: 'PDF', strong: true },
        { label: 'Выход', value: 'PDF', strong: true },
        { label: 'Ограничение файла', value: '100 МБ' },
        {
          label: 'Обработка',
          value: 'Локально в браузере; файл не загружается',
        },
        { label: 'OCR', value: 'Не поддерживается' },
        { label: 'Метаданные', value: 'Удаляются при сжатии' },
        {
          label: 'Перекодирование изображений',
          value: 'Не выполняется — встроенные изображения сохраняют исходное кодирование',
        },
        {
          label: 'Размер результата',
          value:
            'Может не измениться или увеличиться; оригинал сохраняется, если пересобранный файл не меньше',
        },
        {
          label: 'Не предназначен для',
          value:
            'Извлечения текста, OCR или редактирования содержимого документа',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Характеристики компрессора видео',
      subtitle,
      rows: [
        {
          label: 'Вход',
          value: 'MP4 / WebM, если браузер может декодировать кодек',
        },
        {
          label: 'Выход',
          value:
            'WebM через кодировщик браузера по умолчанию; режим FFmpeg зависит от выбранных настроек',
        },
        { label: 'Ограничение файла', value: '500 МБ' },
        {
          label: 'Движок',
          value:
            'По умолчанию: MediaRecorder браузера. Расширенный: FFmpeg.wasm (около 31 МБ при первом использовании)',
        },
        {
          label: 'Обработка',
          value:
            'Локально в браузере; расширенный режим FFmpeg загружает среду выполнения с CDN',
        },
        {
          label: 'Размер результата',
          value:
            'Может увеличиться для уже сжатых видео; при необходимости сохраните оригинал',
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
      ? 'Не используется — PNG оптимизируется без потерь'
      : format === 'gif'
        ? 'Не используется — текущий кодировщик GIF обрабатывает один кадр'
        : format === 'bmp'
          ? 'Не используется — выход BMP сжимается без потерь'
          : '1–100; по умолчанию 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'Не поддерживается JPEG'
      : format === 'gif'
        ? 'Одноцветная прозрачность GIF; проверьте закодированный результат'
        : format === 'bmp'
          ? 'Не сохраняется кодировщиком BMP'
          : 'Поддерживается форматом; проверьте результат';

  return {
    title: `Характеристики компрессора ${formatLabel}`,
    subtitle,
    rows: [
      { label: 'Вход', value: formatLabel, strong: true },
      {
        label: 'Выход',
        value:
          format === 'gif'
            ? 'GIF только если браузер возвращает image/gif; проверьте результат'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: 'Качество', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: 'Анимация',
              value: 'Не сохраняется — обрабатывается только один кадр',
            },
          ]
        : []),
      {
        label: 'Макс. размер',
        value: 'Необязательно; длинная сторона уменьшается пропорционально',
      },
      {
        label: 'Метаданные',
        value: experimental
          ? 'Не сохраняются этим кодировщиком'
          : 'Сохранить или удалить',
      },
      {
        label: 'Обработка',
        value: 'Локально в браузере; файл не загружается',
      },
      {
        label: 'Пакет',
        value: qualityUsed
          ? 'Несколько файлов с общими настройками и настройками для каждого файла'
          : 'Несколько файлов с общими настройками',
      },
      { label: 'Прозрачность', value: transparencyValue },
      {
        label: 'Вход HEIC',
        value: 'Не поддерживается текущим браузерным конвейером',
      },
      ...(format === 'avif'
        ? [
            {
              label: 'Поддержка браузера',
              value: 'Кодирование AVIF зависит от браузера',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: 'Статус',
              value: 'Экспериментально; проверьте результат перед публикацией',
            },
          ]
        : []),
    ],
  };
}
