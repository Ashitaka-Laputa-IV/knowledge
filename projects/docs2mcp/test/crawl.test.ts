import assert from "node:assert/strict";
import test from "node:test";
import {
  isSitemapIndex,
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

test("detects a sitemap index", () => {
  assert.equal(
    isSitemapIndex(`<sitemapindex><sitemap><loc>https://x/s1.xml</loc></sitemap></sitemapindex>`),
    true
  );
  assert.equal(isSitemapIndex(`<urlset><url><loc>https://x/a</loc></url></urlset>`), false);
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

test("ignores rules that belong to another user agent", () => {
  const robots = "User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /private\n";
  assert.deepEqual(parseRobotsDisallow(robots), ["/private"]);
});

test("treats a start URL without a trailing slash as a subtree", () => {
  const selected = selectUrls(
    "https://docs.example.com/api",
    ["https://docs.example.com/api/a", "https://docs.example.com/blog/b"],
    [],
    10
  );
  assert.deepEqual(selected, ["https://docs.example.com/api/a"]);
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
