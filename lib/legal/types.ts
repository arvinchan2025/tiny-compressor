export interface LegalSummaryItem {
  readonly label: string;
  readonly value: string;
}

export interface LegalLink {
  readonly label: string;
  readonly href: string;
}

export interface LegalTable {
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

export interface LegalSection {
  readonly id: string;
  readonly title: string;
  readonly paragraphs?: readonly string[];
  readonly paragraphsAfterTable?: readonly string[];
  readonly bullets?: readonly string[];
  readonly note?: string;
  readonly links?: readonly LegalLink[];
  readonly table?: LegalTable;
}

export interface LegalDocument {
  readonly title: string;
  readonly description: string;
  readonly updated: string;
  readonly summary: readonly LegalSummaryItem[];
  readonly sections: readonly LegalSection[];
  readonly contactTitle: string;
  readonly contactDescription: string;
  readonly showCookieSettings?: boolean;
}
