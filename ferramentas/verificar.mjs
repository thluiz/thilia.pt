/* Verifica dist/ como será servido em produção. Falha (código 1) se alguma rota ou endereço estiver errado. Corre antes de cada publicação. */
import { readFileSync } from 'node:fs';
import { request } from 'node:http';
import { runInNewContext } from 'node:vm';
import { ATUAL, serve } from './producao.mjs';
import { aplicar, ARN, NOME, reverter, transforma } from '../infra/cloudfront/operacoes.mjs';

let falhas = 0;
const ok = (certo, texto) => { if (!certo) falhas++; console.log(`${certo ? 'ok   ' : 'FALHA'} ${texto}`); };
const pede = (porta, path) => new Promise((sim, nao) => request({ host: '127.0.0.1', port: porta, path, headers: { host: 'thilia.pt' } }, (r) => {
  const p = []; r.on('data', (d) => p.push(d)).on('end', () => sim({ codigo: r.statusCode, tipo: r.headers['content-type'] ?? '', corpo: Buffer.concat(p) }));
}).on('error', nao).end());
const lingua = (r) => r.corpo.toString().match(/<html[^>]* lang="([^"]+)"/)?.[1];

const s = await serve();
console.log('Rotas, com a função e as novas páginas de erro');
const paginas = {};
for (const [rota, codigo, l] of [['/', 200, 'pt-PT'], ['/en/', 200, 'en'], ['/en', 200, 'en'], ['/en/?a=1', 200, 'en'], ['/pagina-inexistente', 404, 'pt-PT'], ['/en/inexistente/', 404, 'pt-PT'], ['/inexistente.jpg', 404, 'pt-PT']]) {
  const r = paginas[rota] = await pede(s.porta, rota);
  const titulo = r.corpo.toString().match(/<title>(.*?)<\/title>/)?.[1];
  ok(r.codigo === codigo && lingua(r) === l && (codigo !== 404 || titulo.startsWith('Página não encontrada')), `${rota} -> ${r.codigo}, lang=${lingua(r)}, "${titulo}"`);
}

console.log('Endereços absolutos');
for (const [rota, url] of [['/', 'https://thilia.pt/'], ['/en/', 'https://thilia.pt/en/']]) {
  const h = paginas[rota].corpo.toString();
  for (const t of [`<link rel="canonical" href="${url}">`, '<link rel="alternate" hreflang="pt-PT" href="https://thilia.pt/">', '<link rel="alternate" hreflang="en" href="https://thilia.pt/en/">', '<link rel="alternate" hreflang="x-default" href="https://thilia.pt/">', `<meta property="og:url" content="${url}">`, '<meta property="og:image" content="https://thilia.pt/og.jpg">']) ok(h.includes(t), `${rota} ${t}`);
}
const mapa = await pede(s.porta, '/sitemap.xml'), robots = await pede(s.porta, '/robots.txt');
ok(mapa.codigo === 200 && ['https://thilia.pt/', 'https://thilia.pt/en/'].every((u) => mapa.corpo.includes(`<loc>${u}</loc>`)), '/sitemap.xml com as duas páginas');
ok(robots.codigo === 200 && robots.corpo.includes('Sitemap: https://thilia.pt/sitemap.xml'), '/robots.txt aponta para o sitemap');
const og = await pede(s.porta, '/og.jpg');
ok(og.codigo === 200 && og.tipo === 'image/jpeg' && og.corpo.readUInt16BE(0) === 0xffd8, `/og.jpg -> ${og.codigo} ${og.tipo}, ${og.corpo.length} bytes`);

console.log('Recursos');
const vistos = new Set(['/laminas/biojoias.svg', '/favicon.svg']);
const recolhe = (texto, base) => { for (const [, a, b] of texto.matchAll(/(?:(?:src|href|data-papel)="|srcset="|url\(["']?)([^"')]+)|,\s*(\/_astro\/\S+)/g)) for (const p of (a ?? b).split(',')) { const u = new URL(p.trim().split(/\s/)[0], `https://thilia.pt${base}`); if (u.origin === 'https://thilia.pt' && /\.\w+$/.test(u.pathname)) vistos.add(u.pathname); } };
for (const rota of ['/', '/en/', '/pagina-inexistente']) recolhe(paginas[rota].corpo.toString(), '/');
let bytes = 0; const maus = [];
for (const u of vistos) { // o Set cresce enquanto os CSS são lidos
  const r = await pede(s.porta, u); bytes += r.corpo.length;
  if (r.codigo !== 200 || r.tipo.startsWith('text/html')) maus.push(`${u} (${r.codigo})`);
  if (u.endsWith('.css')) recolhe(r.corpo.toString(), u);
}
ok(vistos.size > 20 && !maus.length, `${vistos.size} recursos referidos, ${bytes} bytes${maus.length ? `; em falta: ${maus.join(', ')}` : ', todos 200'}`);
s.fecha();

console.log('Configuração atual, sem a correção (para comparação)');
const a = await serve(ATUAL), antes = await pede(a.porta, '/en/');
ok(antes.codigo === 200 && lingua(antes) === 'pt-PT', `/en/ -> ${antes.codigo}, lang=${lingua(antes)}: confirma o problema`);
a.fecha();

console.log('Aplicar e reverter, contra uma AWS simulada em memória');
{
  const inicial = { ...structuredClone(ATUAL), Comment: 'outro campo' };
  const nuvem = { config: inicial, etag: 1, funcao: null, live: false, chamadas: [] };
  const falsa = (x) => {
    const op = x[1], v = (n) => x[x.indexOf(n) + 1]; nuvem.chamadas.push(op);
    if (op === 'get-distribution-config') return { ETag: `D${nuvem.etag}`, DistributionConfig: structuredClone(nuvem.config) };
    if (op === 'list-functions') return { FunctionList: { Items: nuvem.funcao ? [{ Name: NOME }] : [] } };
    if (op === 'describe-function') return { ETag: 'F1' };
    if (op === 'create-function' || op === 'update-function') { nuvem.funcao = readFileSync(v('--function-code').replace('fileb://', ''), 'utf8'); return { ETag: 'F1' }; }
    if (op === 'test-function') { const s = runInNewContext(`${nuvem.funcao};handler`)(JSON.parse(readFileSync(v('--event-object').replace('fileb://', ''), 'utf8'))); return { TestResult: { FunctionErrorMessage: '', FunctionOutput: JSON.stringify({ request: s }) } }; }
    if (op === 'publish-function') { nuvem.live = true; return {}; }
    if (op === 'update-distribution') { if (v('--if-match') !== `D${nuvem.etag}`) throw new Error('ETag'); nuvem.config = JSON.parse(readFileSync(v('--distribution-config').replace('file://', ''), 'utf8')); nuvem.etag++; return {}; }
    if (op === 'wait') return {};
    throw new Error(`operação não prevista: ${op}`);
  };
  aplicar(falsa, () => {});
  ok(nuvem.live && nuvem.config.DefaultCacheBehavior.FunctionAssociations.Items[0].FunctionARN === ARN && nuvem.config.Comment === 'outro campo', `aplicar: ${nuvem.chamadas.join(', ')}`);
  aplicar(falsa, () => {});
  ok(nuvem.etag === 2, 'aplicar outra vez não altera a distribuição');
  reverter(falsa, () => {});
  ok(JSON.stringify(nuvem.config) === JSON.stringify(inicial), 'reverter repõe a configuração original');
  let recusa = false; try { transforma({ ...inicial, CustomErrorResponses: { Quantity: 0 } }, 'depois'); } catch { recusa = true; }
  ok(recusa, 'uma configuração inesperada é recusada');
}

console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
