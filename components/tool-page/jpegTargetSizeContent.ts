import type { Locale } from '@/lib/i18n';

export interface JpegTargetSizeItem {
  title: string;
  body: string;
  quality: string;
  measured: string;
}

export interface JpegTargetSizeContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  items: JpegTargetSizeItem[];
  note: string;
  ctaLabel: string;
  ctaHref: string;
}

const EN: JpegTargetSizeContent = {
  eyebrow: 'Target size',
  title: 'Compress JPEG to 50 KB, 100 KB, 200 KB, or 500 KB',
  subtitle:
    'Target size is not one encoder setting. These measured quality ranges show where to start, then adjust and check the real result.',
  items: [
    {
      title: 'Compress JPEG to 50 KB',
      body: 'For this 1600 × 953 photo, q20 produced 60.1 KB and q10 produced 31.4 KB. Start around q10–q20; reducing dimensions is usually better than pushing quality this low.',
      quality: 'q10–q20',
      measured: '60.1 KB at q20 · 31.4 KB at q10',
    },
    {
      title: 'Compress JPEG to 100 KB',
      body: 'The same photo produced 106.6 KB at q40 and 85.1 KB at q30. Start around q30–q40, then lower the maximum dimension if it still misses 100 KB.',
      quality: 'q30–q40',
      measured: '106.6 KB at q40 · 85.1 KB at q30',
    },
    {
      title: 'Compress JPEG to 200 KB',
      body: 'At q70 the photo produced 179.4 KB; q60 produced 148.9 KB and q80 produced 251.8 KB. Start around q70 and check the output.',
      quality: 'around q70',
      measured: '179.4 KB at q70 · 148.9 KB at q60',
    },
    {
      title: 'Compress JPEG to 500 KB',
      body: 'This photo is already below 500 KB at q90 (335.3 KB). Start at q90 for similar images; larger or more detailed files may need a lower quality.',
      quality: 'q90 or higher',
      measured: '335.3 KB at q90',
    },
  ],
  note: 'Measured on the 378.3 KB 1600 × 953 sample with Chromium. Target size depends on image detail and dimensions; the workspace shows your actual result before download.',
  ctaLabel: 'Try it with your JPEG',
  ctaHref: '#tool',
};

const FR: JpegTargetSizeContent = {
  eyebrow: 'Taille cible',
  title: 'Compresser JPEG à 50 Ko, 100 Ko, 200 Ko ou 500 Ko',
  subtitle:
    'La taille cible ne correspond pas à un seul réglage. Ces plages de qualité mesurées indiquent où commencer, puis ajustez et vérifiez le résultat réel.',
  items: [
    {
      title: 'Compresser JPEG à 50 Ko',
      body: 'Pour cette photo de 1600 × 953, q20 a produit 60,1 Ko et q10 31,4 Ko. Commencez autour de q10–q20 ; réduire les dimensions est généralement préférable à une qualité aussi basse.',
      quality: 'q10–q20',
      measured: '60,1 Ko à q20 · 31,4 Ko à q10',
    },
    {
      title: 'Compresser JPEG à 100 Ko',
      body: 'La même photo a produit 106,6 Ko à q40 et 85,1 Ko à q30. Commencez autour de q30–q40, puis réduisez la dimension maximale si le résultat dépasse encore 100 Ko.',
      quality: 'q30–q40',
      measured: '106,6 Ko à q40 · 85,1 Ko à q30',
    },
    {
      title: 'Compresser JPEG à 200 Ko',
      body: 'À q70, la photo a produit 179,4 Ko ; q60 a produit 148,9 Ko et q80 251,8 Ko. Commencez autour de q70 et vérifiez la sortie.',
      quality: 'autour de q70',
      measured: '179,4 Ko à q70 · 148,9 Ko à q60',
    },
    {
      title: 'Compresser JPEG à 500 Ko',
      body: 'Cette photo est déjà sous 500 Ko à q90 (335,3 Ko). Commencez à q90 pour des images similaires ; les fichiers plus grands ou plus détaillés peuvent nécessiter une qualité plus basse.',
      quality: 'q90 ou plus',
      measured: '335,3 Ko à q90',
    },
  ],
  note: 'Mesuré sur l’échantillon de 378,3 Ko en 1600 × 953 avec Chromium. La taille cible dépend des détails et des dimensions ; l’espace de travail affiche le résultat réel avant le téléchargement.',
  ctaLabel: 'Essayer avec votre JPEG',
  ctaHref: '#tool',
};

