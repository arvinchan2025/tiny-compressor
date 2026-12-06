import type { Locale } from '@/lib/i18n';

import type { ToolDepthContent } from './toolDepthContent';

const PROOF_BEFORE = '/design/jpg-to-png-sample-photo-before.jpg';
const PROOF_AFTER = '/design/jpg-to-png-sample-photo-after.png';

const EN: ToolDepthContent = {
  proof: {
    eyebrow: 'Before / after',
    title: 'Same pixels. Larger file.',
    subtitle:
      'A real 800 × 477 JPG converted to PNG in the browser. The image looks the same; PNG is lossless and usually larger.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'Original JPG landscape photo before PNG conversion',
    afterAlt: 'Conversion result as a lossless PNG',
    beforeLabel: 'JPG · 79.8 KB',
    afterLabel: 'PNG · 124.0 KB',
    dragLabel: 'Drag to compare the JPG and the converted PNG',
    dimensions: '800 × 477 · lossless output',
    result: '79.8 KB → 124.0 KB · 55% larger',
    note: 'Conversion does not restore detail already lost in the JPG. Use PNG for editing, transparency, or compatibility, not smaller web files.',
    ctaLabel: 'Convert your own JPG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Supported formats',
    title: 'JPG in, PNG out.',
    subtitle:
      'Convert a JPG to a lossless PNG. Use the reverse converter when you need a smaller web file.',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: 'The decoded pixels are written losslessly. Width and height stay the same; output is often larger.',
        badge: 'Lossless',
      },
      {
        title: 'PNG → JPG',
        body: 'Need a smaller web photo? Convert PNG to JPG; transparency is not preserved.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Open PNG → JPG',
      },
      {
        title: 'WebP → PNG',
        body: 'Convert WebP to PNG when you need a lossless PNG copy.',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'Open WebP → PNG',
      },
      {
        title: 'Transparency',
        body: 'JPG has no alpha channel. The PNG starts fully opaque; add transparency later in an editor if needed.',
        badge: 'No alpha in JPG',
      },
    ],
    note: 'Files stay on your device. No upload is needed for conversion.',
  },
  examples: {
    eyebrow: 'Size examples',
    title: 'Real measurements, not estimates.',
    subtitle:
      'Five actual conversions on this page. PNG is lossless, so its output size depends on pixels rather than a quality setting.',
    columns: {
      sample: 'Sample',
      dimensions: 'Dimensions',
      quality: 'JPG quality',
      before: 'JPG',
      after: 'PNG',
      change: 'Size change',
    },
    rows: [
      {
        sample: 'Landscape photo',
        dimensions: '800 × 477',
        quality: '90',
        before: '79.8 KB',
        after: '124.0 KB',
        change: '55% larger',
        changeTone: 'warning',
      },
      {
        sample: 'Landscape photo',
        dimensions: '800 × 477',
        quality: '60',
        before: '29.2 KB',
        after: '110.5 KB',
        change: '278% larger',
        changeTone: 'warning',
      },
      {
        sample: 'Landscape photo',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251.8 KB',
        after: '497.3 KB',
        change: '97% larger',
        changeTone: 'warning',
      },
      {
        sample: 'Branded graphic',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47.7 KB',
        after: '84.6 KB',
        change: '77% larger',
        changeTone: 'warning',
      },
      {
        sample: 'Workspace screenshot',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78.6 KB',
        after: '111.1 KB',
        change: '41% larger',
        changeTone: 'warning',
      },
    ],
    note: 'Measured with the current browser PNG encoder. Results vary by image and browser; the workspace shows your actual before/after size.',
    sourceNote:
      'Sample photo from Unsplash. Screenshot and branded graphic are TinyCompressor assets.',
  },
};

