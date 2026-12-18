import type { Locale } from '@/lib/i18n';

import {
  HOME_CTA,
  HOME_FAQ,
  HOME_HERO,
  HOME_PROOF,
  HOME_SEO,
  HOME_SHELF,
  HOME_STRUCTURED_DATA,
  HOME_USE_CASES,
  QUICK_COMPRESS_TEXT,
} from './homeV2Content';
import { HOME_AR } from './homeContent.ar';
import { HOME_DE } from './homeContent.de';
import { HOME_ES } from './homeContent.es';
import { HOME_JA } from './homeContent.ja';
import { HOME_KO } from './homeContent.ko';
import { HOME_PT } from './homeContent.pt';
import { HOME_RU } from './homeContent.ru';
import { HOME_ZH } from './homeContent.zh';

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { readonly [K in keyof T]: Widen<T[K]> }
        : T;

const HOME_EN_SECTIONS = {
  seo: HOME_SEO,
  hero: HOME_HERO,
  quick: QUICK_COMPRESS_TEXT,
  shelf: HOME_SHELF,
  useCases: HOME_USE_CASES,
  proof: HOME_PROOF,
  faq: HOME_FAQ,
  cta: HOME_CTA,
} as const;

export interface HomeStructuredData {
  readonly features?: readonly string[];
}

export type HomeContent = Widen<typeof HOME_EN_SECTIONS> & {
  readonly structuredData?: HomeStructuredData;
};

const HOME_EN: HomeContent = {
  ...HOME_EN_SECTIONS,
  structuredData: HOME_STRUCTURED_DATA,
};

/**
 * French homepage copy. Kept as structured content instead of flat translation
 * keys because the sections contain ordered lists and repeated card shapes.
 */
