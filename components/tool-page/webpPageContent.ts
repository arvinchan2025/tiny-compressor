import type { Locale } from '@/lib/i18n';

import type { ToolDepthContent } from './toolDepthContent';

// Sample photo: Unsplash landscape (photo-1470071459604-3b5ec3a7fe05).
// Before is the q95 WebP source; after is the measured q80 output from this page.
const PROOF_BEFORE = '/design/webp-sample-photo-before.webp';
const PROOF_AFTER = '/design/webp-sample-photo-after.webp';

const EN: ToolDepthContent = {
  proof: {
    eyebrow: 'Before / after',
    title: 'The same WebP, 53% lighter.',
    subtitle:
      'A real 1600 × 953 landscape, re-encoded in the browser at quality 80. Drag the divider to compare detail, not a mock-up.',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Original WebP landscape photo before compression',
    afterAlt: 'Compressed WebP landscape photo after compression',
    beforeLabel: 'Original · 400.4 KB',
    afterLabel: 'Compressed · 186.5 KB',
    dragLabel: 'Drag to compare the original and compressed WebP',
    dimensions: '1600 × 953 · quality 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
    result: '400.4 KB → 186.5 KB · 53% smaller',
    note: 'Measured in Chromium at quality 80; the time is the median of 7 runs. Your output and timing depend on the image, browser, and device.',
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
      change: 'Saved',
    },
    rows: [
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400.4 KB',
        after: '296.2 KB',
        change: '26%',
      },
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400.4 KB',
        after: '186.5 KB',
        change: '53%',
      },
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400.4 KB',
        after: '122.2 KB',
        change: '69%',
      },
      {
        sample: 'Branded graphic',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43.2 KB',
        after: '22.6 KB',
        change: '48%',
      },
      {
        sample: 'Transparent logo',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37.7 KB',
        after: '25.7 KB',
        change: '32%',
      },
    ],
    note: 'Measured with Chromium’s WebP encoder. Results vary by image, browser, and settings; the workspace shows your actual before/after size.',
    sourceNote:
      'Sample photo from Unsplash. Logo and branded graphic are TinyCompressor assets.',
  },
};

const FR: ToolDepthContent = {
  proof: {
    eyebrow: 'Avant / après',
    title: 'Le même WebP, 53 % plus léger.',
    subtitle:
      'Un paysage réel de 1600 × 953, réencodé dans le navigateur à qualité 80. Faites glisser le séparateur pour comparer les détails, pas une maquette.',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Photo de paysage WebP originale avant compression',
    afterAlt: 'Photo de paysage WebP compressée après compression',
    beforeLabel: 'Original · 400,4 Ko',
    afterLabel: 'Compressé · 186,5 Ko',
    dragLabel:
      'Faites glisser pour comparer le WebP original et compressé',
    dimensions: '1600 × 953 · qualité 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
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
      change: 'Économisé',
    },
    rows: [
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400,4 Ko',
        after: '296,2 Ko',
        change: '26 %',
      },
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400,4 Ko',
        after: '186,5 Ko',
        change: '53 %',
      },
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400,4 Ko',
        after: '122,2 Ko',
        change: '69 %',
      },
      {
        sample: 'Graphique de marque',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43,2 Ko',
        after: '22,6 Ko',
        change: '48 %',
      },
      {
        sample: 'Logo transparent',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37,7 Ko',
        after: '25,7 Ko',
        change: '32 %',
      },
    ],
    note: 'Mesuré avec l’encodeur WebP de Chromium. Les résultats varient selon l’image, le navigateur et les réglages ; l’espace de travail affiche la taille réelle avant/après.',
    sourceNote:
      'Photo d’exemple : Unsplash. Le logo et le graphique sont des ressources TinyCompressor.',
  },
};