const FR: ToolDepthContent = {
  proof: {
    eyebrow: 'Avant / après',
    title: 'Les mêmes pixels. Un fichier plus lourd.',
    subtitle:
      'Un JPG réel de 800 × 477 converti en PNG dans le navigateur. L’image est identique ; le PNG est sans perte et généralement plus lourd.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'Photo de paysage JPG originale avant conversion PNG',
    afterAlt: 'Résultat de la conversion en PNG sans perte',
    beforeLabel: 'JPG · 79,8 Ko',
    afterLabel: 'PNG · 124,0 Ko',
    dragLabel: 'Faites glisser pour comparer le JPG et le PNG converti',
    dimensions: '800 × 477 · sortie sans perte',
    result: '79,8 Ko → 124,0 Ko · 55 % plus lourd',
    note: 'La conversion ne restaure pas les détails déjà perdus dans le JPG. Utilisez PNG pour l’édition, la transparence ou la compatibilité, pas pour réduire le poids web.',
    ctaLabel: 'Convertir votre JPG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formats pris en charge',
    title: 'JPG en entrée, PNG en sortie.',
    subtitle:
      'Convertissez un JPG en PNG sans perte. Utilisez le convertisseur inverse lorsque vous avez besoin d’un fichier web plus léger.',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: 'Les pixels décodés sont écrits sans perte. Largeur et hauteur restent identiques ; la sortie est souvent plus lourde.',
        badge: 'Sans perte',
      },
      {
        title: 'PNG → JPG',
        body: 'Besoin d’une photo web plus légère ? Convertissez PNG en JPG ; la transparence n’est pas conservée.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Ouvrir PNG → JPG',
      },
      {
        title: 'WebP → PNG',
        body: 'Convertissez WebP en PNG lorsque vous avez besoin d’une copie PNG sans perte.',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'Ouvrir WebP → PNG',
      },
      {
        title: 'Transparence',
        body: 'Le JPG n’a pas de canal alpha. Le PNG démarre entièrement opaque ; ajoutez la transparence ensuite dans un éditeur si nécessaire.',
        badge: 'Pas d’alpha dans le JPG',
      },
    ],
    note: 'Les fichiers restent sur votre appareil. Aucun envoi n’est nécessaire pour la conversion.',
  },
  examples: {
    eyebrow: 'Exemples de taille',
    title: 'Des mesures réelles, pas des estimations.',
    subtitle:
      'Cinq conversions réelles sur cette page. Le PNG est sans perte : sa taille dépend des pixels, pas d’un réglage de qualité.',
    columns: {
      sample: 'Échantillon',
      dimensions: 'Dimensions',
      quality: 'Qualité JPG',
      before: 'JPG',
      after: 'PNG',
      change: 'Variation',
    },
    rows: [
      {
        sample: 'Photo de paysage',
        dimensions: '800 × 477',
        quality: '90',
        before: '79,8 Ko',
        after: '124,0 Ko',
        change: '55 % plus lourd',
        changeTone: 'warning',
      },
      {
        sample: 'Photo de paysage',
        dimensions: '800 × 477',
        quality: '60',
        before: '29,2 Ko',
        after: '110,5 Ko',
        change: '278 % plus lourd',
        changeTone: 'warning',
      },
      {
        sample: 'Photo de paysage',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251,8 Ko',
        after: '497,3 Ko',
        change: '97 % plus lourd',
        changeTone: 'warning',
      },
      {
        sample: 'Graphique de marque',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47,7 Ko',
        after: '84,6 Ko',
        change: '77 % plus lourd',
        changeTone: 'warning',
      },
      {
        sample: 'Capture de l’espace de travail',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78,6 Ko',
        after: '111,1 Ko',
        change: '41 % plus lourd',
        changeTone: 'warning',
      },
    ],
    note: 'Mesuré avec l’encodeur PNG actuel du navigateur. Les résultats varient selon l’image et le navigateur ; l’espace de travail affiche la taille réelle avant/après.',
    sourceNote:
      'Photo d’exemple : Unsplash. La capture et le graphique sont des ressources TinyCompressor.',
  },
};

const RU: ToolDepthContent = {
  proof: {
    eyebrow: 'До / после',
    title: 'Те же пиксели. Файл больше.',
    subtitle:
      'Реальный JPG 800 × 477, сконвертированный в PNG в браузере. Изображение выглядит так же; PNG сжимается без потерь и обычно больше.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'Исходная фотография JPG до конвертации в PNG',
    afterAlt: 'Результат конвертации в PNG без потерь',
    beforeLabel: 'JPG · 79,8 КБ',
    afterLabel: 'PNG · 124,0 КБ',
    dragLabel: 'Перетащите, чтобы сравнить JPG и сконвертированный PNG',
    dimensions: '800 × 477 · без потерь',
    result: '79,8 КБ → 124,0 КБ · на 55 % больше',
    note: 'Конвертация не восстанавливает детали, уже потерянные в JPG. Используйте PNG для редактирования, прозрачности или совместимости, а не для уменьшения веб-файлов.',
    ctaLabel: 'Конвертировать свой JPG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Поддерживаемые форматы',
    title: 'JPG на входе, PNG на выходе.',
    subtitle:
      'Конвертируйте JPG в PNG без потерь. Для меньшего веб-файла используйте обратный конвертер.',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: 'Декодированные пиксели записываются без потерь. Ширина и высота сохраняются; результат часто больше.',
        badge: 'Без потерь',
      },
      {
        title: 'PNG → JPG',
        body: 'Нужна фотография для веба меньше? Конвертируйте PNG в JPG; прозрачность не сохраняется.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Открыть PNG → JPG',
      },
      {
        title: 'WebP → PNG',
        body: 'Конвертируйте WebP в PNG, если нужна копия PNG без потерь.',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'Открыть WebP → PNG',
      },
      {
        title: 'Прозрачность',
        body: 'В JPG нет альфа-канала. PNG начинается полностью непрозрачным; при необходимости добавьте прозрачность позже в редакторе.',
        badge: 'В JPG нет альфы',
      },
    ],
    note: 'Файлы остаются на вашем устройстве. Для конвертации загрузка не требуется.',
  },
  examples: {
    eyebrow: 'Примеры размера',
    title: 'Реальные измерения, а не оценки.',
    subtitle:
      'Пять реальных конвертаций на этой странице. PNG сжимается без потерь, поэтому его размер зависит от пикселей, а не от настройки качества.',
    columns: {
      sample: 'Образец',
      dimensions: 'Размеры',
      quality: 'Качество JPG',
      before: 'JPG',
      after: 'PNG',
      change: 'Изменение',
    },
    rows: [
      {
        sample: 'Фотография пейзажа',
        dimensions: '800 × 477',
        quality: '90',
        before: '79,8 КБ',
        after: '124,0 КБ',
        change: 'на 55 % больше',
        changeTone: 'warning',
      },
      {
        sample: 'Фотография пейзажа',
        dimensions: '800 × 477',
        quality: '60',
        before: '29,2 КБ',
        after: '110,5 КБ',
        change: 'на 278 % больше',
        changeTone: 'warning',
      },
      {
        sample: 'Фотография пейзажа',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251,8 КБ',
        after: '497,3 КБ',
        change: 'на 97 % больше',
        changeTone: 'warning',
      },
      {
        sample: 'Брендовый графический файл',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47,7 КБ',
        after: '84,6 КБ',
        change: 'на 77 % больше',
        changeTone: 'warning',
      },
      {
        sample: 'Скриншот рабочего пространства',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78,6 КБ',
        after: '111,1 КБ',
        change: 'на 41 % больше',
        changeTone: 'warning',
      },
    ],
    note: 'Измерено текущим PNG-кодировщиком браузера. Результаты зависят от изображения и браузера; рабочее пространство показывает реальный размер до/после.',
    sourceNote:
      'Пример фото: Unsplash. Скриншот и графическое изображение — материалы TinyCompressor.',
  },
};

