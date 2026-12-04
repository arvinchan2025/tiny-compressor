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
  video: '動画',
  resize: '画像',
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'JPGは透明度に対応していないため、変換後に透明部分は保持されません。',
  'jpg-to-png':
    'PNGはロスレスで、通常は元のJPGより大きいファイルになります。',
  'jpg-to-webp':
    'WebPはモダンブラウザで対応しています。古いブラウザ向けにJPGの代替を用意してください。',
  'png-to-webp':
    'WebPは透明度を保持でき、通常はPNGより小さいファイルになります。',
  'webp-to-jpg':
    'JPGは透明度に対応していません。ダウンロード前にプレビューを確認してください。',
  'webp-to-png':
    'PNGはロスレスで、元のWebPより大きいファイルになることがあります。',
  'jpg-to-avif':
    'AVIF出力はブラウザのエンコード対応に依存します。公開前に結果を確認してください。',
  'png-to-avif':
    'AVIF出力はブラウザのエンコード対応に依存します。公開前に結果を確認してください。',
  'webp-to-avif':
    'AVIF出力はブラウザのエンコード対応に依存します。公開前に結果を確認してください。',
  'heic-to-jpg':
    '現在のブラウザパイプラインではHEICデコードを利用できません。このルートは検証されていません。',
};

function label(value: string | undefined): string {
  if (!value) {
    return 'ファイル';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

/**
 * Japanese version of the shared how-to copy. The steps mirror the English
 * implementation and are reused verbatim in HowTo JSON-LD.
 */
export function getToolHowToJa({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'HEIC変換の可用性',
      description:
        'このルートは試験運用です。現在のブラウザパイプラインにHEICデコーダーがないため、デフォルトでは変換を利用できません。',
      steps: [
        {
          name: 'デコーダーを確認',
          text: 'ほとんどのブラウザはシステムコーデックなしでHEIC/HEIFをデコードできません。このルートにはそのコーデックが含まれていません。',
        },
        {
          name: '対応ツールを使用',
          text: 'iOS/macOS、デスクトップ画像ツール、またはHEIC対応のクラウド変換ツールでファイルを変換してください。',
        },
        {
          name: 'ここでJPGを使用',
          text: 'JPGを取得したら、JPEG圧縮ツールまたは対応する変換ルートを使用してください。',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      '変換後のファイルをダウンロードする前にプレビューを確認してください。';

    return {
      title: `${source}を${target}に変換する方法`,
      description:
        '変換ツールはブラウザ内で画像を再エンコードします。ファイルを追加し、変換を開始して結果をダウンロードしてください。',
      steps: [
        {
          name: `${source}ファイルを追加`,
          text: `ワークスペースに${source}画像をドロップしてください。ファイルはデバイス上に残ります。`,
        },
        {
          name: '変換を開始',
          text: `変換ツールが画像を${target}として再エンコードします。${note}`,
        },
        {
          name: '結果をダウンロード',
          text: 'プレビューを比較し、問題なければ変換後のファイルをダウンロードしてください。',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: '画像をリサイズする方法',
      description:
        '希望する長辺を設定し、元のアスペクト比を維持します。リサイズはブラウザ内で実行されます。',
      steps: [
        {
          name: '画像を追加',
          text: 'JPG、PNG、WebP、AVIF、GIF、BMPファイルをワークスペースにドロップしてください。',
        },
        {
          name: '長辺を設定',
          text: '最大寸法をピクセル単位で入力します。ツールは長辺を拡大縮小し、アスペクト比を維持します。',
        },
        {
          name: '結果をダウンロード',
          text: '処理を開始し、出力寸法を比較して、リサイズ後の画像をダウンロードしてください。',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'PDFを圧縮する方法',
      description:
        'PDFをオブジェクトストリームで再保存し、文書メタデータを削除します。埋め込み画像は再圧縮されません。',
      steps: [
        {
          name: 'PDFを追加',
          text: '最大100MBのPDFをワークスペースにドロップしてください。ファイルはブラウザ内で処理されます。',
        },
        {
          name: '圧縮を開始',
          text: 'メタデータなしでPDFを再構築します。OCR、テキスト抽出、画像の再エンコードは行いません。',
        },
        {
          name: '結果をダウンロード',
          text: '出力サイズを確認してください。再構築後のファイルが小さくならない場合は元のファイルが保持されます。',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: '動画を圧縮する方法',
      description:
        '動画ツールはブラウザ内で再エンコードします。結果は入力コーデック、長さ、デバイス性能によって異なります。',
      steps: [
        {
          name: '動画を追加',
          text: 'MP4またはWebMファイルをワークスペースにドロップしてください。他のコンテナはブラウザがデコードできる場合のみ動作します。',
        },
        {
          name: '設定を選択',
          text: 'デフォルトモードはブラウザのエンコーダーを使用します。詳細FFmpegモードは初回使用時にランタイム（約31MB）をダウンロードします。',
        },
        {
          name: '開始してダウンロード',
          text: '処理を開始し、実際の出力サイズを確認してください。すでに圧縮された動画は大きくなることがあるため、その場合は元のファイルを保持してください。',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'PNG圧縮はロスレスなので、品質スライダーは適用されません。'
      : experimental
        ? `${formatLabel}: 圧縮では品質スライダーを使用しません。小さいファイルが必要な場合は最大寸法を設定し、公開前に出力を確認してください。`
        : '品質レベルを選択してください。値が低いほど小さくなりますが、ディテールが失われます。';

  return {
    title: experimental
      ? `${formatLabel}圧縮ツールの使い方`
      : `${formatLabel}画像を圧縮する方法`,
    description: experimental
      ? `${formatLabel}圧縮は試験運用です。モダンな形式に変換する方が通常は安全です。`
      : '1枚以上の画像を追加し、品質または寸法を調整してからバッチを開始し、結果をダウンロードしてください。',
    steps: [
      {
        name: `${formatLabel}ファイルを追加`,
        text: `ワークスペースに${formatLabel}画像を1枚以上ドロップしてください。ファイルはブラウザ内に残ります。`,
      },
      {
        name:
          format === 'png' || experimental
            ? '寸法を設定'
            : '品質または寸法を調整',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} バッチで異なる処理が必要な場合はファイルごとの設定を使用してください。`,
      },
      {
        name: '開始してダウンロード',
        text: '「処理を開始」をクリックし、実際のビフォーアフターサイズを確認して結果をダウンロードしてください。',
      },
    ],
  };
}