const RU: ToolDepthContent = {
  proof: {
    eyebrow: 'До / после',
    title: 'Тот же WebP, на 53 % легче.',
    subtitle:
      'Реальный пейзаж 1600 × 953, перекодированный в браузере с качеством 80. Перетащите разделитель, чтобы сравнить детали, а не макет.',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Исходная фотография WebP до сжатия',
    afterAlt: 'Сжатая фотография WebP после сжатия',
    beforeLabel: 'Оригинал · 400,4 КБ',
    afterLabel: 'Сжатый · 186,5 КБ',
    dragLabel: 'Перетащите, чтобы сравнить исходный и сжатый WebP',
    dimensions: '1600 × 953 · качество 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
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
      change: 'Экономия',
    },
    rows: [
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400,4 КБ',
        after: '296,2 КБ',
        change: '26 %',
      },
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400,4 КБ',
        after: '186,5 КБ',
        change: '53 %',
      },
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400,4 КБ',
        after: '122,2 КБ',
        change: '69 %',
      },
      {
        sample: 'Брендовый графический файл',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43,2 КБ',
        after: '22,6 КБ',
        change: '48 %',
      },
      {
        sample: 'Прозрачный логотип',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37,7 КБ',
        after: '25,7 КБ',
        change: '32 %',
      },
    ],
    note: 'Измерено кодировщиком WebP в Chromium. Результаты зависят от изображения, браузера и настроек; рабочее пространство показывает реальный размер до/после.',
    sourceNote:
      'Пример фото: Unsplash. Логотип и графическое изображение — материалы TinyCompressor.',
  },
};

const ES: ToolDepthContent = {
  proof: {
    eyebrow: 'Antes / después',
    title: 'El mismo WebP, 53 % más ligero.',
    subtitle:
      'Un paisaje real de 1600 × 953, recodificado en el navegador con calidad 80. Arrastra el divisor para comparar el detalle, no una maqueta.',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Foto de paisaje WebP original antes de la compresión',
    afterAlt: 'Foto de paisaje WebP comprimida después de la compresión',
    beforeLabel: 'Original · 400,4 KB',
    afterLabel: 'Comprimido · 186,5 KB',
    dragLabel: 'Arrastra para comparar el WebP original y el comprimido',
    dimensions: '1600 × 953 · calidad 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
    result: '400,4 KB → 186,5 KB · 53 % más pequeño',
    note: 'Medido en la compilación actual de Chromium. El resultado depende de la imagen y del navegador.',
    ctaLabel: 'Comprime tu propio WebP',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formatos compatibles',
    title: 'WebP entra, WebP sale.',
    subtitle:
      'Esta página comprime archivos WebP existentes. Si tu origen es JPG o PNG, usa primero el convertidor.',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'Las imágenes WebP siguen siendo WebP. El ancho y el alto se conservan a menos que establezcas una dimensión máxima.',
        badge: 'Nativo',
      },
      {
        title: 'JPG → WebP',
        body: 'Convierte un JPG y luego comprime el WebP. Útil al reemplazar imágenes web antiguas.',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Abrir JPG → WebP',
      },
      {
        title: 'PNG → WebP',
        body: 'Convierte capturas y gráficos a WebP cuando quieras un recurso web más pequeño. La transparencia depende del codificador.',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'Abrir PNG → WebP',
      },
      {
        title: 'Compatibilidad del navegador',
        body: 'La codificación WebP la realiza el navegador. Los navegadores basados en Chromium y Firefox pueden codificar WebP; Safari/WebKit puede no hacerlo. Si el codificador no está disponible, verifica el resultado antes de publicar.',
        badge: 'Depende del codificador',
      },
    ],
    note: 'Los archivos permanecen en tu dispositivo. No se necesita subir nada para comprimir o convertir.',
  },
  examples: {
    eyebrow: 'Ejemplos de tamaño',
    title: 'Mediciones reales, no estimaciones.',
    subtitle:
      'Cinco ejecuciones reales en esta página, con la calidad indicada. Cada resultado se muestra antes de descargarlo.',
    columns: {
      sample: 'Muestra',
      dimensions: 'Dimensiones',
      quality: 'Calidad',
      before: 'Original',
      after: 'Comprimido',
      change: 'Ahorro',
    },
    rows: [
      {
        sample: 'Foto de paisaje',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400,4 KB',
        after: '296,2 KB',
        change: '26 %',
      },
      {
        sample: 'Foto de paisaje',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400,4 KB',
        after: '186,5 KB',
        change: '53 %',
      },
      {
        sample: 'Foto de paisaje',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400,4 KB',
        after: '122,2 KB',
        change: '69 %',
      },
      {
        sample: 'Gráfico de marca',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43,2 KB',
        after: '22,6 KB',
        change: '48 %',
      },
      {
        sample: 'Logotipo transparente',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37,7 KB',
        after: '25,7 KB',
        change: '32 %',
      },
    ],
    note: 'Medido con el codificador WebP de Chromium. Los resultados varían según la imagen, el navegador y los ajustes; el espacio de trabajo muestra el tamaño real antes y después.',
    sourceNote:
      'Foto de ejemplo de Unsplash. El logotipo y el gráfico de marca son recursos de TinyCompressor.',
  },
};

