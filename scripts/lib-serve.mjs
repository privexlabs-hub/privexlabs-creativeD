/**
 * A dependency-free static server for the `out/` export, so every script can serve the
 * real build in-process: `const s = await serve(); ... s.base; await s.close()`.
 * Resolves `/route/` to `route/index.html` the way a plain file host does (trailingSlash).
 */
import http from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".wav": "audio/wav", ".webm": "video/webm", ".mp4": "video/mp4", ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8", ".csv": "text/csv; charset=utf-8", ".jsx": "text/plain; charset=utf-8", ".zip": "application/zip",
};

export async function serve({ dir = path.join(ROOT, "out"), port = 0 } = {}) {
  const server = http.createServer(async (req, res) => {
    try {
      const u = new URL(req.url ?? "/", "http://x");
      let p = path.join(dir, decodeURIComponent(u.pathname));
      if (!p.startsWith(dir)) { res.writeHead(403).end(); return; }
      let s = await stat(p).catch(() => null);
      if (s?.isDirectory()) { p = path.join(p, "index.html"); s = await stat(p).catch(() => null); }
      if (!s && !path.extname(p)) { p += ".html"; s = await stat(p).catch(() => null); }
      if (!s) { const nf = path.join(dir, "404.html"); res.writeHead(404, { "content-type": TYPES[".html"] }); createReadStream(nf).on("error", () => res.end("not found")).pipe(res); return; }
      res.writeHead(200, { "content-type": TYPES[path.extname(p).toLowerCase()] ?? "application/octet-stream", "content-length": s.size });
      createReadStream(p).pipe(res);
    } catch (e) { res.writeHead(500).end(String(e)); }
  });
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  const { port: actual } = server.address();
  return { base: `http://127.0.0.1:${actual}`, close: () => new Promise((r) => server.close(r)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4321);
  const s = await serve({ port });
  console.log(`serving out/ at ${s.base}`);
}
