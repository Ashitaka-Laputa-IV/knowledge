import type { DatabaseSync } from "node:sqlite";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { z } from "zod";
import { listOutline, readSection, searchSections } from "./search.js";

function jsonResult(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

function errorResult(message: string) {
  return { isError: true, content: [{ type: "text" as const, text: message }] };
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function createServer(db: DatabaseSync): McpServer {
  const server = new McpServer({ name: "docs2mcp", version: "0.1.0" });

  server.registerTool(
    "search_docs",
    {
      title: "Search documentation",
      description:
        "Search the indexed documentation. Use this first for any question about the product. Returns up to k sections (default 5, max 10). Each result carries a `citation` field with the page URL and section anchor: always cite that field. If nothing matches, say you do not know instead of guessing.",
      inputSchema: {
        query: z.string().describe("Natural language question or an exact API or option name"),
        k: z.number().int().min(1).max(10).optional().describe("Number of results, default 5")
      }
    },
    async ({ query, k }) => {
      try {
        return jsonResult({ results: searchSections(db, query, k ?? 5) });
      } catch (error) {
        return errorResult(`Search failed: ${messageOf(error)}`);
      }
    }
  );

  server.registerTool(
    "read_section",
    {
      title: "Read a documentation section",
      description:
        "Return one section as markdown plus its citation. Use it after search_docs or list_outline when the snippet is not enough. The citation carries the URL, anchor and character range.",
      inputSchema: {
        id: z.string().describe("Section id returned by search_docs or list_outline")
      }
    },
    async ({ id }) => {
      try {
        const section = readSection(db, id);
        if (!section) {
          return errorResult(`No section with id "${id}". Run search_docs or list_outline first.`);
        }
        return jsonResult(section);
      } catch (error) {
        return errorResult(`Read failed: ${messageOf(error)}`);
      }
    }
  );

  server.registerTool(
    "list_outline",
    {
      title: "List a page outline",
      description:
        "Return the heading outline for one indexed page, including each section id. Use it when you need to see what a page covers before reading a section; the ids let you call read_section directly. A page URL with or without a #fragment is accepted.",
      inputSchema: {
        url: z.string().describe("Page URL as returned by search_docs")
      }
    },
    async ({ url }) => {
      try {
        const sections = listOutline(db, url);
        if (!sections) return errorResult(`No indexed page with URL "${url}".`);
        return jsonResult({ url, sections });
      } catch (error) {
        return errorResult(`Outline failed: ${messageOf(error)}`);
      }
    }
  );

  return server;
}

export async function serve(db: DatabaseSync, transport: Transport): Promise<void> {
  const server = createServer(db);
  await server.connect(transport);
}