const DE: ToolDepthContent = {
  proof: {
    eyebrow: 'Vorher / Nachher',
    title: 'Dasselbe WebP, 53 % leichter.',
    subtitle:
      'Eine echte Landschaft mit 1600 × 953, im Browser mit Qualität 80 neu kodiert. Ziehen Sie den Trenner, um Details zu vergleichen — kein Mock-up.',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Original-WebP-Landschaftsfoto vor der Komprimierung',
    afterAlt: 'Komprimiertes WebP-Landschaftsfoto nach der Komprimierung',
    beforeLabel: 'Original · 400,4 KB',
    afterLabel: 'Komprimiert · 186,5 KB',
    dragLabel: 'Ziehen, um Original und komprimiertes WebP zu vergleichen',
    dimensions: '1600 × 953 · Qualität 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
    result: '400,4 KB → 186,5 KB · 53 % kleiner',
    note: 'Gemessen im aktuellen Chromium-Build. Ihr Ergebnis hängt vom Bild und Browser ab.',
    ctaLabel: 'Eigenes WebP komprimieren',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Unterstützte Formate',
    title: 'WebP rein, WebP raus.',
    subtitle:
      'Diese Seite komprimiert vorhandene WebP-Dateien. Wenn Ihre Quelle JPG oder PNG ist, verwenden Sie zuerst den Konverter.',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'WebP-Bilder bleiben WebP. Breite und Höhe bleiben erhalten, sofern Sie keine maximale Abmessung festlegen.',
        badge: 'Nativ',
      },
      {
        title: 'JPG → WebP',
        body: 'Konvertieren Sie ein JPG und komprimieren Sie anschließend das WebP. Nützlich beim Ersetzen älterer Web-Bilder.',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'JPG → WebP öffnen',
      },
      {
        title: 'PNG → WebP',
        body: 'Konvertieren Sie Screenshots und Grafiken zu WebP, wenn Sie ein kleineres Web-Asset benötigen. Transparenz hängt vom Encoder ab.',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'PNG → WebP öffnen',
      },
      {
        title: 'Browser-Unterstützung',
        body: 'Die WebP-Kodierung erfolgt durch den Browser. Chromium-basierte Browser und Firefox können WebP kodieren; Safari/WebKit möglicherweise nicht. Wenn der Encoder nicht verfügbar ist, prüfen Sie das Ergebnis vor der Veröffentlichung.',
        badge: 'Encoder-abhängig',
      },
    ],
    note: 'Dateien bleiben auf Ihrem Gerät. Für Komprimierung oder Konvertierung ist kein Upload nötig.',
  },
  examples: {
    eyebrow: 'Größenbeispiele',
    title: 'Echte Messungen, keine Schätzungen.',
    subtitle:
      'Fünf tatsächliche Läufe auf dieser Seite mit der angegebenen Qualität. Jedes Ergebnis wird vor dem Herunterladen angezeigt.',
    columns: {
      sample: 'Beispiel',
      dimensions: 'Abmessungen',
      quality: 'Qualität',
      before: 'Original',
      after: 'Komprimiert',
      change: 'Gespart',
    },
    rows: [
      {
        sample: 'Landschaftsfoto',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400,4 KB',
        after: '296,2 KB',
        change: '26 %',
      },
      {
        sample: 'Landschaftsfoto',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400,4 KB',
        after: '186,5 KB',
        change: '53 %',
      },
      {
        sample: 'Landschaftsfoto',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400,4 KB',
        after: '122,2 KB',
        change: '69 %',
      },
      {
        sample: 'Markengrafik',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43,2 KB',
        after: '22,6 KB',
        change: '48 %',
      },
      {
        sample: 'Transparentes Logo',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37,7 KB',
        after: '25,7 KB',
        change: '32 %',
      },
    ],
    note: 'Gemessen mit dem WebP-Encoder von Chromium. Ergebnisse variieren je nach Bild, Browser und Einstellungen; der Arbeitsbereich zeigt die tatsächliche Vorher/Nachher-Größe.',
    sourceNote:
      'Beispielfoto von Unsplash. Logo und Markengrafik sind TinyCompressor-Assets.',
  },
};

