import assert from "node:assert/strict";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { indexDocuments, openDatabase } from "../src/index.js";
import { createServer } from "../src/server.js";
import type { Doc } from "../src/types.js";

const doc: Doc = {
  id: "doc-a",
  url: "https://docs.example.com/api",
  title: "API",
  breadcrumbs: [],
  sections: [
    {
      id: "a1",
      docId: "doc-a",
      ord: 0,
      level: 2,
      headingPath: "Limits > Rate limits",
      anchor: "rate",
      text: "You may send 100 requests per minute.",
      charStart: 0,
      charEnd: 38
    }
  ]
};

async function connect() {
  const db = openDatabase(":memory:");
  indexDocuments(db, [doc]);
  const server = createServer(db);
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  await client.connect(clientTransport);
  return { client, server, db };
}

test("exposes exactly three tools with descriptions", async () => {
  const { client, server, db } = await connect();
  const { tools } = await client.listTools();
  assert.deepEqual(
    tools.map((tool) => tool.name).sort(),
    ["list_outline", "read_section", "search_docs"]
  );
  for (const tool of tools) {
    assert.ok((tool.description ?? "").length > 20);
  }
  await client.close();
  await server.close();
  db.close();
});

test("search_docs returns a citation-bearing result", async () => {
  const { client, server, db } = await connect();
  const result = await client.callTool({
    name: "search_docs",
    arguments: { query: "rate" }
  });
  const text = (result.content as Array<{ type: string; text?: string }>)[0]?.text ?? "";
  const payload = JSON.parse(text) as { results: Array<{ id: string; anchor: string }> };
  assert.equal(payload.results[0]?.id, "a1");
  assert.equal(payload.results[0]?.anchor, "rate");
  await client.close();
  await server.close();
  db.close();
});

test("read_section with an unknown id returns an error result", async () => {
  const { client, server, db } = await connect();
  const result = await client.callTool({
    name: "read_section",
    arguments: { id: "missing" }
  });
  assert.equal(result.isError, true);
  await client.close();
  await server.close();
  db.close();
});
