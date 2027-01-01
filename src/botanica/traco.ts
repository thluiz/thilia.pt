/* Ferramentas de desenho: tudo aqui devolve SVG em texto, no momento do build.
   Classes: "t" = traço que se desenha, "a" = aguada (cor) que assenta. --o (0..1) = ordem de crescimento. */
export type P = [number, number];
export const semente = (s: number) => () => {
  s |= 0; s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const n = (v: number) => String(Math.round(v * 10) / 10);
const p2 = (p: P) => `${n(p[0])} ${n(p[1])}`;
/** Catmull-Rom → Bézier */
export function curva(pts: P[], fecha = false, junta = false): string {
  const g = (i: number): P => fecha ? pts[(i + pts.length) % pts.length] : pts[Math.max(0, Math.min(pts.length - 1, i))];
  let d = (junta ? 'L' : 'M') + p2(pts[0]);
  for (let i = 0; i < pts.length - (fecha ? 0 : 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${p2([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${p2([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${p2(c)}`;
  }
  return d + (fecha ? 'Z' : '');
}
export const TINTA = '#38331a';
const o2 = (o: number) => `style="--o:${Math.max(0, Math.min(1, o)).toFixed(2)}"`;
export const t = (d: string, o = 0, w = 1, cor = TINTA, extra = '') =>
  `<path class="t" pathLength="1" d="${d}" stroke="${cor}" stroke-width="${w}" ${o2(o)} ${extra}/>`;
export const a = (d: string, cor: string, o = 0, op = 1, extra = '') =>
  `<path class="a" d="${d}" fill="${cor}"${op < 1 ? ` fill-opacity="${op}"` : ''} ${o2(o)} ${extra}/>`;

/** traço e aguada no mesmo caminho */
export const ta = (d: string, cor: string, o = 0, w = 1, tinta = TINTA, op = 1) =>
  `<path class="t f" pathLength="1" d="${d}" fill="${cor}"${op < 1 ? ` fill-opacity="${op}"` : ''} stroke="${tinta}" stroke-width="${+w.toFixed(2)}" ${o2(o)}/>`;

type Forma = 'oval' | 'lanca' | 'redonda' | 'gota';
const perfil: Record<Forma, (u: number) => number> = {
  oval: (u) => Math.sin(Math.PI * u ** 0.72) ** 0.92,
  lanca: (u) => Math.sin(Math.PI * u ** 0.8) ** 1.15,
  redonda: (u) => Math.sin(Math.PI * u ** 0.85) ** 0.6,
  gota: (u) => Math.sin(Math.PI * u ** 1.5) ** 0.8,
};
export type OpFolha = { dobra?: number; forma?: Forma; nervuras?: number; cor?: string; sombra?: string; tinta?: string; o?: number; w?: number; peciolo?: number };
/** Folha com contorno, meia sombra, nervura central e secundárias */
export function folha(x: number, y: number, ang: number, comp: number, larg: number, op: OpFolha = {}): string {
  const { dobra = 0.25, forma = 'oval', nervuras = 6, cor = '#b9b27c', sombra = '#6e6c33', tinta = TINTA, o = 0, w = 1, peciolo = 0 } = op;
  const N = comp < 40 ? 5 : comp < 90 ? 7 : 12, eixo: P[] = [], L: P[] = [], R: P[] = [], angs: number[] = [];
  let px = x, py = y;
  if (peciolo) { px += Math.cos(ang) * peciolo; py += Math.sin(ang) * peciolo; }
  for (let i = 0; i <= N; i++) {
    const u = i / N, an = ang + dobra * u; angs.push(an); eixo.push([px, py]);
    const k = (larg / 2) * perfil[forma](u) * (1 + 0.04 * Math.sin(u * 17 + x + y));
    L.push([px + Math.sin(an) * k, py - Math.cos(an) * k]); R.push([px - Math.sin(an) * k, py + Math.cos(an) * k]);
    px += (Math.cos(an) * comp) / N; py += (Math.sin(an) * comp) / N;
  }
  const contorno = curva(L) + curva([...R].reverse(), false, true) + 'Z';
  const meia = curva(eixo) + curva([...R].reverse(), false, true) + 'Z';
  let nv = '';
  for (let i = 1; i <= nervuras; i++) {
    const u = 0.1 + (0.72 * i) / nervuras, f = u * N, j = Math.floor(f), r = f - j;
    const c: P = [eixo[j][0] + (eixo[j + 1][0] - eixo[j][0]) * r, eixo[j][1] + (eixo[j + 1][1] - eixo[j][1]) * r];
    const v = Math.min(N, Math.round((u + 0.17) * N));
    for (const E of [L, R]) {
      const q: P = [eixo[v][0] + (E[v][0] - eixo[v][0]) * 0.86, eixo[v][1] + (E[v][1] - eixo[v][1]) * 0.86];
      const m: P = [(c[0] + q[0]) / 2 - Math.cos(angs[j]) * comp * 0.02, (c[1] + q[1]) / 2 - Math.sin(angs[j]) * comp * 0.02];
      nv += `M${p2(c)}Q${p2(m)} ${p2(q)}`;
    }
  }
  const pe: P[] = peciolo ? [[x, y], ...eixo] : eixo;
  return ta(contorno, cor, o + 0.03, w, tinta) + a(meia, sombra, o + 0.12, 0.34) + t(curva(pe), o, w, tinta) + (nervuras ? t(nv, o + 0.08, w * 0.55, tinta) : '');
}

export type OpFronde = { dobra?: number; pares?: number; pinula?: number; cor?: string; sombra?: string; tinta?: string; o?: number; dur?: number; w?: number; so?: 'cheio' };
/** Fronde de feto: ráquis curva com pínulas que diminuem para a ponta */
export function fronde(x: number, y: number, ang: number, comp: number, op: OpFronde = {}): string {
  const { dobra = 0.8, pares = 15, pinula = 0.27, cor = '#a5a865', sombra = '#5f6330', tinta = TINTA, o = 0, dur = 0.35, w = 0.9, so } = op;
  const N = pares * 2, ex: P[] = [], an: number[] = []; let px = x, py = y;
  for (let i = 0; i <= N; i++) { const u = i / N, k = ang + dobra * u * u; ex.push([px, py]); an.push(k); px += (Math.cos(k) * comp) / N; py += (Math.sin(k) * comp) / N; }
  let s = '', tudo = '';
  const grupos = 5; const df: string[] = Array(grupos).fill('');
  for (let i = 2; i <= pares; i++) {
    const u = i / pares, L = comp * pinula * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)) ** 0.75 * (1 - u * 0.25) + comp * 0.012;
    const g = Math.min(grupos - 1, Math.floor(((i - 2) / (pares - 1)) * grupos));
    for (const lado of [-1, 1]) {
      const b = ex[i * 2 - (lado > 0 ? 1 : 0)], q = an[i * 2] + lado * (1.22 - u * 0.5), W = Math.max(1.6, (comp / pares) * 0.36);
      const tip: P = [b[0] + Math.cos(q - lado * 0.16) * L, b[1] + Math.sin(q - lado * 0.16) * L];
      const m = (f: number, k: number): P => [b[0] + Math.cos(q) * L * f - Math.sin(q) * W * k, b[1] + Math.sin(q) * L * f + Math.cos(q) * W * k];
      const d = `M${p2(b)}C${p2(m(0.2, 1.3))} ${p2(m(0.7, 1))} ${p2(tip)}C${p2(m(0.7, -0.7))} ${p2(m(0.2, -1.2))} ${p2(b)}Z`;
      df[g] += d + (so ? '' : `M${p2(b)}L${p2(m(0.8, 0.05))}`); tudo += d;
    }
  }
  if (so) return `<path d="${tudo}${curva(ex)}" fill="${cor}" stroke="${cor}" stroke-width="${w}" stroke-linejoin="round"/><path d="${curva(ex)}" fill="none" stroke="${cor}" stroke-width="${w * 2.4}" stroke-linecap="round"/>`;
  s += t(curva(ex), o, w * 1.5, tinta);
  for (let g = 0; g < grupos; g++) { const k = o + (dur * (g + 0.4)) / grupos; s += ta(df[g], g < 1 ? sombra : cor, k, w * 0.7, tinta, 0.85); }
  return s;
}

/** Florinha de gipsofila: 5 a 6 pétalas soltas num único caminho */
export function florinha(x: number, y: number, r: number, rnd: () => number): string {
  const k = 5 + Math.round(rnd()), ini = rnd() * 6.28; let d = '';
  for (let i = 0; i < k; i++) {
    const q = ini + (i / k) * 6.283, L = r * (0.8 + rnd() * 0.4), s = 0.42, c = (b: number, f: number): P => [x + Math.cos(b) * L * f, y + Math.sin(b) * L * f];
    d += `M${p2([x, y])}C${p2(c(q - s, 0.7))} ${p2(c(q - s * 0.7, 1.05))} ${p2(c(q, 1))}C${p2(c(q + s * 0.7, 1.05))} ${p2(c(q + s, 0.7))} ${p2([x, y])}Z`;
  }
  return d;
}
export type OpGipso = { niveis?: number; o?: number; dur?: number; tinta?: string; cor?: string; r?: number; w?: number; abre?: number };
/** Ramo de gipsofila seca, ramificado */
export function gipsofila(x: number, y: number, ang: number, comp: number, seed: number, op: OpGipso = {}): string {
  const { niveis = 4, o = 0, dur = 0.7, tinta = '#7c5f3c', cor = '#efd3ae', r = 5, w = 1.5, abre = 0.55 } = op;
  const rnd = semente(seed), ram: string[] = Array(niveis + 1).fill(''), flores: string[] = ['', '', ''], centros: string[] = ['', '', ''];
  const cresce = (x0: number, y0: number, an: number, L: number, nv: number) => {
    const b = (rnd() - 0.5) * 0.35, pts: P[] = [[x0, y0]]; let px = x0, py = y0;
    for (let i = 1; i <= 4; i++) { const k = an + (b * i) / 4; px += (Math.cos(k) * L) / 4; py += (Math.sin(k) * L) / 4; pts.push([px, py]); }
    ram[nv] += curva(pts);
    if (nv >= niveis) { const g = Math.floor(rnd() * 3); flores[g] += florinha(px, py, r * (0.75 + rnd() * 0.5), rnd); centros[g] += `M${n(px - 0.6)} ${n(py)}h1.2`; return; }
    const filhos = nv === 0 ? 5 : 3;
    for (let i = 0; i < filhos; i++) {
      const f = nv === 0 ? 0.35 + (0.65 * i) / (filhos - 1) : 0.55 + (0.45 * i) / (filhos - 1), j = Math.min(3, Math.floor(f * 4)), q = f * 4 - j;
      const b0: P = [pts[j][0] + (pts[j + 1][0] - pts[j][0]) * q, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * q];
      const lado = i === filhos - 1 ? (rnd() - 0.5) * 0.5 : (i % 2 ? 1 : -1) * (abre + rnd() * 0.35);
      cresce(b0[0], b0[1], an + b + lado, L * (0.46 + rnd() * 0.18), nv + 1);
    }
  };
  cresce(x, y, ang, comp, 0);
  return ram.map((d, i) => t(d, o + (dur * i * 0.75) / (niveis + 1), Math.max(0.6, w * (1 - i * 0.17)), tinta)).join('') +
    flores.map((d, i) => a(d, cor, o + dur * 0.72 + i * 0.09, 1, `stroke="${tinta}" stroke-width=".6"`) + t(centros[i], o + dur * 0.8 + i * 0.09, 1.6, '#8a5a34')).join('');
}

/** Tufos de musgo dentro de uma forma (dentro(x,y)) */
export function musgo(caixa: [number, number, number, number], dentro: (x: number, y: number) => number, q: number, seed: number, o = 0, dur = 0.3, cores = ['#4d5220', '#6f7430', '#8c8f45'], L0 = 9): string {
  const rnd = semente(seed), d: string[] = Array(6).fill('');
  for (let i = 0; i < q; i++) {
    const x = caixa[0] + rnd() * caixa[2], y = caixa[1] + rnd() * caixa[3], k = dentro(x, y); if (!k) continue;
    const an = -Math.PI / 2 + (rnd() - 0.5) * 2.2, L = L0 * (0.5 + rnd() * 0.8);
    const c = Math.min(2, Math.floor(rnd() * 3 * k)), g = c * 2 + (rnd() > 0.5 ? 1 : 0);
    const tx = x + Math.cos(an) * L, ty = y + Math.sin(an) * L;
    d[g] += `M${n(x)} ${n(y)}Q${n(x + Math.cos(an - 0.5) * L * 0.6)} ${n(y + Math.sin(an - 0.5) * L * 0.6)} ${n(tx)} ${n(ty)}`;
    if (rnd() > 0.45) d[g] += `M${n((x + tx) / 2)} ${n((y + ty) / 2)}l${n(Math.cos(an + 0.9) * L * 0.4)} ${n(Math.sin(an + 0.9) * L * 0.4)}`;
  }
  return d.map((c, i) => t(c, o + (dur * i) / 6, 0.9, cores[Math.floor(i / 2)])).join('');
}

/** Pétala da hortênsia (viewBox 0 0 220 320, base em 110,312). Devolve o interior do SVG. */
export function petala(id: string, seed: number, c: { base: string; meio: string; borda: string; veia: string }, larg = 1): string {
  const rnd = semente(seed), W = 96 * larg, B: P = [110, 312], H = 300;
  const w = (u: number) => W * (Math.sin(Math.PI * u ** 1.12) ** 0.78) * (1 + 0.035 * Math.sin(u * 19 + seed));
  const L: P[] = [], R: P[] = [], K = 14, tx = (rnd() - 0.5) * 24;
  for (let i = 0; i <= K; i++) { const u = i / K, cx = B[0] + tx * u * u; L.push([cx - w(u) - 1.5 * rnd(), B[1] - H * u]); R.push([cx + w(u) + 1.5 * rnd(), B[1] - H * u]); }
  const borda = curva(L) + curva([...R].reverse(), false, true) + 'Z';
  let v1 = '', v2 = '';
  for (let i = -5; i <= 5; i++) {
    const f = i / 6, fim = 0.93 - Math.abs(f) * 0.32, pts: P[] = [];
    for (let k = 0; k <= 9; k++) { const u = 0.02 + (fim * k) / 9; pts.push([B[0] + tx * u * u + w(u) * f * Math.min(1, 0.45 + u * 0.9) * 0.96 + (rnd() - 0.5) * 1.6, B[1] - H * u]); }
    v1 += curva(pts);
    for (let k = 3; k < 9; k++) for (const s of [-1, 1]) if (rnd() > 0.28) {
      const q = pts[k], l = 11 + rnd() * 15; v2 += `M${p2(q)}q${n(s * l * 0.25)} ${n(-l * 0.7)} ${n(s * l * 0.62)} ${n(-l)}`;
    }
  }
  let man = ''; for (let i = 0; i < 9; i++) { const u = 0.25 + rnd() * 0.6, x = B[0] + (rnd() - 0.5) * w(u) * 1.4; man += `<ellipse cx="${n(x)}" cy="${n(B[1] - H * u)}" rx="${n(8 + rnd() * 22)}" ry="${n(16 + rnd() * 34)}" fill="${rnd() > 0.5 ? c.borda : c.meio}" opacity="${n(0.1 + rnd() * 0.25)}"/>`; }
  return `<defs><linearGradient id="${id}g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.base}"/><stop offset=".3" stop-color="${c.meio}"/><stop offset=".78" stop-color="${c.borda}"/><stop offset="1" stop-color="${c.borda}"/></linearGradient>
<linearGradient id="${id}l"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="${c.base}" stop-opacity="0"/><stop offset="1" stop-color="${c.base}" stop-opacity=".42"/></linearGradient><clipPath id="${id}c"><path d="${borda}"/></clipPath></defs>
<path d="${borda}" fill="url(#${id}g)" fill-opacity=".95"/><filter id="${id}b"><feGaussianBlur stdDeviation="9"/></filter><g clip-path="url(#${id}c)"><g filter="url(#${id}b)">${man}</g><path d="${borda}" fill="url(#${id}l)"/><path d="${v1}" fill="none" stroke="${c.veia}" stroke-width="1.1" stroke-opacity=".62"/><path d="${v2}" fill="none" stroke="${c.veia}" stroke-width=".7" stroke-opacity=".42"/></g>
<path d="${borda}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4"/><path d="${borda}" fill="none" stroke="${c.veia}" stroke-opacity=".55" stroke-width=".8"/>`;
}

/* ---------- Papel rasgado ---------- */
/** Ruído periódico de várias oitavas em [-1,1] */
export function ruidoRasgo(seed: number, oitavas = [3, 7, 17, 41, 97], pesos = [0.5, 0.42, 0.3, 0.2, 0.12]) {
  const rnd = semente(seed), tab = oitavas.map((k) => Array.from({ length: k }, () => rnd() * 2 - 1));
  return (u: number) => { let s = 0; u = ((u % 1) + 1) % 1; tab.forEach((T, i) => { const f = u * T.length, j = Math.floor(f), r = f - j, q = r * r * (3 - 2 * r); s += pesos[i] * (T[j] * (1 - q) + T[(j + 1) % T.length] * q); }); return s; };
}
const uri = (vb: string, d: string, par = 'none') => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}' preserveAspectRatio='${par}'><path d='${d}'/></svg>`).replace(/%20/g, ' ').replace(/%2C/g, ',').replace(/%3D/g, '=').replace(/%2F/g, '/').replace(/%3A/g, ':')}")`;
const i0 = (v: number) => Math.round(v);
/** Faixa horizontal rasgada, repetível em x (2000 de largura). lado: aresta rasgada */
export function faixa(seed: number, alt = 60, lado: 'baixo' | 'cima' = 'baixo', recuo = 0): string {
  const f = ruidoRasgo(seed), g = ruidoRasgo(seed + 9, [61, 149], [0.7, 0.5]); let d = '';
  for (let x = 0; x <= 2000; x += 8) { const y = alt * 0.52 + f(x / 2000) * alt * 0.36 + g(x / 2000) * recuo * 0.6 - recuo; d += `L${x} ${(lado === 'baixo' ? y : alt - y).toFixed(1)}`; }
  return uri(`0 0 2000 ${alt}`, lado === 'baixo' ? `M0 -2${d}L2000 -2Z` : `M0 ${alt + 2}${d}L2000 ${alt + 2}Z`);
}
/** Folha com as quatro arestas rasgadas */
export function folhaRasgada(seed: number, W: number, H: number, amp = 7, recuo = 0): string {
  const P = 2 * (W + H), f = ruidoRasgo(seed, [9, 23, 61, 149], [0.5, 0.4, 0.35, 0.25]), g = ruidoRasgo(seed + 5, [83, 211], [0.6, 0.5]); let d = '';
  const passo = P / Math.min(420, Math.round(P / 7));
  for (let s = 0; s < P; s += passo) {
    const k = amp * (1 + f(s / P)) + recuo * (1 + 0.7 * g(s / P)); let x, y;
    if (s < W) { x = s; y = k; } else if (s < W + H) { x = W - k; y = s - W; } else if (s < 2 * W + H) { x = W - (s - W - H); y = H - k; } else { x = k; y = H - (s - 2 * W - H); }
    x = Math.max(k * 0.8, Math.min(W - k * 0.8, x)); y = Math.max(k * 0.8, Math.min(H - k * 0.8, y));
    d += `${d ? 'L' : 'M'}${i0(x)} ${i0(y)}`;
  }
  return uri(`0 0 ${W} ${H}`, d + 'Z');
}
/** Aresta rasgada que segue uma linha de pontos-guia (abertura) */
export function linhaRasgada(guia: P[], seed: number, amp: number, passos = 220): P[] {
  const f = ruidoRasgo(seed, [7, 19, 47, 113, 199], [0.55, 0.5, 0.35, 0.25, 0.18]); const out: P[] = [];
  const g = (i: number) => guia[Math.max(0, Math.min(guia.length - 1, i))];
  const em = (u: number): P => { const q = u * (guia.length - 1), i = Math.min(guia.length - 2, Math.floor(q)), r = q - i, [A, B, C, D] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; const h = (k: 0 | 1) => 0.5 * (2 * B[k] + (C[k] - A[k]) * r + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * r * r + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * r ** 3); return [h(0), h(1)]; };
  for (let i = 0; i <= passos; i++) { const u = i / passos, p = em(u), q = em(Math.min(1, u + 0.004)), o = em(Math.max(0, u - 0.004)), an = Math.atan2(q[1] - o[1], q[0] - o[0]), k = f(u * 0.97) * amp; out.push([p[0] - Math.sin(an) * k, p[1] + Math.cos(an) * k]); }
  return out;
}
export const mascara = (vb: string, d: string) => uri(vb, d);
export const poli = (pts: P[]) => pts.map((p, i) => (i ? 'L' : 'M') + p2(p)).join('');