const KO: ToolDepthContent = {
  proof: {
    eyebrow: '전후 비교',
    title: '같은 WebP, 53% 더 가볍게.',
    subtitle:
      '실제 1600 × 953 풍경 이미지를 브라우저에서 품질 80으로 다시 인코딩했습니다. 구분선을 드래그해 디테일을 비교하세요. 목업이 아닙니다.',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: '압축 전 원본 WebP 풍경 사진',
    afterAlt: '압축 후 WebP 풍경 사진',
    beforeLabel: '원본 · 400.4KB',
    afterLabel: '압축됨 · 186.5KB',
    dragLabel: '원본과 압축된 WebP를 비교하려면 드래그하세요',
    dimensions: '1600 × 953 · 품질 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
    result: '400.4KB → 186.5KB · 53% 더 작음',
    note: '현재 Chromium 빌드에서 측정했습니다. 결과는 이미지와 브라우저에 따라 달라집니다.',
    ctaLabel: '내 WebP 압축하기',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '지원 형식',
    title: 'WebP 입력, WebP 출력.',
    subtitle:
      '이 페이지는 기존 WebP 파일을 압축합니다. 원본이 JPG 또는 PNG라면 먼저 변환기를 사용하세요.',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'WebP 이미지는 WebP로 유지됩니다. 최대 크기를 설정하지 않으면 너비와 높이가 유지됩니다.',
        badge: '기본',
      },
      {
        title: 'JPG → WebP',
        body: 'JPG를 변환한 뒤 WebP를 압축하세요. 오래된 웹 이미지를 교체할 때 유용합니다.',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'JPG → WebP 열기',
      },
      {
        title: 'PNG → WebP',
        body: '더 작은 웹 자산이 필요하면 스크린샷과 그래픽을 WebP로 변환하세요. 투명도는 인코더에 따라 다릅니다.',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'PNG → WebP 열기',
      },
      {
        title: '브라우저 지원',
        body: 'WebP 인코딩은 브라우저에서 수행됩니다. Chromium 기반 브라우저와 Firefox는 WebP를 인코딩할 수 있지만 Safari/WebKit은 지원하지 않을 수 있습니다. 인코더를 사용할 수 없으면 게시 전에 결과를 확인하세요.',
        badge: '인코더 의존',
      },
    ],
    note: '파일은 기기에 남아 있습니다. 압축이나 변환에 업로드가 필요하지 않습니다.',
  },
  examples: {
    eyebrow: '크기 예시',
    title: '추정이 아닌 실제 측정.',
    subtitle:
      '이 페이지에서 표시된 품질로 실제 실행한 다섯 가지 결과입니다. 모든 결과는 다운로드 전에 표시됩니다.',
    columns: {
      sample: '샘플',
      dimensions: '크기',
      quality: '품질',
      before: '원본',
      after: '압축됨',
      change: '절약',
    },
    rows: [
      {
        sample: '풍경 사진',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400.4KB',
        after: '296.2KB',
        change: '26%',
      },
      {
        sample: '풍경 사진',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400.4KB',
        after: '186.5KB',
        change: '53%',
      },
      {
        sample: '풍경 사진',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400.4KB',
        after: '122.2KB',
        change: '69%',
      },
      {
        sample: '브랜드 그래픽',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43.2KB',
        after: '22.6KB',
        change: '48%',
      },
      {
        sample: '투명 로고',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37.7KB',
        after: '25.7KB',
        change: '32%',
      },
    ],
    note: 'Chromium의 WebP 인코더로 측정했습니다. 결과는 이미지, 브라우저, 설정에 따라 달라지며 작업 공간에서 실제 전후 크기를 보여줍니다.',
    sourceNote:
      '샘플 사진은 Unsplash에서 제공했습니다. 로고와 브랜드 그래픽은 TinyCompressor 자산입니다.',
  },
};

