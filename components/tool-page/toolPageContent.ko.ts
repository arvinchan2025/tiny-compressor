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
  video: '비디오',
  resize: '이미지',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : '파일';
}

/**
 * Korean version of the factual "At a glance" rows. Keep values aligned with
 * the English implementation: these statements describe real tool behavior.
 */
export function getToolSpecsKo(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    '도구 구현에서 확인된 현재 동작입니다. 결과는 입력 파일과 선택한 설정에 따라 달라집니다.';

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
        ? '유지되지 않음 — JPG에는 알파 채널이 없습니다'
        : `${target}는 투명도를 유지할 수 있으며, 원본 알파가 있으면 유지됩니다`;

    return {
      title: `${source}에서 ${target}로 변환 사양`,
      subtitle,
      rows: [
        { label: '원본', value: source, strong: true },
        { label: '대상', value: target, strong: true },
        {
          label: '품질',
          value: isLossyTarget
            ? '1–100, 기본값 80(손실 출력에 사용)'
            : '무손실 출력, 품질이 인코더를 제어하지 않음',
        },
        { label: '투명도', value: transparency },
        { label: '메타데이터', value: '유지 또는 제거' },
        {
          label: '처리',
          value: '브라우저에서 로컬 처리, 파일 업로드 없음',
        },
        {
          label: '배치',
          value: isLossyTarget
            ? '전역 및 파일별 설정으로 여러 파일 처리'
            : '전역 설정으로 여러 파일 처리',
        },
        ...(isExperimental
          ? [
              {
                label: '상태',
                value:
                  format === 'heic'
                    ? '실험적 / 미검증 — HEIC 디코딩을 사용할 수 없음'
                    : '실험적 / 미검증 — 출력이 브라우저 AVIF 인코더에 따라 달라짐',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: '이미지 리사이저 사양',
      subtitle,
      rows: [
        { label: '입력', value: 'JPG, PNG, WebP, AVIF, GIF, BMP' },
        { label: '출력', value: '입력과 같은 형식' },
        {
          label: '최대 크기',
          value: '가장 긴 변(픽셀)',
          strong: true,
        },
        { label: '가로세로 비율', value: '유지' },
        {
          label: '처리',
          value: '브라우저에서 로컬 처리, 파일 업로드 없음',
        },
        {
          label: '배치',
          value: '전역 및 파일별 설정으로 여러 파일 처리',
        },
        { label: '품질', value: '형식에 따라 다름, 출력 확인' },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'PDF 압축기 사양',
      subtitle,
      rows: [
        { label: '입력', value: 'PDF', strong: true },
        { label: '출력', value: 'PDF', strong: true },
        { label: '파일 제한', value: '100MB' },
        {
          label: '처리',
          value: '브라우저에서 로컬 처리, 파일 업로드 없음',
        },
        { label: 'OCR', value: '지원되지 않음' },
        { label: '메타데이터', value: '압축 중 제거됨' },
        {
          label: '이미지 재압축',
          value: '수행하지 않음 — 포함된 이미지는 원래 인코딩을 유지',
        },
        {
          label: '출력 크기',
          value:
            '그대로이거나 커질 수 있음. 재구성된 파일이 더 작지 않으면 원본 유지',
        },
        {
          label: '적합하지 않은 용도',
          value: '텍스트 추출, OCR 또는 문서 내용 편집',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: '비디오 압축기 사양',
      subtitle,
      rows: [
        {
          label: '입력',
          value: '브라우저가 코덱을 디코딩할 수 있는 MP4 / WebM',
        },
        {
          label: '출력',
          value:
            '기본 브라우저 인코더를 통한 WebM, FFmpeg 모드는 선택한 설정에 따라 다름',
        },
        { label: '파일 제한', value: '500MB' },
        {
          label: '엔진',
          value:
            '기본: 브라우저 MediaRecorder. 고급: FFmpeg.wasm(첫 사용 시 약 31MB)',
        },
        {
          label: '처리',
          value:
            '브라우저에서 로컬 처리, 고급 FFmpeg 모드는 CDN에서 런타임을 로드',
        },
        {
          label: '출력 크기',
          value:
            '이미 압축된 입력은 커질 수 있음. 필요하면 원본 유지',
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
      ? '사용하지 않음 — PNG는 무손실로 최적화됨'
      : format === 'gif'
        ? '사용하지 않음 — 현재 GIF 인코더는 단일 프레임을 처리'
        : format === 'bmp'
          ? '사용하지 않음 — BMP 출력은 무손실'
          : '1–100, 기본값 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'JPEG에서 지원되지 않음'
      : format === 'gif'
        ? '단색 GIF 투명도, 인코딩된 출력 확인'
        : format === 'bmp'
          ? 'BMP 인코더에서 유지되지 않음'
          : '형식에서 지원됨, 출력 확인';

  return {
    title: `${formatLabel} 압축기 사양`,
    subtitle,
    rows: [
      { label: '입력', value: formatLabel, strong: true },
      {
        label: '출력',
        value:
          format === 'gif'
            ? '브라우저가 image/gif를 반환할 때만 GIF, 출력 확인'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: '품질', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: '애니메이션',
              value: '유지되지 않음 — 단일 프레임만 처리',
            },
          ]
        : []),
      {
        label: '최대 크기',
        value: '선택 사항, 가장 긴 변이 비례적으로 축소됨',
      },
      {
        label: '메타데이터',
        value: experimental
          ? '이 인코더에서 유지되지 않음'
          : '유지 또는 제거',
      },
      {
        label: '처리',
        value: '브라우저에서 로컬 처리, 파일 업로드 없음',
      },
      {
        label: '배치',
        value: qualityUsed
          ? '전역 및 파일별 설정으로 여러 파일 처리'
          : '전역 설정으로 여러 파일 처리',
      },
      { label: '투명도', value: transparencyValue },
      {
        label: 'HEIC 입력',
        value: '현재 브라우저 파이프라인에서 지원되지 않음',
      },
      ...(format === 'avif'
        ? [
            {
              label: '브라우저 지원',
              value: 'AVIF 인코딩은 브라우저에 따라 다름',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: '상태',
              value: '실험적, 게시 전에 출력 확인',
            },
          ]
        : []),
    ],
  };
}
