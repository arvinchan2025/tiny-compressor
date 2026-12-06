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
  video: 'فيديو',
  resize: 'صورة',
};

const CONVERSION_NOTE: Record<string, string> = {
  'png-to-jpg':
    'لا يدعم JPG الشفافية، لذا لن تبقى المناطق الشفافة بعد التحويل.',
  'jpg-to-png':
    'PNG بلا فقدان، وعادةً ينتج ملفًا أكبر من JPG الأصلي.',
  'jpg-to-webp':
    'يدعم WebP المتصفحات الحديثة؛ احتفظ بنسخة JPG احتياطية إذا كنت تحتاج إلى دعم المتصفحات القديمة.',
  'png-to-webp':
    'يمكن لـ WebP الحفاظ على الشفافية، وغالبًا ينتج ملفًا أصغر من PNG.',
  'webp-to-jpg':
    'لا يدعم JPG الشفافية؛ تحقق من المعاينة قبل التنزيل.',
  'webp-to-png':
    'PNG بلا فقدان، وقد ينتج ملفًا أكبر من WebP الأصلي.',
  'jpg-to-avif':
    'يعتمد إخراج AVIF على دعم الترميز في المتصفح؛ تحقق من النتيجة قبل نشرها.',
  'png-to-avif':
    'يعتمد إخراج AVIF على دعم الترميز في المتصفح؛ تحقق من النتيجة قبل نشرها.',
  'webp-to-avif':
    'يعتمد إخراج AVIF على دعم الترميز في المتصفح؛ تحقق من النتيجة قبل نشرها.',
  'heic-to-jpg':
    'فك ترميز HEIC غير متاح في مسار المتصفح الحالي. لم يتم التحقق من هذا المسار.',
};

function label(value: string | undefined): string {
  if (!value) {
    return 'ملف';
  }
  return FORMAT_LABEL[value] ?? value.toUpperCase();
}

/**
 * Arabic version of the shared how-to copy. The steps mirror the English
 * implementation and are reused verbatim in HowTo JSON-LD.
 */
