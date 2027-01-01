/* Servidor mínimo de dist/ para as capturas (porta livre). */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff' };
export async function serve() {
  const srv = createServer(async (q, r) => {
    let c = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\\/g, '/');
    if (c.endsWith('/')) c += 'index.html';
    try { const b = await readFile(join('dist', c)); r.writeHead(200, { 'content-type': tipos[extname(c)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404).end(); }
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${srv.address().port}`, fecha: () => srv.close() };
}
