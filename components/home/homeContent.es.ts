import type { HomeContent } from './homeContent';

/**
 * Spanish homepage copy. Mirrors the English structure so every section,
 * ordered list and card shape stays in sync across locales.
 */
export const HOME_ES: HomeContent = {
  seo: {
    title: 'Compresor de imágenes online gratis | TinyCompressor',
    description:
      'Comprime imágenes JPG, PNG, WebP y AVIF en tu navegador. Ajusta la calidad, compara el resultado y descarga — sin subir archivos ni registrarte.',
  },
  hero: {
    eyebrow: 'Compresor de imágenes online gratis',
    title: 'Imágenes más ligeras, sin subir archivos.',
    subtitle:
      'Arrastra una imagen JPG, PNG, WebP o AVIF. Ajusta la calidad, compara el resultado y descarga — todo en tu navegador.',
    trust: [
      { label: 'Sin subir archivos' },
      { label: 'Sin registro' },
      { label: 'Sin marca de agua' },
    ],
    browseLabel: 'Explora las {count} herramientas',
    imageAlt:
      'Imagen de prueba usada por el compresor rápido de TinyCompressor',
  },
  quick: {
    quickLabel: 'Compresión rápida',
    localLabel: 'Local',
    dropTitle: 'Suelta una imagen aquí',
    dropHint: 'o explora tus archivos',
    browse: 'Explorar archivos',
    formatsHint: 'JPG, PNG, WebP, AVIF',
    gifBmpHint: '¿GIF/BMP?',
    fullTool: 'Abrir el compresor completo',
    quality: 'Calidad',
    smaller: 'Más pequeño',
    sharper: 'Más nítido',
    lossless: 'Optimización sin pérdida',
    losslessValue: 'Sin pérdida',
    compress: 'Comprimir imagen',
    processing: 'Comprimiendo localmente…',
    output: 'Resultado',
    download: 'Descargar',
    downloadOriginal: 'Descargar original',
    another: 'Comprimir otra imagen',
    advanced: 'Configuración avanzada',
    original: 'original',
    savedLabel: 'Ahorro de',
    largerLabel: 'Aumenta',
    percentSmaller: '{percent} % más pequeño',
    percentLarger: '{percent} % más grande',
    keepOriginal: 'El resultado no es más pequeño: se conserva el original.',
    localNote: 'Los archivos permanecen en tu dispositivo.',
    batchOpening: 'Abriendo el compresor completo…',
    errorUnsupported:
      'Formato no compatible. Elige JPG, PNG, WebP o AVIF para una compresión rápida.',
    errorMixed:
      'Selecciona imágenes del mismo formato. Comprime los formatos diferentes en lotes separados.',
    errorFailed: 'No se pudo procesar la imagen. Prueba con otro archivo.',
    errorOpening: 'No se pudo abrir el compresor completo. Inténtalo de nuevo.',
  },
  shelf: {
    eyebrow: 'Herramientas',
    title: 'Un estante. Todos los formatos.',
    allLabel: 'Las {count} herramientas',
    compressLabel: 'Comprimir',
    convertLabel: 'Convertir',
    experimentalLabel: 'Experimental',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: 'Fotos, correo electrónico, la opción segura.',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: 'Capturas de pantalla, logotipos, transparencia.',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: 'Imágenes web modernas, más ligeras que JPG.',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: 'Compresión de nueva generación, compatibilidad más reciente.',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: 'Animaciones simples; compresión experimental.',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: 'Mapas de bits antiguos; convierte a PNG o WebP.',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: 'Convertir', meta: '10 pares', href: '/converter' },
      {
        label: 'Redimensionar',
        meta: 'Lado más largo',
        href: '/compressor/resize',
      },
      { label: 'PDF', meta: 'Reducir tamaño', href: '/compressor/compress-pdf' },
      { label: 'Video', meta: 'MP4 y WebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: 'Cómo hacerlo',
    title: 'Tareas comunes, resueltas.',
    subtitle:
      'Respuestas breves, paso a paso, a tareas habituales con imágenes.',
    browseLabel: 'Explorar todas las herramientas',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / Comprimir',
        format: 'JPG',
        question: '¿Cómo comprimo un JPEG para la web?',
        answer:
          'Usa el compresor JPEG, ajusta la calidad entre 75 y 85, compara la vista previa y descarga. Los valores más bajos reducen más el tamaño, pero eliminan detalle.',
        steps: ['Subir', 'Ajustar calidad', 'Descargar'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Abrir compresor JPEG',
      },
      {
        id: 'png-lossless',
        tag: '02 / Comprimir',
        format: 'PNG',
        question: '¿Cómo reduzco un PNG sin perder transparencia?',
        answer:
          'La compresión PNG es sin pérdida, así que el control de calidad no se aplica. Vuelve a codificar el PNG o conviértelo a WebP cuando necesites un archivo más pequeño.',
        steps: ['Subir', 'Optimizar', 'Descargar'],
        href: '/compressor/compress-png',
        linkLabel: 'Abrir compresor PNG',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / Convertir',
        format: 'PNG → JPG',
        question: '¿Cómo convierto PNG a JPG?',
        answer:
          'Usa el convertidor PNG a JPG para fotos o archivos más pequeños. JPG no admite transparencia, así que revisa la vista previa antes de descargar.',
        steps: ['Subir', 'Convertir', 'Descargar'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Abrir PNG → JPG',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / Convertir',
        format: 'JPG → WebP',
        question: '¿Cómo convierto JPG a WebP?',
        answer:
          'Usa el convertidor JPG a WebP para imágenes web más ligeras. WebP es compatible con navegadores modernos; conserva un JPG alternativo si necesitas compatibilidad con navegadores antiguos.',
        steps: ['Subir', 'Convertir', 'Descargar'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Abrir JPG → WebP',
      },
      {
        id: 'resize-web',
        tag: '05 / Redimensionar',
        format: 'JPG · PNG · WebP',
        question: '¿Cómo redimensiono una imagen para un sitio web?',
        answer:
          'Ajusta el lado más largo al tamaño que necesita tu diseño; la herramienta de redimensionamiento conserva la relación de aspecto.',
        steps: ['Subir', 'Definir tamaño máximo', 'Descargar'],
        href: '/compressor/resize',
        linkLabel: 'Abrir redimensionador',
      },
      {
        id: 'batch',
        tag: '06 / Lote',
        format: 'Varios archivos',
        question: '¿Cómo comprimo varias imágenes a la vez?',
        answer:
          'Abre el compresor completo, agrega archivos a un lote, ajusta la calidad global, modifica archivos individuales si hace falta y ejecuta el procesamiento una sola vez.',
        steps: ['Agregar archivos', 'Ajustar calidad', 'Iniciar'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Abrir compresor por lotes',
      },
    ],
  },
  proof: {
    eyebrow: 'Dentro de la herramienta',
    title: 'Esta es la herramienta real.',
    subtitle:
      'Cola por lotes, calidad por archivo y vista previa antes/después — capturados del espacio de trabajo real.',
    caption: 'marketing-landscape.jpg · 612.0 KB → 72.7 KB · 88% más pequeño',
    callouts: [
      {
        title: 'Cola por lotes',
        description:
          'Agrega varias imágenes y ejecuta un solo procesamiento. La cola mantiene cada lote separado.',
      },
      {
        title: 'Calidad por archivo',
        description:
          'Usa una calidad global y luego modifica cualquier archivo que necesite un tratamiento distinto.',
      },
      {
        title: 'Vista previa antes/después',
        description:
          'Compara el resultado real, revisa los bytes ahorrados y descarga solo cuando todo se vea bien.',
      },
    ],
    linkLabel: 'Abrir el compresor completo',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: 'Espacio de trabajo móvil de TinyCompressor mostrando una compresión JPEG completada',
    },
  },
  faq: {
    eyebrow: 'Preguntas frecuentes',
    title: 'Preguntas, respondidas.',
    subtitle:
      'Compresión, privacidad y detalles de formato — sin laberintos de letra pequeña.',
    items: [
      {
        question: '¿TinyCompressor es realmente gratis?',
        answer: 'Sí. No hay cuenta, suscripción ni marca de agua.',
      },
      {
        question: '¿Se suben mis archivos?',
        answer:
          'Las herramientas de imagen funcionan en tu navegador, así que tus imágenes permanecen en tu dispositivo. No se requiere subir archivos para comprimir, convertir o redimensionar.',
      },
      {
        question: '¿Qué formatos de imagen puedo comprimir?',
        answer:
          'JPG, PNG, WebP y AVIF son los formatos de compresión verificados. GIF y BMP están disponibles en las herramientas completas, pero se marcan como experimentales; para esos formatos, convertir es la opción más segura.',
      },
      {
        question: '¿Puedo procesar más de una imagen?',
        answer:
          'Sí. Abre el compresor completo para usar la cola por lotes, la calidad global y los ajustes por archivo.',
      },
      {
        question: '¿Cómo elijo la calidad adecuada?',
        answer:
          'JPEG, WebP y AVIF usan el control de calidad. PNG se optimiza sin pérdida, así que ese control no se aplica.',
      },
      {
        question: '¿Qué pasa si el resultado es más grande?',
        answer:
          'Siempre ves el tamaño real antes y después antes de descargar. Si la salida no es más pequeña, conserva el original.',
      },
    ],
  },
  cta: {
    title: 'Haz más ligera la próxima imagen.',
    subtitle: 'Gratis, local en tu navegador y sin registro.',
    primary: 'Comprimir una imagen',
    secondary: 'Explorar todas las herramientas',
  },
};
