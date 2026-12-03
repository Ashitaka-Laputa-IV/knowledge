# docs2mcp

Turn a public documentation site into a local MCP server whose answers cite the exact page and section.

```bash
npm install
npm run build

node dist/cli.js build https://docs.example.com --out docs2mcp.db
node dist/cli.js serve docs2mcp.db
```

`build` prints a ready-to-paste `mcpServers` block. After that, an MCP client can ask questions about the docs.

## Tools

| Tool | What it does |
|---|---|
| `search_docs` | BM25 search over sections. Returns URL plus anchor for each hit. |
| `read_section` | One section as markdown, with a citation carrying the character range. |
| `list_outline` | Heading outline for one page. |

## Limits

Public, server-rendered pages only. No login walls, no JavaScript rendering, no embeddings, no hosted service. Default cap is 300 pages at one request per second.
