import { DatabaseSync } from "node:sqlite";
import type { Doc } from "./types.js";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  url TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  breadcrumbs TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sections (
  id TEXT PRIMARY KEY,
  doc_id TEXT NOT NULL,
  ord INTEGER NOT NULL,
  level INTEGER NOT NULL,
  heading_path TEXT NOT NULL,
  anchor TEXT NOT NULL,
  text TEXT NOT NULL,
  char_start INTEGER NOT NULL,
  char_end INTEGER NOT NULL
);
CREATE VIRTUAL TABLE IF NOT EXISTS sections_fts USING fts5(
  section_id UNINDEXED,
  body,
  heading_path
);
`;

export function openDatabase(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec(SCHEMA);
  return db;
}

export function resetDatabase(db: DatabaseSync): void {
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM sections_fts; DELETE FROM sections; DELETE FROM documents;");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function indexDocuments(db: DatabaseSync, docs: Doc[]): number {
  const deleteFtsByDoc = db.prepare(
    "DELETE FROM sections_fts WHERE section_id IN (SELECT id FROM sections WHERE doc_id = ?)"
  );
  const deleteSections = db.prepare("DELETE FROM sections WHERE doc_id = ?");
  const deleteDoc = db.prepare("DELETE FROM documents WHERE id = ?");
  const insertDoc = db.prepare(
    "INSERT INTO documents (id, url, title, breadcrumbs) VALUES (?, ?, ?, ?)"
  );
  const insertSection = db.prepare(
    `INSERT INTO sections (id, doc_id, ord, level, heading_path, anchor, text, char_start, char_end)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertFts = db.prepare(
    "INSERT INTO sections_fts (section_id, body, heading_path) VALUES (?, ?, ?)"
  );

  db.exec("BEGIN");
  try {
    for (const doc of docs) {
      deleteFtsByDoc.run(doc.id);
      deleteSections.run(doc.id);
      deleteDoc.run(doc.id);
      insertDoc.run(doc.id, doc.url, doc.title, JSON.stringify(doc.breadcrumbs));
      for (const section of doc.sections) {
        insertSection.run(
          section.id,
          section.docId,
          section.ord,
          section.level,
          section.headingPath,
          section.anchor,
          section.text,
          section.charStart,
          section.charEnd
        );
        insertFts.run(section.id, section.text, section.headingPath);
      }
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return docs.reduce((total, doc) => total + doc.sections.length, 0);
}