const ES: ToolDepthContent = {
  proof: {
    eyebrow: 'Antes / después',
    title: 'Los mismos píxeles. Un archivo más grande.',
    subtitle:
      'Un JPG real de 800 × 477 convertido a PNG en el navegador. La imagen se ve igual; PNG es sin pérdida y normalmente más grande.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'Foto de paisaje JPG original antes de la conversión a PNG',
    afterAlt: 'Resultado de la conversión como PNG sin pérdida',
    beforeLabel: 'JPG · 79,8 KB',
    afterLabel: 'PNG · 124,0 KB',
    dragLabel: 'Arrastra para comparar el JPG y el PNG convertido',
    dimensions: '800 × 477 · salida sin pérdida',
    result: '79,8 KB → 124,0 KB · 55 % más grande',
    note: 'La conversión no recupera el detalle ya perdido en el JPG. Usa PNG para edición, transparencia o compatibilidad, no para archivos web más pequeños.',
    ctaLabel: 'Convierte tu propio JPG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formatos compatibles',
    title: 'JPG entra, PNG sale.',
    subtitle:
      'Convierte un JPG a PNG sin pérdida. Usa el convertidor inverso cuando necesites un archivo web más pequeño.',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: 'Los píxeles decodificados se escriben sin pérdida. El ancho y el alto se mantienen; la salida suele ser más grande.',
        badge: 'Sin pérdida',
      },
      {
        title: 'PNG → JPG',
        body: '¿Necesitas una foto web más pequeña? Convierte PNG a JPG; la transparencia no se conserva.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Abrir PNG → JPG',
      },
      {
        title: 'WebP → PNG',
        body: 'Convierte WebP a PNG cuando necesites una copia PNG sin pérdida.',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'Abrir WebP → PNG',
      },
      {
        title: 'Transparencia',
        body: 'JPG no tiene canal alfa. El PNG empieza totalmente opaco; añade transparencia después en un editor si es necesario.',
        badge: 'Sin alfa en JPG',
      },
    ],
    note: 'Los archivos permanecen en tu dispositivo. No se necesita subir nada para convertir.',
  },
  examples: {
    eyebrow: 'Ejemplos de tamaño',
    title: 'Mediciones reales, no estimaciones.',
    subtitle:
      'Cinco conversiones reales en esta página. PNG es sin pérdida, así que el tamaño de salida depende de los píxeles, no de un ajuste de calidad.',
    columns: {
      sample: 'Muestra',
      dimensions: 'Dimensiones',
      quality: 'Calidad JPG',
      before: 'JPG',
      after: 'PNG',
      change: 'Cambio de tamaño',
    },
    rows: [
      {
        sample: 'Foto de paisaje',
        dimensions: '800 × 477',
        quality: '90',
        before: '79,8 KB',
        after: '124,0 KB',
        change: '55 % más grande',
        changeTone: 'warning',
      },
      {
        sample: 'Foto de paisaje',
        dimensions: '800 × 477',
        quality: '60',
        before: '29,2 KB',
        after: '110,5 KB',
        change: '278 % más grande',
        changeTone: 'warning',
      },
      {
        sample: 'Foto de paisaje',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251,8 KB',
        after: '497,3 KB',
        change: '97 % más grande',
        changeTone: 'warning',
      },
      {
        sample: 'Gráfico de marca',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47,7 KB',
        after: '84,6 KB',
        change: '77 % más grande',
        changeTone: 'warning',
      },
      {
        sample: 'Captura del espacio de trabajo',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78,6 KB',
        after: '111,1 KB',
        change: '41 % más grande',
        changeTone: 'warning',
      },
    ],
    note: 'Medido con el codificador PNG actual del navegador. Los resultados varían según la imagen y el navegador; el espacio de trabajo muestra el tamaño real antes y después.',
    sourceNote:
      'Foto de ejemplo de Unsplash. La captura y el gráfico de marca son recursos de TinyCompressor.',
  },
};

