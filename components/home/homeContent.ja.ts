import type { HomeContent } from './homeContent';

/**
 * Japanese homepage copy. Mirrors the English structure so every section,
 * ordered list and card shape stays in sync across locales.
 */
export const HOME_JA: HomeContent = {
  seo: {
    title: '無料オンライン画像圧縮ツール | TinyCompressor',
    description:
      'JPG、PNG、WebP、AVIF画像をブラウザで圧縮。品質を設定し、結果を比較してダウンロード。アップロードも登録も不要です。',
  },
  hero: {
    eyebrow: '無料オンライン画像圧縮ツール',
    title: 'アップロードなしで、もっと小さく。',
    subtitle:
      'JPG、PNG、WebP、AVIFをドロップ。品質を設定し、結果を比較してダウンロード。すべてブラウザ内で完結します。',
    trust: [
      { label: 'アップロードなし' },
      { label: '登録不要' },
      { label: '透かしなし' },
    ],
    browseLabel: '全{count}ツールを見る',
    imageAlt: 'TinyCompressorのクイック圧縮ツールで使用するテスト画像',
  },
  quick: {
    quickLabel: 'クイック圧縮',
    localLabel: 'ローカル',
    dropTitle: 'ここに画像をドロップ',
    dropHint: 'またはファイルを参照',
    browse: 'ファイルを参照',
    formatsHint: 'JPG、PNG、WebP、AVIF',
    gifBmpHint: 'GIF/BMPは？',
    fullTool: 'フル圧縮ツールを開く',
    quality: '品質',
    smaller: '小さく',
    sharper: 'シャープに',
    lossless: 'ロスレス最適化',
    losslessValue: 'ロスレス',
    compress: '画像を圧縮',
    processing: 'ローカルで圧縮中…',
    output: '出力',
    download: 'ダウンロード',
    downloadOriginal: '元の画像をダウンロード',
    another: '別の画像を圧縮',
    advanced: '詳細設定',
    original: '元の画像',
    savedLabel: '節約',
    largerLabel: '増加',
    percentSmaller: '{percent}% 小さい',
    percentLarger: '{percent}% 大きい',
    keepOriginal: '小さくならなかったため、元の画像を保持しました。',
    localNote: 'ファイルはデバイス上に残ります。',
    batchOpening: 'フル圧縮ツールを開いています…',
    errorUnsupported:
      '非対応の形式です。クイック圧縮にはJPG、PNG、WebP、AVIFのいずれかを選択してください。',
    errorMixed:
      '同じ形式の画像を選択してください。異なる形式は別々のバッチで圧縮してください。',
    errorFailed: '画像を処理できませんでした。別のファイルをお試しください。',
    errorOpening: 'フル圧縮ツールを開けませんでした。もう一度お試しください。',
  },
  shelf: {
    eyebrow: 'ツール',
    title: 'ひとつの棚に、すべての形式。',
    allLabel: '全{count}ツール',
    compressLabel: '圧縮',
    convertLabel: '変換',
    experimentalLabel: '試験運用',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: '写真、メール、安心の定番。',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: 'スクリーンショット、ロゴ、透明度。',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: 'JPGより小さいモダンなWeb画像。',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: '次世代圧縮、新しい対応。',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: 'シンプルなアニメーション。圧縮は試験運用です。',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: '旧式ビットマップ。PNGまたはWebPに変換。',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: '変換', meta: '10組', href: '/converter' },
      { label: 'リサイズ', meta: '長辺', href: '/compressor/resize' },
      { label: 'PDF', meta: 'サイズ削減', href: '/compressor/compress-pdf' },
      { label: '動画', meta: 'MP4とWebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: '使い方',
    title: 'よくある作業に、すぐ回答。',
    subtitle: '一般的な画像作業に対する短いステップ別の回答です。',
    browseLabel: 'すべてのツールを見る',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / 圧縮',
        format: 'JPG',
        question: 'Web用にJPEGを圧縮するには？',
        answer:
          'JPEG圧縮ツールを使用し、品質を75〜85程度に設定してプレビューを比較し、ダウンロードします。値が低いほど小さくなりますが、ディテールが失われます。',
        steps: ['アップロード', '品質を設定', 'ダウンロード'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'JPEG圧縮ツールを開く',
      },
      {
        id: 'png-lossless',
        tag: '02 / 圧縮',
        format: 'PNG',
        question: '透明度を失わずにPNGを小さくするには？',
        answer:
          'PNG圧縮はロスレスなので品質スライダーは適用されません。PNGを再エンコードするか、小さいファイルが必要な場合はWebPに変換してください。',
        steps: ['アップロード', '最適化', 'ダウンロード'],
        href: '/compressor/compress-png',
        linkLabel: 'PNG圧縮ツールを開く',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / 変換',
        format: 'PNG → JPG',
        question: 'PNGをJPGに変換するには？',
        answer:
          '写真や小さいファイルにはPNG to JPG変換ツールを使用します。JPGは透明度に対応していないため、ダウンロード前にプレビューを確認してください。',
        steps: ['アップロード', '変換', 'ダウンロード'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'PNG → JPGを開く',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / 変換',
        format: 'JPG → WebP',
        question: 'JPGをWebPに変換するには？',
        answer:
          '小さいWeb画像にはJPG to WebP変換ツールを使用します。WebPはモダンブラウザで対応しています。古いブラウザ向けにJPGの代替を用意してください。',
        steps: ['アップロード', '変換', 'ダウンロード'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'JPG → WebPを開く',
      },
      {
        id: 'resize-web',
        tag: '05 / リサイズ',
        format: 'JPG · PNG · WebP',
        question: 'Webサイト用に画像をリサイズするには？',
        answer:
          'レイアウトに必要なサイズに長辺を設定します。リサイズツールはアスペクト比を維持します。',
        steps: ['アップロード', '最大サイズを設定', 'ダウンロード'],
        href: '/compressor/resize',
        linkLabel: '画像リサイザーを開く',
      },
      {
        id: 'batch',
        tag: '06 / バッチ',
        format: '複数ファイル',
        question: '複数の画像を一度に圧縮するには？',
        answer:
          'フル圧縮ツールを開き、ファイルをバッチに追加し、全体の品質を設定します。必要に応じて個別ファイルを上書きし、1回の実行で処理します。',
        steps: ['ファイルを追加', '品質を設定', '開始'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'バッチ圧縮ツールを開く',
      },
    ],
  },
  proof: {
    eyebrow: 'ツールの中身',
    title: 'これは実際のツールです。',
    subtitle:
      'バッチキュー、ファイルごとの品質、ビフォーアフタープレビュー。実際のワークスペースから撮影しました。',
    caption: 'marketing-landscape.jpg · 612.0 KB → 72.7 KB · 88% 小さい',
    callouts: [
      {
        title: 'バッチキュー',
        description:
          '複数の画像を追加して1回の実行で処理します。キューは各バッチを分けて保持します。',
      },
      {
        title: 'ファイルごとの品質',
        description:
          '全体の品質を設定し、異なる処理が必要なファイルを個別に上書きします。',
      },
      {
        title: 'ビフォーアフタープレビュー',
        description:
          '実際の出力を比較し、節約されたバイト数を確認して、納得したときだけダウンロードします。',
      },
    ],
    linkLabel: 'フル圧縮ツールを開く',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: 'JPEG圧縮が完了したTinyCompressorのモバイルワークスペース',
    },
  },
  faq: {
    eyebrow: 'よくある質問',
    title: '質問にお答えします。',
    subtitle: '圧縮、プライバシー、形式の詳細を、難しい規約なしで。',
    items: [
      {
        question: 'TinyCompressorは本当に無料ですか？',
        answer: 'はい。アカウント、サブスクリプション、透かしはありません。',
      },
      {
        question: 'ファイルはアップロードされますか？',
        answer:
          '画像ツールはブラウザ内で動作するため、画像はデバイス上に残ります。圧縮、変換、リサイズにアップロードは不要です。',
      },
      {
        question: 'どの画像形式を圧縮できますか？',
        answer:
          'JPG、PNG、WebP、AVIFが検証済みの圧縮形式です。GIFとBMPはフルツールで利用できますが、試験運用として表示されています。これらの形式には変換がより安全な方法です。',
      },
      {
        question: '複数の画像を処理できますか？',
        answer:
          'はい。フル圧縮ツールを開くと、バッチキュー、全体の品質設定、ファイルごとの上書きを使用できます。',
      },
      {
        question: '適切な品質はどう選べばよいですか？',
        answer:
          'JPEG、WebP、AVIFは品質スライダーを使用します。PNGはロスレスで最適化されるため、同じスライダーは適用されません。',
      },
      {
        question: '結果が大きくなった場合はどうなりますか？',
        answer:
          'ダウンロード前に常に実際のビフォーアフターサイズを確認できます。出力が小さくならない場合は元のファイルを保持してください。',
      },
    ],
  },
  cta: {
    title: '次の画像をもっと小さく。',
    subtitle: '無料、ブラウザ内ローカル、登録不要。',
    primary: '画像を圧縮',
    secondary: 'すべてのツールを見る',
  },
};
