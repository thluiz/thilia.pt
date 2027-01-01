/* Folha de papel que se rasga, em canvas.
   A folha inteira (textura, frase e espécime) é desenhada uma vez em duas metades com aresta irregular;
   a cada quadro só se deslocam tiras dessas metades, com inclinação contínua, como papel a ceder. */
import { ruidoRasgo } from '../botanica/traco';
export function prepararRasgao(sec: HTMLElement) {
  const tela = sec.querySelector('canvas')!, cx = tela.getContext('2d')!, folha = sec.querySelector<HTMLElement>('.folha-inteira')!;
  let W = 0, H = 0, D = 1, inteira: HTMLCanvasElement, cima: HTMLCanvasElement, baixo: HTMLCanvasElement, prog = 0, vivo = true, pronto = false, carregado = false, chave = '';
  const papel = new Image(); const especime = new Image(); let url = '';
  const f = ruidoRasgo(23), g = ruidoRasgo(29, [61, 149, 311], [0.7, 0.5, 0.35]);
  let eixo = 0; // o rasgão atravessa a palavra do meio
  const linha = (x: number) => eixo + (0.5 - x / W) * Math.min(H * 0.09, W * 0.05) + f((x / 1700) % 1) * Math.min(46, W * 0.06);
  const novo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * D); c.height = Math.ceil(h * D); const k = c.getContext('2d')!; k.scale(D, D); return [c, k] as const; };
  const aresta = (k: CanvasRenderingContext2D, lado: -1 | 1, recuo: number) => {
    k.beginPath(); k.moveTo(-20, linha(0)); for (let x = 0; x <= W + 4; x += 3) k.lineTo(x, linha(x) + lado * recuo * (0.75 + 0.75 * g((x / 1700) % 1)));
    k.lineTo(W + 20, lado < 0 ? -30 : H + 30); k.lineTo(-20, lado < 0 ? -30 : H + 30); k.closePath();
  };
  function prepara() {
    let k: CanvasRenderingContext2D; [inteira, k] = novo(W, H);
    const pt = k.createPattern(papel, 'repeat')!; k.fillStyle = pt; k.fillRect(0, 0, W, H);
    const base = folha.getBoundingClientRect(), meio = folha.querySelectorAll('.frase span')[1].getBoundingClientRect(); eixo = meio.top - base.top + meio.height * 0.56; const es = folha.querySelector('.especime')!.getBoundingClientRect();
    if (especime.complete && especime.naturalWidth) { k.globalAlpha = 0.45; k.drawImage(especime, es.left - base.left, es.top - base.top, es.width, es.height); k.globalAlpha = 1; }
    const est = getComputedStyle(folha.querySelector('.frase')!); k.font = `${est.fontSize} ${est.fontFamily}`; k.fillStyle = '#2A2916'; if ('letterSpacing' in k) (k as any).letterSpacing = est.letterSpacing;
    folha.querySelectorAll('.frase span').forEach((s) => { const r = s.getBoundingClientRect(), m = k.measureText(s.textContent!); k.fillText(s.textContent!, r.left - base.left, r.top - base.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); });
    const metade = (lado: -1 | 1) => {
      const [c, q] = novo(W, H); q.save(); q.shadowColor = 'rgba(8,9,4,.75)'; q.shadowBlur = 26 * D; q.shadowOffsetY = 10 * D; q.fillStyle = '#fff4e2'; aresta(q, lado, lado < 0 ? -5 : 1); q.fill(); q.restore();
      q.save(); aresta(q, lado, 9); q.clip(); q.drawImage(inteira, 0, 0, W, H);
      q.strokeStyle = 'rgba(122,86,48,.22)'; q.lineWidth = 9; aresta(q, lado, 9); q.stroke(); q.restore(); return c;
    };
    cima = metade(-1); baixo = metade(1); pronto = true;
  }
  /** Quanto cada metade já se afastou em x (px). A ponta do rasgão corre da esquerda para a direita. */
  const suave = (u: number) => u * u * (3 - 2 * u);
  function afasta(x: number, p: number) {
    const ponta = suave(Math.min(1, p / 0.62)) * (W * 1.25), d = ponta - x; if (d <= 0) return 0;
    const resto = Math.max(0, (p - 0.3) / 0.6);
    return Math.min(H, (d * d) / (d + W * 0.3) * (0.07 + 0.1 * p) + suave(Math.min(1, resto)) * (H * 0.68) * Math.min(1, d / (W * 0.25)) ** 1.5);
  }
  function desenha(v: number, forca = false) {
    prog = v; if (!pronto) { folha.style.transform = v > 0 ? `translateY(${-v * 102}%)` : ''; return; } // sem canvas, a folha sai inteira const k = v.toFixed(4); if (k === chave && !forca) return; chave = k;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, tela.width, tela.height); if (v >= 0.985) return;
    if (v <= 0.002) { cx.drawImage(inteira, 0, 0); return; }
    const T = Math.max(8, Math.round(W / 110)) , w = Math.round(T * D);
    for (const lado of [1, -1] as const) for (let sx = 0; sx < tela.width; sx += w) {
      const x0 = sx / D, x1 = (sx + w) / D, a = afasta(x0, v), b = afasta(x1, v), larg = Math.min(w, tela.width - sx);
      if (a <= 0 && b <= 0) { if (lado < 0) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(inteira, sx, 0, larg, tela.height, sx, 0, larg, tela.height); } continue; }
      const k0 = lado * a * D, inc = (lado * (b - a) * D) / w;
      cx.setTransform(1, inc, 0, 1, 0, k0 - inc * sx); cx.drawImage(lado < 0 ? cima : baixo, sx, 0, larg, tela.height, sx, 0, larg, tela.height);
    }
    // na ponta, o papel ainda inteiro funde-se com o que já cedeu
    cx.setTransform(1, 0, 0, 1, 0, 0);
    for (let sx = 0; sx < tela.width; sx += 4) { const a = afasta(sx / D, v); if (a > 0 && a < 5) { const y = Math.round((linha(sx / D) - 24) * D), h = Math.round(48 * D); cx.globalAlpha = 1 - a / 5; cx.drawImage(inteira, sx, y, 4, h, sx, y, 4, h); } }
    cx.globalAlpha = 1;
  }
  function mede() {
    const r = folha.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!vivo || !r.width || !carregado) return;
    if (pronto && Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1 && d === D) return;
    W = r.width; H = r.height; D = d; tela.width = Math.round(W * D); tela.height = Math.round(H * D); prepara(); folha.style.transform = ''; sec.classList.add('vivo'); desenha(prog, true);
  }
  const refaz = () => { pronto = false; mede(); };
  const svg = folha.querySelector<SVGSVGElement>('.especime')!.cloneNode(true) as SVGSVGElement; svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', '2400'); svg.setAttribute('height', '1040');
  svg.querySelectorAll('.t:not(.f)').forEach((e) => e.setAttribute('fill', 'none'));
  url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  papel.src = sec.dataset.papel!; especime.src = url;
  Promise.all([papel.decode(), especime.decode().catch(() => {}), document.fonts.load("40px 'Prata'")]).then(() => { carregado = true; if (vivo) refaz(); }).catch(() => {});
  const ob = new ResizeObserver(() => mede()); ob.observe(folha);
  return { desenha, mede, desliga: () => { vivo = false; ob.disconnect(); sec.classList.remove('vivo'); folha.style.transform = ''; URL.revokeObjectURL(url); } };
}
