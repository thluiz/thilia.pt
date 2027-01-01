/* Verificações que as capturas não cobrem: larguras intermédias, falha do script, teclado, contraste e fluidez.
   node ferramentas/extras.mjs [saida] */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve } from './servidor.mjs';
const saida = process.argv[2] || 'capturas/extras'; mkdirSync(saida, { recursive: true });
const { url, fecha } = await serve();
const b = await chromium.launch();
const pagina = async (w, h, op = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...op }); return c.newPage(); };

const larguras = [320, 360, 640, 701, 768, 1024, 1180, 1280, 1920, 2560].map(async (w) => {
  const h = w < 800 ? 800 : w > 1900 ? 1080 : 760, p = await pagina(w, h); await p.goto(url + (w % 3 ? '/en/' : '/')); await p.waitForTimeout(5600);
  if ([768, 1024, 1920].includes(w)) await p.screenshot({ path: join(saida, `abertura-${w}.png`) });
  const r = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth));
  const cortado = await p.evaluate((W) => [...document.querySelectorAll('main :is(h1 span,h2,h2 span,h3,p,address a,.botao),.topo a')].filter((e) => !e.closest('.folha-inteira,.vh') && e.checkVisibility()).filter((e) => { const q = document.createRange(); q.selectNodeContents(e); const inv = e.querySelector('.vh'); if (inv) q.setEndBefore(inv); return [...q.getClientRects()].some((k) => k.width > 2 && (k.right > W + 1 || k.left < -1)); }).map((e) => e.textContent.trim().slice(0, 30)), w);
  console.log('largura', w, 'sobra', r - w, 'texto cortado', JSON.stringify(cortado)); await p.context().close();
});
const semScript = (async () => { // o ficheiro do script falha: aos 4 s tudo tem de ficar visível
  const p = await pagina(1440, 900); await p.route('**/*.js', (r) => r.abort()); await p.goto(url + '/'); await p.waitForTimeout(4600);
  console.log('script bloqueado:', await p.evaluate(() => ({ anim: document.documentElement.className, capa: getComputedStyle(document.querySelector('.capa')).display, pista: document.querySelector('.flor-pista').offsetHeight })));
  await p.context().close();
})();
const teclado = (async () => {
  const p = await pagina(1440, 900); await p.goto(url + '/'); await p.waitForTimeout(500); const v = [];
  for (let i = 0; i < 16; i++) { await p.keyboard.press('Tab'); v.push(await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 22) + (s.outlineStyle !== 'none' ? ' [foco]' : ' [SEM FOCO]'); })); await p.waitForTimeout(80); }
  console.log('teclado:', v.join(' > '));
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300); await p.click('.topo a[href="#servicos"]'); await p.waitForTimeout(2500); await p.screenshot({ path: join(saida, 'ancora-servicos.png') });
  await p.click('.lingua a').catch(() => {}); await p.waitForURL('**/en/', { timeout: 4000 }).catch(() => {}); console.log('seletor de língua ->', new URL(p.url()).pathname, await p.evaluate(() => document.documentElement.lang)); await p.context().close();
})();
await Promise.all([...larguras, semScript, teclado]);
await b.close();

// Contraste dos pares de cor usados
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ct = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m); return ((x + 0.05) / (y + 0.05)).toFixed(2); };
console.log('contraste: tinta/papel', ct('#2A2916', '#ECD0B2'), '| oliva/papel', ct('#4A4313', '#ECD0B2'), '| creme/floresta', ct('#F6E6CF', '#2B2F20'), '| creme/botão', ct('#F6E6CF', '#2A2916'), '| título/pétala', ct('#2A2916', '#8a93d3'));

// Fluidez, sozinha, com GPU: intervalos entre quadros durante um scroll contínuo
const g = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] });
for (const [w, h, d] of [[1440, 900, 1], [390, 844, 2]]) {
  const c = await g.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d }); const p = await c.newPage(); await p.goto(url + '/'); await p.waitForTimeout(5500);
  const r = await p.evaluate(async () => {
    const H = document.documentElement.scrollHeight - innerHeight, V = H / 14000, zonas = {}; let ant = performance.now(); const ini = ant;
    const nomes = [['abertura', '.abertura'], ['rasgao', '.rasgar'], ['laminas', '.laminas'], ['flor', '.flor-pista'], ['pecas', '.pecas'], ['guia', '.cuidados'], ['visita', '.visita']];
    const lim = nomes.map(([n, s]) => [n, document.querySelector(s).getBoundingClientRect().top + scrollY - innerHeight * 0.4]);
    await new Promise((ok) => { const f = (t) => { const y = (t - ini) * V, z = lim.filter((l) => l[1] <= y).at(-1)?.[0] || 'abertura'; (zonas[z] ||= []).push(t - ant); ant = t; scrollTo({ top: y, behavior: 'instant' }); y < H ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
    return Object.fromEntries(Object.entries(zonas).map(([k, v]) => { v.sort((a, b) => a - b); return [k, `${(1000 / (v.reduce((a, b) => a + b) / v.length)).toFixed(0)}fps p95=${v[Math.floor(v.length * 0.95)].toFixed(0)}ms`]; }));
  });
  const gpu = await p.evaluate(() => { const x = document.createElement('canvas').getContext('webgl'); const e = x?.getExtension('WEBGL_debug_renderer_info'); return e ? x.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'sem webgl'; });
  console.log('fluidez', w, JSON.stringify(r), gpu); await c.close();
}
await g.close(); fecha();
