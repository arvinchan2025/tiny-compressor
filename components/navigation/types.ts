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

export interface NavigationTechnique {
  icon: string;
  title: string;
  description: string;
}

export interface NavigationStep {
  step: string;
  title: string;
  description: string;
}

export interface NavigationBestPractice {
  category: string;
  tips: string[];
}

export interface NavigationFaq {
  question: string;
  answer: string;
}