const ZH: ToolDepthContent = {
  proof: {
    eyebrow: '前后对比',
    title: '同一张 WebP，体积小 53%。',
    subtitle:
      '一张真实的 1600 × 953 风景图，在浏览器中以质量 80 重新编码。拖动分隔线比较细节，而不是演示图。',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: '压缩前的原始 WebP 风景照片',
    afterAlt: '压缩后的 WebP 风景照片',
    beforeLabel: '原图 · 400.4KB',
    afterLabel: '已压缩 · 186.5KB',
    dragLabel: '拖动比较原始和压缩后的 WebP',
    dimensions: '1600 × 953 · 质量 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
    result: '400.4KB → 186.5KB · 小 53%',
    note: '在当前 Chromium 构建中测得。结果取决于图片和浏览器。',
    ctaLabel: '压缩你自己的 WebP',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '支持的格式',
    title: 'WebP 输入，WebP 输出。',
    subtitle:
      '此页面压缩现有 WebP 文件。如果源文件是 JPG 或 PNG，请先使用转换器。',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'WebP 图片仍为 WebP。除非设置最大尺寸，否则宽度和高度保持不变。',
        badge: '原生',
      },
      {
        title: 'JPG → WebP',
        body: '先转换 JPG，再压缩 WebP。适合替换旧的网页图片。',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: '打开 JPG → WebP',
      },
      {
        title: 'PNG → WebP',
        body: '需要更小的网页资源时，将截图和图形转换为 WebP。透明度取决于编码器。',
        href: '/converter/convert-png-to-webp',
        linkLabel: '打开 PNG → WebP',
      },
      {
        title: '浏览器支持',
        body: 'WebP 编码由浏览器执行。基于 Chromium 的浏览器和 Firefox 可以编码 WebP；Safari/WebKit 可能不支持。如果编码器不可用，请在发布前检查结果。',
        badge: '取决于编码器',
      },
    ],
    note: '文件保留在你的设备上。压缩或转换不需要上传。',
  },
  examples: {
    eyebrow: '体积示例',
    title: '真实测量，而非估算。',
    subtitle:
      '此页面实际运行五次，使用所述质量。每个结果都会在下载前显示。',
    columns: {
      sample: '样本',
      dimensions: '尺寸',
      quality: '质量',
      before: '原始',
      after: '已压缩',
      change: '节省',
    },
    rows: [
      {
        sample: '风景照片',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400.4KB',
        after: '296.2KB',
        change: '26%',
      },
      {
        sample: '风景照片',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400.4KB',
        after: '186.5KB',
        change: '53%',
      },
      {
        sample: '风景照片',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400.4KB',
        after: '122.2KB',
        change: '69%',
      },
      {
        sample: '品牌图形',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43.2KB',
        after: '22.6KB',
        change: '48%',
      },
      {
        sample: '透明标志',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37.7KB',
        after: '25.7KB',
        change: '32%',
      },
    ],
    note: '使用 Chromium 的 WebP 编码器测得。结果因图片、浏览器和设置而异；工作区会显示真实的前后大小。',
    sourceNote:
      '示例照片来自 Unsplash。标志和品牌图形为 TinyCompressor 资产。',
  },
};

export function getWebpPageContent(locale: Locale): ToolDepthContent {
  if (locale === 'fr') {
    return FR;
  }
  if (locale === 'ru') {
    return RU;
  }
  if (locale === 'es') {
    return ES;
  }
  if (locale === 'de') {
    return DE;
  }
  if (locale === 'ko') {
    return KO;
  }
  if (locale === 'zh') {
    return ZH;
  }
  if (locale === 'ja') {
    return JA;
  }
  if (locale === 'pt') {
    return PT;
  }
  if (locale === 'ar') {
    return AR;
  }
  return EN;
}