const RU: JpegTargetSizeContent = {
  eyebrow: 'Целевой размер',
  title: 'Сжать JPEG до 50 КБ, 100 КБ, 200 КБ или 500 КБ',
  subtitle:
    'Целевой размер не задаётся одной настройкой. Эти измеренные диапазоны качества показывают, с чего начать; затем проверьте реальный результат.',
  items: [
    {
      title: 'Сжать JPEG до 50 КБ',
      body: 'Для этой фотографии 1600 × 953 качество q20 дало 60,1 КБ, а q10 — 31,4 КБ. Начните с q10–q20; уменьшение размеров обычно лучше слишком низкого качества.',
      quality: 'q10–q20',
      measured: '60,1 КБ при q20 · 31,4 КБ при q10',
    },
    {
      title: 'Сжать JPEG до 100 КБ',
      body: 'Та же фотография дала 106,6 КБ при q40 и 85,1 КБ при q30. Начните с q30–q40, затем уменьшите максимальный размер, если результат всё ещё больше 100 КБ.',
      quality: 'q30–q40',
      measured: '106,6 КБ при q40 · 85,1 КБ при q30',
    },
    {
      title: 'Сжать JPEG до 200 КБ',
      body: 'При q70 фотография дала 179,4 КБ; q60 дало 148,9 КБ, а q80 — 251,8 КБ. Начните с q70 и проверьте результат.',
      quality: 'около q70',
      measured: '179,4 КБ при q70 · 148,9 КБ при q60',
    },
    {
      title: 'Сжать JPEG до 500 КБ',
      body: 'Эта фотография уже меньше 500 КБ при q90 (335,3 КБ). Для похожих изображений начните с q90; более крупным или детализированным файлам может понадобиться качество ниже.',
      quality: 'q90 или выше',
      measured: '335,3 КБ при q90',
    },
  ],
  note: 'Измерено на образце 378,3 КБ 1600 × 953 в Chromium. Целевой размер зависит от детализации и размеров; рабочее пространство показывает реальный результат до скачивания.',
  ctaLabel: 'Попробовать со своим JPEG',
  ctaHref: '#tool',
};

const ES: JpegTargetSizeContent = {
  eyebrow: 'Tamaño objetivo',
  title: 'Comprimir JPEG a 50 KB, 100 KB, 200 KB o 500 KB',
  subtitle:
    'El tamaño objetivo no es un único ajuste del codificador. Estos rangos de calidad medidos muestran dónde empezar; después ajusta y comprueba el resultado real.',
  items: [
    {
      title: 'Comprimir JPEG a 50 KB',
      body: 'Para esta foto de 1600 × 953, q20 produjo 60,1 KB y q10 produjo 31,4 KB. Empieza alrededor de q10–q20; reducir las dimensiones suele ser mejor que bajar tanto la calidad.',
      quality: 'q10–q20',
      measured: '60,1 KB con q20 · 31,4 KB con q10',
    },
    {
      title: 'Comprimir JPEG a 100 KB',
      body: 'La misma foto produjo 106,6 KB con q40 y 85,1 KB con q30. Empieza entre q30 y q40; si aún supera 100 KB, reduce la dimensión máxima.',
      quality: 'q30–q40',
      measured: '106,6 KB con q40 · 85,1 KB con q30',
    },
    {
      title: 'Comprimir JPEG a 200 KB',
      body: 'Con q70 la foto produjo 179,4 KB; q60 produjo 148,9 KB y q80 produjo 251,8 KB. Empieza alrededor de q70 y comprueba la salida.',
      quality: 'alrededor de q70',
      measured: '179,4 KB con q70 · 148,9 KB con q60',
    },
    {
      title: 'Comprimir JPEG a 500 KB',
      body: 'Esta foto ya está por debajo de 500 KB con q90 (335,3 KB). Empieza con q90 para imágenes similares; los archivos más grandes o con más detalle pueden necesitar una calidad más baja.',
      quality: 'q90 o superior',
      measured: '335,3 KB con q90',
    },
  ],
  note: 'Medido en la muestra de 378,3 KB y 1600 × 953 con Chromium. El tamaño objetivo depende del detalle y las dimensiones; el espacio de trabajo muestra el resultado real antes de descargar.',
  ctaLabel: 'Probar con tu JPEG',
  ctaHref: '#tool',
};

