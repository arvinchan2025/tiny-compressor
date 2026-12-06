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

const KO: ToolDepthContent = {
  proof: {
    eyebrow: '전후 비교',
    title: '같은 JPEG, 33% 더 가볍게.',
    subtitle:
      '실제 1600 × 953 사진을 브라우저에서 품질 80으로 압축했습니다. 구분선을 드래그해 디테일을 비교하세요. 목업이 아닙니다.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: '압축 전 원본 JPEG 풍경 사진',
    afterAlt: '압축 후 JPEG 풍경 사진',
    beforeLabel: '원본 · 378.3KB',
    afterLabel: '압축됨 · 251.8KB',
    dragLabel: '원본과 압축된 JPEG를 비교하려면 드래그하세요',
    dimensions: '1600 × 953 · 품질 80',
    result: '378.3KB → 251.8KB · 33% 더 작음',
    note: '현재 Chromium 빌드에서 측정했습니다. 결과는 이미지와 브라우저에 따라 달라집니다.',
    ctaLabel: '내 JPEG 압축하기',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '지원 형식',
    title: 'JPG 입력, JPG 출력.',
    subtitle:
      '이 페이지는 JPEG와 JPG 파일을 압축합니다. 두 확장자는 같은 형식입니다. 원본이 PNG 또는 WebP라면 변환기를 사용하세요.',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: '이미지는 JPEG로 유지됩니다. 최대 크기를 설정하지 않으면 크기가 유지됩니다.',
        badge: '기본',
      },
      {
        title: 'PNG → JPG',
        body: 'PNG 그래픽이나 스크린샷을 JPEG로 변환하세요. 투명도는 유지되지 않습니다.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPG 열기',
      },
      {
        title: 'WebP → JPG',
        body: '폭넓은 호환성을 위해 WebP를 JPEG로 변환하세요. 투명도와 품질을 확인하세요.',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'WebP → JPG 열기',
      },
      {
        title: '브라우저 지원',
        body: 'JPEG 인코딩은 브라우저에서 수행되며 폭넓게 지원됩니다. 결과는 브라우저 빌드에 따라 달라질 수 있으므로 게시 전에 출력을 확인하세요.',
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
        before: '378.3KB',
        after: '335.3KB',
        change: '11%',
      },
      {
        sample: '풍경 사진',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378.3KB',
        after: '251.8KB',
        change: '33%',
      },
      {
        sample: '풍경 사진',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378.3KB',
        after: '148.9KB',
        change: '61%',
      },
      {
        sample: '작업 공간 스크린샷',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78.6KB',
        after: '67.4KB',
        change: '14%',
      },
      {
        sample: '브랜드 그래픽',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47.7KB',
        after: '42.6KB',
        change: '11%',
      },
    ],
    note: 'Chromium의 JPEG 인코더로 측정했습니다. 결과는 이미지, 브라우저, 설정에 따라 달라지며 작업 공간에서 실제 전후 크기를 보여줍니다.',
    sourceNote:
      '샘플 사진은 Unsplash에서 제공했습니다. 스크린샷과 브랜드 그래픽은 TinyCompressor 자산입니다.',
  },
};

const ZH: ToolDepthContent = {
  proof: {
    eyebrow: '前后对比',
    title: '同一张 JPEG，体积小 33%。',
    subtitle:
      '一张真实的 1600 × 953 照片，在浏览器中以质量 80 压缩。拖动分隔线比较细节，而不是演示图。',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: '压缩前的原始 JPEG 风景照片',
    afterAlt: '压缩后的 JPEG 风景照片',
    beforeLabel: '原图 · 378.3KB',
    afterLabel: '已压缩 · 251.8KB',
    dragLabel: '拖动比较原始和压缩后的 JPEG',
    dimensions: '1600 × 953 · 质量 80',
    result: '378.3KB → 251.8KB · 小 33%',
    note: '在当前 Chromium 构建中测得。结果取决于图片和浏览器。',
    ctaLabel: '压缩你自己的 JPEG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '支持的格式',
    title: 'JPG 输入，JPG 输出。',
    subtitle:
      '此页面压缩 JPEG 和 JPG 文件，它们是同一种格式。如果源文件是 PNG 或 WebP，请使用转换器。',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: '图片仍为 JPEG。除非设置最大尺寸，否则尺寸保持不变。',
        badge: '原生',
      },
      {
        title: 'PNG → JPG',
        body: '将 PNG 图形或截图转换为 JPEG；透明度不会保留。',
        href: '/converter/convert-png-to-jpg',
        linkLabel: '打开 PNG → JPG',
      },
      {
        title: 'WebP → JPG',
        body: '将 WebP 转换为 JPEG 以获得广泛兼容性；检查透明度和质量。',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: '打开 WebP → JPG',
      },
      {
        title: '浏览器支持',
        body: 'JPEG 编码由浏览器执行并得到广泛支持。结果可能因浏览器版本而异；发布前请检查输出。',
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
        before: '378.3KB',
        after: '335.3KB',
        change: '11%',
      },
      {
        sample: '风景照片',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378.3KB',
        after: '251.8KB',
        change: '33%',
      },
      {
        sample: '风景照片',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378.3KB',
        after: '148.9KB',
        change: '61%',
      },
      {
        sample: '工作区截图',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78.6KB',
        after: '67.4KB',
        change: '14%',
      },
      {
        sample: '品牌图形',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47.7KB',
        after: '42.6KB',
        change: '11%',
      },
    ],
    note: '使用 Chromium 的 JPEG 编码器测得。结果因图片、浏览器和设置而异；工作区会显示真实的前后大小。',
    sourceNote:
      '示例照片来自 Unsplash。截图和品牌图形为 TinyCompressor 资产。',
  },
};

