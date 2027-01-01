/* Imita a produção em local: S3 privado (chave exata, sem índice de pastas, 403 se faltar) + CloudFront (função e páginas de erro).
   npm run producao [porta]      http://localhost:4400/ */
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { CODIGO, transforma } from '../infra/cloudfront/operacoes.mjs';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

/** Partes da configuração real de E3AMLJLZ9BXUQR que decidem as rotas (lidas em 2027-01-01). */
export const ATUAL = {
  DefaultRootObject: 'index.html',
  DefaultCacheBehavior: { FunctionAssociations: { Quantity: 0 } },
  CustomErrorResponses: { Quantity: 2, Items: [403, 404].map((ErrorCode) => ({ ErrorCode, ResponsePagePath: '/index.html', ResponseCode: '200', ErrorCachingMinTTL: 10 })) },
};
export const NOVA = transforma(ATUAL, 'depois');

const handler = runInNewContext(`${readFileSync(CODIGO, 'utf8')};handler`);

export async function serve(config = NOVA, porta = 0) {
  // Lista de chaves em vez do sistema de ficheiros: o S3 distingue maiúsculas e não tem pastas.
  const chaves = new Set((await readdir(dist, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.slice(dist.length).replaceAll('\\', '/')));
  const srv = createServer(async (q, r) => {
    let uri = q.url.split('?')[0];
    if (config.DefaultCacheBehavior.FunctionAssociations.Quantity) {
      uri = handler({ version: '1.0', context: { eventType: 'viewer-request' }, viewer: { ip: '127.0.0.1' }, request: { method: q.method, uri, querystring: {}, headers: { host: { value: q.headers.host } }, cookies: {} } }).uri;
    }
    if (uri === '/') uri += config.DefaultRootObject;
    let codigo = 200, c = decodeURIComponent(uri);
    if (!chaves.has(c)) {
      const e = config.CustomErrorResponses.Items.find((i) => i.ErrorCode === 403);
      if (!chaves.has(e.ResponsePagePath)) return r.writeHead(403).end();
      codigo = Number(e.ResponseCode); c = e.ResponsePagePath;
    }
    r.writeHead(codigo, { 'content-type': TIPOS[extname(c)] || 'application/octet-stream' }).end(await readFile(dist + c));
  });
  await new Promise((ok, falha) => srv.once('error', falha).listen(porta, '127.0.0.1', ok));
  return { porta: srv.address().port, fecha: () => srv.close() };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { porta } = await serve(NOVA, Number(process.argv[2]) || 4400);
  console.log(`http://localhost:${porta}/`);
}