const DE: JpegTargetSizeContent = {
  eyebrow: 'Zielgröße',
  title: 'JPEG auf 50 KB, 100 KB, 200 KB oder 500 KB komprimieren',
  subtitle:
    'Die Zielgröße ist keine einzelne Encoder-Einstellung. Diese gemessenen Qualitätsbereiche zeigen, wo Sie beginnen sollten; passen Sie anschließend an und prüfen Sie das echte Ergebnis.',
  items: [
    {
      title: 'JPEG auf 50 KB komprimieren',
      body: 'Für dieses Foto mit 1600 × 953 erzeugte q20 60,1 KB und q10 31,4 KB. Beginnen Sie etwa bei q10–q20; die Abmessungen zu reduzieren ist meist besser, als die Qualität so stark zu senken.',
      quality: 'q10–q20',
      measured: '60,1 KB bei q20 · 31,4 KB bei q10',
    },
    {
      title: 'JPEG auf 100 KB komprimieren',
      body: 'Dasselbe Foto erzeugte bei q40 106,6 KB und bei q30 85,1 KB. Beginnen Sie etwa bei q30–q40 und reduzieren Sie die maximale Abmessung, wenn das Ergebnis noch über 100 KB liegt.',
      quality: 'q30–q40',
      measured: '106,6 KB bei q40 · 85,1 KB bei q30',
    },
    {
      title: 'JPEG auf 200 KB komprimieren',
      body: 'Bei q70 erzeugte das Foto 179,4 KB; q60 erzeugte 148,9 KB und q80 251,8 KB. Beginnen Sie etwa bei q70 und prüfen Sie die Ausgabe.',
      quality: 'etwa q70',
      measured: '179,4 KB bei q70 · 148,9 KB bei q60',
    },
    {
      title: 'JPEG auf 500 KB komprimieren',
      body: 'Dieses Foto liegt bereits bei q90 unter 500 KB (335,3 KB). Beginnen Sie bei ähnlichen Bildern mit q90; größere oder detailliertere Dateien benötigen möglicherweise eine niedrigere Qualität.',
      quality: 'q90 oder höher',
      measured: '335,3 KB bei q90',
    },
  ],
  note: 'Gemessen an der 378,3-KB-Stichprobe mit 1600 × 953 in Chromium. Die Zielgröße hängt von Details und Abmessungen ab; der Arbeitsbereich zeigt das echte Ergebnis vor dem Herunterladen.',
  ctaLabel: 'Mit eigenem JPEG testen',
  ctaHref: '#tool',
};

const KO: JpegTargetSizeContent = {
  eyebrow: '목표 크기',
  title: 'JPEG를 50KB, 100KB, 200KB 또는 500KB로 압축',
  subtitle:
    '목표 크기는 인코더의 단일 설정이 아닙니다. 측정된 품질 범위는 시작점을 보여주며, 이후 조정하고 실제 결과를 확인하세요.',
  items: [
    {
      title: 'JPEG를 50KB로 압축',
      body: '이 1600 × 953 사진에서 q20은 60.1KB, q10은 31.4KB를 만들었습니다. q10–q20 부근에서 시작하세요. 품질을 너무 낮추기보다 크기를 줄이는 편이 보통 더 좋습니다.',
      quality: 'q10–q20',
      measured: 'q20에서 60.1KB · q10에서 31.4KB',
    },
    {
      title: 'JPEG를 100KB로 압축',
      body: '같은 사진에서 q40은 106.6KB, q30은 85.1KB를 만들었습니다. q30–q40 부근에서 시작하고 결과가 여전히 100KB를 넘으면 최대 크기를 줄이세요.',
      quality: 'q30–q40',
      measured: 'q40에서 106.6KB · q30에서 85.1KB',
    },
    {
      title: 'JPEG를 200KB로 압축',
      body: 'q70에서 사진은 179.4KB, q60은 148.9KB, q80은 251.8KB를 만들었습니다. q70 부근에서 시작하고 출력을 확인하세요.',
      quality: 'q70 부근',
      measured: 'q70에서 179.4KB · q60에서 148.9KB',
    },
    {
      title: 'JPEG를 500KB로 압축',
      body: '이 사진은 q90에서 이미 500KB 미만(335.3KB)입니다. 비슷한 이미지는 q90에서 시작하세요. 더 크거나 디테일이 많은 파일은 더 낮은 품질이 필요할 수 있습니다.',
      quality: 'q90 이상',
      measured: 'q90에서 335.3KB',
    },
  ],
  note: 'Chromium에서 378.3KB, 1600 × 953 샘플로 측정했습니다. 목표 크기는 디테일과 크기에 따라 달라지며 작업 공간에서 다운로드 전에 실제 결과를 보여줍니다.',
  ctaLabel: '내 JPEG로 시도하기',
  ctaHref: '#tool',
};

