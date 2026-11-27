/**
 * 批次 7e：把翻译数据里的历史 emoji 图标逐步映射到 StandardIcon。
 *
 * 这是渐进迁移层：命中映射时渲染 SVG，未命中时调用方继续渲染原 emoji，
 * 因此不需要一次性改动 11 个语言的 JSON，也不会让缺失映射的页面变空。
 */
const emojiIconMap: Record<string, string> = {
  '🎨': 'palette',
  '📱': 'smartphone',
  '🌐': 'globe',
  '🌍': 'globe',
  '✨': 'sparkles',
  '🚀': 'sparkles',
  '🧠': 'sparkles',
  '🔍': 'search',
  '🛠️': 'settings',
  '🗜️': 'compress',
  '🔄': 'convert',
  '⚡': 'speed',
  '⚠️': 'warning',
  '🎬': 'video',
  '🎥': 'video',
  '📧': 'mail',
  '✉️': 'mail',
  '🔒': 'security',
  '🔐': 'security',
  '🛡️': 'security',
  '💾': 'save',
  '🖼️': 'image',
  '🎯': 'target',
  '📸': 'camera',
  '📷': 'camera',
  '📄': 'file',
  '📝': 'file',
  '⚙️': 'settings',
  '🔧': 'settings',
  '💻': 'monitor',
  '🖥️': 'monitor',
  '📐': 'resize',
  '📦': 'package',
  '🎮': 'gamepad',
  '🛒': 'shopping-cart',
  '📉': 'trending-down',
  '🎛️': 'sliders',
  '🖨️': 'printer',
  '📊': 'bar-chart',
  '📈': 'bar-chart',
  '📁': 'folder',
  '🗂️': 'folder',
  '📋': 'file',
  '📰': 'file',
  '📚': 'file',
  '⬇️': 'download',
  '📤': 'upload',
  '✓': 'check',
  '❌': 'error',
};

/** 返回 StandardIcon 可识别的图标名；无映射时返回 null。 */
export function resolveIconName(value: string | undefined): string | null {
  if (!value) {
    return null;
  }

  return emojiIconMap[value.trim()] ?? null;
}
