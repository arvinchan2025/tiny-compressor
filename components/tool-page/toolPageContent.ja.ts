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
  video: '動画',
  resize: '画像',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : 'ファイル';
}

/**
 * Japanese version of the factual "At a glance" rows. Keep values aligned
 * with the English implementation: these statements describe real tool
 * behavior.
 */
export function getToolSpecsJa(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    '現在の動作はツール実装に基づきます。結果は入力ファイルと選択した設定によって異なります。';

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
        ? '保持されません — JPGにはアルファチャネルがありません'
        : `${target}は透明度を保持できます。元のアルファがある場合は維持されます`;

    return {
      title: `${source}から${target}への変換仕様`,
      subtitle,
      rows: [
        { label: '入力', value: source, strong: true },
        { label: '出力', value: target, strong: true },
        {
          label: '品質',
          value: isLossyTarget
            ? '1〜100。デフォルト80（非可逆出力に使用）'
            : 'ロスレス出力。品質はエンコーダーを制御しません',
        },
        { label: '透明度', value: transparency },
        { label: 'メタデータ', value: '保持または削除' },
        {
          label: '処理',
          value: 'ブラウザ内でローカル処理。ファイルアップロードなし',
        },
        {
          label: 'バッチ',
          value: isLossyTarget
            ? '複数ファイル、全体設定とファイル別設定に対応'
            : '複数ファイル、全体設定に対応',
        },
        ...(isExperimental
          ? [
              {
                label: 'ステータス',
                value:
                  format === 'heic'
                    ? '試験運用 / 未検証 — HEICデコードは利用できません'
                    : '試験運用 / 未検証 — 出力はブラウザのAVIFエンコーダーに依存します',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: '画像リサイザーの仕様',
      subtitle,
      rows: [
        { label: '入力', value: 'JPG、PNG、WebP、AVIF、GIF、BMP' },
        { label: '出力', value: '入力と同じ形式' },
        {
          label: '最大寸法',
          value: '長辺（ピクセル）',
          strong: true,
        },
        { label: 'アスペクト比', value: '維持' },
        {
          label: '処理',
          value: 'ブラウザ内でローカル処理。ファイルアップロードなし',
        },
        {
          label: 'バッチ',
          value: '複数ファイル、全体設定とファイル別設定に対応',
        },
        { label: '品質', value: '形式に依存。出力を確認してください' },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'PDF圧縮ツールの仕様',
      subtitle,
      rows: [
        { label: '入力', value: 'PDF', strong: true },
        { label: '出力', value: 'PDF', strong: true },
        { label: 'ファイル制限', value: '100MB' },
        {
          label: '処理',
          value: 'ブラウザ内でローカル処理。ファイルアップロードなし',
        },
        { label: 'OCR', value: '非対応' },
        { label: 'メタデータ', value: '圧縮中に削除' },
        {
          label: '画像の再圧縮',
          value: '行いません — 埋め込み画像は元のエンコードを維持します',
        },
        {
          label: '出力サイズ',
          value: '変わらない、または大きくなることがあります。再構築後のファイルが小さくならない場合は元のファイルを保持します',
        },
        {
          label: '適さない用途',
          value: 'テキスト抽出、OCR、文書内容の編集',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: '動画圧縮ツールの仕様',
      subtitle,
      rows: [
        {
          label: '入力',
          value: 'ブラウザがコーデックをデコードできるMP4 / WebM',
        },
        {
          label: '出力',
          value: 'デフォルトのブラウザエンコーダーによるWebM。FFmpegモードは選択した設定に依存します',
        },
        { label: 'ファイル制限', value: '500MB' },
        {
          label: 'エンジン',
          value: 'デフォルト: ブラウザMediaRecorder。詳細: FFmpeg.wasm（初回使用時に約31MB）',
        },
        {
          label: '処理',
          value: 'ブラウザ内でローカル処理。詳細FFmpegモードはCDNからランタイムを読み込みます',
        },
        {
          label: '出力サイズ',
          value: 'すでに圧縮された入力では大きくなることがあります。必要に応じて元のファイルを保持してください',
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
      ? '使用しません — PNGはロスレスで最適化されます'
      : format === 'gif'
        ? '使用しません — 現在のGIFエンコーダーは単一フレームを処理します'
        : format === 'bmp'
          ? '使用しません — BMP出力はロスレスです'
          : '1〜100。デフォルト80';
  const transparencyValue =
    format === 'jpeg'
      ? 'JPEGでは非対応'
      : format === 'gif'
        ? '単色GIFの透明度。エンコード出力を確認してください'
        : format === 'bmp'
          ? 'BMPエンコーダーでは保持されません'
          : '形式で対応。出力を確認してください';

  return {
    title: `${formatLabel}圧縮ツールの仕様`,
    subtitle,
    rows: [
      { label: '入力', value: formatLabel, strong: true },
      {
        label: '出力',
        value:
          format === 'gif'
            ? 'ブラウザがimage/gifを返した場合のみGIF。出力を確認してください'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: '品質', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: 'アニメーション',
              value: '保持されません — 単一フレームのみ処理します',
            },
          ]
        : []),
      {
        label: '最大寸法',
        value: '任意。長辺が比例して縮小されます',
      },
      {
        label: 'メタデータ',
        value: experimental
          ? 'このエンコーダーでは保持されません'
          : '保持または削除',
      },
      {
        label: '処理',
        value: 'ブラウザ内でローカル処理。ファイルアップロードなし',
      },
      {
        label: 'バッチ',
        value: qualityUsed
          ? '複数ファイル、全体設定とファイル別設定に対応'
          : '複数ファイル、全体設定に対応',
      },
      { label: '透明度', value: transparencyValue },
      {
        label: 'HEIC入力',
        value: '現在のブラウザパイプラインでは非対応',
      },
      ...(format === 'avif'
        ? [
            {
              label: 'ブラウザ対応',
              value: 'AVIFエンコードはブラウザに依存します',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: 'ステータス',
              value: '試験運用。公開前に出力を確認してください',
            },
          ]
        : []),
    ],
  };
}
