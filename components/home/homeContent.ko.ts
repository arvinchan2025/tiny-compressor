import type { HomeContent } from './homeContent';

/**
 * Korean homepage copy. Mirrors the English structure so every section,
 * ordered list and card shape stays in sync across locales.
 */
export const HOME_KO: HomeContent = {
  seo: {
    title: '무료 온라인 이미지 압축기 | TinyCompressor',
    description:
      '브라우저에서 JPG, PNG, WebP, AVIF 이미지를 압축하세요. 품질을 설정하고 결과를 비교한 뒤 다운로드하세요 — 업로드와 가입이 필요 없습니다.',
  },
  hero: {
    eyebrow: '무료 온라인 이미지 압축기',
    title: '업로드 없이 더 작은 이미지.',
    subtitle:
      'JPG, PNG, WebP 또는 AVIF를 끌어다 놓으세요. 품질을 설정하고 결과를 비교한 뒤 다운로드하세요 — 모두 브라우저에서 이루어집니다.',
    trust: [
      { label: '업로드 없음' },
      { label: '가입 없음' },
      { label: '워터마크 없음' },
    ],
    browseLabel: '도구 {count}개 모두 보기',
    imageAlt: 'TinyCompressor 빠른 압축기에 사용되는 테스트 이미지',
  },
  quick: {
    quickLabel: '빠른 압축',
    localLabel: '로컬',
    dropTitle: '이미지를 여기에 놓으세요',
    dropHint: '또는 파일 찾아보기',
    browse: '파일 찾아보기',
    formatsHint: 'JPG, PNG, WebP, AVIF',
    gifBmpHint: 'GIF/BMP?',
    fullTool: '전체 압축기 열기',
    quality: '품질',
    smaller: '더 작게',
    sharper: '더 선명하게',
    lossless: '무손실 최적화',
    losslessValue: '무손실',
    compress: '이미지 압축',
    processing: '로컬에서 압축 중…',
    output: '결과',
    download: '다운로드',
    downloadOriginal: '원본 다운로드',
    another: '다른 이미지 압축',
    advanced: '고급 설정',
    original: '원본',
    savedLabel: '절약',
    largerLabel: '더 큼',
    percentSmaller: '{percent}% 더 작음',
    percentLarger: '{percent}% 더 큼',
    keepOriginal: '더 작은 결과가 없어 원본을 유지했습니다.',
    localNote: '파일은 기기에 남아 있습니다.',
    batchOpening: '전체 압축기를 여는 중…',
    errorUnsupported:
      '지원되지 않는 형식입니다. 빠른 압축을 위해 JPG, PNG, WebP 또는 AVIF를 선택하세요.',
    errorMixed:
      '같은 형식의 이미지를 선택하세요. 다른 형식은 별도 배치로 압축하세요.',
    errorFailed: '이미지를 처리하지 못했습니다. 다른 파일을 시도하세요.',
    errorOpening: '전체 압축기를 열지 못했습니다. 다시 시도하세요.',
  },
  shelf: {
    eyebrow: '도구',
    title: '하나의 선반. 모든 형식.',
    allLabel: '도구 {count}개 모두 보기',
    compressLabel: '압축',
    convertLabel: '변환',
    experimentalLabel: '실험적',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: '사진, 이메일, 안전한 기본 선택.',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: '스크린샷, 로고, 투명도.',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: 'JPG보다 작은 최신 웹 이미지.',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: '차세대 압축, 최신 지원.',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: '간단한 애니메이션. 압축은 실험적입니다.',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: '오래된 비트맵. PNG 또는 WebP로 변환하세요.',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: '변환', meta: '10개 조합', href: '/converter' },
      { label: '크기 조절', meta: '가장 긴 변', href: '/compressor/resize' },
      { label: 'PDF', meta: '크기 줄이기', href: '/compressor/compress-pdf' },
      { label: '비디오', meta: 'MP4 및 WebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: '사용 방법',
    title: '자주 하는 작업, 바로 답변.',
    subtitle: '일반적인 이미지 작업에 대한 짧은 단계별 답변입니다.',
    browseLabel: '모든 도구 살펴보기',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / 압축',
        format: 'JPG',
        question: '웹용 JPEG는 어떻게 압축하나요?',
        answer:
          'JPEG 압축기를 사용해 품질을 75–85 정도로 설정하고, 미리보기를 비교한 뒤 다운로드하세요. 값이 낮을수록 더 작아지지만 디테일이 줄어듭니다.',
        steps: ['업로드', '품질 설정', '다운로드'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'JPEG 압축기 열기',
      },
      {
        id: 'png-lossless',
        tag: '02 / 압축',
        format: 'PNG',
        question: '투명도를 잃지 않고 PNG를 줄이려면 어떻게 하나요?',
        answer:
          'PNG 압축은 무손실이므로 품질 슬라이더가 적용되지 않습니다. PNG를 다시 인코딩하거나 더 작은 파일이 필요하면 WebP로 변환하세요.',
        steps: ['업로드', '최적화', '다운로드'],
        href: '/compressor/compress-png',
        linkLabel: 'PNG 압축기 열기',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / 변환',
        format: 'PNG → JPG',
        question: 'PNG를 JPG로 어떻게 변환하나요?',
        answer:
          '사진이나 더 작은 파일에는 PNG to JPG 변환기를 사용하세요. JPG는 투명도를 지원하지 않으므로 다운로드 전에 미리보기를 확인하세요.',
        steps: ['업로드', '변환', '다운로드'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPG 열기',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / 변환',
        format: 'JPG → WebP',
        question: 'JPG를 WebP로 어떻게 변환하나요?',
        answer:
          '더 작은 웹 이미지에는 JPG to WebP 변환기를 사용하세요. WebP는 최신 브라우저에서 지원되며, 구형 브라우저 지원이 필요하면 JPG 대체 파일을 유지하세요.',
        steps: ['업로드', '변환', '다운로드'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'JPG → WebP 열기',
      },
      {
        id: 'resize-web',
        tag: '05 / 크기 조절',
        format: 'JPG · PNG · WebP',
        question: '웹사이트용 이미지 크기는 어떻게 조절하나요?',
        answer:
          '레이아웃에 필요한 크기로 가장 긴 변을 설정하세요. 크기 조절 도구가 가로세로 비율을 유지합니다.',
        steps: ['업로드', '최대 크기 설정', '다운로드'],
        href: '/compressor/resize',
        linkLabel: '이미지 리사이저 열기',
      },
      {
        id: 'batch',
        tag: '06 / 배치',
        format: '여러 파일',
        question: '여러 이미지를 한 번에 압축하려면 어떻게 하나요?',
        answer:
          '전체 압축기를 열고 파일을 배치에 추가한 뒤 전역 품질을 설정하고, 필요한 파일은 개별적으로 덮어쓴 다음 한 번에 실행하세요.',
        steps: ['파일 추가', '품질 설정', '시작'],
        href: '/compressor/compress-jpeg',
        linkLabel: '배치 압축기 열기',
      },
    ],
  },
  proof: {
    eyebrow: '도구 내부',
    title: '이것은 실제 도구입니다.',
    subtitle:
      '배치 대기열, 파일별 품질, 전후 미리보기 — 실제 작업 공간에서 캡처했습니다.',
    caption: 'marketing-landscape.jpg · 612.0 KB → 72.7 KB · 88% 더 작음',
    callouts: [
      {
        title: '배치 대기열',
        description:
          '여러 이미지를 추가한 뒤 한 번에 실행하세요. 대기열은 각 배치를 분리해 유지합니다.',
      },
      {
        title: '파일별 품질',
        description:
          '전역 품질을 사용한 뒤 다른 처리가 필요한 파일은 개별적으로 덮어쓰세요.',
      },
      {
        title: '전후 미리보기',
        description:
          '실제 결과를 비교하고 절약된 바이트를 확인한 뒤, 만족할 때만 다운로드하세요.',
      },
    ],
    linkLabel: '전체 압축기 열기',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: '완료된 JPEG 압축을 보여주는 TinyCompressor 모바일 작업 공간',
    },
  },
  faq: {
    eyebrow: 'FAQ',
    title: '질문에 답합니다.',
    subtitle: '압축, 개인정보, 형식 세부정보 — 복잡한 약관 없이.',
    items: [
      {
        question: 'TinyCompressor는 정말 무료인가요?',
        answer: '예. 계정, 구독, 워터마크가 없습니다.',
      },
      {
        question: '내 파일이 업로드되나요?',
        answer:
          '이미지 도구는 브라우저에서 실행되므로 이미지는 기기에 남아 있습니다. 압축, 변환, 크기 조절에는 업로드가 필요하지 않습니다.',
      },
      {
        question: '어떤 이미지 형식을 압축할 수 있나요?',
        answer:
          'JPG, PNG, WebP, AVIF가 검증된 압축 형식입니다. GIF와 BMP는 전체 도구에서 사용할 수 있지만 실험적으로 표시됩니다. 해당 형식에는 변환이 더 안전한 방법입니다.',
      },
      {
        question: '이미지를 여러 개 처리할 수 있나요?',
        answer:
          '예. 전체 압축기를 열어 배치 대기열, 전역 품질 설정, 파일별 덮어쓰기를 사용하세요.',
      },
      {
        question: '적절한 품질은 어떻게 선택하나요?',
        answer:
          'JPEG, WebP, AVIF는 품질 슬라이더를 사용합니다. PNG는 무손실로 최적화되므로 같은 슬라이더가 적용되지 않습니다.',
      },
      {
        question: '결과가 더 커지면 어떻게 되나요?',
        answer:
          '다운로드 전에 항상 실제 전후 크기를 볼 수 있습니다. 출력이 더 작지 않으면 원본을 유지하세요.',
      },
    ],
  },
  cta: {
    title: '다음 이미지를 더 작게 만드세요.',
    subtitle: '무료, 브라우저 로컬, 가입 없음.',
    primary: '이미지 압축',
    secondary: '모든 도구 살펴보기',
  },
};