const PT: ToolDepthContent = {
  proof: {
    eyebrow: 'Antes / depois',
    title: 'O mesmo WebP, 53% mais leve.',
    subtitle:
      'Uma paisagem real de 1600 × 953, recodificada no navegador com qualidade 80. Arraste o divisor para comparar detalhes, não uma maquete.',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'Foto de paisagem WebP original antes da compressão',
    afterAlt: 'Foto de paisagem WebP comprimida após a compressão',
    beforeLabel: 'Original · 400,4 KB',
    afterLabel: 'Comprimido · 186,5 KB',
    dragLabel: 'Arraste para comparar o WebP original e o comprimido',
    dimensions: '1600 × 953 · qualidade 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
    result: '400,4 KB → 186,5 KB · 53% menor',
    note: 'Medido na compilação atual do Chromium. O resultado depende da imagem e do navegador.',
    ctaLabel: 'Comprimir seu próprio WebP',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formatos suportados',
    title: 'WebP entra, WebP sai.',
    subtitle:
      'Esta página comprime arquivos WebP existentes. Quando a origem é JPG ou PNG, use o conversor primeiro.',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'Imagens WebP continuam WebP. A largura e a altura são preservadas, a menos que você defina uma dimensão máxima.',
        badge: 'Nativo',
      },
      {
        title: 'JPG → WebP',
        body: 'Converta um JPG e depois comprima o WebP. Útil ao substituir imagens antigas da web.',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Abrir JPG → WebP',
      },
      {
        title: 'PNG → WebP',
        body: 'Converta capturas de tela e gráficos para WebP quando precisar de um recurso web menor. A transparência depende do codificador.',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'Abrir PNG → WebP',
      },
      {
        title: 'Suporte do navegador',
        body: 'A codificação WebP é feita pelo navegador. Navegadores baseados em Chromium e o Firefox podem codificar WebP; o Safari/WebKit pode não suportar. Se o codificador não estiver disponível, verifique o resultado antes de publicar.',
        badge: 'Depende do codificador',
      },
    ],
    note: 'Os arquivos ficam no seu dispositivo. Nenhum upload é necessário para comprimir ou converter.',
  },
  examples: {
    eyebrow: 'Exemplos de tamanho',
    title: 'Medições reais, não estimativas.',
    subtitle:
      'Cinco execuções reais nesta página, com a qualidade indicada. Cada resultado é exibido antes do download.',
    columns: {
      sample: 'Amostra',
      dimensions: 'Dimensões',
      quality: 'Qualidade',
      before: 'Original',
      after: 'Comprimido',
      change: 'Economia',
    },
    rows: [
      {
        sample: 'Foto de paisagem',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400,4 KB',
        after: '296,2 KB',
        change: '26%',
      },
      {
        sample: 'Foto de paisagem',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400,4 KB',
        after: '186,5 KB',
        change: '53%',
      },
      {
        sample: 'Foto de paisagem',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400,4 KB',
        after: '122,2 KB',
        change: '69%',
      },
      {
        sample: 'Gráfico de marca',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43,2 KB',
        after: '22,6 KB',
        change: '48%',
      },
      {
        sample: 'Logotipo transparente',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37,7 KB',
        after: '25,7 KB',
        change: '32%',
      },
    ],
    note: 'Medido com o codificador WebP do Chromium. Os resultados variam conforme imagem, navegador e configurações; a área de trabalho mostra o tamanho real antes e depois.',
    sourceNote:
      'Foto de exemplo do Unsplash. O logotipo e o gráfico de marca são recursos do TinyCompressor.',
  },
};

