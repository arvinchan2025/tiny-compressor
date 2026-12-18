import type { HomeContent } from './homeContent';

/**
 * German homepage copy. Mirrors the English structure so every section,
 * ordered list and card shape stays in sync across locales.
 */
export const HOME_DE: HomeContent = {
  seo: {
    title: 'Bild komprimieren online kostenlos | TinyCompressor',
    description:
      'Bild komprimieren im Browser: JPG, PNG, WebP oder AVIF ablegen, Qualität einstellen und ohne Upload und Anmeldung herunterladen.',
  },
  structuredData: {
    features: [
      'Verarbeitung lokal im Browser',
      'Kein Datei-Upload',
      'JPG-, PNG-, WebP- und AVIF-Komprimierung',
      'Qualitätskontrolle und Vorher/Nachher-Größenvergleich',
      'Stapelverarbeitung, Formatkonvertierung und Bildskalierung',
    ],
  },
  hero: {
    eyebrow: 'Kostenloser Online-Bildkompressor',
    title: 'Bild komprimieren',
    subtitle:
      'Bild komprimieren im Browser: Legen Sie ein JPG, PNG, WebP oder AVIF ab, stellen Sie die Qualität ein und laden Sie das Ergebnis herunter – ohne Upload auf einen Server.',
    trust: [
      { label: 'Kein Upload' },
      { label: 'Keine Anmeldung' },
      { label: 'Kein Wasserzeichen' },
    ],
    browseLabel:
      'Alle {count} Tools + {experimental} experimentell entdecken',
    imageAlt: 'Testbild für den TinyCompressor-Schnellkompressor',
  },
  quick: {
    quickLabel: 'Schnell komprimieren',
    localLabel: 'Lokal',
    dropTitle: 'Bild hier ablegen',
    dropHint: 'oder Dateien durchsuchen',
    browse: 'Dateien durchsuchen',
    formatsHint: 'JPG, PNG, WebP, AVIF',
    gifBmpHint: 'GIF/BMP?',
    fullTool: 'Vollständigen Kompressor öffnen',
    quality: 'Qualität',
    smaller: 'Kleiner',
    sharper: 'Schärfer',
    lossless: 'Verlustfreie Optimierung',
    losslessValue: 'Verlustfrei',
    compress: 'Bild komprimieren',
    processing: 'Wird lokal komprimiert…',
    output: 'Ergebnis',
    download: 'Herunterladen',
    downloadOriginal: 'Original herunterladen',
    another: 'Weiteres Bild komprimieren',
    advanced: 'Erweiterte Einstellungen',
    original: 'Original',
    savedLabel: 'Gespart',
    largerLabel: 'Größer um',
    percentSmaller: '{percent} % kleiner',
    percentLarger: '{percent} % größer',
    keepOriginal: 'Kein kleineres Ergebnis — Original behalten.',
    localNote: 'Dateien bleiben auf Ihrem Gerät.',
    batchOpening: 'Vollständiger Kompressor wird geöffnet…',
    errorUnsupported:
      'Nicht unterstütztes Format. Wählen Sie JPG, PNG, WebP oder AVIF für eine schnelle Komprimierung.',
    errorMixed:
      'Bitte wählen Sie Bilder im selben Format. Komprimieren Sie verschiedene Formate in getrennten Chargen.',
    errorFailed: 'Das Bild konnte nicht verarbeitet werden. Versuchen Sie eine andere Datei.',
    errorOpening: 'Der vollständige Kompressor konnte nicht geöffnet werden. Versuchen Sie es erneut.',
  },
  shelf: {
    eyebrow: 'Tools',
    title: 'Ein Regal. Alle Formate.',
    allLabel: 'Alle {count} Tools + {experimental} experimentell',
    compressLabel: 'Komprimieren',
    convertLabel: 'Konvertieren',
    experimentalLabel: 'Experimentell',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: 'Fotos, E-Mail, die sichere Wahl.',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: 'Screenshots, Logos, Transparenz.',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: 'Moderne Web-Bilder, kleiner als JPG.',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: 'Kompression der nächsten Generation, neuere Unterstützung.',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: 'Einfache Animationen; Kompression ist experimentell.',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: 'Alte Bitmaps; zu PNG oder WebP konvertieren.',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: 'Konvertieren', meta: '10 Paare', href: '/converter' },
      { label: 'Skalieren', meta: 'Längste Kante', href: '/compressor/resize' },
      { label: 'PDF', meta: 'Größe reduzieren', href: '/compressor/compress-pdf' },
      { label: 'Video', meta: 'MP4 & WebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: 'Anleitung',
    title: 'Häufige Aufgaben, beantwortet.',
    subtitle: 'Kurze, schrittweise Antworten auf häufige Bildaufgaben.',
    browseLabel: 'Alle Tools durchsuchen',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / Komprimieren',
        format: 'JPG',
        question: 'Wie komprimiere ich ein JPEG für das Web?',
        answer:
          'Verwenden Sie den JPEG-Kompressor, stellen Sie die Qualität auf etwa 75–85, vergleichen Sie die Vorschau und laden Sie herunter. Niedrigere Werte verkleinern stärker, entfernen aber Details.',
        steps: ['Hochladen', 'Qualität einstellen', 'Herunterladen'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'JPEG-Kompressor öffnen',
      },
      {
        id: 'png-lossless',
        tag: '02 / Komprimieren',
        format: 'PNG',
        question: 'Wie reduziere ich ein PNG ohne Transparenzverlust?',
        answer:
          'Die PNG-Komprimierung ist verlustfrei, daher gilt der Qualitätsregler nicht. Kodieren Sie das PNG neu oder konvertieren Sie zu WebP, wenn Sie eine kleinere Datei benötigen.',
        steps: ['Hochladen', 'Optimieren', 'Herunterladen'],
        href: '/compressor/compress-png',
        linkLabel: 'PNG-Kompressor öffnen',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / Konvertieren',
        format: 'PNG → JPG',
        question: 'Wie konvertiere ich PNG zu JPG?',
        answer:
          'Verwenden Sie den PNG-zu-JPG-Konverter für Fotos oder kleinere Dateien. JPG unterstützt keine Transparenz; prüfen Sie die Vorschau vor dem Herunterladen.',
        steps: ['Hochladen', 'Konvertieren', 'Herunterladen'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPG öffnen',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / Konvertieren',
        format: 'JPG → WebP',
        question: 'Wie konvertiere ich JPG zu WebP?',
        answer:
          'Verwenden Sie den JPG-zu-WebP-Konverter für kleinere Web-Bilder. WebP wird von modernen Browsern unterstützt; behalten Sie ein JPG als Fallback für ältere Browser.',
        steps: ['Hochladen', 'Konvertieren', 'Herunterladen'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'JPG → WebP öffnen',
      },
      {
        id: 'resize-web',
        tag: '05 / Skalieren',
        format: 'JPG · PNG · WebP',
        question: 'Wie skaliere ich ein Bild für eine Website?',
        answer:
          'Stellen Sie die längste Kante auf die Größe ein, die Ihr Layout benötigt; das Tool behält das Seitenverhältnis bei.',
        steps: ['Hochladen', 'Max. Größe einstellen', 'Herunterladen'],
        href: '/compressor/resize',
        linkLabel: 'Bild-Resizer öffnen',
      },
      {
        id: 'batch',
        tag: '06 / Stapel',
        format: 'Mehrere Dateien',
        question: 'Wie komprimiere ich mehrere Bilder gleichzeitig?',
        answer:
          'Öffnen Sie den vollständigen Kompressor, fügen Sie Dateien einer Charge hinzu, stellen Sie die globale Qualität ein, überschreiben Sie einzelne Dateien bei Bedarf und starten Sie einen Lauf.',
        steps: ['Dateien hinzufügen', 'Qualität einstellen', 'Starten'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Stapelkompressor öffnen',
      },
    ],
  },
  proof: {
    eyebrow: 'Im Tool',
    title: 'Das ist das echte Tool.',
    subtitle:
      'Stapelwarteschlange, Qualität pro Datei und Vorher/Nachher-Vorschau — aufgenommen im echten Arbeitsbereich.',
    caption: 'marketing-landscape.jpg · 612,0 KB → 72,7 KB · 88 % kleiner',
    callouts: [
      {
        title: 'Stapelwarteschlange',
        description:
          'Fügen Sie mehrere Bilder hinzu und starten Sie einen Lauf. Die Warteschlange hält jede Charge getrennt.',
      },
      {
        title: 'Qualität pro Datei',
        description:
          'Verwenden Sie eine globale Qualität und überschreiben Sie anschließend jede Datei, die eine andere Behandlung benötigt.',
      },
      {
        title: 'Vorher/Nachher-Vorschau',
        description:
          'Vergleichen Sie die echte Ausgabe, prüfen Sie die gesparten Bytes und laden Sie erst herunter, wenn alles passt.',
      },
    ],
    linkLabel: 'Vollständigen Kompressor öffnen',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: 'Mobiler TinyCompressor-Arbeitsbereich mit abgeschlossener JPEG-Komprimierung',
    },
  },
  faq: {
    eyebrow: 'Häufige Fragen',
    title: 'Fragen, beantwortet.',
    subtitle:
      'Komprimierung, Datenschutz und Formatdetails — ohne Kleingedrucktes.',
    items: [
      {
        question: 'Ist TinyCompressor wirklich kostenlos?',
        answer: 'Ja. Es gibt kein Konto, kein Abo und kein Wasserzeichen.',
      },
      {
        question: 'Werden meine Dateien hochgeladen?',
        answer:
          'Die Bild-Tools laufen in Ihrem Browser, daher bleiben Ihre Bilder auf Ihrem Gerät. Für Komprimierung, Konvertierung und Skalierung ist kein Upload erforderlich.',
      },
      {
        question: 'Welche Bildformate kann ich komprimieren?',
        answer:
          'JPG, PNG, WebP und AVIF sind die verifizierten Komprimierungsformate. GIF und BMP sind in den vollständigen Tools verfügbar, aber als experimentell markiert; für diese Formate ist die Konvertierung der sicherere Weg.',
      },
      {
        question: 'Kann ich mehr als ein Bild verarbeiten?',
        answer:
          'Ja. Öffnen Sie den vollständigen Kompressor, um die Stapelwarteschlange, globale Qualitätseinstellungen und Überschreibungen pro Datei zu nutzen.',
      },
      {
        question: 'Wie wähle ich die richtige Qualität?',
        answer:
          'JPEG, WebP und AVIF verwenden den Qualitätsregler. PNG wird verlustfrei optimiert, daher gilt derselbe Regler dort nicht.',
      },
      {
        question: 'Was passiert, wenn das Ergebnis größer ist?',
        answer:
          'Sie sehen immer die echte Vorher/Nachher-Größe vor dem Herunterladen. Wenn die Ausgabe nicht kleiner ist, behalten Sie das Original.',
      },
    ],
  },
  cta: {
    title: 'Machen Sie das nächste Bild kleiner.',
    subtitle: 'Kostenlos, lokal im Browser und ohne Anmeldung.',
    primary: 'Bild komprimieren',
    secondary: 'Alle Tools durchsuchen',
  },
};