const ZH: JpegTargetSizeContent = {
  eyebrow: '目标大小',
  title: '将 JPEG 压缩到 50KB、100KB、200KB 或 500KB',
  subtitle:
    '目标大小不是单个编码器设置。这些测得的质量范围可以告诉你从哪里开始，然后调整并检查真实结果。',
  items: [
    {
      title: '将 JPEG 压缩到 50KB',
      body: '对于这张 1600 × 953 照片，q20 输出 60.1KB，q10 输出 31.4KB。从 q10–q20 附近开始；降低尺寸通常比把质量压得这么低更好。',
      quality: 'q10–q20',
      measured: 'q20 时 60.1KB · q10 时 31.4KB',
    },
    {
      title: '将 JPEG 压缩到 100KB',
      body: '同一照片在 q40 时输出 106.6KB，q30 时输出 85.1KB。从 q30–q40 附近开始，如果结果仍超过 100KB，再降低最大尺寸。',
      quality: 'q30–q40',
      measured: 'q40 时 106.6KB · q30 时 85.1KB',
    },
    {
      title: '将 JPEG 压缩到 200KB',
      body: 'q70 时照片输出 179.4KB；q60 输出 148.9KB，q80 输出 251.8KB。从 q70 附近开始并检查输出。',
      quality: 'q70 附近',
      measured: 'q70 时 179.4KB · q60 时 148.9KB',
    },
    {
      title: '将 JPEG 压缩到 500KB',
      body: '这张照片在 q90 时已经低于 500KB（335.3KB）。类似图片可从 q90 开始；更大或更精细的文件可能需要更低质量。',
      quality: 'q90 或更高',
      measured: 'q90 时 335.3KB',
    },
  ],
  note: '在 Chromium 中使用 378.3KB、1600 × 953 样本测得。目标大小取决于细节和尺寸；工作区会在下载前显示真实结果。',
  ctaLabel: '用你的 JPEG 试试',
  ctaHref: '#tool',
};

const JA: JpegTargetSizeContent = {
  eyebrow: '目標サイズ',
  title: 'JPEGを50KB、100KB、200KB、500KBに圧縮',
  subtitle:
    '目標サイズはエンコーダーの単一設定ではありません。計測した品質範囲は開始点を示します。その後調整し、実際の結果を確認してください。',
  items: [
    {
      title: 'JPEGを50KBに圧縮',
      body: 'この1600 × 953の写真では、q20で60.1KB、q10で31.4KBになりました。q10〜q20付近から開始してください。品質を極端に下げるより、寸法を小さくする方が通常は適しています。',
      quality: 'q10〜q20',
      measured: 'q20で60.1KB · q10で31.4KB',
    },
    {
      title: 'JPEGを100KBに圧縮',
      body: '同じ写真では、q40で106.6KB、q30で85.1KBになりました。q30〜q40付近から開始し、結果がまだ100KBを超える場合は最大寸法を小さくしてください。',
      quality: 'q30〜q40',
      measured: 'q40で106.6KB · q30で85.1KB',
    },
    {
      title: 'JPEGを200KBに圧縮',
      body: 'q70で写真は179.4KB、q60で148.9KB、q80で251.8KBになりました。q70付近から開始し、出力を確認してください。',
      quality: 'q70付近',
      measured: 'q70で179.4KB · q60で148.9KB',
    },
    {
      title: 'JPEGを500KBに圧縮',
      body: 'この写真はq90ですでに500KB未満（335.3KB）です。同様の画像はq90から開始してください。より大きい、または詳細なファイルはより低い品質が必要な場合があります。',
      quality: 'q90以上',
      measured: 'q90で335.3KB',
    },
  ],
  note: 'Chromiumで378.3KB、1600 × 953のサンプルを計測しました。目標サイズはディテールと寸法に依存し、ワークスペースにはダウンロード前の実際の結果が表示されます。',
  ctaLabel: '自分のJPEGで試す',
  ctaHref: '#tool',
};

export function getJpegTargetSizeContent(locale: Locale): JpegTargetSizeContent {
  if (locale === 'fr') {
    return FR;
  }
  if (locale === 'ru') {
    return RU;
  }
  if (locale === 'es') {
    return ES;
  }
  if (locale === 'de') {
    return DE;
  }
  if (locale === 'ko') {
    return KO;
  }
  if (locale === 'zh') {
    return ZH;
  }
  if (locale === 'ja') {
    return JA;
  }
  if (locale === 'pt') {
    return PT;
  }
  if (locale === 'ar') {
    return AR;
  }
  return EN;
}

