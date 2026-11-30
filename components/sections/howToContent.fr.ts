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
  video: 'vidéo',
  resize: 'image',
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'Le JPG ne prend pas en charge la transparence : les zones transparentes ne seront donc pas conservées lors de la conversion.',
  'jpg-to-png':
    'Le PNG est sans perte et produit généralement un fichier plus lourd que le JPG d’origine.',
  'jpg-to-webp':
    'WebP est pris en charge par les navigateurs modernes ; conservez un JPG de secours si vous devez prendre en charge d’anciens navigateurs.',
  'png-to-webp':
    'WebP peut conserver la transparence et produit souvent un fichier plus léger que le PNG.',
  'webp-to-jpg':
    'Le JPG ne prend pas en charge la transparence ; vérifiez l’aperçu avant de télécharger.',
  'webp-to-png':
    'Le PNG est sans perte et peut produire un fichier plus lourd que le WebP d’origine.',
  'jpg-to-avif':
    'La sortie AVIF dépend de la prise en charge de l’encodage par le navigateur ; vérifiez le résultat avant de le publier.',
  'png-to-avif':
    'La sortie AVIF dépend de la prise en charge de l’encodage par le navigateur ; vérifiez le résultat avant de le publier.',
  'webp-to-avif':
    'La sortie AVIF dépend de la prise en charge de l’encodage par le navigateur ; vérifiez le résultat avant de le publier.',
  'heic-to-jpg':
    'Le décodage HEIC n’est pas disponible dans le pipeline actuel du navigateur. Cette route n’est pas vérifiée.',
};

function label(value: string | undefined): string {
  if (!value) {
    return 'fichier';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

/**
 * French version of the shared how-to copy. The steps mirror the English
 * implementation and are reused verbatim in HowTo JSON-LD.
 */
export function getToolHowToFr({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'Disponibilité de la conversion HEIC',
      description:
        'Cette route est expérimentale : le pipeline actuel du navigateur n’intègre pas de décodeur HEIC, la conversion n’est donc pas disponible par défaut.',
      steps: [
        {
          name: 'Vérifier le décodeur',
          text: 'La plupart des navigateurs ne peuvent pas décoder le HEIC/HEIF sans codec système. Cette route n’en intègre pas.',
        },
        {
          name: 'Utiliser un outil compatible',
          text: 'Convertissez le fichier avec iOS/macOS, un outil d’image de bureau ou un convertisseur cloud compatible HEIC.',
        },
        {
          name: 'Utiliser le JPG ici',
          text: 'Une fois le JPG obtenu, utilisez le compresseur JPEG ou les routes de conversion prises en charge.',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      'Vérifiez l’aperçu avant de télécharger le fichier converti.';

    return {
      title: `Comment convertir ${source} en ${target}`,
      description:
        'Le convertisseur réencode l’image dans votre navigateur. Ajoutez un fichier, lancez la conversion et téléchargez le résultat.',
      steps: [
        {
          name: `Ajouter un fichier ${source}`,
          text: `Déposez votre image ${source} dans l’espace de travail. Les fichiers restent sur votre appareil.`,
        },
        {
          name: 'Lancer la conversion',
          text: `Le convertisseur réencode l’image en ${target}. ${note}`,
        },
        {
          name: 'Télécharger le résultat',
          text: 'Comparez l’aperçu et téléchargez le fichier converti lorsqu’il vous convient.',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'Comment redimensionner une image',
      description:
        'Définissez le côté le plus long souhaité et conservez le rapport d’aspect d’origine. Le redimensionnement s’exécute dans votre navigateur.',
      steps: [
        {
          name: 'Ajouter une image',
          text: 'Déposez un fichier JPG, PNG, WebP, AVIF, GIF ou BMP dans l’espace de travail.',
        },
        {
          name: 'Définir le côté le plus long',
          text: 'Saisissez la dimension maximale en pixels. L’outil met à l’échelle le côté le plus long et conserve le rapport d’aspect.',
        },
        {
          name: 'Télécharger le résultat',
          text: 'Lancez le traitement, comparez les dimensions de sortie et téléchargez l’image redimensionnée.',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'Comment compresser un PDF',
      description:
        'Réenregistrez le PDF avec des flux d’objets et supprimez les métadonnées du document. Les images intégrées ne sont pas recompressées.',
      steps: [
        {
          name: 'Ajouter votre PDF',
          text: 'Déposez un PDF jusqu’à 100 Mo dans l’espace de travail. Le fichier est traité dans votre navigateur.',
        },
        {
          name: 'Lancer la compression',
          text: 'Reconstruisez le PDF sans métadonnées. Aucun OCR, aucune extraction de texte et aucun réencodage d’image n’est effectué.',
        },
        {
          name: 'Télécharger le résultat',
          text: 'Vérifiez la taille de sortie. L’original est conservé lorsque le fichier reconstruit n’est pas plus léger.',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'Comment compresser une vidéo',
      description:
        'L’outil vidéo réencode dans le navigateur. Les résultats dépendent du codec d’entrée, de la durée et des performances de l’appareil.',
      steps: [
        {
          name: 'Ajouter votre vidéo',
          text: 'Déposez un fichier MP4 ou WebM dans l’espace de travail. Les autres conteneurs ne fonctionnent que si votre navigateur peut les décoder.',
        },
        {
          name: 'Choisir les réglages',
          text: 'Le mode par défaut utilise l’encodeur du navigateur. Le mode FFmpeg avancé charge un runtime (environ 31 Mo au premier usage).',
        },
        {
          name: 'Lancer et télécharger',
          text: 'Lancez le traitement et vérifiez la taille réelle de sortie. Certaines vidéos déjà compressées peuvent produire un fichier plus lourd ; conservez l’original dans ce cas.',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'La compression PNG est sans perte ; le curseur de qualité ne s’applique pas.'
      : experimental
        ? `${formatLabel} : la compression n’utilise pas le curseur de qualité. Définissez une dimension maximale si vous avez besoin d’un fichier plus léger et vérifiez la sortie avant publication.`
        : 'Choisissez un niveau de qualité. Les valeurs plus basses réduisent davantage la taille mais suppriment des détails.';

  return {
    title: experimental
      ? `Comment utiliser le compresseur ${formatLabel}`
      : `Comment compresser une image ${formatLabel}`,
    description: experimental
      ? `La compression ${formatLabel} est expérimentale. La conversion vers un format moderne est généralement la voie la plus sûre.`
      : 'Ajoutez une ou plusieurs images, réglez la qualité ou les dimensions, puis lancez le lot et téléchargez les résultats.',
    steps: [
      {
        name: `Ajouter votre fichier ${formatLabel}`,
        text: `Déposez une ou plusieurs images ${formatLabel} dans l’espace de travail. Les fichiers restent dans votre navigateur.`,
      },
      {
        name:
          format === 'png' || experimental
            ? 'Définir les dimensions'
            : 'Régler la qualité ou les dimensions',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} Utilisez les réglages par fichier lorsqu’un lot nécessite un traitement différent.`,
      },
      {
        name: 'Lancer et télécharger',
        text: 'Cliquez sur Lancer le traitement, vérifiez la taille réelle avant/après et téléchargez le résultat.',
      },
    ],
  };
}