const JA: ToolDepthContent = {
  proof: {
    eyebrow: 'ビフォー / アフター',
    title: '同じJPEG、33%軽量化。',
    subtitle:
      '実際の1600 × 953の写真をブラウザで品質80に圧縮しました。仕切りをドラッグしてディテールを比較してください。モックアップではありません。',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: '圧縮前の元のJPEG風景写真',
    afterAlt: '圧縮後のJPEG風景写真',
    beforeLabel: '元の画像 · 378.3KB',
    afterLabel: '圧縮後 · 251.8KB',
    dragLabel: '元のJPEGと圧縮後を比較するにはドラッグしてください',
    dimensions: '1600 × 953 · 品質80',
    result: '378.3KB → 251.8KB · 33% 小さい',
    note: '現在のChromiumビルドで計測しました。結果は画像とブラウザによって異なります。',
    ctaLabel: '自分のJPEGを圧縮',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '対応形式',
    title: 'JPG入力、JPG出力。',
    subtitle:
      'このページはJPEGとJPGファイルを圧縮します。どちらも同じ形式です。元ファイルがPNGまたはWebPの場合は変換ツールを使用してください。',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: '画像はJPEGのままです。最大寸法を設定しない限り、寸法は維持されます。',
        badge: 'ネイティブ',
      },
      {
        title: 'PNG → JPG',
        body: 'PNGグラフィックやスクリーンショットをJPEGに変換します。透明度は保持されません。',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPGを開く',
      },
      {
        title: 'WebP → JPG',
        body: '幅広い互換性のためにWebPをJPEGに変換します。透明度と品質を確認してください。',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'WebP → JPGを開く',
      },
      {
        title: 'ブラウザ対応',
        body: 'JPEGエンコードはブラウザが実行し、広く対応されています。結果はブラウザのビルドによって異なる場合があるため、公開前に出力を確認してください。',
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
        before: '378.3KB',
        after: '335.3KB',
        change: '11%',
      },
      {
        sample: '風景写真',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378.3KB',
        after: '251.8KB',
        change: '33%',
      },
      {
        sample: '風景写真',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378.3KB',
        after: '148.9KB',
        change: '61%',
      },
      {
        sample: 'ワークスペースのスクリーンショット',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78.6KB',
        after: '67.4KB',
        change: '14%',
      },
      {
        sample: 'ブランドグラフィック',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47.7KB',
        after: '42.6KB',
        change: '11%',
      },
    ],
    note: 'ChromiumのJPEGエンコーダーで計測しました。結果は画像、ブラウザ、設定によって異なります。ワークスペースには実際のビフォーアフターサイズが表示されます。',
    sourceNote:
      'サンプル写真はUnsplashから提供されています。スクリーンショットとブランドグラフィックはTinyCompressorのアセットです。',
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
    title: 'O mesmo JPEG, 33% mais leve.',
    subtitle:
      'Uma foto real de 1600 × 953, comprimida no navegador com qualidade 80. Arraste o divisor para comparar detalhes, não uma maquete.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: 'Foto de paisagem JPEG original antes da compressão',
    afterAlt: 'Foto de paisagem JPEG comprimida após a compressão',
    beforeLabel: 'Original · 378,3 KB',
    afterLabel: 'Comprimido · 251,8 KB',
    dragLabel: 'Arraste para comparar o JPEG original e o comprimido',
    dimensions: '1600 × 953 · qualidade 80',
    result: '378,3 KB → 251,8 KB · 33% menor',
    note: 'Medido na compilação atual do Chromium. O resultado depende da imagem e do navegador.',
    ctaLabel: 'Comprimir seu próprio JPEG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formatos suportados',
    title: 'JPG entra, JPG sai.',
    subtitle:
      'Esta página comprime arquivos JPEG e JPG, que são o mesmo formato. Use os conversores quando a origem for PNG ou WebP.',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: 'A imagem continua JPEG. As dimensões são preservadas, a menos que você defina uma dimensão máxima.',
        badge: 'Nativo',
      },
      {
        title: 'PNG → JPG',
        body: 'Converta gráficos ou capturas PNG para JPEG; a transparência não é preservada.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Abrir PNG → JPG',
      },
      {
        title: 'WebP → JPG',
        body: 'Converta WebP para JPEG para ampla compatibilidade; verifique transparência e qualidade.',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'Abrir WebP → JPG',
      },
      {
        title: 'Suporte do navegador',
        body: 'A codificação JPEG é feita pelo navegador e é amplamente suportada. Os resultados podem variar conforme a compilação do navegador; verifique a saída antes de publicar.',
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
        before: '378,3 KB',
        after: '335,3 KB',
        change: '11%',
      },
      {
        sample: 'Foto de paisagem',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378,3 KB',
        after: '251,8 KB',
        change: '33%',
      },
      {
        sample: 'Foto de paisagem',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378,3 KB',
        after: '148,9 KB',
        change: '61%',
      },
      {
        sample: 'Captura da área de trabalho',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78,6 KB',
        after: '67,4 KB',
        change: '14%',
      },
      {
        sample: 'Gráfico de marca',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47,7 KB',
        after: '42,6 KB',
        change: '11%',
      },
    ],
    note: 'Medido com o codificador JPEG do Chromium. Os resultados variam conforme imagem, navegador e configurações; a área de trabalho mostra o tamanho real antes e depois.',
    sourceNote:
      'Foto de exemplo do Unsplash. A captura e o gráfico de marca são recursos do TinyCompressor.',
  },
};

