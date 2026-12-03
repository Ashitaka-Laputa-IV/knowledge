export const HEADING_SEPARATOR = " > ";

export interface Page {
  url: string;
  html: string;
}

export interface DocSection {
  id: string;
  docId: string;
  ord: number;
  level: number;
  headingPath: string;
  anchor: string;
  text: string;
  charStart: number;
  charEnd: number;
}

export interface Doc {
  id: string;
  url: string;
  title: string;
  breadcrumbs: string[];
  text: string;
  sections: DocSection[];
}

export interface SearchHit {
  id: string;
  docId: string;
  title: string;
  url: string;
  citation: string;
  anchor: string;
  headingPath: string;
  snippet: string;
  score: number;
}

export interface OutlineNode {
  id: string;
  heading: string;
  headingPath: string;
  anchor: string;
  level: number;
}
