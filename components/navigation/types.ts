/** 批次 7g：hub 页 Hero / Tools 的共享数据类型。 */

export interface NavigationStat {
  number: string;
  label: string;
}

export interface NavigationTool {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  /** Legacy emoji, used only when the SVG icon name is unknown. */
  icon: string;
  href: string;
  features: string[];
  stats: string;
  buttonText?: string;
  popular?: boolean;
  /** Registry-driven; false renders the Experimental badge. */
  indexable?: boolean;
}

export interface NavigationToolLabels {
  popular: string;
  experimental: string;
  keyFeatures: string;
}
