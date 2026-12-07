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
  video: 'Video',
  resize: 'Bild',
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'JPG unterstützt keine Transparenz, daher bleiben transparente Bereiche bei der Konvertierung nicht erhalten.',
  'jpg-to-png':
    'PNG ist verlustfrei und erzeugt normalerweise eine größere Datei als das ursprüngliche JPG.',
  'jpg-to-webp':
    'WebP wird von modernen Browsern unterstützt; behalten Sie ein JPG als Fallback für ältere Browser.',
  'png-to-webp':
    'WebP kann Transparenz beibehalten und erzeugt oft eine kleinere Datei als PNG.',
  'webp-to-jpg':
    'JPG unterstützt keine Transparenz; prüfen Sie die Vorschau vor dem Herunterladen.',
  'webp-to-png':
    'PNG ist verlustfrei und kann eine größere Datei erzeugen als das ursprüngliche WebP.',
  'jpg-to-avif':
    'Die AVIF-Ausgabe hängt von der Kodierungsunterstützung des Browsers ab; prüfen Sie das Ergebnis vor der Veröffentlichung.',
  'png-to-avif':
    'Die AVIF-Ausgabe hängt von der Kodierungsunterstützung des Browsers ab; prüfen Sie das Ergebnis vor der Veröffentlichung.',
  'webp-to-avif':
    'Die AVIF-Ausgabe hängt von der Kodierungsunterstützung des Browsers ab; prüfen Sie das Ergebnis vor der Veröffentlichung.',
  'heic-to-jpg':
    'HEIC wird lokal in ein verlustfreies Zwischenformat dekodiert und dann als JPG kodiert. Die Metadaten des ursprünglichen HEIC werden nicht in das JPG übernommen.',
};

