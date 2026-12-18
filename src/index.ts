#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { McpCatalog } from "./catalog.js";
import { createArcanaScoreServer } from "./server.js";

function loadBundledCatalog(): McpCatalog {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const catalogPath = path.resolve(currentDir, "../data/catalog.json");
  const raw = fs.readFileSync(catalogPath, "utf8");
  return JSON.parse(raw) as McpCatalog;
}

async function main(): Promise<void> {
  const catalog = loadBundledCatalog();
  const server = createArcanaScoreServer(catalog);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("[arcanascore-mcp] fatal startup error:", error);
  process.exit(1);
});
