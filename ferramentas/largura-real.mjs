/* Mede a largura real do conteúdo num telemóvel (o que o browser usaria para afastar o zoom) e aponta culpados. */
import { chromium } from 'playwright';
import { serve } from './servidor.mjs';
const { url, fecha } = await serve(); const b = await chromium.launch();
await Promise.all(['reduce', 'no-preference'].flatMap((m) => [390, 768].map(async (w) => {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: m }), p = await c.newPage(); await p.goto(url + '/'); await p.waitForTimeout(5200);
  const s = await c.newCDPSession(p), { cssContentSize, cssVisualViewport } = await s.send('Page.getLayoutMetrics');
  const q = await p.evaluate(() => {
    const W = document.documentElement.clientWidth, r = [];
    for (const e of document.querySelectorAll('body *')) { const k = e.getBoundingClientRect(); if (k.right <= W + 2 || k.width < 2) continue; let a = e.parentElement, preso = false; while (a && a !== document.body) { if (getComputedStyle(a).overflowX !== 'visible') { preso = true; break; } a = a.parentElement; } if (!preso && !e.ownerSVGElement) r.push(`${e.tagName}.${e.getAttribute('class')}:${Math.round(k.right)}`); }
    return r.slice(0, 8);
  });
  console.log(m, w, 'conteúdo', cssContentSize.width, 'visível', Math.round(cssVisualViewport.clientWidth), q.join(' | ')); await c.close();
})));
await b.close(); fecha();