const AR: ToolDepthContent = {
  proof: {
    eyebrow: 'قبل / بعد',
    title: 'نفس WebP، أخف بنسبة 53%.',
    subtitle:
      'صورة أفقية حقيقية بقياس 1600 × 953، أعيد ترميزها في المتصفح عند الجودة 80. اسحب الفاصل لمقارنة التفاصيل، وليس نموذجًا تجريبيًا.',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: 'صورة WebP أفقية أصلية قبل الضغط',
    afterAlt: 'صورة WebP أفقية مضغوطة بعد الضغط',
    beforeLabel: 'الأصل · 400.4 KB',
    afterLabel: 'مضغوط · 186.5 KB',
    dragLabel: 'اسحب لمقارنة WebP الأصلي والمضغوط',
    dimensions: '1600 × 953 · الجودة 80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
    result: '400.4 KB → 186.5 KB · أصغر بنسبة 53%',
    note: 'قيست في إصدار Chromium الحالي. يعتمد ناتجك على الصورة والمتصفح.',
    ctaLabel: 'اضغط ملف WebP الخاص بك',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'التنسيقات المدعومة',
    title: 'WebP يدخل، WebP يخرج.',
    subtitle:
      'تضغط هذه الصفحة ملفات WebP الموجودة. عندما يكون المصدر JPG أو PNG، استخدم المحوّل أولًا.',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'تبقى صور WebP الثابتة بصيغة WebP. يُحافظ على العرض والارتفاع ما لم تحدد أبعادًا قصوى.',
        badge: 'أصلي',
      },
      {
        title: 'JPG → WebP',
        body: 'حوّل JPG ثم اضغط WebP. مفيد عند استبدال صور ويب قديمة.',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'فتح JPG → WebP',
      },
      {
        title: 'PNG → WebP',
        body: 'حوّل لقطات الشاشة والرسومات إلى WebP عندما تريد أصل ويب أصغر. تعتمد الشفافية على المرمّز.',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'فتح PNG → WebP',
      },
      {
        title: 'دعم المتصفح',
        body: 'يتم ترميز WebP بواسطة المتصفح. يمكن لمتصفحات Chromium وFirefox ترميز WebP؛ وقد لا يدعم Safari/WebKit ذلك. إذا كان المرمّز غير متاح، تحقق من النتيجة قبل النشر.',
        badge: 'يعتمد على المرمّز',
      },
    ],
    note: 'تبقى الملفات على جهازك. لا حاجة إلى رفع للضغط أو التحويل.',
  },
  examples: {
    eyebrow: 'أمثلة على الحجم',
    title: 'قياسات حقيقية، لا تقديرات.',
    subtitle:
      'خمس عمليات فعلية على هذه الصفحة، بالجودة المذكورة. تُعرض كل نتيجة قبل التنزيل.',
    columns: {
      sample: 'العينة',
      dimensions: 'الأبعاد',
      quality: 'الجودة',
      before: 'الأصل',
      after: 'المضغوط',
      change: 'التوفير',
    },
    rows: [
      {
        sample: 'صورة أفقية',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400.4 KB',
        after: '296.2 KB',
        change: '26%',
      },
      {
        sample: 'صورة أفقية',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400.4 KB',
        after: '186.5 KB',
        change: '53%',
      },
      {
        sample: 'صورة أفقية',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400.4 KB',
        after: '122.2 KB',
        change: '69%',
      },
      {
        sample: 'رسم تجاري',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43.2 KB',
        after: '22.6 KB',
        change: '48%',
      },
      {
        sample: 'شعار شفاف',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37.7 KB',
        after: '25.7 KB',
        change: '32%',
      },
    ],
    note: 'قيست باستخدام مُرمّز WebP في Chromium. تختلف النتائج حسب الصورة والمتصفح والإعدادات؛ تعرض مساحة العمل الحجم الفعلي قبل وبعد.',
    sourceNote:
      'صورة العينة من Unsplash. الشعار والرسم التجاري من أصول TinyCompressor.',
  },
};

