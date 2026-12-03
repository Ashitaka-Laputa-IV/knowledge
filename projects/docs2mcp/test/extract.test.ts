import assert from "node:assert/strict";
import test from "node:test";
import { extractDocument, slugify } from "../src/extract.js";

const url = "https://docs.example.com/api/charges";

const html = `<!doctype html>
<html>
  <head><title>Charges API</title></head>
  <body>
    <main>
      <nav><a href="/">Home</a><a href="/api">API</a></nav>
      <h1>Charges API</h1>
      <p>Create and manage charges.</p>
      <h2 id="create">Create a charge</h2>
      <p>Send a POST request with an amount.</p>
      <pre><code>curl -X POST /v1/charges</code></pre>
      <h3 id="params">Parameters</h3>
      <p>The amount is in cents and is required.</p>
      <h2 id="limits">Rate limits</h2>
      <p>You may send 100 requests per minute.</p>
      <footer>© 2026</footer>
    </main>
  </body>
</html>`;

test("splits sections on h2 and h3 with heading paths", () => {
  const doc = extractDocument(url, html);
  assert.equal(doc.title, "Charges API");
  assert.equal(doc.sections.length, 3);
  assert.deepEqual(
    doc.sections.map((section) => section.headingPath),
    ["Create a charge", "Create a charge > Parameters", "Rate limits"]
  );
});

test("keeps anchors and code blocks", () => {
  const doc = extractDocument(url, html);
  const create = doc.sections[0]!;
  assert.equal(create.anchor, "create");
  assert.match(create.text, /curl -X POST/);
});

test("character offsets slice the page text back to the section", () => {
  const doc = extractDocument(url, html);
  for (const section of doc.sections) {
    assert.equal(doc.text.slice(section.charStart, section.charEnd), section.text);
  }
});

test("separates block text instead of gluing it together", () => {
  const doc = extractDocument(url, html);
  const create = doc.sections[0]!;
  assert.match(create.text, /Create a charge\n/);
  assert.doesNotMatch(create.text, /Create a chargeSend/);
});

test("strips navigation and footer inside the content container", () => {
  const doc = extractDocument(url, html);
  const combined = doc.sections.map((section) => section.text).join("\n");
  assert.ok(doc.sections.length > 0);
  assert.doesNotMatch(combined, /© 2026/);
  assert.doesNotMatch(combined, /Home/);
});

test("gives duplicate heading text distinct ids and anchors", () => {
  const page = `<main><h1>Guide</h1>
    <h2>Examples</h2><p>first body</p>
    <h2>Examples</h2><p>second body</p></main>`;
  const doc = extractDocument(url, page);
  assert.equal(doc.sections.length, 2);
  assert.notEqual(doc.sections[0]!.id, doc.sections[1]!.id);
  assert.notEqual(doc.sections[0]!.anchor, doc.sections[1]!.anchor);
});

test("falls back to one section when a page has no h2 or h3", () => {
  const page = `<main><h1>Changelog</h1><p>Only body text.</p></main>`;
  const doc = extractDocument(url, page);
  assert.equal(doc.sections.length, 1);
  assert.equal(doc.sections[0]!.anchor, "");
  assert.equal(doc.sections[0]!.headingPath, "Changelog");
});

test("falls back to article content when there is no main", () => {
  const page = `<article><h1>Guide</h1><h2 id="a">Installing</h2><p>Run the installer.</p></article>`;
  const doc = extractDocument(url, page);
  assert.equal(doc.sections.length, 1);
  assert.equal(doc.sections[0]!.anchor, "a");
});

test("slugify falls back for punctuation-only headings", () => {
  assert.equal(slugify("Parameters"), "parameters");
  assert.equal(slugify("???"), "section");
});
