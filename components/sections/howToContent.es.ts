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
  video: 'video',
  resize: 'imagen',
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'JPG no admite transparencia, así que las zonas transparentes no se conservarán en la conversión.',
  'jpg-to-png':
    'PNG es sin pérdida y normalmente produce un archivo más grande que el JPG original.',
  'jpg-to-webp':
    'WebP es compatible con navegadores modernos; conserva un JPG alternativo si necesitas compatibilidad con navegadores antiguos.',
  'png-to-webp':
    'WebP puede conservar la transparencia y suele producir un archivo más pequeño que PNG.',
  'webp-to-jpg':
    'JPG no admite transparencia; revisa la vista previa antes de descargar.',
  'webp-to-png':
    'PNG es sin pérdida y puede producir un archivo más grande que el WebP original.',
  'jpg-to-avif':
    'La salida AVIF depende del soporte de codificación del navegador; verifica el resultado antes de publicarlo.',
  'png-to-avif':
    'La salida AVIF depende del soporte de codificación del navegador; verifica el resultado antes de publicarlo.',
  'webp-to-avif':
    'La salida AVIF depende del soporte de codificación del navegador; verifica el resultado antes de publicarlo.',
  'heic-to-jpg':
    'La decodificación HEIC no está disponible en el flujo actual del navegador. Esta ruta no está verificada.',
};

function label(value: string | undefined): string {
  if (!value) {
    return 'archivo';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

/**
 * Spanish version of the shared how-to copy. The steps mirror the English
 * implementation and are reused verbatim in HowTo JSON-LD.
 */
export function getToolHowToEs({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'Disponibilidad de la conversión HEIC',
      description:
        'Esta ruta es experimental: el flujo actual del navegador no incluye un decodificador HEIC, por lo que la conversión no está disponible de forma predeterminada.',
      steps: [
        {
          name: 'Comprobar el decodificador',
          text: 'La mayoría de los navegadores no pueden decodificar HEIC/HEIF sin un códec del sistema. Esta ruta no incluye uno.',
        },
        {
          name: 'Usar una herramienta compatible',
          text: 'Convierte el archivo con iOS/macOS, una herramienta de imagen de escritorio o un conversor en la nube compatible con HEIC.',
        },
        {
          name: 'Usar JPG aquí',
          text: 'Una vez obtenido el JPG, usa el compresor JPEG o las rutas de conversión compatibles.',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      'Revisa la vista previa antes de descargar el archivo convertido.';

    return {
      title: `Cómo convertir ${source} a ${target}`,
      description:
        'El conversor vuelve a codificar la imagen en tu navegador. Agrega un archivo, inicia la conversión y descarga el resultado.',
      steps: [
        {
          name: `Agregar un archivo ${source}`,
          text: `Suelta tu imagen ${source} en el espacio de trabajo. Los archivos permanecen en tu dispositivo.`,
        },
        {
          name: 'Iniciar la conversión',
          text: `El conversor vuelve a codificar la imagen como ${target}. ${note}`,
        },
        {
          name: 'Descargar el resultado',
          text: 'Compara la vista previa y descarga el archivo convertido cuando esté listo.',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Cómo redimensionar una imagen',
      description:
        'Define el lado más largo deseado y conserva la relación de aspecto original. El redimensionamiento se ejecuta en tu navegador.',
      steps: [
        {
          name: 'Agregar una imagen',
          text: 'Suelta un archivo JPG, PNG, WebP, AVIF, GIF o BMP en el espacio de trabajo.',
        },
        {
          name: 'Definir el lado más largo',
          text: 'Introduce la dimensión máxima en píxeles. La herramienta escala el lado más largo y conserva la relación de aspecto.',
        },
        {
          name: 'Descargar el resultado',
          text: 'Inicia el procesamiento, compara las dimensiones de salida y descarga la imagen redimensionada.',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'Cómo comprimir un PDF',
      description:
        'Vuelve a guardar el PDF con flujos de objetos y elimina los metadatos del documento. Las imágenes incrustadas no se vuelven a comprimir.',
      steps: [
        {
          name: 'Agregar tu PDF',
          text: 'Suelta un PDF de hasta 100 MB en el espacio de trabajo. El archivo se procesa en tu navegador.',
        },
        {
          name: 'Iniciar la compresión',
          text: 'Reconstruye el PDF sin metadatos. No se realiza OCR, extracción de texto ni recodificación de imágenes.',
        },
        {
          name: 'Descargar el resultado',
          text: 'Comprueba el tamaño de salida. El original se conserva cuando el archivo reconstruido no es más pequeño.',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Cómo comprimir un video',
      description:
        'La herramienta de video vuelve a codificar en el navegador. Los resultados dependen del códec de entrada, la duración y el rendimiento del dispositivo.',
      steps: [
        {
          name: 'Agregar tu video',
          text: 'Suelta un archivo MP4 o WebM en el espacio de trabajo. Otros contenedores solo funcionan si tu navegador puede decodificarlos.',
        },
        {
          name: 'Elegir los ajustes',
          text: 'El modo predeterminado usa el codificador del navegador. El modo avanzado con FFmpeg carga un entorno de ejecución (unos 31 MB la primera vez).',
        },
        {
          name: 'Iniciar y descargar',
          text: 'Inicia el procesamiento y comprueba el tamaño real de salida. Algunos videos ya comprimidos pueden producir un archivo más grande; en ese caso, conserva el original.',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'La compresión PNG es sin pérdida; el control de calidad no se aplica.'
      : experimental
        ? `${formatLabel}: la compresión no usa el control de calidad. Define una dimensión máxima si necesitas un archivo más pequeño y verifica la salida antes de publicarla.`
        : 'Elige un nivel de calidad. Los valores más bajos reducen más el tamaño, pero eliminan detalle.';

  return {
    title: experimental
      ? `Cómo usar el compresor ${formatLabel}`
      : `Cómo comprimir una imagen ${formatLabel}`,
    description: experimental
      ? `La compresión ${formatLabel} es experimental. Convertir a un formato moderno suele ser la opción más segura.`
      : 'Agrega una o varias imágenes, ajusta la calidad o las dimensiones y luego inicia el lote y descarga los resultados.',
    steps: [
      {
        name: `Agregar tu archivo ${formatLabel}`,
        text: `Suelta una o varias imágenes ${formatLabel} en el espacio de trabajo. Los archivos permanecen en tu navegador.`,
      },
      {
        name:
          format === 'png' || experimental
            ? 'Definir las dimensiones'
            : 'Ajustar la calidad o las dimensiones',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} Usa los ajustes por archivo cuando un lote necesite un tratamiento distinto.`,
      },
      {
        name: 'Iniciar y descargar',
        text: 'Haz clic en Iniciar procesamiento, comprueba el tamaño real antes y después y descarga el resultado.',
      },
    ],
  };
}
