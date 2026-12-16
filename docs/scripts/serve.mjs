// Servidor estático minimalista para desenvolvimento local.
// Uso: node scripts/serve.mjs [porta]
// - Serve o diretório raiz do projeto.
// - Mimetypes para .html, .css, .js, .json, .svg, .png, .ttf, .ico, .webmanifest.
// - Sem cache (facilita hot reload com F5).
// - Não roda index.html para rotas desconhecidas: o projeto usa hash routing,
//   então o navegador sempre cai em "/" primeiro.

import http from "node:http";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";

const PORT = Number(process.argv[2] || 5500);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".htm":  "text/html; charset=utf-8",
  ".css":  "text/css; charset=utf-8",
  ".js":   "text/javascript; charset=utf-8",
  ".mjs":  "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg":  "image/svg+xml; charset=utf-8",
  ".png":  "image/png",
  ".jpg":  "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif":  "image/gif",
  ".webp": "image/webp",
  ".ico":  "image/x-icon",
  ".ttf":  "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt":  "text/plain; charset=utf-8",
  ".pdf":  "application/pdf",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    ...headers,
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    let urlPath = decodeURIComponent((req.url || "/").split("?")[0].split("#")[0]);
    if (urlPath === "/") urlPath = "/index.html";

    const filePath = path.join(ROOT, urlPath);
    // Impede traversal fora da raiz
    if (!filePath.startsWith(ROOT)) return send(res, 403, "Forbidden");

    const stat = await fs.stat(filePath).catch(() => null);
    if (!stat) return send(res, 404, "Not found");
    if (stat.isDirectory()) {
      const indexPath = path.join(filePath, "index.html");
      const indexStat = await fs.stat(indexPath).catch(() => null);
      if (!indexStat) return send(res, 403, "Directory listing disabled");
      return streamFile(indexPath, res);
    }
    return streamFile(filePath, res);
  } catch (err) {
    console.error(err);
    send(res, 500, "Internal error");
  }
});

async function streamFile(file, res) {
  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const data = await fs.readFile(file);
  send(res, 200, data, { "Content-Type": type, "Content-Length": data.length });
}

server.listen(PORT, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${PORT}/`;
  console.log(`[serve] Portal FAJ Corretores rodando em ${url}`);
  console.log(`[serve] Dev panel: ${url}?dev=1`);
});
