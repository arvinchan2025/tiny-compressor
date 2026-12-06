import type { HomeContent } from './homeContent';

/**
 * Arabic homepage copy. Mirrors the English structure so every section,
 * ordered list and card shape stays in sync across locales.
 */
export const HOME_AR: HomeContent = {
  seo: {
    title: 'ضاغط الصور المجاني والسريع عبر الإنترنت | TinyCompressor',
    description:
      'اضغط صور JPG وPNG وWebP وAVIF داخل متصفحك. اضبط الجودة، قارن النتيجة، ونزّل الملف — بلا رفع وبلا تسجيل وبلا علامة مائية.',
  },
  hero: {
    eyebrow: 'ضاغط الصور المجاني عبر الإنترنت',
    title: 'صور أخف مع ضاغط الصور، بلا رفع.',
    subtitle:
      'أفلت صورة JPG أو PNG أو WebP أو AVIF. اضبط الجودة، قارن النتيجة، ونزّل الملف — كل شيء داخل متصفحك.',
    trust: [
      { label: 'بلا رفع' },
      { label: 'بلا تسجيل' },
      { label: 'بلا علامة مائية' },
    ],
    browseLabel: 'تصفح جميع الأدوات ({count})',
    imageAlt: 'صورة اختبار يستخدمها الضاغط السريع في TinyCompressor',
  },
  quick: {
    quickLabel: 'ضغط سريع',
    localLabel: 'محلي',
    dropTitle: 'أفلت صورة هنا',
    dropHint: 'أو تصفح الملفات',
    browse: 'تصفح الملفات',
    formatsHint: 'JPG، PNG، WebP، AVIF',
    gifBmpHint: 'GIF/BMP؟',
    fullTool: 'فتح الضاغط الكامل',
    quality: 'الجودة',
    smaller: 'أصغر',
    sharper: 'أكثر وضوحًا',
    lossless: 'تحسين بلا فقدان',
    losslessValue: 'بلا فقدان',
    compress: 'ضغط الصورة',
    processing: 'جارٍ الضغط محليًا…',
    output: 'النتيجة',
    download: 'تنزيل',
    downloadOriginal: 'تنزيل الأصل',
    another: 'ضغط صورة أخرى',
    advanced: 'إعدادات متقدمة',
    original: 'الأصل',
    savedLabel: 'توفير',
    largerLabel: 'زيادة',
    percentSmaller: 'أصغر بنسبة {percent}%',
    percentLarger: 'أكبر بنسبة {percent}%',
    keepOriginal: 'النتيجة ليست أصغر — تم الاحتفاظ بالأصل.',
    localNote: 'تبقى الملفات على جهازك.',
    batchOpening: 'جارٍ فتح الضاغط الكامل…',
    errorUnsupported:
      'تنسيق غير مدعوم. اختر JPG أو PNG أو WebP أو AVIF للضغط السريع.',
    errorMixed:
      'اختر صورًا من التنسيق نفسه. اضغط التنسيقات المختلفة في دفعات منفصلة.',
    errorFailed: 'تعذرت معالجة الصورة. جرّب ملفًا آخر.',
    errorOpening: 'تعذر فتح الضاغط الكامل. حاول مرة أخرى.',
  },
  shelf: {
    eyebrow: 'الأدوات',
    title: 'رف واحد. كل التنسيقات.',
    allLabel: 'جميع الأدوات ({count})',
    compressLabel: 'ضغط',
    convertLabel: 'تحويل',
    experimentalLabel: 'تجريبي',
    formats: [
      {
        id: 'jpeg',
        label: 'JPG',
        description: 'صور فوتوغرافية وبريد إلكتروني — الخيار الآمن.',
        compressPath: '/compressor/compress-jpeg',
        convertPath: '/converter',
      },
      {
        id: 'png',
        label: 'PNG',
        description: 'لقطات شاشة وشعارات وشفافية.',
        compressPath: '/compressor/compress-png',
        convertPath: '/converter',
      },
      {
        id: 'webp',
        label: 'WebP',
        description: 'صور ويب حديثة، أخف من JPG.',
        compressPath: '/compressor/compress-webp',
        convertPath: '/converter',
      },
      {
        id: 'avif',
        label: 'AVIF',
        description: 'ضغط من الجيل الجديد، بدعم أحدث.',
        compressPath: '/compressor/compress-avif',
        convertPath: '/converter',
      },
      {
        id: 'gif',
        label: 'GIF',
        description: 'رسوم متحركة بسيطة؛ ضغط تجريبي.',
        compressPath: '/compressor/compress-gif',
        experimental: true,
      },
      {
        id: 'bmp',
        label: 'BMP',
        description: 'صور نقطية قديمة؛ حوّلها إلى PNG أو WebP.',
        compressPath: '/compressor/compress-bmp',
        experimental: true,
      },
    ],
    tasks: [
      { label: 'تحويل', meta: '10 أزواج', href: '/converter' },
      { label: 'تغيير الحجم', meta: 'الضلع الأطول', href: '/compressor/resize' },
      { label: 'PDF', meta: 'تقليل الحجم', href: '/compressor/compress-pdf' },
      { label: 'فيديو', meta: 'MP4 وWebM', href: '/compressor/compress-video' },
    ],
  },
  useCases: {
    eyebrow: 'كيف أفعل ذلك',
    title: 'مهام شائعة، مع إجابات.',
    subtitle: 'إجابات قصيرة خطوة بخطوة للمهام الشائعة على الصور.',
    browseLabel: 'تصفح جميع الأدوات',
    items: [
      {
        id: 'jpeg-web',
        tag: '01 / ضغط',
        format: 'JPG',
        question: 'كيف أضغط صورة JPEG للويب؟',
        answer:
          'استخدم ضاغط JPEG، واضبط الجودة قرب 75–85، وقارن المعاينة ثم نزّل الملف. القيم الأقل تقلل الحجم أكثر لكنها تزيل تفاصيل.',
        steps: ['رفع', 'ضبط الجودة', 'تنزيل'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'فتح ضاغط JPEG',
      },
      {
        id: 'png-lossless',
        tag: '02 / ضغط',
        format: 'PNG',
        question: 'كيف أقلل حجم PNG دون فقدان الشفافية؟',
        answer:
          'ضغط PNG بلا فقدان، لذا لا ينطبق عليه منزلق الجودة. أعد ترميز PNG أو حوّله إلى WebP عندما تحتاج إلى ملف أصغر.',
        steps: ['رفع', 'تحسين', 'تنزيل'],
        href: '/compressor/compress-png',
        linkLabel: 'فتح ضاغط PNG',
      },
      {
        id: 'png-to-jpg',
        tag: '03 / تحويل',
        format: 'PNG → JPG',
        question: 'كيف أحوّل PNG إلى JPG؟',
        answer:
          'استخدم محوّل PNG إلى JPG للصور أو الملفات الأصغر. لا يدعم JPG الشفافية؛ تحقق من المعاينة قبل التنزيل.',
        steps: ['رفع', 'تحويل', 'تنزيل'],
        href: '/converter/convert-png-to-jpg',
        linkLabel: 'فتح PNG → JPG',
      },
      {
        id: 'jpg-to-webp',
        tag: '04 / تحويل',
        format: 'JPG → WebP',
        question: 'كيف أحوّل JPG إلى WebP؟',
        answer:
          'استخدم محوّل JPG إلى WebP للحصول على صور ويب أصغر. يدعم WebP المتصفحات الحديثة؛ احتفظ بنسخة JPG احتياطية للمتصفحات القديمة.',
        steps: ['رفع', 'تحويل', 'تنزيل'],
        href: '/converter/convert-jpg-to-webp',
        linkLabel: 'فتح JPG → WebP',
      },
      {
        id: 'resize-web',
        tag: '05 / تغيير الحجم',
        format: 'JPG · PNG · WebP',
        question: 'كيف أغيّر حجم صورة لموقع ويب؟',
        answer:
          'حدد الضلع الأطول بالحجم الذي يحتاجه التصميم؛ تحافظ أداة تغيير الحجم على نسبة العرض إلى الارتفاع.',
        steps: ['رفع', 'تحديد الحجم الأقصى', 'تنزيل'],
        href: '/compressor/resize',
        linkLabel: 'فتح أداة تغيير الحجم',
      },
      {
        id: 'batch',
        tag: '06 / دفعة',
        format: 'ملفات متعددة',
        question: 'كيف أضغط عدة صور دفعة واحدة؟',
        answer:
          'افتح الضاغط الكامل، وأضف الملفات إلى دفعة، واضبط الجودة العامة، واستبدل أي ملف إذا لزم، ثم ابدأ معالجة واحدة.',
        steps: ['إضافة ملفات', 'ضبط الجودة', 'بدء'],
        href: '/compressor/compress-jpeg',
        linkLabel: 'فتح الضاغط بالدفعات',
      },
    ],
  },
  proof: {
    eyebrow: 'داخل الأداة',
    title: 'هذه هي الأداة الحقيقية.',
    subtitle:
      'قائمة معالجة، جودة لكل ملف، ومعاينة قبل/بعد — مأخوذة من مساحة العمل الفعلية.',
    caption: 'marketing-landscape.jpg · 612.0 KB → 72.7 KB · أصغر بنسبة 88%',
    callouts: [
      {
        title: 'قائمة المعالجة',
        description:
          'أضف عدة صور ثم ابدأ معالجة واحدة. تحتفظ القائمة بكل دفعة منفصلة.',
      },
      {
        title: 'جودة لكل ملف',
        description:
          'استخدم جودة عامة ثم استبدل أي ملف يحتاج إلى معالجة مختلفة.',
      },
      {
        title: 'معاينة قبل/بعد',
        description:
          'قارن النتيجة الفعلية، وتحقق من البايتات الموفرة، ونزّل فقط عندما تكون راضيًا عن النتيجة.',
      },
    ],
    linkLabel: 'فتح الضاغط الكامل',
    image: {
      src: '/design/home-workspace-mobile.webp',
      width: 716,
      height: 1503,
      alt: 'مساحة عمل TinyCompressor على الهاتف تعرض ضغط JPEG مكتملًا',
    },
  },
  faq: {
    eyebrow: 'الأسئلة الشائعة',
    title: 'أسئلة، ومُجاب عنها.',
    subtitle: 'الضغط والخصوصية وتفاصيل التنسيقات — بلا متاهة من الحروف الصغيرة.',
    items: [
      {
        question: 'هل TinyCompressor مجاني فعلًا؟',
        answer: 'نعم. لا حساب ولا اشتراك ولا علامة مائية.',
      },
      {
        question: 'هل يتم رفع ملفاتي؟',
        answer:
          'تعمل أدوات الصور داخل متصفحك، لذا تبقى صورك على جهازك. لا حاجة إلى رفع للضغط أو التحويل أو تغيير الحجم.',
      },
      {
        question: 'ما تنسيقات الصور التي يمكنني ضغطها؟',
        answer:
          'JPG وPNG وWebP وAVIF هي تنسيقات الضغط التي تم التحقق منها. تتوفر GIF وBMP في الأدوات الكاملة لكنها موسومة كتجريبية؛ ولتلك التنسيقات يكون التحويل هو المسار الأكثر أمانًا.',
      },
      {
        question: 'هل يمكنني معالجة أكثر من صورة؟',
        answer:
          'نعم. افتح الضاغط الكامل لاستخدام قائمة المعالجة وإعدادات الجودة العامة والتعديلات لكل ملف.',
      },
      {
        question: 'كيف أختار الجودة المناسبة؟',
        answer:
          'تستخدم JPEG وWebP وAVIF منزلق الجودة. يتم تحسين PNG بلا فقدان، لذا لا ينطبق عليه المنزلق نفسه.',
      },
      {
        question: 'ماذا يحدث إذا كانت النتيجة أكبر؟',
        answer:
          'ترى دائمًا الحجم الفعلي قبل وبعد قبل التنزيل. إذا لم يكن الناتج أصغر، فاحتفظ بالأصل.',
      },
    ],
  },
  cta: {
    title: 'اجعل الصورة القادمة أخف.',
    subtitle: 'مجاني، محلي في المتصفح، وبلا تسجيل.',
    primary: 'ضغط صورة',
    secondary: 'تصفح جميع الأدوات',
  },
};
