/* Abre dist/ num Chromium, percorre a página, verifica e fotografa.
   node ferramentas/capturas.mjs [saida] [filtro ex.: pt-1440] */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve } from './servidor.mjs';
const [saida = 'capturas', filtro = ''] = process.argv.slice(2);
mkdirSync(saida, { recursive: true });
const { url, fecha } = await serve();
const b = await chromium.launch();
const casos = [];
for (const [l, c] of [['pt', '/'], ['en', '/en/']]) for (const [w, h] of [[1440, 900], [390, 844]]) for (const modo of ['', '-reduzido', '-semjs']) casos.push({ nome: `${l}-${w}${modo}`, c, w, h, modo });

async function percorre(p, k, foto) {
  const espera = (ms) => p.waitForTimeout(ms);
  await espera(1100); await foto('01a-abertura-a-meio'); await espera(4600); await foto('01-abertura');
  const rola = async (y) => {
    const de = await p.evaluate(() => scrollY), n = Math.max(1, Math.ceil(Math.abs(y - de) / 260));
    for (let i = 1; i <= n; i++) { await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), de + ((y - de) * i) / n); await espera(25); }
  };
  const topo = (s, f = 0) => p.evaluate(([s, f]) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top + scrollY + r.height * f; }, [s, f]);
  const R = await topo('.rasgar'), Rh = (await topo('.rasgar', 1)) - R - k.h;
  for (const [n, f] of [['02a-rasgao-inicio', 0.12], ['02b-rasgao-meio', 0.45], ['02-servicos-titulo', 1]]) { await rola(R + Rh * f); await espera(700); await foto(n); }
  let i = 0;
  for (const s of ['terrarios', 'kokedamas', 'biojoias', 'jardins', 'preservadas']) {
    await rola((await topo('.l-' + s, 0.5)) - k.h / 2);
    if (!i++) { await espera(1300); await foto('03a-terrario-a-crescer'); }
    await espera(3600); await foto(`03-${i}-${s}`);
  }
  const F = await topo('.flor-pista'), Fh = (await topo('.flor-pista', 1)) - F - k.h;
  for (const [n, f] of [['04a-flor-a-abrir', 0.05], ['04b-flor-aberta', 0.5], ['04-biojoias', 1]]) { await rola(F + Fh * f); await espera(900); await foto(n); }
  await rola(await topo('.pecas')); await espera(600); await foto('05-pecas');
  await rola(await topo('.cuidados')); await espera(2600); await foto('06-cuidados');
  await rola((await topo('.guia', 1)) - k.h + 40); await espera(3000); await foto('06b-cuidados-fim');
  await rola((await topo('.visita')) - 40); await espera(1200); await foto('07-visita');
  await rola(await p.evaluate(() => document.documentElement.scrollHeight)); await espera(1200); await foto('08-fim');
}

await Promise.all(casos.filter((k) => k.nome.includes(filtro)).map(async (k) => {
  const cx = await b.newContext({ viewport: { width: k.w, height: k.h }, deviceScaleFactor: k.w < 500 ? 2 : 1, isMobile: k.w < 500, hasTouch: k.w < 500, reducedMotion: k.modo === '-reduzido' ? 'reduce' : 'no-preference', javaScriptEnabled: k.modo !== '-semjs' });
  const p = await cx.newPage(), erros = [];
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && erros.push(m.text()));
  p.on('pageerror', (e) => erros.push(String(e)));
  p.on('response', (r) => r.status() >= 400 && erros.push(r.status() + ' ' + r.url()));
  await p.goto(url + k.c, { waitUntil: 'load' });
  const foto = (n) => p.screenshot({ path: join(saida, `${k.nome}-${n}.jpg`), type: 'jpeg', quality: 88 });
  if (k.modo) {
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 700) { await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await p.waitForTimeout(60); }
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300);
    await p.screenshot({ path: join(saida, `${k.nome}-pagina.jpg`), type: 'jpeg', quality: 82, fullPage: true });
  } else await percorre(p, k, foto);
  const info = await p.evaluate((LARGURA) => ({
    lang: document.documentElement.lang,
    sobra: Math.max(document.documentElement.scrollWidth, innerWidth) - LARGURA,
    ligacoes: [...new Set([...document.querySelectorAll('a')].map((a) => a.getAttribute('href')))],
    ancorasMortas: [...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.querySelector(a.getAttribute('href'))).length,
    alternativos: [...document.querySelectorAll('link[hreflang]')].map((l) => l.hreflang + '=' + l.getAttribute('href')),
    imagensSemDimensao: [...document.images].filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).length,
    textoEscondido: [...document.querySelectorAll('main :is(h1,h2,h3,p,address a,figcaption,.botao)')].filter((e) => !e.closest('[aria-hidden=true]') && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).length,
    laminasEmbutidas: document.querySelectorAll('.lamina svg.desenho').length,
    textoCortado: [...document.querySelectorAll('main :is(h1 span,h2,h2 span,h3,p,address a,figcaption,.botao),.topo a,.rodape a')].filter((e) => !e.closest('.folha-inteira,.vh') && e.checkVisibility()).filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const inv = e.querySelector('.vh'); if (inv) r.setEndBefore(inv); return [...r.getClientRects()].some((q) => q.width > 2 && (q.right > LARGURA + 1 || q.left < -1)); }).map((e) => e.textContent.trim().slice(0, 30)),
    imagensPartidas: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
  }), k.w);
  if (k.nome !== 'pt-1440' && k.nome !== 'en-1440') { delete info.ligacoes; delete info.alternativos; }
  console.log(k.nome, 'erros:', JSON.stringify(erros), JSON.stringify(info));
  await cx.close();
}));
await b.close(); fecha();