function label(value: string | undefined): string {
  if (!value) {
    return 'Datei';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

/**
 * German version of the shared how-to copy. The steps mirror the English
 * implementation and are reused verbatim in HowTo JSON-LD.
 */
export function getToolHowToDe({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'Lokale HEIC-Dekodierung ohne Upload',
      description:
        'iPhone-HEIC/HEIF-Fotos lokal im Browser dekodieren und als JPG speichern.',
      steps: [
        {
          name: 'HEIC/HEIF-Dateien hinzufügen',
          text: 'Ziehen Sie eine oder mehrere HEIC/HEIF-Fotos vom iPhone oder iPad in den Arbeitsbereich. Die Dateien bleiben auf Ihrem Gerät.',
        },
        {
          name: 'JPG-Qualität wählen',
          text: 'Die erste Konvertierung lädt den lokalen HEIC-Decoder. Wählen Sie die JPG-Qualität; höhere Qualität behält mehr Details, erzeugt aber eine größere Datei.',
        },
        {
          name: 'Konvertieren und herunterladen',
          text: 'Starten Sie den Stapel, vergleichen Sie Original- und Ausgabegröße und laden Sie die JPG-Dateien herunter.',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      'Prüfen Sie die Vorschau vor dem Herunterladen der konvertierten Datei.';

    return {
      title: `So konvertieren Sie ${source} zu ${target}`,
      description:
        'Der Konverter kodiert das Bild in Ihrem Browser neu. Fügen Sie eine Datei hinzu, starten Sie die Konvertierung und laden Sie das Ergebnis herunter.',
      steps: [
        {
          name: `${source}-Datei hinzufügen`,
          text: `Legen Sie Ihr ${source}-Bild im Arbeitsbereich ab. Die Dateien bleiben auf Ihrem Gerät.`,
        },
        {
          name: 'Konvertierung starten',
          text: `Der Konverter kodiert das Bild als ${target} neu. ${note}`,
        },
        {
          name: 'Ergebnis herunterladen',
          text: 'Vergleichen Sie die Vorschau und laden Sie die konvertierte Datei herunter, wenn sie passt.',
        },
      ],
    };
  }

  if (format === 'remove-pdf-metadata') {
    return {
      title: 'PDF-Metadaten entfernen',
      description:
        'Schreiben Sie die PDF ohne Dokumentinformationsverzeichnis und ohne XMP-Metadaten neu. Die Datei bleibt in Ihrem Browser.',
      steps: [
        {
          name: 'PDF hinzufügen',
          text: 'Legen Sie eine PDF bis 100 MB im Arbeitsbereich ab. Die Datei wird lokal geöffnet und nie hochgeladen.',
        },
        {
          name: 'Gefundene Eigenschaften prüfen',
          text: 'Prüfen Sie Titel, Autor, Thema, Schlüsselwörter, Ersteller, Hersteller und Datumsangaben aus dem Dokumentinformationsverzeichnis.',
        },
        {
          name: 'Entfernen und herunterladen',
          text: 'Starten Sie das Entfernen, prüfen Sie die tatsächliche Ausgabegröße und laden Sie die neu geschriebene PDF herunter. Der sichtbare Inhalt bleibt unverändert.',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'So skalieren Sie ein Bild',
      description:
        'Legen Sie die gewünschte längste Kante fest und behalten Sie das ursprüngliche Seitenverhältnis bei. Die Skalierung läuft in Ihrem Browser.',
      steps: [
        {
          name: 'Bild hinzufügen',
          text: 'Legen Sie eine JPG-, PNG-, WebP-, AVIF-, GIF- oder BMP-Datei im Arbeitsbereich ab.',
        },
        {
          name: 'Längste Kante festlegen',
          text: 'Geben Sie die maximale Abmessung in Pixeln ein. Das Tool skaliert die längste Kante und behält das Seitenverhältnis bei.',
        },
        {
          name: 'Ergebnis herunterladen',
          text: 'Starten Sie die Verarbeitung, vergleichen Sie die Ausgabeabmessungen und laden Sie das skalierte Bild herunter.',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'So komprimieren Sie ein PDF',
      description:
        'PDF komprimieren durch Neuspeichern der Objektströme und Entfernen der Dokumentmetadaten. Eingebettete Bilder werden nicht neu komprimiert.',
      steps: [
        {
          name: 'PDF hinzufügen',
          text: 'Legen Sie ein PDF bis 100 MB im Arbeitsbereich ab. Die Datei wird in Ihrem Browser verarbeitet.',
        },
        {
          name: 'Komprimierung starten',
          text: 'Das PDF wird ohne Metadaten neu erstellt. Es werden kein OCR, keine Textextraktion und keine Neukodierung von Bildern durchgeführt.',
        },
        {
          name: 'Ergebnis herunterladen',
          text: 'Prüfen Sie die Ausgabegröße. Das Original bleibt erhalten, wenn die neu erstellte Datei nicht kleiner ist.',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'So komprimieren Sie ein Video',
      description:
        'Das Video-Tool kodiert im Browser neu. Die Ergebnisse hängen vom Eingabecodec, der Dauer und der Geräteleistung ab.',
      steps: [
        {
          name: 'Video hinzufügen',
          text: 'Legen Sie eine MP4- oder WebM-Datei im Arbeitsbereich ab. Andere Container funktionieren nur, wenn Ihr Browser sie dekodieren kann.',
        },
        {
          name: 'Einstellungen wählen',
          text: 'Der Standardmodus verwendet den Browser-Encoder. Der erweiterte FFmpeg-Modus lädt eine Laufzeitumgebung (etwa 31 MB bei der ersten Verwendung).',
        },
        {
          name: 'Starten und herunterladen',
          text: 'Starten Sie die Verarbeitung und prüfen Sie die tatsächliche Ausgabegröße. Bereits komprimierte Videos können eine größere Datei erzeugen; behalten Sie in diesem Fall das Original.',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'Die PNG-Komprimierung ist verlustfrei; der Qualitätsregler gilt nicht.'
      : experimental
        ? `${formatLabel}: Die Komprimierung verwendet den Qualitätsregler nicht. Legen Sie eine maximale Abmessung fest, wenn Sie eine kleinere Datei benötigen, und prüfen Sie die Ausgabe vor der Veröffentlichung.`
        : 'Wählen Sie eine Qualitätsstufe. Niedrigere Werte verkleinern stärker, entfernen aber Details.';

  return {
    title: experimental
      ? `So verwenden Sie den ${formatLabel}-Kompressor`
      : `So komprimieren Sie ein ${formatLabel}-Bild`,
    description: experimental
      ? `Die ${formatLabel}-Komprimierung ist experimentell. Die Konvertierung in ein modernes Format ist in der Regel der sicherere Weg.`
      : 'Fügen Sie ein oder mehrere Bilder hinzu, passen Sie Qualität oder Abmessungen an und starten Sie dann die Charge und laden Sie die Ergebnisse herunter.',
    steps: [
      {
        name: `${formatLabel}-Datei hinzufügen`,
        text: `Legen Sie ein oder mehrere ${formatLabel}-Bilder im Arbeitsbereich ab. Die Dateien bleiben in Ihrem Browser.`,
      },
      {
        name:
          format === 'png' || experimental
            ? 'Abmessungen festlegen'
            : 'Qualität oder Abmessungen anpassen',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} Verwenden Sie die Einstellungen pro Datei, wenn eine Charge eine andere Behandlung benötigt.`,
      },
      {
        name: 'Starten und herunterladen',
        text: 'Klicken Sie auf Verarbeitung starten, prüfen Sie die tatsächliche Vorher/Nachher-Größe und laden Sie das Ergebnis herunter.',
      },
    ],
  };
}
