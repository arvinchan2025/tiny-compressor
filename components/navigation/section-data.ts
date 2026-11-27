/** 批次 7h：把 hub 翻译数据收敛为 section 组件使用的类型。 */

import type {
  TranslationRecord,
  TranslationValue,
} from '@/lib/i18n/ssr-optimization';
import type {
  NavigationBestPractice,
  NavigationFaq,
  NavigationStep,
  NavigationTechnique,
} from './types';

export function toTechniques(
  records: TranslationRecord[]
): NavigationTechnique[] {
  return records.map((record) => ({
    icon: record['icon'] ?? '✨',
    title: record['title'] ?? '',
    description: record['description'] ?? '',
  }));
}

export function toSteps(records: TranslationRecord[]): NavigationStep[] {
  return records.map((record) => ({
    step: record['step'] ?? '',
    title: record['title'] ?? '',
    description: record['description'] ?? '',
  }));
}

export function toFaqs(records: TranslationRecord[]): NavigationFaq[] {
  return records.map((record) => ({
    question: record['question'] ?? '',
    answer: record['answer'] ?? '',
  }));
}

export function toBestPractices(
  value: TranslationValue | undefined
): NavigationBestPractice[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((entry) => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      return [];
    }

    const category =
      typeof entry['category'] === 'string' ? entry['category'] : '';
    if (!category) {
      return [];
    }

    const rawTips = entry['tips'];
    const tips = Array.isArray(rawTips)
      ? rawTips.filter((tip): tip is string => typeof tip === 'string')
      : [];

    return [{ category, tips }];
  });
}
