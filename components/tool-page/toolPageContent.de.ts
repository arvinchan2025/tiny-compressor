import { PDF_FACTS } from '@/lib/pdf-processing/pdf-facts';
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
  video: 'Video',
  resize: 'Bild',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : 'Datei';
}

/**
 * German version of the factual "At a glance" rows. Keep values aligned with
 * the English implementation: these statements describe real tool behavior.
 */
export function getToolSpecsDe(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    'Aktuelles Verhalten aus der Tool-Implementierung. Die Ergebnisse hängen von der Eingabedatei und den gewählten Einstellungen ab.';

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const isLossyTarget =
      targetFormat === 'jpg' ||
      targetFormat === 'jpeg' ||
      targetFormat === 'webp';
    const heicSource = format === 'heic';
    const isExperimental = targetFormat === 'avif';
    const transparency =
      target === 'JPG'
        ? 'Nicht erhalten — JPG hat keinen Alpha-Kanal'
        : `${target} kann Transparenz beibehalten; vorhandenes Alpha bleibt erhalten`;

    return {
      title: `Spezifikationen der Konvertierung von ${source} zu ${target}`,
      subtitle,
      rows: [
        { label: 'Quelle', value: source, strong: true },
        { label: 'Ziel', value: target, strong: true },
        {
          label: 'Qualität',
          value: isLossyTarget
            ? '1–100; Standard 80 für verlustbehaftete Ausgabe'
            : 'Verlustfreie Ausgabe; Qualität steuert den Encoder nicht',
        },
        { label: 'Transparenz', value: transparency },
        {
          label: 'Metadaten',
          value: heicSource
            ? 'Werden vom HEIC-Decoder nicht übernommen'
            : 'Behalten oder entfernen',
        },
        {
          label: 'Verarbeitung',
          value: 'Lokal im Browser; kein Datei-Upload',
        },
        {
          label: 'Stapel',
          value: isLossyTarget
            ? 'Mehrere Dateien mit globalen und dateispezifischen Einstellungen'
            : 'Mehrere Dateien mit globalen Einstellungen',
        },
        ...(heicSource
          ? [
              {
                label: 'HEIC-Dekodierung',
                value:
                  'Lokaler libheif-Decoder (WebAssembly); die HEIC-Datei bleibt auf Ihrem Gerät',
              },
            ]
          : []),
        ...(isExperimental
          ? [
              {
                label: 'Status',
                value:
                  'Experimentell / nicht verifiziert — Ausgabe hängt vom AVIF-Encoder des Browsers ab',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Spezifikationen des Bild-Resizers',
      subtitle,
      rows: [
        { label: 'Eingabe', value: 'JPG, PNG, WebP, AVIF, GIF, BMP' },
        { label: 'Ausgabe', value: 'Gleiches Format wie Eingabe' },
        {
          label: 'Max. Abmessung',
          value: 'Längste Kante in Pixeln',
          strong: true,
        },
        { label: 'Seitenverhältnis', value: 'Beibehalten' },
        {
          label: 'Verarbeitung',
          value: 'Lokal im Browser; kein Datei-Upload',
        },
        {
          label: 'Stapel',
          value: 'Mehrere Dateien mit globalen und dateispezifischen Einstellungen',
        },
        { label: 'Qualität', value: 'Formatabhängig; Ausgabe prüfen' },
      ],
    };
  }

  if (format === 'remove-pdf-metadata') {
    return {
      title: 'Spezifikationen des PDF-Metadaten-Entferners',
      subtitle,
      rows: [
        { label: 'Eingabe', value: 'PDF', strong: true },
        { label: 'Ausgabe', value: 'Neu geschriebene PDF', strong: true },
        { label: 'Dateigröße', value: '100 MB' },
        {
          label: 'Verarbeitung',
          value: 'Lokal im Browser; kein Datei-Upload',
        },
        {
          label: 'Bereinigte Felder',
          value:
            'Titel, Autor, Thema, Schlüsselwörter, Ersteller, Hersteller, CreationDate, ModDate',
        },
        {
          label: 'XMP',
          value:
            'Wird aus Katalog, Seiten und anderen Objekten entfernt, die darauf verweisen',
        },
        {
          label: 'Sichtbarer Inhalt',
          value:
            'Unverändert: Text, Bilder, Links, Anmerkungen und Formularfelder bleiben erhalten',
        },
        {
          label: 'Digitale Signaturen',
          value:
            'Vorhandene Signaturen werden nach dem Neuschreiben der Datei ungültig',
        },
        {
          label: 'Verschlüsselte PDFs',
          value: 'Nicht unterstützt; entfernen Sie zuerst das Passwort',
        },
        {
          label: 'Ausgabegröße',
          value:
            'Kann kleiner oder größer sein; die tatsächliche Größe wird nach der Verarbeitung angezeigt',
        },
        {
          label: 'PDF/A',
          value:
            'XMP ist für PDF/A erforderlich; eine bereinigte Datei kann die Validierung verlieren',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'Spezifikationen des PDF-Kompressors',
      subtitle,
      rows: [
        { label: 'Eingabe', value: 'PDF', strong: true },
        { label: 'Ausgabe', value: 'PDF', strong: true },
        {
          label: 'Dateigröße',
          value: `${PDF_FACTS.maxFileSizeMb} MB`,
        },
        {
          label: 'Verarbeitung',
          value: 'Lokal im Browser; kein Datei-Upload',
        },
        {
          label: 'OCR',
          value: PDF_FACTS.supportsOcr ? 'Unterstützt' : 'Nicht unterstützt',
        },
        { label: 'Metadaten', value: 'Werden bei der Komprimierung entfernt' },
        {
          label: 'Bild-Neukomprimierung',
          value: PDF_FACTS.recompressesEmbeddedImages
            ? 'Durchgeführt — eingebettete Bilder werden neu kodiert'
            : 'Nicht durchgeführt — eingebettete Bilder behalten ihre ursprüngliche Kodierung',
        },
        {
          label: 'Ausgabegröße',
          value: PDF_FACTS.outputMayBeUnchangedOrLarger
            ? 'Kann unverändert bleiben oder größer werden; das Original bleibt erhalten, wenn die neu erstellte Datei nicht kleiner ist'
            : 'Immer kleiner als das Original',
        },
        {
          label: 'Nicht gedacht für',
          value: 'Textextraktion, OCR oder Bearbeitung des Dokumentinhalts',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Spezifikationen des Video-Kompressors',
      subtitle,
      rows: [
        {
          label: 'Eingabe',
          value: 'MP4 / WebM, wenn der Browser den Codec dekodieren kann',
        },
        {
          label: 'Ausgabe',
          value:
            'WebM über den Standard-Browser-Encoder; FFmpeg-Modus hängt von den gewählten Einstellungen ab',
        },
        { label: 'Dateigröße', value: '500 MB' },
        {
          label: 'Engine',
          value:
            'Standard: MediaRecorder des Browsers. Erweitert: FFmpeg.wasm (etwa 31 MB bei der ersten Verwendung)',
        },
        {
          label: 'Verarbeitung',
          value:
            'Lokal im Browser; der erweiterte FFmpeg-Modus lädt seine Laufzeitumgebung von einem CDN',
        },
        {
          label: 'Ausgabegröße',
          value:
            'Kann bei bereits komprimierten Eingaben größer werden; falls nötig, das Original behalten',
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
      ? 'Nicht verwendet — PNG wird verlustfrei optimiert'
      : format === 'gif'
        ? 'Nicht verwendet — der aktuelle GIF-Encoder verarbeitet ein Einzelbild'
        : format === 'bmp'
          ? 'Nicht verwendet — BMP-Ausgabe ist verlustfrei'
          : '1–100; Standard 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'Von JPEG nicht unterstützt'
      : format === 'gif'
        ? 'Monochrome GIF-Transparenz; kodierte Ausgabe prüfen'
        : format === 'bmp'
          ? 'Vom BMP-Encoder nicht beibehalten'
          : 'Vom Format unterstützt; Ausgabe prüfen';

  return {
    title: `Spezifikationen des ${formatLabel}-Kompressors`,
    subtitle,
    rows: [
      { label: 'Eingabe', value: formatLabel, strong: true },
      {
        label: 'Ausgabe',
        value:
          format === 'gif'
            ? 'GIF nur, wenn der Browser image/gif zurückgibt; Ausgabe prüfen'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: 'Qualität', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: 'Animation',
              value: 'Nicht beibehalten — es wird ein Einzelbild verarbeitet',
            },
          ]
        : []),
      {
        label: 'Max. Abmessung',
        value: 'Optional; die längste Kante wird proportional reduziert',
      },
      {
        label: 'Metadaten',
        value: experimental
          ? 'Von diesem Encoder nicht beibehalten'
          : 'Behalten oder entfernen',
      },
      {
        label: 'Verarbeitung',
        value: 'Lokal im Browser; kein Datei-Upload',
      },
      {
        label: 'Stapel',
        value: qualityUsed
          ? 'Mehrere Dateien mit globalen und dateispezifischen Einstellungen'
          : 'Mehrere Dateien mit globalen Einstellungen',
      },
      { label: 'Transparenz', value: transparencyValue },
      {
        label: 'HEIC-Eingabe',
        value: 'Von der aktuellen Browser-Pipeline nicht unterstützt',
      },
      ...(format === 'avif'
        ? [
            {
              label: 'Browser-Unterstützung',
              value: 'AVIF-Kodierung hängt vom Browser ab',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: 'Status',
              value: 'Experimentell; Ausgabe vor der Veröffentlichung prüfen',
            },
          ]
        : []),
    ],
  };
}
