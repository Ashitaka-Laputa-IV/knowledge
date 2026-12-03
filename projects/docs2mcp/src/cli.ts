#!/usr/bin/env node
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { crawl } from "./crawl.js";
import { extractDocument } from "./extract.js";
import { indexDocuments, openDatabase, resetDatabase } from "./index.js";
import { serve } from "./server.js";

const MIN_NODE_MAJOR = 24;

function usage(): never {
  console.error(
    [
      "docs2mcp — turn a public docs site into a local MCP server",
      "",
      "Usage:",
      "  docs2mcp build <url> [--out docs2mcp.db] [--max-pages 300] [--delay 1000]",
      "  docs2mcp serve <db>"
    ].join("\n")
  );
  process.exit(1);
}

function option(args: string[], name: string, fallback: string): string {
  const index = args.indexOf(name);
  if (index === -1) return fallback;
  const value = args[index + 1];
  if (!value) {
    console.error(`Missing value for ${name}`);
    process.exit(1);
  }
  return value;
}

function intOption(args: string[], name: string, fallback: number): number {
  const raw = option(args, name, String(fallback));
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) {
    console.error(`Invalid value for ${name}: "${raw}". Use a positive integer.`);
    process.exit(1);
  }
  return value;
}

async function build(args: string[]): Promise<void> {
  const url = args[0];
  if (!url) usage();
  const out = option(args, "--out", "docs2mcp.db");
  const maxPages = intOption(args, "--max-pages", 300);
  const delayMs = intOption(args, "--delay", 1000);

  console.error(`Crawling ${url} (max ${maxPages} pages)…`);
  const pages = await crawl(url, { maxPages, delayMs });
  if (pages.length === 0) {
    console.error("No pages found. Check the URL, robots.txt, or whether the site needs JavaScript.");
    process.exit(1);
  }

  const docs = pages.map((page) => extractDocument(page.url, page.html)).filter(
    (doc) => doc.sections.length > 0
  );
  const db = openDatabase(out);
  resetDatabase(db);
  const sections = indexDocuments(db, docs);
  db.close();

  console.error(`Indexed ${docs.length} pages, ${sections} sections into ${out}`);

  const config = {
    mcpServers: {
      docs: {
        command: "npx",
        args: ["-y", "docs2mcp", "serve", resolve(out)]
      }
    }
  };
  console.log(JSON.stringify(config, null, 2));
}

async function start(args: string[]): Promise<void> {
  const dbPath = args[0];
  if (!dbPath) usage();
  if (!existsSync(dbPath)) {
    console.error(`Database not found: ${dbPath}. Run "docs2mcp build <url>" first.`);
    process.exit(1);
  }
  const db = openDatabase(dbPath);
  const stored = db.prepare("SELECT COUNT(*) AS total FROM documents").get() as
    | { total: number }
    | undefined;
  if (Number(stored?.total ?? 0) === 0) {
    console.error(`Database is empty: ${dbPath}. Run "docs2mcp build <url>" first.`);
    process.exit(1);
  }
  await serve(db, new StdioServerTransport());
}

async function main(): Promise<void> {
  const major = Number(process.versions.node.split(".")[0]);
  if (major < MIN_NODE_MAJOR) {
    console.error(`docs2mcp needs Node ${MIN_NODE_MAJOR} or newer; this is ${process.versions.node}.`);
    process.exit(1);
  }

  const [command, ...args] = process.argv.slice(2);
  if (command === "build") return build(args);
  if (command === "serve") return start(args);
  usage();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
