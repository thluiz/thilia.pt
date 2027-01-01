/* Envia dist/ para o S3 e invalida o CloudFront. Usado pelo GitHub Actions e pelo deploy.ps1, sempre depois do build.
   node ferramentas/publicar.mjs [--simular]     (--simular usa o --dryrun da AWS CLI: não escreve nem invalida) */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BALDE = 's3://thilia-pt-site', DISTRIBUICAO = 'E3AMLJLZ9BXUQR';
const dist = fileURLToPath(new URL('../dist', import.meta.url));
const simular = process.argv.includes('--simular');

// Tipos explícitos: no Windows a AWS CLI lê-os do registo e pode errar (.js como text/plain, por exemplo).
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
const LONGO = 'public, max-age=31536000, immutable';        // _astro/: o nome muda com o conteúdo
const MEDIO = 'public, max-age=3600';                       // nome fixo: favicon, og.jpg, laminas/…
const CURTO = 'public, max-age=0, s-maxage=300, must-revalidate'; // HTML: o navegador confirma sempre

for (const f of ['index.html', 'en/index.html', '404.html', 'robots.txt', 'sitemap.xml', '_astro']) if (!existsSync(`${dist}/${f}`)) throw new Error(`dist/${f} não existe. Faça o build antes de publicar.`);
if (!readFileSync(`${dist}/index.html`, 'utf8').includes('<link rel="canonical" href="https://thilia.pt/">')) throw new Error('dist/ não foi gerado para https://thilia.pt.');

const ficheiros = readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
  .map((f) => `${f.parentPath}/${f.name}`.slice(dist.length + 1).replaceAll('\\', '/'));
const semTipo = ficheiros.filter((f) => !TIPOS[extname(f)]);
if (semTipo.length) throw new Error(`Falta o tipo em TIPOS para: ${semTipo.join(', ')}`);

const aws = (...args) => execFileSync('aws', args, { stdio: 'inherit' });
const s3 = (...args) => aws('s3', ...args, '--only-show-errors', ...(simular ? ['--dryrun'] : []));
const tem = (filtro) => Object.keys(TIPOS).filter((e) => ficheiros.some((f) => extname(f) === e && filtro(f)));
const envia = (ext, cache, ...filtros) => {
  console.log(`==> ${filtros[3]}  ${cache}`);
  s3('cp', dist, BALDE, '--recursive', ...filtros, '--content-type', TIPOS[ext], '--cache-control', cache);
};

// Recursos primeiro e HTML depois, para nenhuma página apontar para um ficheiro que ainda não chegou.
const comHash = (f) => f.startsWith('_astro/');
for (const e of tem(comHash)) envia(e, LONGO, '--exclude', '*', '--include', `_astro/*${e}`);
for (const e of tem((f) => !comHash(f) && extname(f) !== '.html')) envia(e, MEDIO, '--exclude', '*', '--include', `*${e}`, '--exclude', '_astro/*');
envia('.html', CURTO, '--exclude', '*', '--include', '*.html');

console.log('==> Remove do S3 o que já não existe em dist/');
s3('sync', dist, BALDE, '--size-only', '--delete');

if (simular) console.log('Simulação: nada foi enviado, apagado nem invalidado.');
else {
  console.log('==> Invalida o CloudFront');
  aws('cloudfront', 'create-invalidation', '--distribution-id', DISTRIBUICAO, '--paths', '/*', '--query', 'Invalidation.Id', '--output', 'text');
  console.log('Publicado.');
}
