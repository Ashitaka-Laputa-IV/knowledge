import { hash } from "node:crypto";
import * as cheerio from "cheerio";
import { HEADING_SEPARATOR, type Doc, type DocSection } from "./types.js";

const STRIP =
  "script, style, noscript, nav, header, footer, aside, form, iframe, svg, [role=navigation], .sidebar, .toc";

const BLOCK_TAGS = new Set([
  "address",
  "article",
  "blockquote",
  "dd",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "li",
  "main",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul"
]);

export function shortHash(value: string): string {
  return hash("sha1", value, "hex").slice(0, 16);
}

export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "section";
}

interface TextNode {
  type?: string;
  name?: string;
  data?: string;
  children?: TextNode[];
}

export function buildText(root: cheerio.Cheerio<never> | cheerio.Cheerio<unknown>): {
  text: string;
  offsets: Map<unknown, number>;
} {
  let output = "";
  const offsets = new Map<unknown, number>();

  const newline = () => {
    if (output.length > 0 && !output.endsWith("\n")) output += "\n";
  };

  const walk = (node: TextNode) => {
    if (node.type === "text") {
      output += node.data ?? "";
      return;
    }
    if (node.type !== "tag") return;
    const tag = String(node.name ?? "").toLowerCase();
    if (tag === "br") {
      newline();
      return;
    }
    if (tag === "h2" || tag === "h3") offsets.set(node, output.length);
    const block = BLOCK_TAGS.has(tag);
    if (block) newline();
    for (const child of node.children ?? []) walk(child);
    if (block) newline();
  };

  const node = (root.get(0) ?? null) as TextNode | null;
  if (node) walk(node);
  return { text: output, offsets };
}

function trimBounds(text: string, start: number, end: number): [number, number] {
  while (start < end && /\s/.test(text[start] ?? "")) start += 1;
  while (end > start && /\s/.test(text[end - 1] ?? "")) end -= 1;
  return [start, end];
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

  const { text, offsets } = buildText(content as cheerio.Cheerio<unknown>);
  const docId = shortHash(url);
  const headings = content.find("h2, h3").toArray();
  const sections: DocSection[] = [];

  if (headings.length === 0) {
    const [start, end] = trimBounds(text, 0, text.length);
    if (end > start) {
      sections.push({
        id: shortHash(`${url}#0`),
        docId,
        ord: 0,
        level: 2,
        headingPath: title,
        anchor: "",
        text: text.slice(start, end),
        charStart: start,
        charEnd: end
      });
    }
  } else {
    const stack: Array<{ level: number; text: string }> = [];
    const usedAnchors = new Map<string, number>();

    headings.forEach((element, index) => {
      const node = $(element);
      const headingText = node.text().replace(/\s+/g, " ").trim();
      if (!headingText) return;
      const level = node.get(0)?.tagName === "h2" ? 2 : 3;

      const rawStart = offsets.get(node.get(0)) ?? 0;
      const rawEnd = (() => {
        const next = headings[index + 1];
        return next ? offsets.get(next) ?? text.length : text.length;
      })();
      const [start, end] = trimBounds(text, rawStart, rawEnd);
      if (end <= start) return;

      while (stack.length > 0 && stack[stack.length - 1]!.level >= level) stack.pop();
      stack.push({ level, text: headingText });

      const baseAnchor = node.attr("id") ?? slugify(headingText);
      const seen = usedAnchors.get(baseAnchor) ?? 0;
      usedAnchors.set(baseAnchor, seen + 1);
      const anchor = seen === 0 ? baseAnchor : `${baseAnchor}-${seen + 1}`;

      sections.push({
        id: shortHash(`${url}#${sections.length}`),
        docId,
        ord: sections.length,
        level,
        headingPath: stack.map((item) => item.text).join(HEADING_SEPARATOR),
        anchor,
        text: text.slice(start, end),
        charStart: start,
        charEnd: end
      });
    });
  }

  return { id: docId, url, title, breadcrumbs, text, sections };
}
