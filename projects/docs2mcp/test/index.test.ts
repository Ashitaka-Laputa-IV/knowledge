import assert from "node:assert/strict";
import test from "node:test";
import type { Doc } from "../src/types.js";
import { indexDocuments, openDatabase } from "../src/index.js";
import { listOutline, readSection, searchSections } from "../src/search.js";

function docA(): Doc {
  return {
    id: "doc-a",
    url: "https://docs.example.com/api",
    title: "API",
    breadcrumbs: ["API"],
    text: "",
    sections: [
      {
        id: "a1",
        docId: "doc-a",
        ord: 0,
        level: 2,
        headingPath: "Limits > Rate limits",
        anchor: "rate",
        text: "You may send 100 requests per minute.",
        charStart: 0,
        charEnd: 38
      },
      {
        id: "a2",
        docId: "doc-a",
        ord: 1,
        level: 2,
        headingPath: "Authentication",
        anchor: "auth",
        text: "Use a bearer token in the header.",
        charStart: 38,
        charEnd: 74
      }
    ]
  };
}

function docB(): Doc {
  return {
    id: "doc-b",
    url: "https://docs.example.com/refunds",
    title: "Refunds",
    breadcrumbs: [],
    text: "",
    sections: [
      {
        id: "b1",
        docId: "doc-b",
        ord: 0,
        level: 2,
        headingPath: "Refunds",
        anchor: "refunds",
        text: "Refunds take five business days.",
        charStart: 0,
        charEnd: 32
      }
    ]
  };
}

function seeded() {
  const db = openDatabase(":memory:");
  indexDocuments(db, [docA(), docB()]);
  return db;
}

test("search returns only matching sections", () => {
  const db = seeded();
  const hits = searchSections(db, "rate");
  assert.equal(hits.length, 1);
  assert.equal(hits[0]!.id, "a1");
  assert.equal(hits[0]!.citation, "https://docs.example.com/api#rate");
});

test("search ranks a heading match", () => {
  const db = seeded();
  const hits = searchSections(db, "authentication");
  assert.equal(hits[0]!.id, "a2");
});

test("empty query returns no hits", () => {
  const db = seeded();
  assert.deepEqual(searchSections(db, "   "), []);
});

test("read_section returns markdown and a citation with offsets", () => {
  const db = seeded();
  const section = readSection(db, "a1");
  assert.ok(section);
  assert.match(section.markdown, /100 requests/);
  assert.equal(section.citations[0]!.url, "https://docs.example.com/api#rate");
  assert.equal(section.citations[0]!.charStart, 0);
  assert.equal(section.citations[0]!.charEnd, 38);
});

test("read_section returns null for an unknown id", () => {
  const db = seeded();
  assert.equal(readSection(db, "missing"), null);
});

test("re-indexing removes sections and FTS rows that disappeared", () => {
  const db = openDatabase(":memory:");
  indexDocuments(db, [docA()]);
  const shrunk = docA();
  shrunk.sections = [shrunk.sections[0]!];
  indexDocuments(db, [shrunk]);
  assert.deepEqual(searchSections(db, "bearer"), []);
  const fts = db.prepare("SELECT COUNT(*) AS total FROM sections_fts").get() as { total: number };
  assert.equal(Number(fts.total), 1);
});

test("list_outline returns headings in document order", () => {
  const db = seeded();
  const outline = listOutline(db, "https://docs.example.com/api");
  assert.ok(outline);
  assert.deepEqual(
    outline.map((node) => node.heading),
    ["Rate limits", "Authentication"]
  );
  assert.deepEqual(
    outline.map((node) => node.id),
    ["a1", "a2"]
  );
});

test("list_outline accepts a citation URL with a fragment", () => {
  const db = seeded();
  const outline = listOutline(db, "https://docs.example.com/api#rate");
  assert.ok(outline);
  assert.equal(outline.length, 2);
});

test("list_outline returns null for an unknown page", () => {
  const db = seeded();
  assert.equal(listOutline(db, "https://docs.example.com/missing"), null);
});
