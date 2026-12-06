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
  video: 'فيديو',
  resize: 'صورة',
  heic: 'HEIC',
};

function label(format: string | undefined): string {
  return format ? FORMAT_LABEL[format] ?? format.toUpperCase() : 'ملف';
}

/**
 * Arabic version of the factual "At a glance" rows. Keep values aligned with
 * the English implementation: these statements describe real tool behavior.
 */
export function getToolSpecsAr(
  category: string,
  format: string,
  targetFormat: string | undefined
): ToolSpecs {
  const subtitle =
    'السلوك الحالي لتنفيذ الأداة. تعتمد النتائج على الملف المدخل والإعدادات المختارة.';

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
        ? 'غير محفوظة — لا تحتوي JPG على قناة ألفا'
        : `${target} يمكنه الحفاظ على الشفافية؛ تُحفظ ألفا المصدر عند وجودها`;

    return {
      title: `مواصفات تحويل ${source} إلى ${target}`,
      subtitle,
      rows: [
        { label: 'المصدر', value: source, strong: true },
        { label: 'الهدف', value: target, strong: true },
        {
          label: 'الجودة',
          value: isLossyTarget
            ? '1–100؛ الافتراضي 80، يُستخدم لإخراج فاقد'
            : 'إخراج بلا فقدان؛ لا تتحكم الجودة في الترميز',
        },
        { label: 'الشفافية', value: transparency },
        { label: 'البيانات الوصفية', value: 'الاحتفاظ أو الإزالة' },
        {
          label: 'المعالجة',
          value: 'محلي في المتصفح؛ بلا رفع ملفات',
        },
        {
          label: 'الدفعة',
          value: isLossyTarget
            ? 'ملفات متعددة بإعدادات عامة ولكل ملف'
            : 'ملفات متعددة بإعدادات عامة',
        },
        ...(isExperimental
          ? [
              {
                label: 'الحالة',
                value:
                  format === 'heic'
                    ? 'تجريبي / غير متحقق — فك ترميز HEIC غير متاح'
                    : 'تجريبي / غير متحقق — يعتمد الإخراج على ترميز AVIF في المتصفح',
              },
            ]
          : []),
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'مواصفات أداة تغيير حجم الصور',
      subtitle,
      rows: [
        { label: 'الإدخال', value: 'JPG, PNG, WebP, AVIF, GIF, BMP' },
        { label: 'الإخراج', value: 'التنسيق نفسه الذي للإدخال' },
        {
          label: 'الأبعاد القصوى',
          value: 'الضلع الأطول، بالبكسل',
          strong: true,
        },
        { label: 'نسبة العرض إلى الارتفاع', value: 'محفوظة' },
        {
          label: 'المعالجة',
          value: 'محلي في المتصفح؛ بلا رفع ملفات',
        },
        {
          label: 'الدفعة',
          value: 'ملفات متعددة بإعدادات عامة ولكل ملف',
        },
        { label: 'الجودة', value: 'تعتمد على التنسيق؛ تحقق من الإخراج' },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'مواصفات ضاغط PDF',
      subtitle,
      rows: [
        { label: 'الإدخال', value: 'PDF', strong: true },
        { label: 'الإخراج', value: 'PDF', strong: true },
        { label: 'حد حجم الملف', value: '100 ميجابايت' },
        {
          label: 'المعالجة',
          value: 'محلي في المتصفح؛ بلا رفع ملفات',
        },
        { label: 'OCR', value: 'غير مدعوم' },
        { label: 'البيانات الوصفية', value: 'تُزال أثناء الضغط' },
        {
          label: 'إعادة ضغط الصور',
          value:
            'غير منفذة — تحتفظ الصور المضمنة بترميزها الأصلي',
        },
        {
          label: 'حجم الإخراج',
          value:
            'قد يبقى كما هو أو يزداد؛ يُحتفظ بالأصل عندما لا يكون الملف المعاد بناؤه أصغر',
        },
        {
          label: 'غير مناسب لـ',
          value: 'استخراج النص أو OCR أو تحرير محتوى المستند',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'مواصفات ضاغط الفيديو',
      subtitle,
      rows: [
        {
          label: 'الإدخال',
          value: 'MP4 / WebM عندما يستطيع المتصفح فك ترميز الترميز البرمجي',
        },
        {
          label: 'الإخراج',
          value:
            'WebM من مُرمّز المتصفح الافتراضي؛ يعتمد وضع FFmpeg على الإعدادات المختارة',
        },
        { label: 'حد حجم الملف', value: '500 ميجابايت' },
        {
          label: 'المحرك',
          value:
            'الافتراضي: MediaRecorder في المتصفح. المتقدم: FFmpeg.wasm (نحو 31 ميجابايت عند أول استخدام)',
        },
        {
          label: 'المعالجة',
          value:
            'محلي في المتصفح؛ يجلب وضع FFmpeg المتقدم وقت التشغيل من CDN',
        },
        {
          label: 'حجم الإخراج',
          value:
            'قد يزداد للمدخلات المضغوطة مسبقًا؛ احتفظ بالأصل إذا لزم',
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
      ? 'غير مستخدمة — يتم تحسين PNG بلا فقدان'
      : format === 'gif'
        ? 'غير مستخدمة — يعالج مُرمّز GIF الحالي إطارًا واحدًا'
        : format === 'bmp'
          ? 'غير مستخدمة — إخراج BMP بلا فقدان'
          : '1–100؛ الافتراضي 80';
  const transparencyValue =
    format === 'jpeg'
      ? 'غير مدعومة في JPEG'
      : format === 'gif'
        ? 'شفافية GIF أحادية اللون؛ تحقق من الإخراج المرمّز'
        : format === 'bmp'
          ? 'غير محفوظة بواسطة مُرمّز BMP'
          : 'مدعومة في التنسيق؛ تحقق من الإخراج';

  return {
    title: `مواصفات ضاغط ${formatLabel}`,
    subtitle,
    rows: [
      { label: 'الإدخال', value: formatLabel, strong: true },
      {
        label: 'الإخراج',
        value:
          format === 'gif'
            ? 'GIF فقط عندما يعيد المتصفح image/gif؛ تحقق من الإخراج'
            : formatLabel,
        strong: format !== 'gif',
      },
      { label: 'الجودة', value: qualityValue },
      ...(format === 'gif'
        ? [
            {
              label: 'الرسوم المتحركة',
              value: 'غير محفوظة — تتم معالجة إطار واحد فقط',
            },
          ]
        : []),
      {
        label: 'الأبعاد القصوى',
        value: 'اختياري؛ يتم تصغير الضلع الأطول نسبيًا',
      },
      {
        label: 'البيانات الوصفية',
        value: experimental
          ? 'غير محفوظة بواسطة هذا المرمّز'
          : 'الاحتفاظ أو الإزالة',
      },
      {
        label: 'المعالجة',
        value: 'محلي في المتصفح؛ بلا رفع ملفات',
      },
      {
        label: 'الدفعة',
        value: qualityUsed
          ? 'ملفات متعددة بإعدادات عامة ولكل ملف'
          : 'ملفات متعددة بإعدادات عامة',
      },
      { label: 'الشفافية', value: transparencyValue },
      {
        label: 'إدخال HEIC',
        value: 'غير مدعوم في مسار المتصفح الحالي',
      },
      ...(format === 'avif'
        ? [
            {
              label: 'دعم المتصفح',
              value: 'يعتمد ترميز AVIF على المتصفح',
            },
          ]
        : []),
      ...(experimental
        ? [
            {
              label: 'الحالة',
              value: 'تجريبي؛ تحقق من الإخراج قبل النشر',
            },
          ]
        : []),
    ],
  };
}
