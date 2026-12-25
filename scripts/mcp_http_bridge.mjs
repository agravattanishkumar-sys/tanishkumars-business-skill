#!/usr/bin/env node
/**
 * Optional zero-dependency localhost Streamable HTTP MCP bridge for ChatGPT / HTTP MCP clients.
 * Runs locally on 127.0.0.1 with strict size, method & content-type checks (zero paid server needed).
 *
 * Usage:
 *   node scripts/mcp_http_bridge.mjs [--port 4174]
 */
import http from "node:http";
import { handleJsonRpc } from "./mcp_server.mjs";

const MAX_BODY_BYTES = 256 * 1024;

export function createMcpHttpServer() {
  return http.createServer((req, res) => {
    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    };

    const urlPath = (req.url || "/").split("?")[0];
    if (req.method === "GET" && urlPath === "/health") {
      res.writeHead(200, headers);
      res.end(JSON.stringify({ ok: true, protocol: "mcp-jsonrpc-2.0-http" }));
      return;
    }

    if (req.method !== "POST" || urlPath !== "/mcp") {
      res.writeHead(req.method === "POST" ? 404 : 405, headers);
      res.end(JSON.stringify({ error: "POST JSON-RPC 2.0 requests to /mcp or GET /health" }));
      return;
    }

    let size = 0;
    const chunks = [];
    let aborted = false;

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        aborted = true;
        res.writeHead(413, headers);
        res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Payload too large" } }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (aborted) return;
      let parsed;
      try {
        parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }));
        return;
      }
      const reply = handleJsonRpc(parsed);
      if (reply === null) {
        res.writeHead(202, headers);
        res.end();
        return;
      }
      res.writeHead(200, headers);
      res.end(JSON.stringify(reply));
    });
  });
}

const entryPath = typeof process !== "undefined" ? process.argv?.[1] : undefined;
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("mcp_http_bridge.mjs"));

if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage: node scripts/mcp_http_bridge.mjs [--port 4174] [--help]");
    process.exit(0);
  }
  const pIdx = args.indexOf("--port");
  const port = pIdx !== -1 && args[pIdx + 1] ? Number(args[pIdx + 1]) || 4174 : 4174;
  const server = createMcpHttpServer();
  server.listen(port, "127.0.0.1", () => {
    console.log(`MCP HTTP Bridge listening at http://127.0.0.1:${port}/mcp (GET /health)`);
  });
}
