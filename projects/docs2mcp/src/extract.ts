import { createHash } from "node:crypto";
import * as cheerio from "cheerio";
import type { Doc, DocSection } from "./types.js";

const STRIP =
  "script, style, noscript, nav, header, footer, aside, form, iframe, svg, [role=navigation], .sidebar, .toc";

export function shortHash(value: string): string {
  return createHash("sha1").update(value).digest("hex").slice(0, 16);
}

export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "section";
}

export function extractDocument(url: string, html: string): Doc {
  const $ = cheerio.load(html);
  $(STRIP).remove();

  const title = $("h1").first().text().trim() || $("title").text().trim() || url;
  const breadcrumbs = $('nav[aria-label*="readcrumb" i] a, .breadcrumb a, .breadcrumbs a')
    .map((_, element) => $(element).text().trim())
    .get()
    .filter(Boolean);

  let content = $("main").first();
  if (content.length === 0) content = $("article").first();
  if (content.length === 0) content = $("body");

  const fullText = content.text();
  const docId = shortHash(url);
  const headings = content.find("h2, h3").toArray();
  const sections: DocSection[] = [];

  if (headings.length === 0) {
    const text = fullText.trim();
    if (text) {
      sections.push({
        id: shortHash(`${url}#`),
        docId,
        ord: 0,
        level: 2,
        headingPath: title,
        anchor: "",
        text,
        charStart: 0,
        charEnd: fullText.length
      });
    }
  } else {
    const stack: Array<{ level: number; text: string }> = [];
    let cursor = 0;
    headings.forEach((element, index) => {
      const node = $(element);
      const headingText = node.text().trim();
      if (!headingText) return;
      const level = node.get(0)?.tagName === "h2" ? 2 : 3;
      let start = fullText.indexOf(headingText, cursor);
      if (start === -1) start = cursor;

      let end = fullText.length;
      const next = headings[index + 1];
      if (next) {
        const nextText = $(next).text().trim();
        if (nextText) {
          const nextStart = fullText.indexOf(nextText, start + headingText.length);
          if (nextStart !== -1) end = nextStart;
        }
      }
      cursor = end;

      while (stack.length > 0 && stack[stack.length - 1]!.level >= level) stack.pop();
      stack.push({ level, text: headingText });

      const text = fullText.slice(start, end).trim();
      if (!text) return;
      sections.push({
        id: shortHash(`${url}#${node.attr("id") ?? headingText}`),
        docId,
        ord: sections.length,
        level,
        headingPath: stack.map((item) => item.text).join(" > "),
        anchor: node.attr("id") ?? slugify(headingText),
        text,
        charStart: start,
        charEnd: end
      });
    });
  }

  return { id: docId, url, title, breadcrumbs, sections };
}