const DE: ToolDepthContent = {
  proof: {
    eyebrow: 'Vorher / Nachher',
    title: 'Gleiche Pixel. Größere Datei.',
    subtitle:
      'Ein echtes JPG mit 800 × 477, im Browser zu PNG konvertiert. Das Bild sieht gleich aus; PNG ist verlustfrei und normalerweise größer.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'Original-JPG-Landschaftsfoto vor der PNG-Konvertierung',
    afterAlt: 'Konvertierungsergebnis als verlustfreies PNG',
    beforeLabel: 'JPG · 79,8 KB',
    afterLabel: 'PNG · 124,0 KB',
    dragLabel: 'Ziehen, um JPG und konvertiertes PNG zu vergleichen',
    dimensions: '800 × 477 · verlustfreie Ausgabe',
    result: '79,8 KB → 124,0 KB · 55 % größer',
    note: 'Die Konvertierung stellt bereits im JPG verlorene Details nicht wieder her. Verwenden Sie PNG zum Bearbeiten, für Transparenz oder Kompatibilität, nicht für kleinere Web-Dateien.',
    ctaLabel: 'Eigenes JPG konvertieren',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Unterstützte Formate',
    title: 'JPG rein, PNG raus.',
    subtitle:
      'Konvertieren Sie ein JPG in ein verlustfreies PNG. Verwenden Sie den umgekehrten Konverter, wenn Sie eine kleinere Web-Datei benötigen.',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: 'Die dekodierten Pixel werden verlustfrei geschrieben. Breite und Höhe bleiben gleich; die Ausgabe ist oft größer.',
        badge: 'Verlustfrei',
      },
      {
        title: 'PNG → JPG',
        body: 'Brauchen Sie ein kleineres Web-Foto? Konvertieren Sie PNG zu JPG; Transparenz bleibt nicht erhalten.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPG öffnen',
      },
      {
        title: 'WebP → PNG',
        body: 'Konvertieren Sie WebP zu PNG, wenn Sie eine verlustfreie PNG-Kopie benötigen.',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'WebP → PNG öffnen',
      },
      {
        title: 'Transparenz',
        body: 'JPG hat keinen Alpha-Kanal. Das PNG startet vollständig opak; fügen Sie Transparenz bei Bedarf später in einem Editor hinzu.',
        badge: 'Kein Alpha in JPG',
      },
    ],
    note: 'Dateien bleiben auf Ihrem Gerät. Für die Konvertierung ist kein Upload nötig.',
  },
  examples: {
    eyebrow: 'Größenbeispiele',
    title: 'Echte Messungen, keine Schätzungen.',
    subtitle:
      'Fünf tatsächliche Konvertierungen auf dieser Seite. PNG ist verlustfrei, daher hängt die Ausgabegröße von den Pixeln ab, nicht von einer Qualitätseinstellung.',
    columns: {
      sample: 'Beispiel',
      dimensions: 'Abmessungen',
      quality: 'JPG-Qualität',
      before: 'JPG',
      after: 'PNG',
      change: 'Größenänderung',
    },
    rows: [
      {
        sample: 'Landschaftsfoto',
        dimensions: '800 × 477',
        quality: '90',
        before: '79,8 KB',
        after: '124,0 KB',
        change: '55 % größer',
        changeTone: 'warning',
      },
      {
        sample: 'Landschaftsfoto',
        dimensions: '800 × 477',
        quality: '60',
        before: '29,2 KB',
        after: '110,5 KB',
        change: '278 % größer',
        changeTone: 'warning',
      },
      {
        sample: 'Landschaftsfoto',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251,8 KB',
        after: '497,3 KB',
        change: '97 % größer',
        changeTone: 'warning',
      },
      {
        sample: 'Markengrafik',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47,7 KB',
        after: '84,6 KB',
        change: '77 % größer',
        changeTone: 'warning',
      },
      {
        sample: 'Arbeitsbereich-Screenshot',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78,6 KB',
        after: '111,1 KB',
        change: '41 % größer',
        changeTone: 'warning',
      },
    ],
    note: 'Gemessen mit dem aktuellen PNG-Encoder des Browsers. Ergebnisse variieren je nach Bild und Browser; der Arbeitsbereich zeigt die tatsächliche Vorher/Nachher-Größe.',
    sourceNote:
      'Beispielfoto von Unsplash. Screenshot und Markengrafik sind TinyCompressor-Assets.',
  },
};

