import type { DatabaseSync } from "node:sqlite";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { z } from "zod";
import { listOutline, readSection, searchSections } from "./search.js";

export function createServer(db: DatabaseSync): McpServer {
  const server = new McpServer({ name: "docs2mcp", version: "0.1.0" });

  server.registerTool(
    "search_docs",
    {
      title: "Search documentation",
      description:
        "Search the indexed documentation. Use this first for any question about the product. Returns up to five sections with a URL and anchor for each. Always cite the returned URL in your answer. If nothing matches, say you do not know instead of guessing.",
      inputSchema: {
        query: z.string().describe("Natural language question or an exact API or option name"),
        k: z.number().int().min(1).max(10).optional().describe("Number of results, default 5")
      }
    },
    async ({ query, k }) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify({ results: searchSections(db, query, k ?? 5) }, null, 2)
        }
      ]
    })
  );

  server.registerTool(
    "read_section",
    {
      title: "Read a documentation section",
      description:
        "Return one section as markdown plus its citation. Use it after search_docs when the snippet is not enough. The citation carries the URL, anchor and character range.",
      inputSchema: {
        id: z.string().describe("Section id returned by search_docs")
      }
    },
    async ({ id }) => {
      const section = readSection(db, id);
      if (!section) {
        return {
          isError: true,
          content: [{ type: "text", text: `No section with id "${id}". Run search_docs first.` }]
        };
      }
      return { content: [{ type: "text", text: JSON.stringify(section, null, 2) }] };
    }
  );

  server.registerTool(
    "list_outline",
    {
      title: "List a page outline",
      description:
        "Return the heading outline for one documentation page. Use it when you need to see what a page covers before reading a section.",
      inputSchema: {
        url: z.string().describe("Page URL exactly as returned by search_docs")
      }
    },
    async ({ url }) => ({
      content: [
        {
          type: "text",
          text: JSON.stringify({ url, sections: listOutline(db, url) }, null, 2)
        }
      ]
    })
  );

  return server;
}

export async function serve(db: DatabaseSync, transport: Transport): Promise<void> {
  const server = createServer(db);
  await server.connect(transport);
}
