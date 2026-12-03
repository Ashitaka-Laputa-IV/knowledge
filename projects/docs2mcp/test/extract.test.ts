import assert from "node:assert/strict";
import test from "node:test";
import * as cheerio from "cheerio";
import { extractDocument, slugify } from "../src/extract.js";

const html = `<!doctype html>
<html>
  <head><title>Charges API</title></head>
  <body>
    <nav><a href="/">Home</a><a href="/api">API</a></nav>
    <main>
      <h1>Charges API</h1>
      <p>Create and manage charges.</p>
      <h2 id="create">Create a charge</h2>
      <p>Send a POST request with an amount.</p>
      <pre><code>curl -X POST /v1/charges</code></pre>
      <h3 id="params">Parameters</h3>
      <p>The amount is in cents and is required.</p>
      <h2 id="limits">Rate limits</h2>
      <p>You may send 100 requests per minute.</p>
    </main>
    <footer>© 2026</footer>
  </body>
</html>`;

const url = "https://docs.example.com/api/charges";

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
  const $ = cheerio.load(html);
  $("nav, footer, script, style").remove();
  const pageText = $("main").text();
  const doc = extractDocument(url, html);
  for (const section of doc.sections) {
    assert.equal(pageText.slice(section.charStart, section.charEnd).trim(), section.text);
  }
});

test("strips navigation and footer", () => {
  const doc = extractDocument(url, html);
  const combined = doc.sections.map((section) => section.text).join("\n");
  assert.doesNotMatch(combined, /© 2026/);
  assert.doesNotMatch(combined, /Home/);
});

test("slugify falls back for punctuation-only headings", () => {
  assert.equal(slugify("Parameters"), "parameters");
  assert.equal(slugify("???"), "section");
});
