import { setTimeout as sleep } from "node:timers/promises";
import type { Page } from "./types.js";

const USER_AGENT = "docs2mcp/0.1 (documentation indexer)";
const AGENT_TOKEN = "docs2mcp";
const MAX_CHILD_SITEMAPS = 20;

export interface CrawlOptions {
  maxPages?: number;
  delayMs?: number;
}

export function canonicalHref(url: URL): string {
  url.hash = "";
  return url.href;
}

export function normalizeUrl(raw: string, base: string): string | null {
  try {
    const url = new URL(raw, base);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return canonicalHref(url);
  } catch {
    return null;
  }
}

export function normalizeAll(raws: Iterable<string>, base: string): string[] {
  return [...raws]
    .map((raw) => normalizeUrl(raw, base))
    .filter((url): url is string => url !== null);
}

export function parseLocs(xml: string, base: string): string[] {
  return normalizeAll(
    [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((match) => match[1] ?? ""),
    base
  );
}

export function isSitemapIndex(xml: string): boolean {
  return /<sitemapindex[\s>]/i.test(xml);
}

export function parseLlmsLinks(text: string, base: string): string[] {
  const links = [...text.matchAll(/\((https?:\/\/[^)\s]+)\)/g)].map((match) => match[1] ?? "");
  const bare = [...text.matchAll(/^https?:\/\/\S+$/gm)].map((match) => match[0]);
  return normalizeAll([...links, ...bare], base);
}

export function parseRobotsDisallow(text: string, agent = AGENT_TOKEN): string[] {
  const groups: Array<{ agents: string[]; rules: string[] }> = [];
  let current: { agents: string[]; rules: string[] } | null = null;
  let lastWasAgent = false;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (key === "user-agent") {
      if (!lastWasAgent || current === null) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (key === "disallow" && current !== null && value) {
      current.rules.push(value);
    }
  }

  const exact = groups.find((group) => group.agents.includes(agent.toLowerCase()));
  const wildcard = groups.find((group) => group.agents.includes("*"));
  return (exact ?? wildcard)?.rules ?? [];
}

export function isAllowed(url: string, disallow: string[]): boolean {
  const path = new URL(url).pathname;
  return !disallow.some((rule) => rule !== "" && path.startsWith(rule));
}

function pathPrefix(start: string): string {
  const { pathname } = new URL(start);
  if (pathname.endsWith("/")) return pathname;
  const last = pathname.slice(pathname.lastIndexOf("/") + 1);
  if (last.includes(".")) return pathname.slice(0, pathname.lastIndexOf("/") + 1);
  return `${pathname}/`;
}

export function selectUrls(
  start: string,
  candidates: string[],
  disallow: string[],
  maxPages: number
): string[] {
  if (!Number.isFinite(maxPages) || maxPages < 1) return [];
  const origin = new URL(start).origin;
  const prefix = pathPrefix(start);
  const seen = new Set<string>();
  const selected: string[] = [];

  for (const candidate of candidates) {
    if (selected.length >= maxPages) break;
    let url: URL;
    try {
      url = new URL(candidate);
    } catch {
      continue;
    }
    if (url.origin !== origin) continue;
    if (!url.pathname.startsWith(prefix)) continue;
    if (!isAllowed(candidate, disallow)) continue;
    const key = canonicalHref(url);
    if (seen.has(key)) continue;
    seen.add(key);
    selected.push(key);
  }
  return selected;
}

type ResourceKind = "page" | "xml" | "text";

const ACCEPT: Record<ResourceKind, RegExp> = {
  page: /text\/html|application\/xhtml|^\s*$/i,
  xml: /xml|text\/plain|^\s*$/i,
  text: /text\/plain|text\/html|^\s*$/i
};

async function fetchResource(
  url: string,
  delayMs: number,
  kind: ResourceKind
): Promise<string | null> {
  await sleep(delayMs);
  try {
    const response = await fetch(url, {
      headers: { "user-agent": USER_AGENT },
      redirect: "follow"
    });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") ?? "";
    if (!ACCEPT[kind].test(type)) return null;
    return await response.text();
  } catch {
    return null;
  }
}

async function sitemapUrls(origin: string, delayMs: number): Promise<string[]> {
  for (const path of ["/sitemap.xml", "/sitemap_index.xml"]) {
    const xml = await fetchResource(new URL(path, origin).href, delayMs, "xml");
    if (!xml) continue;

    if (isSitemapIndex(xml)) {
      const children = parseLocs(xml, origin).slice(0, MAX_CHILD_SITEMAPS);
      const collected: string[] = [];
      for (const child of children) {
        const childXml = await fetchResource(child, delayMs, "xml");
        if (childXml) collected.push(...parseLocs(childXml, origin));
      }
      if (collected.length > 0) return collected;
      continue;
    }

    const locs = parseLocs(xml, origin);
    if (locs.length > 0) return locs;
  }
  return [];
}

async function discoverCandidates(start: string, delayMs: number): Promise<string[]> {
  const origin = new URL(start).origin;

  const fromSitemap = await sitemapUrls(origin, delayMs);
  if (fromSitemap.length > 0) return fromSitemap;

  const llms = await fetchResource(new URL("/llms.txt", origin).href, delayMs, "text");
  if (llms) {
    const links = parseLlmsLinks(llms, origin);
    if (links.length > 0) return links;
  }

  const page = await fetchResource(start, delayMs, "page");
  if (!page) return [];
  return normalizeAll(
    [...page.matchAll(/href=["']([^"']+)["']/gi)].map((match) => match[1] ?? ""),
    start
  );
}

export async function crawl(start: string, options: CrawlOptions = {}): Promise<Page[]> {
  const maxPages = options.maxPages ?? 300;
  const delayMs = options.delayMs ?? 1000;
  const origin = new URL(start).origin;

  const robots = await fetchResource(new URL("/robots.txt", origin).href, delayMs, "text");
  const disallow = robots ? parseRobotsDisallow(robots) : [];
  const candidates = await discoverCandidates(start, delayMs);
  const urls = selectUrls(start, candidates, disallow, maxPages);

  const pages: Page[] = [];
  for (const url of urls) {
    const html = await fetchResource(url, delayMs, "page");
    if (html) pages.push({ url, html });
  }
  return pages;
}
