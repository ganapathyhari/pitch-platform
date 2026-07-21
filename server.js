/**
 * Production server for the Pitch platform
 *
 * Responsibilities:
 *   1. Serve the Vite-built static files from ./dist
 *   2. Proxy /llm/* → https://api.anthropic.com/*
 *      - Strips Origin and Referer headers (Anthropic rejects browser CORS requests)
 *      - Injects x-api-key and anthropic-version from environment variables
 *
 * This replicates the Vite dev proxy exactly so the browser code needs no changes.
 *
 * Environment variables (required):
 *   LLM_API_KEY   — Anthropic API key (get yours at console.anthropic.com/keys)
 *
 * Optional:
 *   PORT          — defaults to 3000
 *   HOST          — defaults to 0.0.0.0 (required for containers)
 */

import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const PORT = parseInt(process.env.PORT ?? "3000", 10);
const HOST = process.env.HOST ?? "0.0.0.0";
const API_KEY = process.env.LLM_API_KEY ?? "";

if (!API_KEY) {
  console.warn(
    "[server] WARNING: LLM_API_KEY is not set — LLM calls will fail. " +
    "Set the environment variable before starting."
  );
}

const app = express();

// ─── 1. LLM proxy ─────────────────────────────────────────────────────────────
//
// Browser calls /llm/v1/messages
// Server rewrites to https://api.anthropic.com/v1/messages
// Strips origin + referer, injects auth headers.
//
app.use(
  "/llm",
  createProxyMiddleware({
    target: "https://api.anthropic.com",
    changeOrigin: true,
    secure: true,
    pathRewrite: { "^/llm": "" },
    on: {
      proxyReq(proxyReq) {
        // Strip browser-origin headers — Anthropic returns 401 if these are present
        proxyReq.removeHeader("origin");
        proxyReq.removeHeader("referer");
        // Inject Anthropic auth
        if (API_KEY) {
          proxyReq.setHeader("x-api-key", API_KEY);
          proxyReq.setHeader("anthropic-version", "2023-06-01");
        }
      },
      error(err, _req, res) {
        console.error("[llm-proxy] error:", err.message);
        res.statusCode = 502;
        res.end(JSON.stringify({ error: "LLM proxy error" }));
      },
    },
  })
);

// ─── 2. Static files ──────────────────────────────────────────────────────────
//
// Serve the Vite build output. Fall back to index.html for client-side routing.
//
const DIST = join(__dirname, "dist");

app.use(express.static(DIST));

app.get("*", (_req, res) => {
  res.sendFile(join(DIST, "index.html"));
});

// ─── 3. Start ─────────────────────────────────────────────────────────────────

app.listen(PORT, HOST, () => {
  console.log(`[server] Pitch platform running on http://${HOST}:${PORT}`);
  if (!API_KEY) {
    console.warn("[server] LLM_API_KEY not set — AI features will be unavailable");
  }
});
