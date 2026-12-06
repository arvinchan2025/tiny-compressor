export interface ToolDepthProofContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel: string;
  afterLabel: string;
  dragLabel: string;
  width: number;
  height: number;
  dimensions: string;
  result: string;
  /** Optional measured duration, shown next to the before/after sizes. */
  time?: string;
  /** Optional related converter links rendered with the proof block. */
  links?: Array<{
    label: string;
    href: string;
  }>;
  note: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface ToolDepthFormatCard {
  title: string;
  body: string;
  badge?: string;
  href?: string;
  linkLabel?: string;
}

export interface ToolDepthFormatsContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  cards: ToolDepthFormatCard[];
  note: string;
}

export type ToolDepthChangeTone = 'positive' | 'warning' | 'neutral';

export interface ToolDepthExampleRow {
  sample: string;
  dimensions: string;
  quality: string;
  before: string;
  after: string;
  change: string;
  changeTone?: ToolDepthChangeTone;
}

export interface ToolDepthExamplesContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  columns: {
    sample: string;
    dimensions: string;
    quality: string;
    before: string;
    after: string;
    change: string;
  };
  rows: ToolDepthExampleRow[];
  note: string;
  sourceNote: string;
}

export interface ToolDepthContent {
  proof: ToolDepthProofContent;
  formats: ToolDepthFormatsContent;
  examples: ToolDepthExamplesContent;
}