const KO: ToolDepthContent = {
  proof: {
    eyebrow: '전후 비교',
    title: '같은 픽셀. 더 큰 파일.',
    subtitle:
      '실제 800 × 477 JPG를 브라우저에서 PNG로 변환했습니다. 이미지는 같아 보이지만 PNG는 무손실이라 보통 더 큽니다.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'PNG 변환 전 원본 JPG 풍경 사진',
    afterAlt: '무손실 PNG로 변환한 결과',
    beforeLabel: 'JPG · 79.8KB',
    afterLabel: 'PNG · 124.0KB',
    dragLabel: 'JPG와 변환된 PNG를 비교하려면 드래그하세요',
    dimensions: '800 × 477 · 무손실 출력',
    result: '79.8KB → 124.0KB · 55% 더 큼',
    note: '변환은 JPG에서 이미 손실된 디테일을 복원하지 않습니다. 더 작은 웹 파일이 아니라 편집, 투명도 또는 호환성을 위해 PNG를 사용하세요.',
    ctaLabel: '내 JPG 변환하기',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '지원 형식',
    title: 'JPG 입력, PNG 출력.',
    subtitle:
      'JPG를 무손실 PNG로 변환합니다. 더 작은 웹 파일이 필요하면 반대 변환기를 사용하세요.',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: '디코딩된 픽셀이 무손실로 기록됩니다. 너비와 높이는 유지되며 출력은 보통 더 큽니다.',
        badge: '무손실',
      },
      {
        title: 'PNG → JPG',
        body: '더 작은 웹 사진이 필요하세요? PNG를 JPG로 변환하세요. 투명도는 유지되지 않습니다.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPG 열기',
      },
      {
        title: 'WebP → PNG',
        body: '무손실 PNG 복사본이 필요하면 WebP를 PNG로 변환하세요.',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'WebP → PNG 열기',
      },
      {
        title: '투명도',
        body: 'JPG에는 알파 채널이 없습니다. PNG는 완전히 불투명하게 시작하며 필요하면 나중에 편집기에서 투명도를 추가하세요.',
        badge: 'JPG에 알파 없음',
      },
    ],
    note: '파일은 기기에 남아 있습니다. 변환에 업로드가 필요하지 않습니다.',
  },
  examples: {
    eyebrow: '크기 예시',
    title: '추정이 아닌 실제 측정.',
    subtitle:
      '이 페이지에서 실제로 수행한 다섯 가지 변환입니다. PNG는 무손실이므로 출력 크기는 품질 설정이 아니라 픽셀에 따라 달라집니다.',
    columns: {
      sample: '샘플',
      dimensions: '크기',
      quality: 'JPG 품질',
      before: 'JPG',
      after: 'PNG',
      change: '크기 변화',
    },
    rows: [
      {
        sample: '풍경 사진',
        dimensions: '800 × 477',
        quality: '90',
        before: '79.8KB',
        after: '124.0KB',
        change: '55% 더 큼',
        changeTone: 'warning',
      },
      {
        sample: '풍경 사진',
        dimensions: '800 × 477',
        quality: '60',
        before: '29.2KB',
        after: '110.5KB',
        change: '278% 더 큼',
        changeTone: 'warning',
      },
      {
        sample: '풍경 사진',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251.8KB',
        after: '497.3KB',
        change: '97% 더 큼',
        changeTone: 'warning',
      },
      {
        sample: '브랜드 그래픽',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47.7KB',
        after: '84.6KB',
        change: '77% 더 큼',
        changeTone: 'warning',
      },
      {
        sample: '작업 공간 스크린샷',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78.6KB',
        after: '111.1KB',
        change: '41% 더 큼',
        changeTone: 'warning',
      },
    ],
    note: '현재 브라우저의 PNG 인코더로 측정했습니다. 결과는 이미지와 브라우저에 따라 달라지며 작업 공간에서 실제 전후 크기를 보여줍니다.',
    sourceNote:
      '샘플 사진은 Unsplash에서 제공했습니다. 스크린샷과 브랜드 그래픽은 TinyCompressor 자산입니다.',
  },
};

