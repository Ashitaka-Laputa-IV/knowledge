import assert from "node:assert/strict";
import test from "node:test";
import {
  parseLlmsLinks,
  parseLocs,
  parseRobotsDisallow,
  selectUrls
} from "../src/crawl.js";

test("parses sitemap locations", () => {
  const xml = `<urlset>
    <url><loc>https://docs.example.com/api/a</loc></url>
    <url><loc>https://docs.example.com/api/b</loc></url>
  </urlset>`;
  assert.deepEqual(parseLocs(xml, "https://docs.example.com"), [
    "https://docs.example.com/api/a",
    "https://docs.example.com/api/b"
  ]);
});

test("parses llms.txt markdown links", () => {
  const text = `# Docs
- [Charges](https://docs.example.com/api/charges)
- [Refunds](https://docs.example.com/api/refunds)
`;
  assert.deepEqual(parseLlmsLinks(text, "https://docs.example.com"), [
    "https://docs.example.com/api/charges",
    "https://docs.example.com/api/refunds"
  ]);
});

test("parses disallow rules", () => {
  assert.deepEqual(parseRobotsDisallow("User-agent: *\nDisallow: /internal\nDisallow:\n"), [
    "/internal"
  ]);
});

test("selection keeps same origin under the start prefix and respects robots", () => {
  const selected = selectUrls(
    "https://docs.example.com/api/",
    [
      "https://docs.example.com/api/a",
      "https://docs.example.com/api/b",
      "https://docs.example.com/api/private/c",
      "https://docs.example.com/blog/d",
      "https://other.example.com/api/e",
      "https://docs.example.com/api/a#fragment"
    ],
    ["/api/private"],
    10
  );
  assert.deepEqual(selected, [
    "https://docs.example.com/api/a",
    "https://docs.example.com/api/b"
  ]);
});

test("selection stops at the page cap", () => {
  const selected = selectUrls(
    "https://docs.example.com/api/",
    [
      "https://docs.example.com/api/a",
      "https://docs.example.com/api/b",
      "https://docs.example.com/api/c"
    ],
    [],
    2
  );
  assert.equal(selected.length, 2);
});
