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
  video: '비디오',
  resize: '이미지',
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'JPG는 투명도를 지원하지 않으므로 변환 시 투명한 영역이 유지되지 않습니다.',
  'jpg-to-png':
    'PNG는 무손실이며 일반적으로 원본 JPG보다 더 큰 파일을 생성합니다.',
  'jpg-to-webp':
    'WebP는 최신 브라우저에서 지원됩니다. 구형 브라우저 지원이 필요하면 JPG 대체 파일을 유지하세요.',
  'png-to-webp':
    'WebP는 투명도를 유지할 수 있으며 PNG보다 더 작은 파일을 만드는 경우가 많습니다.',
  'webp-to-jpg':
    'JPG는 투명도를 지원하지 않습니다. 다운로드 전에 미리보기를 확인하세요.',
  'webp-to-png':
    'PNG는 무손실이며 원본 WebP보다 더 큰 파일을 생성할 수 있습니다.',
  'jpg-to-avif':
    'AVIF 출력은 브라우저의 인코딩 지원에 따라 달라집니다. 게시 전에 결과를 확인하세요.',
  'png-to-avif':
    'AVIF 출력은 브라우저의 인코딩 지원에 따라 달라집니다. 게시 전에 결과를 확인하세요.',
  'webp-to-avif':
    'AVIF 출력은 브라우저의 인코딩 지원에 따라 달라집니다. 게시 전에 결과를 확인하세요.',
  'heic-to-jpg':
    '현재 브라우저 파이프라인에서는 HEIC 디코딩을 사용할 수 없습니다. 이 경로는 검증되지 않았습니다.',
};

function label(value: string | undefined): string {
  if (!value) {
    return '파일';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

/**
 * Korean version of the shared how-to copy. The steps mirror the English
 * implementation and are reused verbatim in HowTo JSON-LD.
 */
export function getToolHowToKo({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'HEIC 변환 지원 여부',
      description:
        '이 경로는 실험적입니다. 현재 브라우저 파이프라인에 HEIC 디코더가 없어 기본적으로 변환을 사용할 수 없습니다.',
      steps: [
        {
          name: '디코더 확인',
          text: '대부분의 브라우저는 시스템 코덱 없이 HEIC/HEIF를 디코딩할 수 없습니다. 이 경로에는 해당 코덱이 없습니다.',
        },
        {
          name: '호환 도구 사용',
          text: 'iOS/macOS, 데스크톱 이미지 도구 또는 HEIC를 지원하는 클라우드 변환기를 사용해 파일을 변환하세요.',
        },
        {
          name: '여기서 JPG 사용',
          text: 'JPG를 얻은 후에는 JPEG 압축기나 지원되는 변환 경로를 사용하세요.',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      '변환된 파일을 다운로드하기 전에 미리보기를 확인하세요.';

    return {
      title: `${source}를 ${target}로 변환하는 방법`,
      description:
        '변환기는 브라우저에서 이미지를 다시 인코딩합니다. 파일을 추가하고 변환을 시작한 뒤 결과를 다운로드하세요.',
      steps: [
        {
          name: `${source} 파일 추가`,
          text: `작업 공간에 ${source} 이미지를 놓으세요. 파일은 기기에 남아 있습니다.`,
        },
        {
          name: '변환 시작',
          text: `변환기가 이미지를 ${target}로 다시 인코딩합니다. ${note}`,
        },
        {
          name: '결과 다운로드',
          text: '미리보기를 비교하고 적합하면 변환된 파일을 다운로드하세요.',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: '이미지 크기를 조절하는 방법',
      description:
        '원하는 가장 긴 변을 설정하고 원본 가로세로 비율을 유지하세요. 크기 조절은 브라우저에서 실행됩니다.',
      steps: [
        {
          name: '이미지 추가',
          text: 'JPG, PNG, WebP, AVIF, GIF 또는 BMP 파일을 작업 공간에 놓으세요.',
        },
        {
          name: '가장 긴 변 설정',
          text: '최대 크기를 픽셀 단위로 입력하세요. 도구가 가장 긴 변을 조정하고 가로세로 비율을 유지합니다.',
        },
        {
          name: '결과 다운로드',
          text: '처리를 시작하고 출력 크기를 비교한 뒤 크기가 조절된 이미지를 다운로드하세요.',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'PDF를 압축하는 방법',
      description:
        'PDF를 객체 스트림으로 다시 저장하고 문서 메타데이터를 제거합니다. 포함된 이미지는 다시 압축하지 않습니다.',
      steps: [
        {
          name: 'PDF 추가',
          text: '최대 100MB PDF를 작업 공간에 놓으세요. 파일은 브라우저에서 처리됩니다.',
        },
        {
          name: '압축 시작',
          text: '메타데이터 없이 PDF를 재구성합니다. OCR, 텍스트 추출, 이미지 재인코딩은 수행하지 않습니다.',
        },
        {
          name: '결과 다운로드',
          text: '출력 크기를 확인하세요. 재구성된 파일이 더 작지 않으면 원본이 유지됩니다.',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: '비디오를 압축하는 방법',
      description:
        '비디오 도구는 브라우저에서 다시 인코딩합니다. 결과는 입력 코덱, 길이, 기기 성능에 따라 달라집니다.',
      steps: [
        {
          name: '비디오 추가',
          text: 'MP4 또는 WebM 파일을 작업 공간에 놓으세요. 다른 컨테이너는 브라우저가 디코딩할 수 있을 때만 작동합니다.',
        },
        {
          name: '설정 선택',
          text: '기본 모드는 브라우저 인코더를 사용합니다. 고급 FFmpeg 모드는 첫 사용 시 런타임(약 31MB)을 다운로드합니다.',
        },
        {
          name: '시작 및 다운로드',
          text: '처리를 시작하고 실제 출력 크기를 확인하세요. 이미 압축된 비디오는 더 큰 파일을 만들 수 있으므로 이 경우 원본을 유지하세요.',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'PNG 압축은 무손실이므로 품질 슬라이더가 적용되지 않습니다.'
      : experimental
        ? `${formatLabel}: 압축에 품질 슬라이더가 사용되지 않습니다. 더 작은 파일이 필요하면 최대 크기를 설정하고 게시 전에 출력을 확인하세요.`
        : '품질 수준을 선택하세요. 값이 낮을수록 더 작아지지만 디테일이 사라집니다.';

  return {
    title: experimental
      ? `${formatLabel} 압축기 사용 방법`
      : `${formatLabel} 이미지를 압축하는 방법`,
    description: experimental
      ? `${formatLabel} 압축은 실험적입니다. 최신 형식으로 변환하는 것이 일반적으로 더 안전한 방법입니다.`
      : '이미지를 하나 이상 추가하고 품질이나 크기를 조정한 뒤 배치를 시작하고 결과를 다운로드하세요.',
    steps: [
      {
        name: `${formatLabel} 파일 추가`,
        text: `작업 공간에 ${formatLabel} 이미지를 하나 이상 놓으세요. 파일은 브라우저에 남아 있습니다.`,
      },
      {
        name:
          format === 'png' || experimental
            ? '크기 설정'
            : '품질 또는 크기 조정',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} 배치에 다른 처리가 필요하면 파일별 설정을 사용하세요.`,
      },
      {
        name: '시작 및 다운로드',
        text: '처리 시작을 클릭하고 실제 전후 크기를 확인한 뒤 결과를 다운로드하세요.',
      },
    ],
  };
}
