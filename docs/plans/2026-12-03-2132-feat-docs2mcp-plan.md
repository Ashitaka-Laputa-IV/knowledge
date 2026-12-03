---
title: Minimal docs-site to MCP server CLI - Plan
type: feat
date: 2026-12-03
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
---

# Minimal docs-site to MCP server CLI - Plan

## Goal Capsule

**Objective:** a developer can point one command at a public documentation site and end up with a working MCP server whose answers cite the exact page and section, without writing any code.

**Means:** crawl the site into heading-structured sections, index them locally with SQLite FTS5, and expose three retrieval tools over stdio (KTD1, KTD3).

**Authority:** this plan governs scope; `AGENTS.md` governs repository conventions; the MCP specification governs the wire protocol.

**Stop conditions:** the site blocks crawling or serves no readable HTML; the plan's non-goals would have to be broken to make the demo work.

**Execution profile:** one pull request, one deliverable package at `projects/docs2mcp/`. LFG finishes and ships.

---

## Product Contract

### Summary

A small TypeScript CLI that turns a public docs site into a local MCP server. It crawls, extracts sections, indexes them, and serves `search_docs`, `read_section`, and `list_outline`. Built for one person to run locally in under five minutes.

### Problem Frame

Every agent that answers questions about a product needs the product's documentation. Today that means pasting pages into context or wiring a bespoke scraper. MCP servers for docs exist, but almost all of them wrap an OpenAPI spec or return whole pages, so the model either gets no tool or burns its context. A retrieval-first server with exact citations is missing from the one-command tooling layer.

### Requirements

**Crawling and extraction**

- R1. `docs2mcp build <url>` discovers pages from `/sitemap.xml` first, `/llms.txt` second, and same-origin links third, and stops at a page cap (default 300).
- R2. The crawler honors `robots.txt`, sends an identifying user agent, and rate-limits to one request per second per host.
- R3. Each page becomes a document with a title, breadcrumb path, and an ordered list of sections split on `h2`/`h3`, each carrying its anchor, text, code blocks, and character offsets into the page.

**Index and retrieval**

- R4. `build` writes a single SQLite file containing documents, sections, and an FTS5 index; no network is needed after the build.
- R5. `search_docs` returns up to five sections ranked by BM25, each with title, URL plus anchor, and a snippet.
- R6. `read_section` returns one section as markdown plus citations carrying URL, anchor, and character range.
- R7. `list_outline` returns the heading tree for one document URL.

**Serving**

- R8. `serve <db>` runs an MCP server over stdio exposing exactly the three tools above; `build` prints a ready-to-paste client configuration.
- R9. A missing or empty index fails with a message naming the `build` command, not a stack trace.

**Non-goals**

- R10. No authentication walls, no JavaScript rendering, no embeddings or vector search, no hosted service, no incremental sync.

### Success Criteria

- A cold run against a real public docs site finishes in under three minutes for 300 pages.
- In a manual MCP client session, a question answerable from the docs returns the right section and the citation opens the exact anchor.

### Scope Boundaries

**Deferred for later:** `sync` for re-crawling, embeddings, HTML fallback via a headless browser, non-English tokenization.

**Outside this product's identity:** hosting, multi-tenant access control, paying for search infrastructure.

---

## Planning Contract

### Key Technical Decisions