const JA: ToolDepthContent = {
  proof: {
    eyebrow: 'ビフォー / アフター',
    title: '同じWebP、53%軽量化。',
    subtitle:
      '実際の1600 × 953の風景画像をブラウザで品質80に再エンコードしました。仕切りをドラッグしてディテールを比較してください。モックアップではありません。',
    beforeSrc: PROOF_BEFORE,
    width: 1600,
    height: 953,
    afterSrc: PROOF_AFTER,
    beforeAlt: '圧縮前の元のWebP風景写真',
    afterAlt: '圧縮後のWebP風景写真',
    beforeLabel: '元の画像 · 400.4KB',
    afterLabel: '圧縮後 · 186.5KB',
    dragLabel: '元のWebPと圧縮後を比較するにはドラッグしてください',
    dimensions: '1600 × 953 · 品質80',
    time: '189 ms',
    links: [
      { label: 'JPG → WebP', href: '/converter/convert-jpg-to-webp' },
      { label: 'PNG → WebP', href: '/converter/convert-png-to-webp' },
      { label: 'WebP → JPG', href: '/converter/convert-webp-to-jpg' },
    ],
    result: '400.4KB → 186.5KB · 53% 小さい',
    note: '現在のChromiumビルドで計測しました。結果は画像とブラウザによって異なります。',
    ctaLabel: '自分のWebPを圧縮',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '対応形式',
    title: 'WebP入力、WebP出力。',
    subtitle:
      'このページは既存のWebPファイルを圧縮します。元ファイルがJPGまたはPNGの場合は、先に変換ツールを使用してください。',
    cards: [
      {
        title: 'WebP → WebP',
        body: 'WebP画像はWebPのままです。最大寸法を設定しない限り、幅と高さは維持されます。',
        badge: 'ネイティブ',
      },
      {
        title: 'JPG → WebP',
        body: 'JPGを変換してからWebPを圧縮します。古いWeb画像を置き換えるときに便利です。',
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'JPG → WebPを開く',
      },
      {
        title: 'PNG → WebP',
        body: 'より小さいWeb素材が必要な場合は、スクリーンショットやグラフィックをWebPに変換します。透明度はエンコーダーに依存します。',
        href: '/converter/convert-png-to-webp',
        linkLabel: 'PNG → WebPを開く',
      },
      {
        title: 'ブラウザ対応',
        body: 'WebPエンコードはブラウザが実行します。ChromiumベースのブラウザとFirefoxはWebPをエンコードできますが、Safari/WebKitは対応していない場合があります。エンコーダーが利用できない場合は、公開前に結果を確認してください。',
        badge: 'エンコーダー依存',
      },
    ],
    note: 'ファイルはデバイス上に残ります。圧縮や変換にアップロードは不要です。',
  },
  examples: {
    eyebrow: 'サイズ例',
    title: '推定ではなく実測。',
    subtitle:
      'このページで指定の品質で実際に5回実行した結果です。すべての結果はダウンロード前に表示されます。',
    columns: {
      sample: 'サンプル',
      dimensions: '寸法',
      quality: '品質',
      before: '元のサイズ',
      after: '圧縮後',
      change: '削減',
    },
    rows: [
      {
        sample: '風景写真',
        dimensions: '1600 × 953',
        quality: '90',
        before: '400.4KB',
        after: '296.2KB',
        change: '26%',
      },
      {
        sample: '風景写真',
        dimensions: '1600 × 953',
        quality: '80',
        before: '400.4KB',
        after: '186.5KB',
        change: '53%',
      },
      {
        sample: '風景写真',
        dimensions: '1600 × 953',
        quality: '60',
        before: '400.4KB',
        after: '122.2KB',
        change: '69%',
      },
      {
        sample: 'ブランドグラフィック',
        dimensions: '1200 × 630',
        quality: '80',
        before: '43.2KB',
        after: '22.6KB',
        change: '48%',
      },
      {
        sample: '透過ロゴ',
        dimensions: '1200 × 1200',
        quality: '80',
        before: '37.7KB',
        after: '25.7KB',
        change: '32%',
      },
    ],
    note: 'ChromiumのWebPエンコーダーで計測しました。結果は画像、ブラウザ、設定によって異なります。ワークスペースには実際のビフォーアフターサイズが表示されます。',
    sourceNote:
      'サンプル写真はUnsplashから提供されています。ロゴとブランドグラフィックはTinyCompressorのアセットです。',
  },
};