const ZH: ToolDepthContent = {
  proof: {
    eyebrow: '前后对比',
    title: '相同像素，更大文件。',
    subtitle:
      '一张真实的 800 × 477 JPG 在浏览器中转换为 PNG。图片看起来相同；PNG 是无损的，通常更大。',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: '转换为 PNG 前的原始 JPG 风景照片',
    afterAlt: '转换为无损 PNG 后的结果',
    beforeLabel: 'JPG · 79.8KB',
    afterLabel: 'PNG · 124.0KB',
    dragLabel: '拖动比较 JPG 和转换后的 PNG',
    dimensions: '800 × 477 · 无损输出',
    result: '79.8KB → 124.0KB · 大 55%',
    note: '转换不会恢复 JPG 中已经丢失的细节。请将 PNG 用于编辑、透明度或兼容性，而不是用于更小的网页文件。',
    ctaLabel: '转换你自己的 JPG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '支持的格式',
    title: 'JPG 输入，PNG 输出。',
    subtitle:
      '将 JPG 转换为无损 PNG。需要更小的网页文件时，请使用反向转换器。',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: '解码后的像素以无损方式写入。宽度和高度保持不变；输出通常更大。',
        badge: '无损',
      },
      {
        title: 'PNG → JPG',
        body: '需要更小的网页照片？将 PNG 转换为 JPG；透明度不会保留。',
        href: '/converter/convert-png-to-jpg',
        linkLabel: '打开 PNG → JPG',
      },
      {
        title: 'WebP → PNG',
        body: '需要无损 PNG 副本时，将 WebP 转换为 PNG。',
        href: '/converter/convert-webp-to-png',
        linkLabel: '打开 WebP → PNG',
      },
      {
        title: '透明度',
        body: 'JPG 没有 Alpha 通道。PNG 初始完全不透明；如有需要，稍后在编辑器中添加透明度。',
        badge: 'JPG 无 Alpha',
      },
    ],
    note: '文件保留在你的设备上。转换不需要上传。',
  },
  examples: {
    eyebrow: '体积示例',
    title: '真实测量，而非估算。',
    subtitle:
      '此页面实际执行五次转换。PNG 是无损的，因此输出大小取决于像素，而不是质量设置。',
    columns: {
      sample: '样本',
      dimensions: '尺寸',
      quality: 'JPG 质量',
      before: 'JPG',
      after: 'PNG',
      change: '大小变化',
    },
    rows: [
      {
        sample: '风景照片',
        dimensions: '800 × 477',
        quality: '90',
        before: '79.8KB',
        after: '124.0KB',
        change: '大 55%',
        changeTone: 'warning',
      },
      {
        sample: '风景照片',
        dimensions: '800 × 477',
        quality: '60',
        before: '29.2KB',
        after: '110.5KB',
        change: '大 278%',
        changeTone: 'warning',
      },
      {
        sample: '风景照片',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251.8KB',
        after: '497.3KB',
        change: '大 97%',
        changeTone: 'warning',
      },
      {
        sample: '品牌图形',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47.7KB',
        after: '84.6KB',
        change: '大 77%',
        changeTone: 'warning',
      },
      {
        sample: '工作区截图',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78.6KB',
        after: '111.1KB',
        change: '大 41%',
        changeTone: 'warning',
      },
    ],
    note: '使用当前浏览器的 PNG 编码器测得。结果因图片和浏览器而异；工作区会显示真实的前后大小。',
    sourceNote:
      '示例照片来自 Unsplash。截图和品牌图形为 TinyCompressor 资产。',
  },
};

export function getJpgToPngPageContent(locale: Locale): ToolDepthContent {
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
    title: 'Os mesmos pixels. Um arquivo maior.',
    subtitle:
      'Um JPG real de 800 × 477 convertido para PNG no navegador. A imagem parece igual; PNG é sem perdas e normalmente maior.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'Foto de paisagem JPG original antes da conversão para PNG',
    afterAlt: 'Resultado da conversão como PNG sem perdas',
    beforeLabel: 'JPG · 79,8 KB',
    afterLabel: 'PNG · 124,0 KB',
    dragLabel: 'Arraste para comparar o JPG e o PNG convertido',
    dimensions: '800 × 477 · saída sem perdas',
    result: '79,8 KB → 124,0 KB · 55% maior',
    note: 'A conversão não recupera detalhes já perdidos no JPG. Use PNG para edição, transparência ou compatibilidade, não para arquivos web menores.',
    ctaLabel: 'Converter seu próprio JPG',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'Formatos suportados',
    title: 'JPG entra, PNG sai.',
    subtitle:
      'Converta um JPG para PNG sem perdas. Use o conversor inverso quando precisar de um arquivo web menor.',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: 'Os pixels decodificados são gravados sem perdas. A largura e a altura permanecem iguais; a saída costuma ser maior.',
        badge: 'Sem perdas',
      },
      {
        title: 'PNG → JPG',
        body: 'Precisa de uma foto web menor? Converta PNG para JPG; a transparência não é preservada.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Abrir PNG → JPG',
      },
      {
        title: 'WebP → PNG',
        body: 'Converta WebP para PNG quando precisar de uma cópia PNG sem perdas.',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'Abrir WebP → PNG',
      },
      {
        title: 'Transparência',
        body: 'JPG não tem canal alfa. O PNG começa totalmente opaco; adicione transparência depois em um editor, se necessário.',
        badge: 'Sem alfa no JPG',
      },
    ],
    note: 'Os arquivos ficam no seu dispositivo. Nenhum upload é necessário para converter.',
  },
  examples: {
    eyebrow: 'Exemplos de tamanho',
    title: 'Medições reais, não estimativas.',
    subtitle:
      'Cinco conversões reais nesta página. PNG é sem perdas, então o tamanho da saída depende dos pixels, não de uma configuração de qualidade.',
    columns: {
      sample: 'Amostra',
      dimensions: 'Dimensões',
      quality: 'Qualidade JPG',
      before: 'JPG',
      after: 'PNG',
      change: 'Mudança de tamanho',
    },
    rows: [
      {
        sample: 'Foto de paisagem',
        dimensions: '800 × 477',
        quality: '90',
        before: '79,8 KB',
        after: '124,0 KB',
        change: '55% maior',
        changeTone: 'warning',
      },
      {
        sample: 'Foto de paisagem',
        dimensions: '800 × 477',
        quality: '60',
        before: '29,2 KB',
        after: '110,5 KB',
        change: '278% maior',
        changeTone: 'warning',
      },
      {
        sample: 'Foto de paisagem',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251,8 KB',
        after: '497,3 KB',
        change: '97% maior',
        changeTone: 'warning',
      },
      {
        sample: 'Gráfico de marca',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47,7 KB',
        after: '84,6 KB',
        change: '77% maior',
        changeTone: 'warning',
      },
      {
        sample: 'Captura da área de trabalho',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78,6 KB',
        after: '111,1 KB',
        change: '41% maior',
        changeTone: 'warning',
      },
    ],
    note: 'Medido com o codificador PNG atual do navegador. Os resultados variam conforme imagem e navegador; a área de trabalho mostra o tamanho real antes e depois.',
    sourceNote:
      'Foto de exemplo do Unsplash. A captura e o gráfico de marca são recursos do TinyCompressor.',
  },
};

