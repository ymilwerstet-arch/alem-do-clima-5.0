// Servidor local simples para ver o site no seu computador: http://localhost:3000
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tipos = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain", ".pdf": "application/pdf" };
createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = join(dist, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!f.startsWith(dist) || !existsSync(f)) { res.writeHead(404, { "content-type": tipos[".html"] }); return res.end(readFileSync(join(dist, "404.html"))); }
  res.writeHead(200, { "content-type": tipos[extname(f)] || "application/octet-stream" });
  res.end(readFileSync(f));
}).listen(process.env.PORT || 3000, () => console.log("Site em http://localhost:" + (process.env.PORT || 3000)));
