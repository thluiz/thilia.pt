/* As cinco lâminas ilustradas dos serviços. Cada função devolve { vb, svg }. */
import { a, t, curva, folha, fronde, gipsofila, musgo, semente, florinha, TINTA, type P } from './traco';
const V = { claro: '#bdb87f', medio: '#9da05c', escuro: '#5f6330', cinza: '#a9ad8c', seco: '#cba878', azul: '#a9aed2', azulE: '#6f77b0', ouro: '#b98c3a' };

function terrario() {
  const rnd = semente(4); let s = '';
  // frasco: base, corpo e gargalo
  const corpo: P[] = [[168, 96], [166, 128], [120, 168], [74, 240], [58, 340], [68, 440], [104, 508], [170, 528], [230, 530], [290, 528], [356, 508], [392, 440], [402, 340], [386, 240], [340, 168], [294, 128], [292, 96]];
  s += a(curva(corpo) + 'Z', '#e9e2c4', 0, 0.55);
  s += `<clipPath id="vt"><path d="${curva(corpo)}Z"/></clipPath><g clip-path="url(#vt)">`;
  // camadas
  const cam = (y0: number, y1: number, xe: number, xd: number, cor: string, o: number, amp: number) => {
    const A: P[] = [], B: P[] = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = xe + (xd - xe) * u; A.push([x, y0 - Math.sin(u * 3.1) * amp + Math.sin(u * 9 + y0) * 4]); B.push([x + (230 - x) * 0.06, y1 + Math.sin(u * Math.PI) * 10]); }
    s += a(curva(A) + curva(B.reverse(), false, true) + 'Z', cor, o); s += t(curva(A), o - 0.05, 0.9);
  };
  cam(478, 540, 50, 410, '#cdbb98', 0.08, 2); cam(452, 482, 50, 410, '#6b5a3c', 0.12, 4); cam(412, 456, 50, 410, '#4a4313', 0.16, 16);
  let pedras = ''; for (let i = 0; i < 46; i++) { const x = 98 + rnd() * 262, y = 490 + rnd() * 24, r = 4 + rnd() * 6; pedras += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${(r * 0.7).toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${(r * 0.7).toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`; }
  s += t(pedras, 0.12, 0.8);
  // plantas
  s += fronde(218, 408, -1.75, 236, { dobra: -0.55, pares: 17, o: 0.34, pinula: 0.25 });
  s += fronde(226, 410, -1.2, 205, { dobra: 0.85, pares: 16, o: 0.4, pinula: 0.26 });
  s += fronde(206, 410, -2.3, 158, { dobra: -0.7, pares: 13, o: 0.46, pinula: 0.28 });
  s += fronde(240, 412, -0.72, 132, { dobra: 0.6, pares: 12, o: 0.5, pinula: 0.28 });
  for (const [x, y, an, l] of [[318, 408, -1.9, 58], [322, 408, -1.35, 66], [328, 410, -0.75, 54], [314, 410, -2.5, 46]] as const) s += folha(x, y, an, l, l * 0.55, { forma: 'redonda', cor: V.claro, sombra: V.escuro, o: 0.56, peciolo: 16, nervuras: 5 });
  for (const [x, y, an, l] of [[132, 416, -1.9, 44], [136, 416, -1.2, 50], [128, 418, -2.6, 36]] as const) s += folha(x, y, an, l, l * 0.42, { cor: V.azul, sombra: V.azulE, o: 0.6, peciolo: 10, nervuras: 4 });
  s += a('M66 424C90 380 140 392 160 412C190 384 262 388 282 410C310 384 372 388 394 424C390 446 330 440 230 442C130 444 74 446 66 424Z', '#7e8238', 0.24);
  s += musgo([66, 382, 330, 60], (x, y) => (y > 396 + Math.abs(Math.sin(x / 38)) * 14 - (x > 100 && x < 360 ? 6 : 0) ? 1 : 0), 520, 5, 0.26, 0.3);
  s += '</g>';
  // vidro e rolha
  s += t(curva(corpo), 0, 1.6); s += t('M168 96C168 88 292 88 292 96C292 104 168 104 168 96Z M160 90C160 78 300 78 300 90', 0.04, 1.3);
  s += a('M178 88L184 40C186 32 274 32 276 40L282 88C270 96 190 96 178 88Z', '#cfa878', 0.7); s += t('M178 88L184 40C186 32 274 32 276 40L282 88', 0.62, 1.3); s += t('M184 40C190 50 270 50 276 40', 0.66, 1); s += t('M200 58l5 2M222 66l7 1M246 60l5 3M212 78l6 1M258 76l5 -2M236 80l4 1M196 72l3 2', 0.72, 1.2);
  s += t('M96 232C78 276 72 330 78 384M112 206l-8 12', 0.8, 2.4, '#fff8e8'); s += t('M372 250C384 296 388 340 382 380', 0.84, 1.2, '#fff8e8');
  s += t('M20 531H440M60 538H150M300 540H410', 0.02, 0.8); return { vb: '0 0 460 560', svg: s };
}

function kokedama() {
  const cx = 200, cy = 400, r = 98; let s = '';
  s += `<g class="pendulo">`;
  s += t(`M200 64C201 130 199 210 200 ${cy - r + 4}`, 0, 1.3, '#7c5f3c'); s += t('M200 236C188 250 176 280 168 312M200 236C212 250 226 280 234 312', 0.05, 1.1, '#7c5f3c');
  // plantas atrás
  s += fronde(192, cy - 78, -2.15, 188, { dobra: -1.2, pares: 16, o: 0.42, pinula: 0.24 }); s += fronde(212, cy - 78, -0.95, 180, { dobra: 1.35, pares: 16, o: 0.46, pinula: 0.24 });
  s += fronde(202, cy - 82, -1.72, 226, { dobra: -0.35, pares: 18, o: 0.36, pinula: 0.23 }); s += fronde(180, cy - 70, -2.75, 128, { dobra: -1.1, pares: 12, o: 0.54, pinula: 0.28 }); s += fronde(222, cy - 72, -0.4, 140, { dobra: 1.1, pares: 13, o: 0.52, pinula: 0.27 });
  s += a(`M${cx - r} ${cy}C${cx - r} ${cy - 58} ${cx - 56} ${cy - r} ${cx} ${cy - r}C${cx + 58} ${cy - r} ${cx + r} ${cy - 56} ${cx + r} ${cy}C${cx + r} ${cy + 60} ${cx + 54} ${cy + r} ${cx} ${cy + r}C${cx - 58} ${cy + r} ${cx - r} ${cy + 56} ${cx - r} ${cy}Z`, '#8d9043', 0.14);
  s += a(`M${cx + r} ${cy}C${cx + r} ${cy + 60} ${cx + 54} ${cy + r} ${cx} ${cy + r}C${cx - 40} ${cy + r} ${cx - 70} ${cy + 74} ${cx - 84} ${cy + 46}C${cx - 20} ${cy + 74} ${cx + 66} ${cy + 40} ${cx + 74} ${cy - 62}C${cx + 90} ${cy - 40} ${cx + r} ${cy - 20} ${cx + r} ${cy}Z`, '#3f4418', 0.18, 0.32);
  s += musgo([cx - r - 2, cy - r, 2 * r + 4, 2 * r + 6], (x, y) => { const d = Math.hypot(x - cx, y - cy) / r; return d < 1 ? 0.55 + 0.45 * (1 - ((x - cx) / r + (y - cy) / r) / 1.4) : 0; }, 900, 11, 0.1, 0.4, undefined, 11);
  s += t(`M${cx - 92} ${cy - 30}C${cx - 40} ${cy + 24} ${cx + 40} ${cy + 26} ${cx + 94} ${cy - 24}M${cx - 97} ${cy + 14}C${cx - 40} ${cy - 40} ${cx + 30} ${cy - 50} ${cx + 82} ${cy - 54}M${cx - 74} ${cy + 64}C${cx - 10} ${cy + 40} ${cx + 50} ${cy - 10} ${cx + 66} ${cy - 72}M${cx - 60} ${cy - 76}C${cx - 44} ${cy} ${cx + 10} ${cy + 60} ${cx + 56} ${cy + 78}M${cx - 14} ${cy - 96}C${cx - 40} ${cy - 20} ${cx - 34} ${cy + 50} ${cx - 10} ${cy + 97}`, 0.3, 1.5, '#d8b98a');
  // hera pendente
  const hera: P[] = [[150, 336], [118, 372], [92, 430], [84, 500], [96, 566]]; s += t(curva(hera), 0.55, 1.2);
  ([[122, 366, 2.9, 34], [104, 398, 0.5, 30], [92, 430, 3.0, 36], [86, 468, 0.35, 32], [84, 500, 2.8, 34], [88, 536, 0.6, 28], [96, 566, 1.7, 34]] as const).forEach(([x, y, an, l], i) => { s += folha(x, y, an, l, l * 0.72, { cor: V.claro, sombra: V.escuro, o: 0.6 + i * 0.04, peciolo: 7, nervuras: 4 }); });
  s += '</g>'; return { vb: '24 62 352 540', svg: s };
}

function biojoia() {
  let s = ''; const elo = (pts: P[], o: number) => { let d = ''; for (let i = 0; i < pts.length - 1; i++) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], an = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI, L = Math.hypot(x2 - x, y2 - y) * 0.62, h = i % 2 ? 1.6 : 3.4; d += `M${x.toFixed(1)} ${y.toFixed(1)}a${L.toFixed(1)} ${h} ${an.toFixed(0)} 1 0 ${(x2 - x).toFixed(1)} ${(y2 - y).toFixed(1)}a${L.toFixed(1)} ${h} ${an.toFixed(0)} 1 0 ${(x - x2).toFixed(1)} ${(y - y2).toFixed(1)}`; } return t(d, o, 1.1, '#8f6a26'); };
  const lado = (k: number): P[] => Array.from({ length: 27 }, (_, i) => { const u = i / 26; return [210 + k * (150 * Math.cos(u * 1.5) + 4 * (1 - u)), 6 + 182 * Math.sin(u * 1.57)] as P; });
  s += elo(lado(-1), 0) + elo(lado(1), 0);
  s += a('M200 196L210 190L220 196L216 236H204Z', '#d9b160', 0.2) + t('M200 196L210 190L220 196L216 236H204ZM210 190V236', 0.16, 1.1, '#7a5a1c') + t('M203 190a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 0.14, 1.6, '#8f6a26');
  const C: P = [210, 338]; const camada = (q: number, ini: number, L: number, W: number, cor: string, som: string, o: number) => { for (let i = 0; i < q; i++) { const an = ini + (i / q) * 6.283; s += folha(C[0] + Math.cos(an) * 6, C[1] + Math.sin(an) * 6, an, L * (0.92 + 0.12 * Math.sin(i * 2.3)), W, { cor, sombra: som, forma: 'gota', o: o + i * 0.025, nervuras: 6, tinta: '#4a4f86', dobra: 0.12 * (i % 2 ? 1 : -1), w: 0.9 }); } };
  camada(6, -1.25, 118, 78, '#d5d8ea', '#9ba1cb', 0.28); camada(6, -0.75, 92, 62, '#b4b9dc', '#7e86bd', 0.42); camada(5, -1.5, 58, 42, '#959cd0', '#5a63a4', 0.56);
  let est = ''; for (let i = 0; i < 12; i++) { const an = i * 0.55, l = 10 + (i % 3) * 5; est += `M210 338L${(210 + Math.cos(an) * l).toFixed(1)} ${(338 + Math.sin(an) * l).toFixed(1)}h.4`; } s += t(est, 0.74, 1.6, '#39407c');
  return { vb: '0 0 420 480', svg: s };
}

function jardim() {
  const rnd = semente(21); let s = ''; const X = 34, Y = 34, W = 692, H = 432;
  s += a(`M${X} ${Y}H${X + W}V${Y + H}H${X}Z`, '#5a5a2a', 0.05, 0.95); s += a(`M14 14H746V486H14ZM${X} ${Y}V${Y + H}H${X + W}V${Y}Z`, '#c9a171', 0.02);
  s += t(`M14 14H746V486H14ZM${X} ${Y}H${X + W}V${Y + H}H${X}ZM14 14L${X} ${Y}M746 14L${X + W} ${Y}M746 486L${X + W} ${Y + H}M14 486L${X} ${Y + H}`, 0, 1.3); s += t('M60 21C200 25 320 18 470 23M520 25H700M60 478C240 474 330 481 560 476M21 90C25 200 18 300 23 420M738 80C734 180 741 260 736 400', 0.05, 0.6);
  s += `<clipPath id="jv"><path d="M8 -20H752V520H8Z"/></clipPath><g clip-path="url(#jv)">`;
  s += musgo([X, Y, W, H], () => 1, 620, 31, 0.08, 0.3, ['#2f3312', '#7d8240', '#9a9d55'], 12);
  // manchas de plantas, de trás para a frente
  const roseta = (x: number, y: number, r: number, q: number, cor: string, som: string, o: number, forma: 'redonda' | 'oval' | 'lanca' = 'oval', wd = 0.5) => { for (const k of [1, 0.66]) for (let i = 0; i < q; i++) { const an = (i / q) * 6.283 + k * 2 + x; s += folha(x, y, an, r * k * (0.9 + rnd() * 0.2), r * k * wd, { cor, sombra: som, o: o + rnd() * 0.08, forma, nervuras: k === 1 ? 5 : 3, dobra: (rnd() - 0.5) * 0.7, w: 0.85 }); } };
  const tufo = (x: number, y: number, R: number, q: number, o: number, cor = V.medio) => { for (let i = 0; i < q; i++) s += fronde(x, y, -2.7 + (2.3 * i) / (q - 1), R * (0.85 + rnd() * 0.25), { dobra: i < q / 2 ? -1 : 1, pares: 10, o: o + i * 0.02, pinula: 0.3, w: 0.8, cor }); };
  for (const [x, y, R, o] of [[110, 178, 118, .2], [392, 150, 112, .22], [650, 170, 122, .24], [250, 318, 116, .28], [520, 330, 120, .3], [70, 460, 100, .34], [690, 452, 108, .36], [330, 468, 84, .38]] as const) tufo(x, y, R, 4, o, x % 3 ? V.medio : V.claro);
  const G = '#b9c0a4', GS = '#6d7753', E = '#4c5020';
  for (const [x, y, r, q, c, m, f, w] of [[252, 112, 66, 7, G, GS, 'redonda', .6], [512, 112, 66, 8, V.claro, V.escuro, 'oval', .46], [84, 78, 46, 7, V.claro, V.escuro, 'oval', .5], [676, 74, 44, 7, V.medio, E, 'lanca', .34], [104, 292, 70, 8, V.medio, E, 'lanca', .3], [392, 262, 78, 8, '#c6c58e', '#6a6c30', 'redonda', .55], [652, 306, 70, 7, G, GS, 'redonda', .6], [180, 408, 58, 7, G, GS, 'redonda', .58], [398, 416, 56, 8, V.medio, E, 'lanca', .34], [610, 420, 54, 8, V.claro, V.escuro, 'oval', .44]] as const) roseta(x, y, r, q, c, m, .34 + (y / 432) * .24, f, w);
  // cachos de hortênsia
  for (const [x, y, k] of [[308, 206, 1.05], [580, 222, 1.1], [184, 216, 0.95], [500, 420, 1.05], [286, 418, 0.95], [404, 78, 0.9]] as const) for (let i = 0; i < 15; i++) { const an = i * 2.4, rr = Math.sqrt(i) * 9.5 * k; s += a(florinha(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.86, 10.5 * k, rnd), i % 3 ? V.azul : '#c5c8e2', 0.66 + i * 0.012, 1, 'stroke="#4a4f86" stroke-width=".7"'); }
  // pendentes sobre a moldura
  for (const [x, y, L] of [[84, 440, 60], [700, 420, 74], [330, 456, 44], [560, 452, 48]] as const) { s += t(`M${x} ${y}c6 ${L * 0.4} -6 ${L * 0.7} 2 ${L}`, 0.72, 1.1); for (let i = 0; i < 5; i++) s += folha(x + (i % 2 ? 2 : -1), y + (L * (i + 0.6)) / 5, i % 2 ? 0.5 : 2.6, 21, 14, { cor: V.claro, sombra: V.escuro, o: 0.74 + i * 0.03, nervuras: 3, w: 0.8 }); }
  s += '</g>'; return { vb: '0 0 760 540', svg: s };
}

function preservadas() {
  let s = ''; const rnd = semente(3);
  s += gipsofila(236, 560, -1.86, 300, 12, { o: 0.05, dur: 0.6, r: 7.5, niveis: 4, abre: 0.22 });
  s += gipsofila(238, 560, -1.3, 300, 33, { o: 0.12, dur: 0.6, r: 7.5, niveis: 4, abre: 0.22 });
  // eucalipto
  const euc = (x: number, y: number, an: number, L: number, o: number, k: number) => { const pts: P[] = []; let px = x, py = y; for (let i = 0; i <= 8; i++) { pts.push([px, py]); const q = an + (k * i) / 8; px += (Math.cos(q) * L) / 8; py += (Math.sin(q) * L) / 8; } s += t(curva(pts), o, 1.4, '#6d5a3a'); for (let i = 2; i <= 8; i++) for (const l of [-1, 1]) { const q = an + (k * i) / 8 + l * 1.15, r = 46 - i * 3.2; s += folha(pts[i][0], pts[i][1], q, r, r * 0.86, { forma: 'redonda', cor: i % 2 ? '#b3b598' : '#a3a884', sombra: '#6a7053', o: o + i * 0.05, nervuras: 3, peciolo: 3, w: 0.9 }); } s += folha(pts[8][0], pts[8][1], an + k, 26, 18, { cor: '#b3b598', sombra: '#6a7053', o: o + 0.45, nervuras: 3 }); };
  euc(226, 566, -2.05, 400, 0.2, 0.42); euc(246, 566, -1.12, 330, 0.28, -0.12);
  // lunária: discos translúcidos
  const lun = (x: number, y: number, r: number, o: number, bx: number, by: number) => { s += t(`M${bx} ${by}Q${(bx + x) / 2 + 8} ${(by + y) / 2} ${x} ${y + r}`, o, 1, '#8a6a42'); s += a(`M${x} ${y - r * 1.12}C${x + r * 0.95} ${y - r} ${x + r * 1.05} ${y + r * 0.75} ${x} ${y + r}C${x - r * 1.05} ${y + r * 0.75} ${x - r * 0.95} ${y - r} ${x} ${y - r * 1.12}Z`, '#f3e4c8', o + 0.06, 0.92, 'stroke="#8a6a42" stroke-width="1"'); s += t(`M${x} ${y + r}C${x - r * 0.6} ${y + r * 0.4} ${x - r * 0.6} ${y - r * 0.5} ${x} ${y - r * 1.02}M${x} ${y - r * 1.12}v-7`, o + 0.08, 0.7, '#8a6a42'); for (let i = 0; i < 3; i++) s += a(`M${(x + (rnd() - 0.5) * r).toFixed(1)} ${(y + (rnd() - 0.5) * r).toFixed(1)}m-3 0a3 2.4 0 1 0 6 0a3 2.4 0 1 0 -6 0`, '#a07a4c', o + 0.12, 0.8); };
  s += t(curva([[240, 566], [244, 440], [236, 320], [246, 210], [240, 96]]), 0.3, 1.5, '#8a6a42');
  lun(240, 74, 27, 0.6, 241, 120); lun(196, 142, 26, 0.55, 243, 190); lun(290, 156, 28, 0.56, 245, 214); lun(196, 244, 25, 0.5, 239, 296); lun(292, 262, 25, 0.5, 240, 318);
  // caules e fita
  s += t(curva([[228, 560], [214, 640], [200, 690]]) + curva([[236, 560], [234, 650], [226, 700]]) + curva([[242, 560], [254, 640], [262, 696]]) + curva([[248, 560], [276, 634], [292, 682]]), 0, 1.6, '#6d5a3a');
  s += a('M150 574L322 560L325 590L153 604Z', '#fbf0da', 0.86, 0.96, 'stroke="#b39468" stroke-width=".8"');
  return { vb: '-78 -24 648 734', svg: s };
}
export const laminas = { terrarios: terrario(), kokedamas: kokedama(), biojoias: biojoia(), jardins: jardim(), preservadas: preservadas() };

/* Clareira: três planos de fetos em silhueta para o fecho da página (1600x520, assentes na base) */
export function plano(seed: number, cor: string, alt: number, q: number): string {
  const rnd = semente(seed); let s = `<path fill="${cor}" d="${curva([[-10, 530], ...Array.from({ length: 13 }, (_, i) => [i * 135, 492 - rnd() * 26] as P), [1620, 530]])}Z"/>`;
  for (let i = 0; i < q; i++) { const x = ((i + 0.5) / q) * 1600 + (rnd() - 0.5) * 60, h = alt * (0.7 + rnd() * 0.5), m = 5; for (let j = 0; j < m; j++) { const v = -1 + (2 * j) / (m - 1); s += fronde(x + v * 8, 512, -Math.PI / 2 + v * (0.75 + rnd() * 0.25), h * (1 - Math.abs(v) * 0.18) * (0.9 + rnd() * 0.2), { dobra: (v || (rnd() - 0.5) * 0.8) * 0.95, pares: 17, cor, so: 'cheio', pinula: 0.2, w: 1 }); } }
  return s;
}