const PT: JpegTargetSizeContent = {
  eyebrow: 'Tamanho alvo',
  title: 'Comprimir JPEG para 50 KB, 100 KB, 200 KB ou 500 KB',
  subtitle:
    'O tamanho alvo não é uma única configuração do codificador. Estas faixas de qualidade medidas mostram por onde começar; depois ajuste e verifique o resultado real.',
  items: [
    {
      title: 'Comprimir JPEG para 50 KB',
      body: 'Para esta foto de 1600 × 953, q20 produziu 60,1 KB e q10 produziu 31,4 KB. Comece em torno de q10–q20; reduzir as dimensões costuma ser melhor do que baixar tanto a qualidade.',
      quality: 'q10–q20',
      measured: '60,1 KB em q20 · 31,4 KB em q10',
    },
    {
      title: 'Comprimir JPEG para 100 KB',
      body: 'A mesma foto produziu 106,6 KB em q40 e 85,1 KB em q30. Comece em torno de q30–q40 e reduza a dimensão máxima se o resultado ainda passar de 100 KB.',
      quality: 'q30–q40',
      measured: '106,6 KB em q40 · 85,1 KB em q30',
    },
    {
      title: 'Comprimir JPEG para 200 KB',
      body: 'Em q70 a foto produziu 179,4 KB; q60 produziu 148,9 KB e q80 produziu 251,8 KB. Comece em torno de q70 e verifique a saída.',
      quality: 'em torno de q70',
      measured: '179,4 KB em q70 · 148,9 KB em q60',
    },
    {
      title: 'Comprimir JPEG para 500 KB',
      body: 'Esta foto já está abaixo de 500 KB em q90 (335,3 KB). Comece em q90 para imagens semelhantes; arquivos maiores ou com mais detalhes podem precisar de qualidade mais baixa.',
      quality: 'q90 ou superior',
      measured: '335,3 KB em q90',
    },
  ],
  note: 'Medido na amostra de 378,3 KB e 1600 × 953 no Chromium. O tamanho alvo depende de detalhes e dimensões; a área de trabalho mostra o resultado real antes do download.',
  ctaLabel: 'Testar com seu JPEG',
  ctaHref: '#tool',
};

const AR: JpegTargetSizeContent = {
  eyebrow: 'الحجم المستهدف',
  title: 'اضغط JPEG إلى 50 KB أو 100 KB أو 200 KB أو 500 KB',
  subtitle:
    'الحجم المستهدف ليس إعدادًا واحدًا في المرمّز. توضح نطاقات الجودة المقاسة هذه من أين تبدأ، ثم اضبط وتحقق من النتيجة الفعلية.',
  items: [
    {
      title: 'ضغط JPEG إلى 50 KB',
      body: 'لهذه الصورة بقياس 1600 × 953، أنتج q20 ملفًا بحجم 60.1 KB وأنتج q10 ملفًا بحجم 31.4 KB. ابدأ حول q10–q20؛ تقليل الأبعاد عادةً أفضل من خفض الجودة إلى هذا الحد.',
      quality: 'q10–q20',
      measured: '60.1 KB عند q20 · 31.4 KB عند q10',
    },
    {
      title: 'ضغط JPEG إلى 100 KB',
      body: 'أنتجت الصورة نفسها 106.6 KB عند q40 و85.1 KB عند q30. ابدأ حول q30–q40، ثم قلّل الأبعاد القصوى إذا تجاوز الناتج 100 KB.',
      quality: 'q30–q40',
      measured: '106.6 KB عند q40 · 85.1 KB عند q30',
    },
    {
      title: 'ضغط JPEG إلى 200 KB',
      body: 'عند q70 أنتجت الصورة 179.4 KB؛ وأنتج q60 ملفًا بحجم 148.9 KB وأنتج q80 ملفًا بحجم 251.8 KB. ابدأ حول q70 وتحقق من الإخراج.',
      quality: 'حول q70',
      measured: '179.4 KB عند q70 · 148.9 KB عند q60',
    },
    {
      title: 'ضغط JPEG إلى 500 KB',
      body: 'هذه الصورة أصغر من 500 KB بالفعل عند q90 (335.3 KB). ابدأ عند q90 للصور المشابهة؛ وقد تحتاج الملفات الأكبر أو الأكثر تفصيلًا إلى جودة أقل.',
      quality: 'q90 أو أعلى',
      measured: '335.3 KB عند q90',
    },
  ],
  note: 'قيست على عينة بقياس 1600 × 953 وحجم 378.3 KB في Chromium. يعتمد الحجم المستهدف على التفاصيل والأبعاد؛ تعرض مساحة العمل النتيجة الفعلية قبل التنزيل.',
  ctaLabel: 'جرّب صورتك JPEG',
  ctaHref: '#tool',
};
