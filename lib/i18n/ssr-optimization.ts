/**
 * 服务端渲染优化
 * 在服务端预加载翻译，避免水合错误
 */

import type { Locale } from '../i18n';
import type {
  TranslationDictionary,
  TranslationValue,
} from '@/types/i18n';

export type Dictionary = TranslationDictionary;
export type { TranslationValue };

// 服务端翻译缓存
const serverTranslationsCache = new Map<string, Dictionary>();

// 服务端加载翻译
export async function loadServerTranslations(
  module: string,
  locale: Locale
): Promise<Dictionary> {
  const cacheKey = `${locale}/${module}`;

  if (serverTranslationsCache.has(cacheKey)) {
    return serverTranslationsCache.get(cacheKey)!;
  }

  try {
    const data = await import(
      `@/lib/i18n/translations/${locale}/${module}.json`
    );
    // JSON 模块的类型是具体对象字面量，不带索引签名；统一收敛为 Dictionary。
    const translations = (data.default ?? data) as Dictionary;
    serverTranslationsCache.set(cacheKey, translations);
    return translations;
  } catch (error) {
    console.warn(`Failed to load server translations for ${cacheKey}:`, error);
    return {};
  }
}

// 获取服务端翻译
export function getServerTranslations(
  locale: Locale,
  module: string
): Dictionary {
  const cacheKey = `${locale}/${module}`;
  return serverTranslationsCache.get(cacheKey) ?? {};
}

// 清理缓存
export function clearServerTranslationsCache(): void {
  serverTranslationsCache.clear();
}

function getValue(
  dictionary: Dictionary,
  key: string
): TranslationValue | undefined {
  return key.split('.').reduce<TranslationValue | undefined>(
    (current, part) => {
      if (
        current === null ||
        typeof current !== 'object' ||
        Array.isArray(current)
      ) {
        return undefined;
      }

      return current[part];
    },
    dictionary
  );
}

/**
 * 读取嵌套字符串；缺失或非字符串时返回 undefined。
 * 用于页面/结构化数据中需要 string 的字段，避免把 TranslationValue
 * 直接传给只接受 string 的 API。
 */
export function getTranslationString(
  dictionary: Dictionary,
  key: string
): string | undefined {
  const value = getValue(dictionary, key);
  return typeof value === 'string' ? value : undefined;
}

/**
 * 读取嵌套数组；缺失或非数组时返回 undefined。
 */
export function getTranslationArray(
  dictionary: Dictionary,
  key: string
): TranslationValue[] | undefined {
  const value = getValue(dictionary, key);
  return Array.isArray(value) ? value : undefined;
}

export type TranslationRecord = { [key: string]: string };

/**
 * Convert a translation array item into a flat record of its string fields.
 * Non-object items and non-string fields are ignored so section components can
 * render safely even when a locale is missing or has malformed data.
 */
function toTranslationRecord(
  value: TranslationValue
): TranslationRecord | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }

  const record: TranslationRecord = {};

  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string') {
      record[key] = entry;
    }
  }

  return record;
}

/**
 * Read a nested translation array as string records.
 * Missing/non-array values return an empty array (never undefined).
 */
export function getTranslationRecords(
  dictionary: Dictionary,
  key: string
): TranslationRecord[] {
  const value = getValue(dictionary, key);

  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    const record = toTranslationRecord(item);
    return record ? [record] : [];
  });
}

export type FaqTranslationItem = {
  question: string;
  answer: string;
} & { [key: string]: TranslationValue };

/**
 * FAQ 翻译节点守卫：只接受同时含 string question/answer 的对象。
 */
export function isFaqTranslationItem(
  value: TranslationValue
): value is FaqTranslationItem {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  return (
    typeof value['question'] === 'string' &&
    typeof value['answer'] === 'string'
  );
}

export function createTranslator(dictionary: Dictionary) {
  // 获取字符串翻译
  const t = (
    key: string,
    params?: Record<string, string | number>
  ): string => {
    const value = getValue(dictionary, key);

    if (typeof value !== 'string') {
      return key;
    }

    let result = value;

    if (params) {
      Object.entries(params).forEach(([name, replacement]) => {
        result = result.replace(
          new RegExp(
            `{{${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}}}`,
            'g'
          ),
          String(replacement)
        );
      });
    }

    return result;
  };

  // 获取数组、对象、数字、布尔值等
  const getTranslation = <T extends TranslationValue>(
    key: string
  ): T | undefined => {
    return getValue(dictionary, key) as T | undefined;
  };

  return {
    t,
    getTranslation,
    getRecords: (key: string): TranslationRecord[] =>
      getTranslationRecords(dictionary, key),
  };
}

export type ServerTranslator = ReturnType<typeof createTranslator>;