const JA: ToolDepthContent = {
  proof: {
    eyebrow: 'ビフォー / アフター',
    title: '同じピクセル、より大きいファイル。',
    subtitle:
      '実際の800 × 477 JPGをブラウザでPNGに変換しました。見た目は同じですが、PNGはロスレスで通常は大きくなります。',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'PNG変換前の元のJPG風景写真',
    afterAlt: 'ロスレスPNGへの変換結果',
    beforeLabel: 'JPG · 79.8KB',
    afterLabel: 'PNG · 124.0KB',
    dragLabel: 'JPGと変換後のPNGを比較するにはドラッグしてください',
    dimensions: '800 × 477 · ロスレス出力',
    result: '79.8KB → 124.0KB · 55% 大きい',
    note: '変換はJPGですでに失われたディテールを復元しません。PNGは編集、透明度、互換性のために使用し、小さいWebファイルには使用しないでください。',
    ctaLabel: '自分のJPGを変換',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: '対応形式',
    title: 'JPG入力、PNG出力。',
    subtitle:
      'JPGをロスレスPNGに変換します。より小さいWebファイルが必要な場合は逆方向の変換ツールを使用してください。',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: 'デコードされたピクセルがロスレスで書き込まれます。幅と高さは同じままで、出力は通常大きくなります。',
        badge: 'ロスレス',
      },
      {
        title: 'PNG → JPG',
        body: 'より小さいWeb写真が必要ですか？PNGをJPGに変換します。透明度は保持されません。',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPGを開く',
      },
      {
        title: 'WebP → PNG',
        body: 'ロスレスPNGコピーが必要な場合はWebPをPNGに変換します。',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'WebP → PNGを開く',
      },
      {
        title: '透明度',
        body: 'JPGにはアルファチャネルがありません。PNGは完全に不透明な状態で始まります。必要に応じて後からエディターで透明度を追加してください。',
        badge: 'JPGにアルファなし',
      },
    ],
    note: 'ファイルはデバイス上に残ります。変換にアップロードは不要です。',
  },
  examples: {
    eyebrow: 'サイズ例',
    title: '推定ではなく実測。',
    subtitle:
      'このページで実際に5回変換した結果です。PNGはロスレスなので、出力サイズは品質設定ではなくピクセルに依存します。',
    columns: {
      sample: 'サンプル',
      dimensions: '寸法',
      quality: 'JPG品質',
      before: 'JPG',
      after: 'PNG',
      change: 'サイズ変化',
    },
    rows: [
      {
        sample: '風景写真',
        dimensions: '800 × 477',
        quality: '90',
        before: '79.8KB',
        after: '124.0KB',
        change: '55% 大きい',
        changeTone: 'warning',
      },
      {
        sample: '風景写真',
        dimensions: '800 × 477',
        quality: '60',
        before: '29.2KB',
        after: '110.5KB',
        change: '278% 大きい',
        changeTone: 'warning',
      },
      {
        sample: '風景写真',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251.8KB',
        after: '497.3KB',
        change: '97% 大きい',
        changeTone: 'warning',
      },
      {
        sample: 'ブランドグラフィック',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47.7KB',
        after: '84.6KB',
        change: '77% 大きい',
        changeTone: 'warning',
      },
      {
        sample: 'ワークスペースのスクリーンショット',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78.6KB',
        after: '111.1KB',
        change: '41% 大きい',
        changeTone: 'warning',
      },
    ],
    note: '現在のブラウザのPNGエンコーダーで計測しました。結果は画像とブラウザによって異なります。ワークスペースには実際のビフォーアフターサイズが表示されます。',
    sourceNote:
      'サンプル写真はUnsplashから提供されています。スクリーンショットとブランドグラフィックはTinyCompressorのアセットです。',
  },
};

