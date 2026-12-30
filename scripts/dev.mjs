/* TraceLoop · one command for the whole thing locally.
   Serves the static page and mounts every file in api/ the same way Vercel does,
   reading .env.local first and .env second. Node 18 or newer, no dependencies.

   node scripts/dev.mjs            -> http://127.0.0.1:4501
   node scripts/dev.mjs --lan      -> binds 0.0.0.0 so a preview proxy can reach it
*/

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnv(path.join(root, ".env.local"));
loadEnv(path.join(root, ".env"));

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};

function send(res, status, body, type) {
  res.statusCode = status;
  res.setHeader("content-type", type || "text/plain; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(body);
}

async function apiHandler(pathname) {
  const rel = pathname.replace(/^\/api\/?/, "").replace(/\/$/, "");
  const candidates = [
    path.join(root, "api", rel + ".js"),
    path.join(root, "api", rel, "index.js"),
  ];
  if (rel === "") candidates.unshift(path.join(root, "api", "index.js"));
  for (const file of candidates) {
    if (file.startsWith(path.join(root, "api")) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      const mod = await import(pathToFileURL(file).href);
      return mod.default || mod.handler;
    }
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const pathname = decodeURIComponent(url.pathname);

  if (pathname.startsWith("/api")) {
    const handler = await apiHandler(pathname);
    if (!handler) return send(res, 404, JSON.stringify({ ok: false, error: "no such route: " + pathname }), "application/json");
    try {
      const chunks = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      req.rawBody = Buffer.concat(chunks).toString("utf8");
      await handler(req, res);
    } catch (err) {
      console.error("[api]", pathname, err);
      if (!res.headersSent) send(res, 500, JSON.stringify({ ok: false, error: err.message }), "application/json");
    }
    return;
  }

  let file = path.join(root, pathname);
  if (!file.startsWith(root)) return send(res, 403, "forbidden");
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) {
    const fallback = path.join(root, "index.html");
    return fs.existsSync(fallback)
      ? send(res, 404, fs.readFileSync(fallback), MIME[".html"])
      : send(res, 404, "not found");
  }
  res.statusCode = 200;
  res.setHeader("content-type", MIME[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  fs.createReadStream(file).pipe(res);
});

const lan = process.argv.includes("--lan");
const host = lan ? "0.0.0.0" : "127.0.0.1";
const port = Number(process.env.PORT || 4501);

server.listen(port, host, () => {
  console.log("TraceLoop on http://" + host + ":" + port);
  console.log("  page     /");
  console.log("  api      /api/health");
  console.log("  mode     " + (process.env.GOOGLE_SHEET_ID || process.env.WHATSAPP_TOKEN ? "configured" : "unconfigured, in memory store"));
});
