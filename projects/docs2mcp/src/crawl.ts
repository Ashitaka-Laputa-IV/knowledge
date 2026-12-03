import { setTimeout as sleep } from "node:timers/promises";
import type { Page } from "./types.js";

const USER_AGENT = "docs2mcp/0.1 (documentation indexer)";

export interface CrawlOptions {
  maxPages?: number;
  delayMs?: number;
}

export function normalizeUrl(raw: string, base: string): string | null {
  try {
    const url = new URL(raw, base);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

export function parseLocs(xml: string, base: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)]
    .map((match) => normalizeUrl(match[1] ?? "", base))
    .filter((url): url is string => url !== null);
}

export function parseLlmsLinks(text: string, base: string): string[] {
  const links = [...text.matchAll(/\((https?:\/\/[^)\s]+)\)/g)].map((match) => match[1] ?? "");
  const bare = [...text.matchAll(/^https?:\/\/\S+$/gm)].map((match) => match[0]);
  return [...links, ...bare]
    .map((url) => normalizeUrl(url, base))
    .filter((url): url is string => url !== null);
}

export function parseRobotsDisallow(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^disallow:/i.test(line))
    .map((line) => line.slice(line.indexOf(":") + 1).trim())
    .filter(Boolean);
}

export function isAllowed(url: string, disallow: string[]): boolean {
  const path = new URL(url).pathname;
  return !disallow.some((rule) => rule !== "" && path.startsWith(rule));
}

function pathPrefix(start: string): string {
  const path = new URL(start).pathname;
  if (path.endsWith("/")) return path;
  const index = path.lastIndexOf("/");
  return index > 0 ? path.slice(0, index + 1) : "/";
}

export function selectUrls(
  start: string,
  candidates: string[],
  disallow: string[],
  maxPages: number
): string[] {
  const origin = new URL(start).origin;
  const prefix = pathPrefix(start);
  const seen = new Set<string>();
  const selected: string[] = [];
  for (const candidate of candidates) {
    let url: URL;
    try {
      url = new URL(candidate);
    } catch {
      continue;
    }
    if (url.origin !== origin) continue;
    if (!url.pathname.startsWith(prefix)) continue;
    if (!isAllowed(candidate, disallow)) continue;
    url.hash = "";
    const key = url.href;
    if (seen.has(key)) continue;
    seen.add(key);
    selected.push(key);
    if (selected.length >= maxPages) break;
  }
  return selected;
}

async function fetchText(url: string, delayMs: number): Promise<string | null> {
  await sleep(delayMs);
  try {
    const response = await fetch(url, {
      headers: { "user-agent": USER_AGENT },
      redirect: "follow"
    });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") ?? "";
    if (type && !/text\/html|text\/plain|xml|application\/xhtml/i.test(type)) return null;
    return await response.text();
  } catch {
    return null;
  }
}

async function discoverCandidates(start: string, delayMs: number): Promise<string[]> {
  const origin = new URL(start).origin;

  for (const path of ["/sitemap.xml", "/sitemap_index.xml"]) {
    const xml = await fetchText(new URL(path, origin).href, delayMs);
    if (!xml) continue;
    const locs = parseLocs(xml, origin);
    if (locs.length > 0) return locs;
  }

  const llms = await fetchText(new URL("/llms.txt", origin).href, delayMs);
  if (llms) {
    const links = parseLlmsLinks(llms, origin);
    if (links.length > 0) return links;
  }

  const page = await fetchText(start, delayMs);
  if (!page) return [];
  return [...page.matchAll(/href=["']([^"']+)["']/gi)]
    .map((match) => normalizeUrl(match[1] ?? "", start))
    .filter((url): url is string => url !== null);
}

export async function crawl(start: string, options: CrawlOptions = {}): Promise<Page[]> {
  const maxPages = options.maxPages ?? 300;
  const delayMs = options.delayMs ?? 1000;
  const origin = new URL(start).origin;

  const robots = await fetchText(new URL("/robots.txt", origin).href, delayMs);
  const disallow = robots ? parseRobotsDisallow(robots) : [];
  const candidates = await discoverCandidates(start, delayMs);
  const urls = selectUrls(start, candidates, disallow, maxPages);

  const pages: Page[] = [];
  for (const url of urls) {
    const html = await fetchText(url, delayMs);
    if (html) pages.push({ url, html });
  }
  return pages;
}