- KTD1. Use Node 24's built-in `node:sqlite` instead of a native binding. Chosen over `better-sqlite3`, which needs a compiler on install, because a zero-native-dependency CLI is the whole point of "one command".
- KTD2. Depend only on `@modelcontextprotocol/sdk`, `cheerio`, and `zod`; crawl with the built-in `fetch`. Chosen over a crawling framework because the discovery surface is small and a framework would dominate the dependency tree.
- KTD3. Expose three retrieval tools rather than one tool per page. (session-settled: user-approved — chosen over one-tool-per-page: a 300-page site would otherwise flood the tool list and the model's context.)
- KTD4. Ship TypeScript compiled to ESM with `tsc`, run through `npx`. (session-settled: user-directed — chosen over Python: the user asked for TypeScript.)
- KTD5. Split sections on `h2`/`h3` and store character offsets so citations can highlight the exact span. Chosen over fixed-size token chunks because offset fidelity is the product's differentiator.

### High-Level Technical Design

```text
build <url>
  discover → fetch → extract(sections) → index(SQLite FTS5) → docs.db
serve <db>
  MCP stdio ← three tools ← query(index)
```

Discovery order is sitemap, then `llms.txt`, then same-origin links, each skipped when the previous yields URLs. Extraction keeps heading ancestry as the section's context prefix, so a query for "rate limit" lands on `API > Limits > Rate limits` rather than a bare paragraph.

### Assumptions

- Target sites are public, server-rendered, and static enough that `fetch` returns readable HTML.
- The user has Node 24 or newer; the CLI warns and exits on older runtimes.

---

## Output Structure

```text
projects/docs2mcp/
├── package.json
├── tsconfig.json
├── README.md
├── src/
│   ├── cli.ts
│   ├── crawl.ts
│   ├── extract.ts
│   ├── index.ts
│   ├── search.ts
│   └── server.ts
└── test/
    ├── extract.test.ts
    ├── crawl.test.ts
    ├── index.test.ts
    └── server.test.ts
```

---

## Implementation Units

### U1. Package scaffold and CLI skeleton

**Goal:** a runnable `docs2mcp` binary with `build` and `serve` subcommands that print usage and fail cleanly.

**Requirements:** R8, R9

**Dependencies:** none

**Files:** `projects/docs2mcp/package.json`, `projects/docs2mcp/tsconfig.json`, `projects/docs2mcp/src/cli.ts`, `projects/docs2mcp/test/server.test.ts`

**Approach:** ESM package, `bin` pointing at `dist/cli.js`, scripts for `build`, `typecheck`, `test`. Parse arguments without a framework. Reject Node versions below 24 with a one-line message. `build` and `serve` dispatch to stubs that throw a typed "not implemented" until later units land.

**Test scenarios:**

- Running with no arguments prints usage and exits non-zero.
- Running on Node older than 24 prints the version requirement and exits non-zero.
- An unknown subcommand prints usage and exits non-zero.

**Verification:** `npm run typecheck` passes and `node dist/cli.js` prints usage.

---

### U2. Crawl and extract

**Goal:** given a URL, produce documents with heading-structured sections and exact character offsets.

**Requirements:** R1, R2, R3

**Dependencies:** U1

**Files:** `projects/docs2mcp/src/crawl.ts`, `projects/docs2mcp/src/extract.ts`, `projects/docs2mcp/test/crawl.test.ts`, `projects/docs2mcp/test/extract.test.ts`

**Approach:** discovery tries `/sitemap.xml`, then `/llms.txt`, then same-origin `<a>` links, filtered to the starting path prefix and de-duplicated by canonical URL. A shared rate limiter gates every fetch. Extraction loads HTML with `cheerio`, drops `nav`, `header`, `footer`, `script`, `style`, and `aside`, picks the densest content container, then walks headings to build sections. Offsets are computed by searching the section's own text within the page's cleaned text, falling back to the heading position when a section body is empty.

**Test scenarios:**

- A sitemap fixture yields only URLs under the starting path.
- A `robots.txt` fixture disallowing a subtree excludes those URLs.
- The page cap stops discovery at the configured number.
- Extracting a fixture with nested headings produces the expected heading path and anchors.
- A section's `char_start`/`char_end` slice the cleaned text back to the same string.
- Code blocks survive extraction and stay attached to their section.

**Verification:** tests pass against local HTML fixtures; no network in tests.

---

### U3. Index and search

**Goal:** persist documents and sections into SQLite with FTS5, and answer BM25 queries with citations.

**Requirements:** R4, R5, R6, R7

**Dependencies:** U2

**Files:** `projects/docs2mcp/src/index.ts`, `projects/docs2mcp/src/search.ts`, `projects/docs2mcp/test/index.test.ts`

**Approach:** one schema with `documents`, `sections`, and `sections_fts` (contentless FTS5 table keyed by section id). Section text is indexed with its heading path prepended so a query matches the section's context. Search returns ranked rows joined back to documents for URL and anchor. `list_outline` reads sections for one document ordered by position.

**Test scenarios:**

- Indexing two documents then searching a term returns only the matching section.
- A query matching a heading path ranks that section above a body-only match.
- `read_section` on a known id returns markdown and a citation whose offsets match the stored range.
- Searching an empty index returns an empty list, not an error.
- `list_outline` returns headings in document order with anchors.

**Verification:** tests pass against an in-memory SQLite database.

---

### U4. MCP server and command wiring

**Goal:** `serve` exposes the three tools over stdio, and `build` prints a working client configuration.

**Requirements:** R8, R9, R5, R6, R7

**Dependencies:** U3

**Files:** `projects/docs2mcp/src/server.ts`, `projects/docs2mcp/src/cli.ts`, `projects/docs2mcp/README.md`, `projects/docs2mcp/test/server.test.ts`

**Approach:** register tools with `McpServer` and zod schemas; tool descriptions state when to use each tool and that the model must cite the returned URL. `build` writes `docs2mcp.db` next to the working directory and prints an `mcpServers` JSON block with an absolute path. `serve` opens the database read-only and exits with a named error when the file is absent.

**Test scenarios:**

- `tools/list` returns exactly three tools with non-empty descriptions.
- Calling `search_docs` with a query present in the fixture returns at least one result carrying a URL with an anchor.
- Calling `read_section` with an unknown id returns an error result rather than throwing.
- Calling `serve` with a missing database exits non-zero with a message naming `build`.

**Verification:** an integration test spawns the built server, performs the initialize handshake, lists tools, and calls `search_docs`.

---

## Verification Contract

- `npm run typecheck` — TypeScript strict mode, no errors.
- `npm test` — `node --import tsx --test`, all fixtures local, no network.
- `node dist/cli.js build <fixture-dir-url>` — produces `docs2mcp.db` and prints a config block.
- Manual MCP smoke: start `serve`, confirm `tools/list` shows three tools, call each once.

## Definition of Done

- All four units' tests pass, and the typecheck is clean.
- A cold `build` against one real public docs site produces a queryable database.
- No dead-end experimental code, unused dependencies, or commented-out scaffolding remains.
- `README.md` states install, build, serve, and the three tools in under one screen.