const AR: ToolDepthContent = {
  proof: {
    eyebrow: 'قبل / بعد',
    title: 'نفس البكسلات. ملف أكبر.',
    subtitle:
      'صورة JPG حقيقية بقياس 800 × 477 حُوّلت إلى PNG في المتصفح. تبدو الصورة متطابقة؛ PNG بلا فقدان وعادةً أكبر.',
    beforeSrc: PROOF_BEFORE,
    afterSrc: PROOF_AFTER,
    width: 800,
    height: 477,
    beforeAlt: 'صورة JPG أفقية أصلية قبل التحويل إلى PNG',
    afterAlt: 'ناتج التحويل إلى PNG بلا فقدان',
    beforeLabel: 'JPG · 79.8 KB',
    afterLabel: 'PNG · 124.0 KB',
    dragLabel: 'اسحب لمقارنة JPG وPNG المحوّل',
    dimensions: '800 × 477 · إخراج بلا فقدان',
    result: '79.8 KB → 124.0 KB · أكبر بنسبة 55%',
    note: 'لا يستعيد التحويل تفاصيل فُقدت بالفعل في JPG. استخدم PNG للتحرير أو الشفافية أو التوافق، وليس لملفات ويب أصغر.',
    ctaLabel: 'حوّل ملف JPG الخاص بك',
    ctaHref: '#tool',
  },
  formats: {
    eyebrow: 'التنسيقات المدعومة',
    title: 'JPG يدخل، PNG يخرج.',
    subtitle:
      'حوّل JPG إلى PNG بلا فقدان. استخدم المحوّل العكسي عندما تحتاج إلى ملف ويب أصغر.',
    cards: [
      {
        title: 'JPG / JPEG → PNG',
        body: 'تُكتب البكسلات المفكوكة بلا فقدان. يبقى العرض والارتفاع كما هما؛ ويكون الإخراج عادةً أكبر.',
        badge: 'بلا فقدان',
      },
      {
        title: 'PNG → JPG',
        body: 'تحتاج إلى صورة ويب أصغر؟ حوّل PNG إلى JPG؛ لا تُحفظ الشفافية.',
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'فتح PNG → JPG',
      },
      {
        title: 'WebP → PNG',
        body: 'حوّل WebP إلى PNG عندما تحتاج إلى نسخة PNG بلا فقدان.',
        href: '/converter/convert-webp-to-png',
        linkLabel: 'فتح WebP → PNG',
      },
      {
        title: 'الشفافية',
        body: 'لا تحتوي JPG على قناة ألفا. يبدأ PNG معتمًا بالكامل؛ أضف الشفافية لاحقًا في محرر إذا لزم.',
        badge: 'بلا ألفا في JPG',
      },
    ],
    note: 'تبقى الملفات على جهازك. لا حاجة إلى رفع للتحويل.',
  },
  examples: {
    eyebrow: 'أمثلة على الحجم',
    title: 'قياسات حقيقية، لا تقديرات.',
    subtitle:
      'خمس عمليات تحويل حقيقية على هذه الصفحة. PNG بلا فقدان، لذا يعتمد حجم الإخراج على البكسلات وليس على إعداد جودة.',
    columns: {
      sample: 'العينة',
      dimensions: 'الأبعاد',
      quality: 'جودة JPG',
      before: 'JPG',
      after: 'PNG',
      change: 'تغير الحجم',
    },
    rows: [
      {
        sample: 'صورة أفقية',
        dimensions: '800 × 477',
        quality: '90',
        before: '79.8 KB',
        after: '124.0 KB',
        change: 'أكبر بنسبة 55%',
        changeTone: 'warning',
      },
      {
        sample: 'صورة أفقية',
        dimensions: '800 × 477',
        quality: '60',
        before: '29.2 KB',
        after: '110.5 KB',
        change: 'أكبر بنسبة 278%',
        changeTone: 'warning',
      },
      {
        sample: 'صورة أفقية',
        dimensions: '1600 × 953',
        quality: '80',
        before: '251.8 KB',
        after: '497.3 KB',
        change: 'أكبر بنسبة 97%',
        changeTone: 'warning',
      },
      {
        sample: 'رسم تجاري',
        dimensions: '1200 × 630',
        quality: '90',
        before: '47.7 KB',
        after: '84.6 KB',
        change: 'أكبر بنسبة 77%',
        changeTone: 'warning',
      },
      {
        sample: 'لقطة شاشة لسطح المكتب',
        dimensions: '716 × 1503',
        quality: '90',
        before: '78.6 KB',
        after: '111.1 KB',
        change: 'أكبر بنسبة 41%',
        changeTone: 'warning',
      },
    ],
    note: 'قيست باستخدام مُرمّز PNG الحالي في المتصفح. تختلف النتائج حسب الصورة والمتصفح؛ تعرض مساحة العمل الحجم الفعلي قبل وبعد.',
    sourceNote:
      'صورة العينة من Unsplash. لقطة الشاشة والرسم التجاري من أصول TinyCompressor.',
  },
};