const AR: ToolDepthContent = {
  proof: {
    eyebrow: 'قبل / بعد',
    title: 'نفس JPEG، أخف بنسبة 33%.',
    subtitle:
      'صورة حقيقية بقياس 1600 × 953، ضُغطت في المتصفح عند الجودة 80. اسحب الفاصل لمقارنة التفاصيل، وليس نموذجًا تجريبيًا.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 1600,
    height: 953,
    beforeAlt: 'صورة JPEG أفقية أصلية قبل الضغط',
    afterAlt: 'صورة JPEG أفقية مضغوطة بعد الضغط',
    beforeLabel: 'الأصل · 378.3 KB',
    afterLabel: 'مضغوط · 251.8 KB',
    dragLabel: 'اسحب لمقارنة JPEG الأصلي والمضغوط',
    dimensions: '1600 × 953 · الجودة 80',
    result: '378.3 KB → 251.8 KB · أصغر بنسبة 33%',
    note: 'قيست في إصدار Chromium الحالي. يعتمد ناتجك على الصورة والمتصفح.',
    ctaLabel: 'اضغط ملف JPEG الخاص بك',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'التنسيقات المدعومة',
    title: 'JPG يدخل، JPG يخرج.',
    subtitle:
      'تضغط هذه الصفحة ملفات JPEG وJPG، وهما التنسيق نفسه. استخدم المحولات عندما يكون المصدر PNG أو WebP.',
    cards: [
      {
        title: 'JPG / JPEG → JPG',
        body: 'تبقى الصورة بصيغة JPEG. يُحافظ على الأبعاد ما لم تحدد أبعادًا قصوى.',
        badge: 'أصلي',
      },
      {
        title: 'PNG → JPG',
        body: 'حوّل الرسومات أو لقطات PNG إلى JPEG؛ لا تُحفظ الشفافية.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'فتح PNG → JPG',
      },
      {
        title: 'WebP → JPG',
        body: 'حوّل WebP إلى JPEG لتوافق واسع؛ تحقق من الشفافية والجودة.',
        href: '/converter/convert-webp-to-jpg',
        linkLabel: 'فتح WebP → JPG',
      },
      {
        title: 'دعم المتصفح',
        body: 'يتم ترميز JPEG بواسطة المتصفح وهو مدعوم على نطاق واسع. قد تختلف النتائج حسب إصدار المتصفح؛ تحقق من الإخراج قبل النشر.',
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
        before: '378.3 KB',
        after: '335.3 KB',
        change: '11%',
      },
      {
        sample: 'صورة أفقية',
        dimensions: '1600 × 953',
        quality: '80',
        before: '378.3 KB',
        after: '251.8 KB',
        change: '33%',
      },
      {
        sample: 'صورة أفقية',
        dimensions: '1600 × 953',
        quality: '60',
        before: '378.3 KB',
        after: '148.9 KB',
        change: '61%',
      },
      {
        sample: 'لقطة شاشة لسطح المكتب',
        dimensions: '716 × 1503',
        quality: '80',
        before: '78.6 KB',
        after: '67.4 KB',
        change: '14%',
      },
      {
        sample: 'رسم تجاري',
        dimensions: '1200 × 630',
        quality: '80',
        before: '47.7 KB',
        after: '42.6 KB',
        change: '11%',
      },
    ],
    note: 'قيست باستخدام مُرمّز JPEG في Chromium. تختلف النتائج حسب الصورة والمتصفح والإعدادات؛ تعرض مساحة العمل الحجم الفعلي قبل وبعد.',
    sourceNote:
      'صورة العينة من Unsplash. لقطة الشاشة والرسم التجاري من أصول TinyCompressor.',
  },
};
