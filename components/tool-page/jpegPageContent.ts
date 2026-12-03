import type { Locale } from '@/lib/i18n';

import type { ToolDepthContent } from './toolDepthContent';

const PROOF_BEFORE = '/design/jpeg-sample-photo-before.jpg';
const PROOF_AFTER = '/design/jpeg-sample-photo-after.jpg';

const EN: ToolDepthContent = {
  proof: {
    eyebrow: 'Before / after',
    title: 'The same JPEG, 33% lighter.',
    subtitle:
      'A real 1600 × 953 photo, compressed in the browser at quality 80. Drag the divider to compare detail, not a mock-up.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: 'Original JPEG landscape photo before compression',
    afterAlt: 'Compressed JPEG landscape photo after compression',
    beforeLabel: 'Original · 378.3 KB',
    afterLabel: 'Compressed · 251.8 KB',
    dragLabel: 'Drag to compare the original and compressed JPEG',
    dimensions: '1600 × 953 · quality 80',
    result: '378.3 KB → 251.8 KB · 33% smaller',
    note: 'Measured in the current Chromium build. Your output depends on the image and browser.',
    ctaLabel: 'Compress your own JPEG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Supported formats',
    title: 'JPG in, JPG out.',
    subtitle:
      'This page compresses JPEG and JPG files, which are the same format. Use the converters when your source is PNG or WebP.',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: 'The image stays JPEG. Dimensions are preserved unless you set a maximum dimension.',
        badge: 'Native',
      },
      {
        title: 'PNG → JPG',
        body: 'Convert PNG graphics or screenshots to JPEG; transparency is not preserved.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Open PNG → JPG',
      },
      {
        title: 'WebP → JPG',
        body: 'Convert WebP to JPEG for broad compatibility; check transparency and quality.',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'Open WebP → JPG',
      },
      {
        title: 'Browser support',
        body: 'JPEG encoding is handled by the browser and is broadly supported. Results can vary by browser build; check the output before publishing.',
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
        before: '378.3 KB',
        after: '335.3 KB',
        change: '11%',
      },
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378.3 KB',
        after: '251.8 KB',
        change: '33%',
      },
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378.3 KB',
        after: '148.9 KB',
        change: '61%',
      },
      {
        sample: 'Workspace screenshot',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78.6 KB',
        after: '67.4 KB',
        change: '14%',
      },
      {
        sample: 'Branded graphic',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47.7 KB',
        after: '42.6 KB',
        change: '11%',
      },
    ],
    note: 'Measured with Chromium’s JPEG encoder. Results vary by image, browser, and settings; the workspace shows your actual before/after size.',
    sourceNote:
      'Sample photo from Unsplash. Screenshot and branded graphic are TinyCompressor assets.',
  },
};

const FR: ToolDepthContent = {
  proof: {
    eyebrow: 'Avant / après',
    title: 'Le même JPEG, 33 % plus léger.',
    subtitle:
      'Une photo réelle de 1600 × 953, compressée dans le navigateur à qualité 80. Faites glisser le séparateur pour comparer les détails, pas une maquette.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: 'Photo de paysage JPEG originale avant compression',
    afterAlt: 'Photo de paysage JPEG compressée après compression',
    beforeLabel: 'Original · 378,3 Ko',
    afterLabel: 'Compressé · 251,8 Ko',
    dragLabel: 'Faites glisser pour comparer le JPEG original et compressé',
    dimensions: '1600 × 953 · qualité 80',
    result: '378,3 Ko → 251,8 Ko · 33 % plus léger',
    note: 'Mesuré dans la version actuelle de Chromium. Le résultat dépend de l’image et du navigateur.',
    ctaLabel: 'Compresser votre JPEG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formats pris en charge',
    title: 'JPG en entrée, JPG en sortie.',
    subtitle:
      'Cette page compresse les fichiers JPEG et JPG, qui sont le même format. Utilisez les convertisseurs si votre source est PNG ou WebP.',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: 'L’image reste au format JPEG. Les dimensions sont conservées, sauf si vous définissez une dimension maximale.',
        badge: 'Natif',
      },
      {
        title: 'PNG → JPG',
        body: 'Convertissez graphiques ou captures PNG en JPEG ; la transparence n’est pas conservée.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Ouvrir PNG → JPG',
      },
      {
        title: 'WebP → JPG',
        body: 'Convertissez WebP en JPEG pour une large compatibilité ; vérifiez la transparence et la qualité.',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'Ouvrir WebP → JPG',
      },
      {
        title: 'Prise en charge navigateur',
        body: 'L’encodage JPEG est assuré par le navigateur et largement pris en charge. Les résultats peuvent varier selon la version ; vérifiez la sortie avant publication.',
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
        before: '378,3 Ko',
        after: '335,3 Ko',
        change: '11 %',
      },
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378,3 Ko',
        after: '251,8 Ko',
        change: '33 %',
      },
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378,3 Ko',
        after: '148,9 Ko',
        change: '61 %',
      },
      {
        sample: 'Capture de l’espace de travail',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78,6 Ko',
        after: '67,4 Ko',
        change: '14 %',
      },
      {
        sample: 'Graphique de marque',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47,7 Ko',
        after: '42,6 Ko',
        change: '11 %',
      },
    ],
    note: 'Mesuré avec l’encodeur JPEG de Chromium. Les résultats varient selon l’image, le navigateur et les réglages ; l’espace de travail affiche la taille réelle avant/après.',
    sourceNote:
      'Photo d’exemple : Unsplash. La capture et le graphique sont des ressources TinyCompressor.',
  },
};

