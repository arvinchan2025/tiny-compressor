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
  video: 'vidéo',
  resize: 'image',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : 'fichier';
}

/**
 * French version of the factual "At a glance" rows. Keep values aligned with
 * the English implementation: these statements describe real tool behavior.
 */
export function getToolSpecsFr(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    'Comportement actuel issu de l’implémentation de l’outil. Les résultats dépendent du fichier d’entrée et des réglages choisis.';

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
        ? 'Non conservée — le JPG n’a pas de canal alpha'
        : `${target} peut conserver la transparence ; l’alpha source est conservé lorsqu’il est présent`;

    return {
      title: `Spécifications de la conversion ${source} vers ${target}`,
      subtitle,
      rows: [
        { label: 'Source', value: source, strong: true },
        { label: 'Cible', value: target, strong: true },
        {
          label: 'Qualité',
          value: isLossyTarget
            ? '1–100 ; valeur par défaut 80, utilisée pour la sortie avec pertes'
            : 'Sortie sans perte ; la qualité ne pilote pas l’encodeur',
        },
        { label: 'Transparence', value: transparency },
        { label: 'Métadonnées', value: 'Conserver ou supprimer' },
        {
          label: 'Traitement',
          value: 'Local dans le navigateur ; aucun envoi de fichier',
        },
        {
          label: 'Lot',
          value: isLossyTarget
            ? 'Plusieurs fichiers avec réglages globaux et par fichier'
            : 'Plusieurs fichiers avec réglages globaux',
        },
        ...(isExperimental
          ? [
              {
                label: 'Statut',
                value:
                  format === 'heic'
                    ? 'Expérimental / non vérifié — le décodage HEIC n’est pas disponible'
                    : 'Expérimental / non vérifié — la sortie dépend de l’encodage AVIF du navigateur',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Spécifications du redimensionneur d’images',
      subtitle,
      rows: [
        { label: 'Entrée', value: 'JPG, PNG, WebP, AVIF, GIF, BMP' },
        { label: 'Sortie', value: 'Même format que l’entrée' },
        {
          label: 'Dimension max.',
          value: 'Côté le plus long, en pixels',
          strong: true,
        },
        { label: 'Rapport d’aspect', value: 'Conservé' },
        {
          label: 'Traitement',
          value: 'Local dans le navigateur ; aucun envoi de fichier',
        },
        {
          label: 'Lot',
          value: 'Plusieurs fichiers avec réglages globaux et par fichier',
        },
        { label: 'Qualité', value: 'Dépend du format ; vérifiez la sortie' },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'Spécifications du compresseur PDF',
      subtitle,
      rows: [
        { label: 'Entrée', value: 'PDF', strong: true },
        { label: 'Sortie', value: 'PDF', strong: true },
        { label: 'Limite de fichier', value: '100 Mo' },
        {
          label: 'Traitement',
          value: 'Local dans le navigateur ; aucun envoi de fichier',
        },
        { label: 'OCR', value: 'Non pris en charge' },
        { label: 'Métadonnées', value: 'Supprimées pendant la compression' },
        {
          label: 'Recompression des images',
          value:
            'Non effectuée — les images intégrées conservent leur encodage d’origine',
        },
        {
          label: 'Taille de sortie',
          value:
            'Peut rester inchangée ou augmenter ; l’original est conservé lorsque le fichier reconstruit n’est pas plus léger',
        },
        {
          label: 'Non destiné à',
          value:
            'L’extraction de texte, l’OCR ou l’édition du contenu du document',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Spécifications du compresseur vidéo',
      subtitle,
      rows: [
        {
          label: 'Entrée',
          value: 'MP4 / WebM lorsque le navigateur peut décoder le codec',
        },
        {
          label: 'Sortie',
          value:
            'WebM via l’encodeur par défaut du navigateur ; le mode FFmpeg dépend des réglages choisis',
        },
        { label: 'Limite de fichier', value: '500 Mo' },
        {
          label: 'Moteur',
          value:
            'Par défaut : MediaRecorder du navigateur. Avancé : FFmpeg.wasm (environ 31 Mo au premier usage)',
        },
        {
          label: 'Traitement',
          value:
            'Local dans le navigateur ; le mode FFmpeg avancé charge son runtime depuis un CDN',
        },
        {
          label: 'Taille de sortie',
          value:
            'Peut augmenter pour des entrées déjà compressées ; conservez l’original si nécessaire',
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
      ? 'Non utilisée — le PNG est optimisé sans perte'
      : format === 'gif'
        ? 'Non utilisée — l’encodeur GIF actuel traite une seule image'
        : format === 'bmp'
          ? 'Non utilisée — la sortie BMP est sans perte'
          : '1–100 ; valeur par défaut 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'Non prise en charge par le JPEG'
      : format === 'gif'
        ? 'Transparence GIF monochrome ; vérifiez la sortie encodée'
        : format === 'bmp'
          ? 'Non conservée par l’encodeur BMP'
          : 'Prise en charge par le format ; vérifiez la sortie';

  return {
    title: `Spécifications du compresseur ${formatLabel}`,
    subtitle,
    rows: [
      { label: 'Entrée', value: formatLabel, strong: true },
      {
        label: 'Sortie',
        value:
          format === 'gif'
            ? 'GIF uniquement lorsque le navigateur renvoie image/gif ; vérifiez la sortie'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: 'Qualité', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: 'Animation',
              value: 'Non conservée — une seule image est traitée',
            },
          ]
        : []),
      {
        label: 'Dimension max.',
        value: 'Facultative ; le côté le plus long est réduit proportionnellement',
      },
      {
        label: 'Métadonnées',
        value: experimental
          ? 'Non conservées par cet encodeur'
          : 'Conserver ou supprimer',
      },
      {
        label: 'Traitement',
        value: 'Local dans le navigateur ; aucun envoi de fichier',
      },
      {
        label: 'Lot',
        value: qualityUsed
          ? 'Plusieurs fichiers avec réglages globaux et par fichier'
          : 'Plusieurs fichiers avec réglages globaux',
      },
      { label: 'Transparence', value: transparencyValue },
      {
        label: 'Entrée HEIC',
        value: 'Non prise en charge par le pipeline actuel du navigateur',
      },
      ...(format === 'avif'
        ? [
            {
              label: 'Support navigateur',
              value: 'L’encodage AVIF dépend du navigateur',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: 'Statut',
              value: 'Expérimental ; vérifiez la sortie avant publication',
            },
          ]
        : []),
    ],
  };
}