const HOME_FR: HomeContent = {
  seo: {
    title: 'Compresseur d’images en ligne gratuit | TinyCompressor',
    description:
      'Compressez vos images JPG, PNG, WebP et AVIF directement dans votre navigateur. Réglez la qualité, comparez le résultat et téléchargez — sans envoi ni inscription.',
  },
  hero: {
    eyebrow: 'Compresseur d’images en ligne gratuit',
    title: 'Des images plus légères, sans envoi.',
    subtitle:
      'Déposez une image JPG, PNG, WebP ou AVIF. Réglez la qualité, comparez le résultat et téléchargez — tout se passe dans votre navigateur.',
    trust: [
      { label: 'Aucun envoi' },
      { label: 'Sans inscription' },
      { label: 'Sans filigrane' },
    ],
    browseLabel: 'Parcourir les {count} outils',
    imageAlt:
      'Image de test utilisée par le compresseur rapide TinyCompressor',
  },
  quick: {
    quickLabel: 'Compression rapide',
    localLabel: 'Local',
    dropTitle: 'Déposez une image ici',
    dropHint: 'ou parcourir les fichiers',
    browse: 'Parcourir les fichiers',
    formatsHint: 'JPG, PNG, WebP, AVIF',
    gifBmpHint: 'GIF/BMP ?',
    fullTool: 'Ouvrir le compresseur complet',
    quality: 'Qualité',
    smaller: 'Plus léger',
    sharper: 'Plus net',
    lossless: 'Optimisation sans perte',
    losslessValue: 'Sans perte',
    compress: 'Compresser l’image',
    processing: 'Compression locale…',
    output: 'Résultat',
    download: 'Télécharger',
    downloadOriginal: 'Télécharger l’original',
    another: 'Compresser une autre image',
    advanced: 'Paramètres avancés',
    original: 'original',
    savedLabel: 'Économie de',
    largerLabel: 'Plus lourd de',
    percentSmaller: '{percent} % plus léger',
    percentLarger: '{percent} % plus lourd',
    keepOriginal: 'Résultat pas plus léger — original conservé.',
    localNote: 'Les fichiers restent sur votre appareil.',
    batchOpening: 'Ouverture du compresseur complet…',
    errorUnsupported:
      'Format non pris en charge. Choisissez JPG, PNG, WebP ou AVIF pour une compression rapide.',
    errorMixed:
      'Veuillez sélectionner des images du même format. Compressez les formats différents en lots séparés.',
    errorFailed: 'Impossible de traiter l’image. Essayez un autre fichier.',
    errorOpening:
      'Impossible d’ouvrir le compresseur complet. Réessayez.',
  },
  shelf: {
    eyebrow: 'Outils',
    title: 'Un seul rayon. Tous les formats.',
    allLabel: 'Les {count} outils',
    compressLabel: 'Compresser',
    convertLabel: 'Convertir',
    experimentalLabel: 'Expérimental',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: 'Photos, e-mail, le choix sûr.',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: 'Captures d’écran, logos, transparence.',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: 'Images web modernes, plus légères que le JPG.',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: 'Compression nouvelle génération, compatibilité plus récente.',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: 'Animations simples ; compression expérimentale.',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: 'Bitmaps anciens ; convertissez en PNG ou WebP.',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: 'Convertir', meta: '10 paires', href: '/converter' },
      {
        label: 'Redimensionner',
        meta: 'Côté le plus long',
        href: '/compressor/resize',
      },
      { label: 'PDF', meta: 'Réduire la taille', href: '/compressor/compress-pdf' },
      { label: 'Vidéo', meta: 'MP4 et WebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: 'Mode d’emploi',
    title: 'Les tâches courantes, expliquées.',
    subtitle:
      'Des réponses courtes, étape par étape, aux tâches d’image courantes.',
    browseLabel: 'Parcourir tous les outils',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / Compresser',
        format: 'JPG',
        question: 'Comment compresser un JPEG pour le web ?',
        answer:
          'Utilisez le compresseur JPEG, réglez la qualité autour de 75–85, comparez l’aperçu et téléchargez. Les valeurs plus basses réduisent davantage la taille mais suppriment des détails.',
        steps: ['Importer', 'Régler la qualité', 'Télécharger'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Ouvrir le compresseur JPEG',
      },
      {
        id: 'png-lossless',
        tag: '02 / Compresser',
        format: 'PNG',
        question: 'Comment réduire un PNG sans perdre la transparence ?',
        answer:
          'La compression PNG est sans perte : le curseur de qualité ne s’applique pas. Réencodez le PNG ou convertissez-le en WebP si vous avez besoin d’un fichier plus léger.',
        steps: ['Importer', 'Optimiser', 'Télécharger'],
        href: '/compressor/compress-png',
        linkLabel: 'Ouvrir le compresseur PNG',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / Convertir',
        format: 'PNG → JPG',
        question: 'Comment convertir un PNG en JPG ?',
        answer:
          'Utilisez le convertisseur PNG vers JPG pour les photos ou les fichiers plus légers. Le JPG ne prend pas en charge la transparence ; vérifiez l’aperçu avant de télécharger.',
        steps: ['Importer', 'Convertir', 'Télécharger'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'Ouvrir PNG → JPG',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / Convertir',
        format: 'JPG → WebP',
        question: 'Comment convertir un JPG en WebP ?',
        answer:
          'Utilisez le convertisseur JPG vers WebP pour des images web plus légères. WebP est pris en charge par les navigateurs modernes ; conservez un JPG de secours si vous devez prendre en charge d’anciens navigateurs.',
        steps: ['Importer', 'Convertir', 'Télécharger'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'Ouvrir JPG → WebP',
      },
      {
        id: 'resize-web',
        tag: '05 / Redimensionner',
        format: 'JPG · PNG · WebP',
        question: 'Comment redimensionner une image pour un site web ?',
        answer:
          'Définissez le côté le plus long selon la taille nécessaire à votre mise en page ; l’outil conserve le rapport d’aspect.',
        steps: ['Importer', 'Définir la taille max.', 'Télécharger'],
        href: '/compressor/resize',
        linkLabel: 'Ouvrir le redimensionneur',
      },
      {
        id: 'batch',
        tag: '06 / Lot',
        format: 'Plusieurs fichiers',
        question: 'Comment compresser plusieurs images à la fois ?',
        answer:
          'Ouvrez le compresseur complet, ajoutez les fichiers à un lot, définissez la qualité globale, ajustez chaque fichier si besoin, puis lancez un seul traitement.',
        steps: ['Ajouter des fichiers', 'Régler la qualité', 'Lancer'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'Ouvrir le compresseur par lot',
      },
    ],
  },
  proof: {
    eyebrow: 'À l’intérieur de l’outil',
    title: 'Voici l’outil réel.',
    subtitle:
      'File de traitement, qualité par fichier et aperçu avant/après — capturés depuis l’espace de travail.',
    caption: 'marketing-landscape.jpg · 612.0 KB → 72.7 KB · 88 % plus léger',
    callouts: [
      {
        title: 'File de traitement',
        description:
          'Ajoutez plusieurs images, puis lancez un seul traitement. La file conserve chaque lot séparément.',
      },
      {
        title: 'Qualité par fichier',
        description:
          'Utilisez une qualité globale, puis ajustez chaque fichier qui nécessite un traitement différent.',
      },
      {
        title: 'Aperçu avant/après',
        description:
          'Comparez le résultat réel, vérifiez les octets économisés et téléchargez uniquement lorsque le rendu vous convient.',
      },
    ],
    linkLabel: 'Ouvrir le compresseur complet',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: 'Espace de travail mobile TinyCompressor montrant une compression JPEG terminée',
    },
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Questions fréquentes.',
    subtitle:
      'Compression, confidentialité et formats — sans le dédale des petites lignes.',
    items: [
      {
        question: 'TinyCompressor est-il vraiment gratuit ?',
        answer: 'Oui. Aucun compte, abonnement ou filigrane.',
      },
      {
        question: 'Mes fichiers sont-ils envoyés ?',
        answer:
          'Les outils d’image fonctionnent dans votre navigateur : vos images restent sur votre appareil. Aucun envoi n’est nécessaire pour la compression, la conversion ou le redimensionnement.',
      },
      {
        question: 'Quels formats d’image puis-je compresser ?',
        answer:
          'JPG, PNG, WebP et AVIF sont les formats de compression vérifiés. GIF et BMP sont disponibles dans les outils complets mais marqués expérimentaux ; la conversion est la voie la plus sûre pour ces formats.',
      },
      {
        question: 'Puis-je traiter plusieurs images ?',
        answer:
          'Oui. Ouvrez le compresseur complet pour utiliser la file de traitement, les réglages de qualité globaux et les ajustements par fichier.',
      },
      {
        question: 'Comment choisir la bonne qualité ?',
        answer:
          'JPEG, WebP et AVIF utilisent le curseur de qualité. PNG est optimisé sans perte ; le même curseur ne s’applique donc pas.',
      },
      {
        question: 'Que se passe-t-il si le résultat est plus lourd ?',
        answer:
          'Vous voyez toujours la taille réelle avant/après avant de télécharger. Si le résultat n’est pas plus léger, conservez l’original.',
      },
    ],
  },
  cta: {
    title: 'Rendez la prochaine image plus légère.',
    subtitle: 'Gratuit, local dans le navigateur et sans inscription.',
    primary: 'Compresser une image',
    secondary: 'Parcourir tous les outils',
  },
};

export function getHomeContent(locale: Locale): HomeContent {
  if (locale === 'fr') {
    return HOME_FR;
  }
  if (locale === 'ar') {
    return HOME_AR;
  }
  if (locale === 'ru') {
    return HOME_RU;
  }
  if (locale === 'es') {
    return HOME_ES;
  }
  if (locale === 'de') {
    return HOME_DE;
  }
  if (locale === 'ko') {
    return HOME_KO;
  }
  if (locale === 'zh') {
    return HOME_ZH;
  }
  if (locale === 'ja') {
    return HOME_JA;
  }
  if (locale === 'pt') {
    return HOME_PT;
  }
  return HOME_EN;
}
