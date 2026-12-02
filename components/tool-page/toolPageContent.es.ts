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
  video: 'video',
  resize: 'imagen',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : 'archivo';
}

/**
 * Spanish version of the factual "At a glance" rows. Keep values aligned with
 * the English implementation: these statements describe real tool behavior.
 */
export function getToolSpecsEs(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    'Comportamiento actual derivado de la implementación de la herramienta. Los resultados dependen del archivo de entrada y de los ajustes elegidos.';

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
        ? 'No se conserva: JPG no tiene canal alfa'
        : `${target} puede conservar la transparencia; el alfa de origen se mantiene cuando está presente`;

    return {
      title: `Especificaciones de la conversión de ${source} a ${target}`,
      subtitle,
      rows: [
        { label: 'Origen', value: source, strong: true },
        { label: 'Destino', value: target, strong: true },
        {
          label: 'Calidad',
          value: isLossyTarget
            ? '1–100; valor predeterminado 80, usado para la salida con pérdida'
            : 'Salida sin pérdida; la calidad no controla el codificador',
        },
        { label: 'Transparencia', value: transparency },
        { label: 'Metadatos', value: 'Conservar o eliminar' },
        {
          label: 'Procesamiento',
          value: 'Local en el navegador; sin subida de archivos',
        },
        {
          label: 'Lote',
          value: isLossyTarget
            ? 'Varios archivos con ajustes globales y por archivo'
            : 'Varios archivos con ajustes globales',
        },
        ...(isExperimental
          ? [
              {
                label: 'Estado',
                value:
                  format === 'heic'
                    ? 'Experimental / no verificado: la decodificación HEIC no está disponible'
                    : 'Experimental / no verificado: la salida depende de la codificación AVIF del navegador',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Especificaciones del redimensionador de imágenes',
      subtitle,
      rows: [
        { label: 'Entrada', value: 'JPG, PNG, WebP, AVIF, GIF, BMP' },
        { label: 'Salida', value: 'Mismo formato que la entrada' },
        {
          label: 'Dimensión máx.',
          value: 'Lado más largo, en píxeles',
          strong: true,
        },
        { label: 'Relación de aspecto', value: 'Conservada' },
        {
          label: 'Procesamiento',
          value: 'Local en el navegador; sin subida de archivos',
        },
        {
          label: 'Lote',
          value: 'Varios archivos con ajustes globales y por archivo',
        },
        { label: 'Calidad', value: 'Depende del formato; verifica la salida' },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'Especificaciones del compresor PDF',
      subtitle,
      rows: [
        { label: 'Entrada', value: 'PDF', strong: true },
        { label: 'Salida', value: 'PDF', strong: true },
        { label: 'Límite de archivo', value: '100 MB' },
        {
          label: 'Procesamiento',
          value: 'Local en el navegador; sin subida de archivos',
        },
        { label: 'OCR', value: 'No compatible' },
        { label: 'Metadatos', value: 'Se eliminan durante la compresión' },
        {
          label: 'Recompresión de imágenes',
          value:
            'No se realiza: las imágenes incrustadas conservan su codificación original',
        },
        {
          label: 'Tamaño de salida',
          value:
            'Puede mantenerse igual o aumentar; el original se conserva cuando el archivo reconstruido no es más pequeño',
        },
        {
          label: 'No está pensado para',
          value:
            'Extraer texto, OCR o editar el contenido del documento',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Especificaciones del compresor de video',
      subtitle,
      rows: [
        {
          label: 'Entrada',
          value: 'MP4 / WebM cuando el navegador puede decodificar el códec',
        },
        {
          label: 'Salida',
          value:
            'WebM mediante el codificador predeterminado del navegador; el modo FFmpeg depende de los ajustes elegidos',
        },
        { label: 'Límite de archivo', value: '500 MB' },
        {
          label: 'Motor',
          value:
            'Predeterminado: MediaRecorder del navegador. Avanzado: FFmpeg.wasm (unos 31 MB la primera vez)',
        },
        {
          label: 'Procesamiento',
          value:
            'Local en el navegador; el modo avanzado con FFmpeg carga su entorno desde un CDN',
        },
        {
          label: 'Tamaño de salida',
          value:
            'Puede aumentar en entradas ya comprimidas; conserva el original si es necesario',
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
      ? 'No se usa: PNG se optimiza sin pérdida'
      : format === 'gif'
        ? 'No se usa: el codificador GIF actual procesa una sola imagen'
        : format === 'bmp'
          ? 'No se usa: la salida BMP es sin pérdida'
          : '1–100; valor predeterminado 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'No compatible con JPEG'
      : format === 'gif'
        ? 'Transparencia GIF monocroma; verifica la salida codificada'
        : format === 'bmp'
          ? 'No se conserva con el codificador BMP'
          : 'Compatible con el formato; verifica la salida';

  return {
    title: `Especificaciones del compresor ${formatLabel}`,
    subtitle,
    rows: [
      { label: 'Entrada', value: formatLabel, strong: true },
      {
        label: 'Salida',
        value:
          format === 'gif'
            ? 'GIF solo cuando el navegador devuelve image/gif; verifica la salida'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: 'Calidad', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: 'Animación',
              value: 'No se conserva: se procesa una sola imagen',
            },
          ]
        : []),
      {
        label: 'Dimensión máx.',
        value: 'Opcional; el lado más largo se reduce proporcionalmente',
      },
      {
        label: 'Metadatos',
        value: experimental
          ? 'No los conserva este codificador'
          : 'Conservar o eliminar',
      },
      {
        label: 'Procesamiento',
        value: 'Local en el navegador; sin subida de archivos',
      },
      {
        label: 'Lote',
        value: qualityUsed
          ? 'Varios archivos con ajustes globales y por archivo'
          : 'Varios archivos con ajustes globales',
      },
      { label: 'Transparencia', value: transparencyValue },
      {
        label: 'Entrada HEIC',
        value: 'No compatible con el flujo actual del navegador',
      },
      ...(format === 'avif'
        ? [
            {
              label: 'Compatibilidad del navegador',
              value: 'La codificación AVIF depende del navegador',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: 'Estado',
              value: 'Experimental; verifica la salida antes de publicarla',
            },
          ]
        : []),
    ],
  };
}