const RU: ToolDepthContent = {
  proof: {
    eyebrow: 'До / после',
    title: 'Тот же JPEG, на 33 % легче.',
    subtitle:
      'Реальная фотография 1600 × 953, сжатая в браузере с качеством 80. Перетащите разделитель, чтобы сравнить детали, а не макет.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: 'Исходная фотография JPEG до сжатия',
    afterAlt: 'Сжатая фотография JPEG после сжатия',
    beforeLabel: 'Оригинал · 378,3 КБ',
    afterLabel: 'Сжатый · 251,8 КБ',
    dragLabel: 'Перетащите, чтобы сравнить исходный и сжатый JPEG',
    dimensions: '1600 × 953 · качество 80',
    result: '378,3 КБ → 251,8 КБ · на 33 % меньше',
    note: 'Измерено в текущей сборке Chromium. Результат зависит от изображения и браузера.',
    ctaLabel: 'Сжать свой JPEG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Поддерживаемые форматы',
    title: 'JPG на входе, JPG на выходе.',
    subtitle:
      'Эта страница сжимает JPEG и JPG — это один и тот же формат. Используйте конвертеры, если исходник PNG или WebP.',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: 'Изображение остаётся в JPEG. Размеры сохраняются, если не задан максимальный размер.',
        badge: 'Нативный',
      },
      {
        title: 'PNG → JPG',
        body: 'Конвертируйте PNG-графику и скриншоты в JPEG; прозрачность не сохраняется.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Открыть PNG → JPG',
      },
      {
        title: 'WebP → JPG',
        body: 'Конвертируйте WebP в JPEG для широкой совместимости; проверьте прозрачность и качество.',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'Открыть WebP → JPG',
      },
      {
        title: 'Поддержка браузера',
        body: 'Кодирование JPEG выполняет браузер, поддержка широкая. Результаты могут зависеть от сборки; проверяйте результат перед публикацией.',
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
        before: '378,3 КБ',
        after: '335,3 КБ',
        change: '11 %',
      },
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378,3 КБ',
        after: '251,8 КБ',
        change: '33 %',
      },
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378,3 КБ',
        after: '148,9 КБ',
        change: '61 %',
      },
      {
        sample: 'Скриншот рабочего пространства',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78,6 КБ',
        after: '67,4 КБ',
        change: '14 %',
      },
      {
        sample: 'Брендовый графический файл',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47,7 КБ',
        after: '42,6 КБ',
        change: '11 %',
      },
    ],
    note: 'Измерено кодировщиком JPEG в Chromium. Результаты зависят от изображения, браузера и настроек; рабочее пространство показывает реальный размер до/после.',
    sourceNote:
      'Пример фото: Unsplash. Скриншот и графическое изображение — материалы TinyCompressor.',
  },
};

