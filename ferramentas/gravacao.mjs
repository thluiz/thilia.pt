/* Grava o movimento em vídeo (precisa de ffmpeg). node ferramentas/gravacao.mjs [desktop|telemovel] */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve } from './servidor.mjs';
const movel = process.argv[2] === 'telemovel', [w, h] = movel ? [390, 844] : [1440, 900];
const pasta = mkdtempSync(join(tmpdir(), 'thilia-video-')), { url, fecha } = await serve();
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: movel ? 2 : 1, isMobile: movel, hasTouch: movel })).newPage();
const s = await p.context().newCDPSession(p), quadros = []; let i = 0;
s.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { const f = `${String(i++).padStart(5, '0')}.jpg`; writeFileSync(join(pasta, f), Buffer.from(data, 'base64')); quadros.push([f, metadata.timestamp]); s.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); });
await s.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: w * 2, maxHeight: h * 2 });
await p.goto(url + '/'); await p.waitForTimeout(4800);
await p.evaluate(async () => { // percurso com paragens curtas nas cenas
  const topo = (q, f = 0) => { const r = document.querySelector(q).getBoundingClientRect(); return r.top + scrollY + r.height * f; }, H = innerHeight;
  const pontos = [[topo('.rasgar', 1) - H, 3800, 500], [topo('.l-terrarios', 0.5) - H / 2, 1300, 1900], [topo('.l-jardins', 0.5) - H / 2, 1500, 1900], [topo('.l-preservadas', 0.5) - H / 2, 1300, 1500], [topo('.flor-pista'), 1300, 100], [topo('.flor-pista', 1) - H, 3600, 700], [topo('.pecas'), 1100, 700], [topo('.cuidados'), 1200, 1100], [topo('.guia', 1) - H + 40, 1700, 700], [document.documentElement.scrollHeight - H, 2200, 900]];
  for (const [y, dur, pausa] of pontos) {
    const de = scrollY, t0 = performance.now();
    await new Promise((ok) => { const f = (t) => { const u = Math.min(1, Math.max(0, (t - t0) / dur)), e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; scrollTo({ top: de + (y - de) * e, behavior: 'instant' }); u < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
    await new Promise((r) => setTimeout(r, pausa));
  }
});
await s.send('Page.stopScreencast'); await b.close(); fecha();
writeFileSync(join(pasta, 'lista.txt'), quadros.map(([f, t], k) => `file '${f}'\nduration ${Math.max(0.001, (quadros[k + 1]?.[1] ?? t + 0.04) - t).toFixed(4)}`).join('\n'));
const saida = `capturas/movimento-${movel ? 'telemovel' : 'desktop'}.mp4`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', join(pasta, 'lista.txt'), '-vf', `scale=${movel ? 780 : w}:-2`, '-r', '30', '-c:v', 'libx264', '-crf', '24', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida]);
console.log(saida, quadros.length, 'quadros');
