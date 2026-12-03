import type { DatabaseSync } from "node:sqlite";
import { HEADING_SEPARATOR, type OutlineNode, type SearchHit } from "./types.js";

interface SectionRow {
  id: string;
  doc_id: string;
  title: string;
  url: string;
  anchor: string;
  heading_path: string;
  text: string;
  score: number;
}

export function toFtsQuery(query: string): string {
  const terms = query
    .split(/\s+/)
    .map((term) => term.replace(/["'()*:^]/g, " ").trim())
    .filter(Boolean);
  if (terms.length === 0) return "";
  return terms.map((term) => `"${term}"`).join(" OR ");
}

function makeSnippet(text: string, query: string, width = 180): string {
  const lower = text.toLowerCase();
  const term = query
    .toLowerCase()
    .split(/\s+/)
    .find((candidate) => candidate.length > 0 && lower.includes(candidate));
  if (!term) return text.slice(0, width).trim();
  const at = Math.max(0, lower.indexOf(term) - 40);
  const body = text.slice(at, at + width).trim();
  return at > 0 ? `…${body}` : body;
}

export function searchSections(db: DatabaseSync, query: string, limit = 5): SearchHit[] {
  const fts = toFtsQuery(query);
  if (!fts) return [];
  const rows = db
    .prepare(
      `SELECT s.id, s.doc_id, d.title, d.url, s.anchor, s.heading_path, s.text,
              bm25(sections_fts) AS score
       FROM sections_fts
       JOIN sections s ON s.id = sections_fts.section_id
       JOIN documents d ON d.id = s.doc_id
       WHERE sections_fts MATCH ?
       ORDER BY score
       LIMIT ?`
    )
    .all(fts, limit) as unknown as SectionRow[];
  return rows.map((row) => ({
    id: row.id,
    docId: row.doc_id,
    title: row.title,
    url: row.url,
    citation: row.anchor ? `${row.url}#${row.anchor}` : row.url,
    anchor: row.anchor,
    headingPath: row.heading_path,
    snippet: makeSnippet(row.text, query),
    score: Number(row.score)
  }));
}

export function readSection(db: DatabaseSync, id: string) {
  const row = db
    .prepare(
      `SELECT s.id, s.heading_path, s.anchor, s.text, s.char_start, s.char_end,
              d.title, d.url
       FROM sections s JOIN documents d ON d.id = s.doc_id
       WHERE s.id = ?`
    )
    .get(id) as
    | {
        id: string;
        heading_path: string;
        anchor: string;
        text: string;
        char_start: number;
        char_end: number;
        title: string;
        url: string;
      }
    | undefined;
  if (!row) return null;
  const citationUrl = row.anchor ? `${row.url}#${row.anchor}` : row.url;
  return {
    id: row.id,
    title: row.title,
    headingPath: row.heading_path,
    markdown: `# ${row.heading_path}\n\n${row.text}`,
    citations: [
      {
        url: citationUrl,
        anchor: row.anchor,
        charStart: Number(row.char_start),
        charEnd: Number(row.char_end)
      }
    ]
  };
}

export function listOutline(db: DatabaseSync, url: string): OutlineNode[] | null {
  const target = url.split("#")[0] ?? url;
  const doc = db.prepare("SELECT id FROM documents WHERE url = ?").get(target) as
    | { id: string }
    | undefined;
  if (!doc) return null;
  const rows = db
    .prepare(
      "SELECT id, heading_path, anchor, level FROM sections WHERE doc_id = ? ORDER BY ord"
    )
    .all(doc.id) as unknown as Array<{
    id: string;
    heading_path: string;
    anchor: string;
    level: number;
  }>;
  return rows.map((row) => ({
    id: row.id,
    heading: row.heading_path.split(HEADING_SEPARATOR).pop() ?? row.heading_path,
    headingPath: row.heading_path,
    anchor: row.anchor,
    level: Number(row.level)
  }));
}