const ES: ToolDepthContent = {
  proof: {
    eyebrow: 'Antes / después',
    title: 'El mismo JPEG, 33 % más ligero.',
    subtitle:
      'Una foto real de 1600 × 953, comprimida en el navegador con calidad 80. Arrastra el divisor para comparar el detalle, no una maqueta.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: 'Foto de paisaje JPEG original antes de la compresión',
    afterAlt: 'Foto de paisaje JPEG comprimida después de la compresión',
    beforeLabel: 'Original · 378,3 KB',
    afterLabel: 'Comprimido · 251,8 KB',
    dragLabel: 'Arrastra para comparar el JPEG original y el comprimido',
    dimensions: '1600 × 953 · calidad 80',
    result: '378,3 KB → 251,8 KB · 33 % más pequeño',
    note: 'Medido en la compilación actual de Chromium. El resultado depende de la imagen y del navegador.',
    ctaLabel: 'Comprime tu propio JPEG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formatos compatibles',
    title: 'JPG entra, JPG sale.',
    subtitle:
      'Esta página comprime archivos JPEG y JPG, que son el mismo formato. Usa los convertidores cuando tu origen sea PNG o WebP.',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: 'La imagen sigue siendo JPEG. Las dimensiones se conservan a menos que establezcas una dimensión máxima.',
        badge: 'Nativo',
      },
      {
        title: 'PNG → JPG',
        body: 'Convierte gráficos o capturas PNG a JPEG; la transparencia no se conserva.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Abrir PNG → JPG',
      },
      {
        title: 'WebP → JPG',
        body: 'Convierte WebP a JPEG para una amplia compatibilidad; revisa la transparencia y la calidad.',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'Abrir WebP → JPG',
      },
      {
        title: 'Compatibilidad del navegador',
        body: 'La codificación JPEG la realiza el navegador y es ampliamente compatible. Los resultados pueden variar según el navegador; comprueba la salida antes de publicar.',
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
        before: '378,3 KB',
        after: '335,3 KB',
        change: '11 %',
      },
      {
        sample: 'Foto de paisaje',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378,3 KB',
        after: '251,8 KB',
        change: '33 %',
      },
      {
        sample: 'Foto de paisaje',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378,3 KB',
        after: '148,9 KB',
        change: '61 %',
      },
      {
        sample: 'Captura del espacio de trabajo',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78,6 KB',
        after: '67,4 KB',
        change: '14 %',
      },
      {
        sample: 'Gráfico de marca',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47,7 KB',
        after: '42,6 KB',
        change: '11 %',
      },
    ],
    note: 'Medido con el codificador JPEG de Chromium. Los resultados varían según la imagen, el navegador y los ajustes; el espacio de trabajo muestra el tamaño real antes y después.',
    sourceNote:
      'Foto de ejemplo de Unsplash. La captura y el gráfico de marca son recursos de TinyCompressor.',
  },
};

const DE: ToolDepthContent = {
  proof: {
    eyebrow: 'Vorher / Nachher',
    title: 'Dasselbe JPEG, 33 % leichter.',
    subtitle:
      'Ein echtes Foto mit 1600 × 953, im Browser mit Qualität 80 komprimiert. Ziehen Sie den Trenner, um Details zu vergleichen — kein Mock-up.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: 'Original-JPEG-Landschaftsfoto vor der Komprimierung',
    afterAlt: 'Komprimiertes JPEG-Landschaftsfoto nach der Komprimierung',
    beforeLabel: 'Original · 378,3 KB',
    afterLabel: 'Komprimiert · 251,8 KB',
    dragLabel: 'Ziehen, um Original und komprimiertes JPEG zu vergleichen',
    dimensions: '1600 × 953 · Qualität 80',
    result: '378,3 KB → 251,8 KB · 33 % kleiner',
    note: 'Gemessen im aktuellen Chromium-Build. Ihr Ergebnis hängt vom Bild und Browser ab.',
    ctaLabel: 'Eigenes JPEG komprimieren',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Unterstützte Formate',
    title: 'JPG rein, JPG raus.',
    subtitle:
      'Diese Seite komprimiert JPEG- und JPG-Dateien, also dasselbe Format. Verwenden Sie die Konverter, wenn Ihre Quelle PNG oder WebP ist.',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: 'Das Bild bleibt JPEG. Die Abmessungen bleiben erhalten, sofern Sie keine maximale Abmessung festlegen.',
        badge: 'Nativ',
      },
      {
        title: 'PNG → JPG',
        body: 'Konvertieren Sie PNG-Grafiken oder Screenshots zu JPEG; Transparenz bleibt nicht erhalten.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPG öffnen',
      },
      {
        title: 'WebP → JPG',
        body: 'Konvertieren Sie WebP zu JPEG für breite Kompatibilität; prüfen Sie Transparenz und Qualität.',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'WebP → JPG öffnen',
      },
      {
        title: 'Browser-Unterstützung',
        body: 'Die JPEG-Kodierung erfolgt durch den Browser und wird breit unterstützt. Ergebnisse können je nach Browser-Build variieren; prüfen Sie die Ausgabe vor der Veröffentlichung.',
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
        before: '378,3 KB',
        after: '335,3 KB',
        change: '11 %',
      },
      {
        sample: 'Landschaftsfoto',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378,3 KB',
        after: '251,8 KB',
        change: '33 %',
      },
      {
        sample: 'Landschaftsfoto',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378,3 KB',
        after: '148,9 KB',
        change: '61 %',
      },
      {
        sample: 'Arbeitsbereich-Screenshot',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78,6 KB',
        after: '67,4 KB',
        change: '14 %',
      },
      {
        sample: 'Markengrafik',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47,7 KB',
        after: '42,6 KB',
        change: '11 %',
      },
    ],
    note: 'Gemessen mit dem JPEG-Encoder von Chromium. Ergebnisse variieren je nach Bild, Browser und Einstellungen; der Arbeitsbereich zeigt die tatsächliche Vorher/Nachher-Größe.',
    sourceNote:
      'Beispielfoto von Unsplash. Screenshot und Markengrafik sind TinyCompressor-Assets.',
  },
};

export function getJpegPageContent(locale: Locale): ToolDepthContent {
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
  return EN;
}