export function getToolHowToAr({
  category,
  format,
  targetFormat,
}: Omit<GetToolHowToParams, 'locale'>): ToolHowTo {
  if (category === 'converters' && format === 'heic') {
    return {
      title: 'توفر تحويل HEIC',
      description:
        'هذا المسار تجريبي: لا تتضمن مسار المتصفح الحالي أداة لفك ترميز HEIC، لذا لا يتوفر التحويل افتراضيًا.',
      steps: [
        {
          name: 'تحقق من أداة فك الترميز',
          text: 'لا تستطيع معظم المتصفحات فك ترميز HEIC/HEIF دون ترميز نظام. لا يتضمن هذا المسار أداة كهذه.',
        },
        {
          name: 'استخدم أداة تدعم فك الترميز',
          text: 'حوّل الملف باستخدام iOS/macOS أو أداة صور سطح مكتب أو محوّل سحابي يدعم HEIC.',
        },
        {
          name: 'استخدم JPG هنا',
          text: 'بعد الحصول على JPG، استخدم ضاغط JPEG أو مسارات التحويل المدعومة.',
        },
      ],
    };
  }

  if (category === 'converters') {
    const source = label(format);
    const target = label(targetFormat);
    const note =
      CONVERSION_NOTE[`${format}-to-${targetFormat ?? ''}`] ??
      'تحقق من المعاينة قبل تنزيل الملف المحوّل.';

    return {
      title: `كيفية تحويل ${source} إلى ${target}`,
      description:
        'يعيد المحوّل ترميز الصورة في متصفحك. أضف ملفًا، وابدأ التحويل، ثم نزّل النتيجة.',
      steps: [
        {
          name: `إضافة ملف ${source}`,
          text: `أفلت صورة ${source} في مساحة العمل. تبقى الملفات على جهازك.`,
        },
        {
          name: 'بدء التحويل',
          text: `يعيد المحوّل ترميز الصورة إلى ${target}. ${note}`,
        },
        {
          name: 'تنزيل النتيجة',
          text: 'قارن المعاينة ونزّل الملف المحوّل عندما تبدو النتيجة صحيحة.',
        },
      ],
    };
  }

  if (format === 'resize') {
    return {
      title: 'كيفية تغيير حجم صورة',
      description:
        'حدد الضلع الأطول الذي تحتاجه واحتفظ بنسبة العرض إلى الارتفاع الأصلية. يعمل تغيير الحجم في متصفحك.',
      steps: [
        {
          name: 'إضافة صورة',
          text: 'أفلت ملف JPG أو PNG أو WebP أو AVIF أو GIF أو BMP في مساحة العمل.',
        },
        {
          name: 'تحديد الضلع الأطول',
          text: 'أدخل الأبعاد القصوى بالبكسل. تقوم الأداة بتحجيم الضلع الأطول وتحافظ على نسبة العرض إلى الارتفاع.',
        },
        {
          name: 'تنزيل النتيجة',
          text: 'ابدأ المعالجة، وقارن أبعاد الناتج، ونزّل الصورة بعد تغيير الحجم.',
        },
      ],
    };
  }

  if (format === 'pdf') {
    return {
      title: 'كيفية ضغط PDF',
      description:
        'أعد حفظ PDF باستخدام تدفقات الكائنات وأزل بيانات المستند الوصفية. لا تتم إعادة ضغط الصور المضمنة.',
      steps: [
        {
          name: 'إضافة ملف PDF',
          text: 'أفلت ملف PDF حتى 100 ميجابايت في مساحة العمل. تتم معالجة الملف في متصفحك.',
        },
        {
          name: 'بدء الضغط',
          text: 'أعد بناء PDF دون بيانات وصفية. لا يتم إجراء OCR أو استخراج نص أو إعادة ترميز صور.',
        },
        {
          name: 'تنزيل النتيجة',
          text: 'تحقق من حجم الناتج. يُحتفظ بالأصل عندما لا يكون الملف المعاد بناؤه أصغر.',
        },
      ],
    };
  }

  if (format === 'video') {
    return {
      title: 'كيفية ضغط فيديو',
      description:
        'تعيد أداة الفيديو الترميز في المتصفح. تعتمد النتائج على ترميز الإدخال ومدته وأداء الجهاز.',
      steps: [
        {
          name: 'إضافة فيديو',
          text: 'أفلت ملف MP4 أو WebM في مساحة العمل. تعمل الحاويات الأخرى فقط عندما يستطيع متصفحك فك ترميزها.',
        },
        {
          name: 'اختيار الإعدادات',
          text: 'يستخدم الوضع الافتراضي مُرمّز المتصفح. ينزّل وضع FFmpeg المتقدم وقت تشغيل (نحو 31 ميجابايت عند أول استخدام).',
        },
        {
          name: 'البدء والتنزيل',
          text: 'شغّل المهمة وتحقق من حجم الناتج الفعلي. قد تنتج بعض الفيديوهات المضغوطة مسبقًا ملفًا أكبر؛ احتفظ بالأصل إذا حدث ذلك.',
        },
      ],
    };
  }

  const formatLabel = label(format);
  const experimental = format === 'gif' || format === 'bmp';
  const qualityNote =
    format === 'png'
      ? 'ضغط PNG بلا فقدان؛ لا ينطبق منزلق الجودة.'
      : experimental
        ? `${formatLabel}: لا يستخدم الضغط منزلق الجودة. حدد أبعادًا قصوى إذا احتجت إلى ملف أصغر، وتحقق من الناتج قبل النشر.`
        : 'اختر مستوى جودة. القيم الأقل تقلل الحجم أكثر لكنها تزيل تفاصيل.';

  return {
    title: experimental
      ? `كيفية استخدام ضاغط ${formatLabel}`
      : `كيفية ضغط صورة ${formatLabel}`,
    description: experimental
      ? `ضغط ${formatLabel} تجريبي. التحويل إلى تنسيق حديث هو المسار الأكثر أمانًا عادةً.`
      : 'أضف صورة واحدة أو أكثر، واضبط الجودة أو الأبعاد، ثم ابدأ الدفعة ونزّل النتائج.',
    steps: [
      {
        name: `إضافة ملف ${formatLabel}`,
        text: `أفلت صورة ${formatLabel} أو أكثر في مساحة العمل. تبقى الملفات في متصفحك.`,
      },
      {
        name:
          format === 'png' || experimental
            ? 'تحديد الأبعاد'
            : 'ضبط الجودة أو الأبعاد',
        text:
          format === 'png' || experimental
            ? qualityNote
            : `${qualityNote} استخدم الإعدادات لكل ملف عندما تحتاج دفعة إلى معالجة مختلفة.`,
      },
      {
        name: 'البدء والتنزيل',
        text: 'اضغط بدء المعالجة، وتحقق من الحجم الفعلي قبل وبعد، ثم نزّل النتيجة.',
      },
    ],
  };
}
