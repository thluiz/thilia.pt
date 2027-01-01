import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prepararRasgao } from './rasgao';
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
(window as any).__thilia = true;
const raiz = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string, e: ParentNode = document) => e.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, e: ParentNode = document) => [...e.querySelectorAll<T>(s)];

/* Botão flutuante: depois da abertura e fora da secção de contactos. Não depende de movimento. */
const flutua = $('.flutua'); flutua.hidden = false; flutua.classList.add('fora');
const vistas = new Set<Element>();
const vigia = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? vistas.add(e.target) : vistas.delete(e.target)); flutua.classList.toggle('fora', vistas.size > 0); });
[$('.abertura .botao'), $('.visita-texto'), $('.rodape'), $('.pecas-texto .botao')].forEach((e) => vigia.observe(e));

const mm = gsap.matchMedia();
mm.add({ mexe: '(prefers-reduced-motion: no-preference)', largo: '(min-width: 701px)', rato: '(hover: hover) and (pointer: fine)' }, (ctx) => {
  const { mexe, largo, rato } = ctx.conditions as Record<string, boolean>;
  if (!mexe) { raiz.classList.remove('anim'); return; }
  raiz.classList.add('anim');
  const limpar: (() => void)[] = [];

  /* 1. Abertura: o papel solta-se do retrato, o carimbo prensa, a flor e as pétalas assentam. */
  if (!raiz.classList.contains('aberta')) {
    if (scrollY > innerHeight * 0.6) { raiz.classList.add('aberta'); $('.ramo-desenhado').classList.add('cresceu', 'pronto'); }
    else {
      raiz.classList.add('a-correr');
      const tl = gsap.timeline({ onComplete: () => raiz.classList.add('aberta') });
      tl.fromTo('.logo-folha', { opacity: 0, scale: 1.35, rotate: -9, transformOrigin: '50% 60%' }, { opacity: 1, scale: 1, rotate: 0, duration: 0.55, ease: 'power4.in' }, 0.1)
        .fromTo('.abertura .logo-letras', { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% -2% -20% 0%)', duration: 1.15, ease: 'power2.inOut', clearProps: 'clipPath' }, 0.55)
        .to('.capa', { xPercent: largo ? 112 : 104, yPercent: -5, rotate: 7, duration: 1.7, ease: 'power3.inOut' }, 0.45)
        .fromTo('.abertura .foto', { scale: 1.07 }, { scale: 1, duration: 2.4, ease: 'power2.out' }, 0.7)
        .from('.ramo-folhas', { x: -70, rotate: -9, transformOrigin: '0 20%', duration: 1.6, ease: 'power3.out' }, 0.2)
        .from('.musgo', { y: 80, x: -40, duration: 1.6, ease: 'power3.out' }, 0.3)
        .call(() => $('.ramo-desenhado').classList.add('cresceu'), [], 0.9);
      $$('.abertura [data-assenta]').forEach((el, i) => {
        const coisa = el.querySelector('img,svg'), chao = el.querySelector('.chao'), em = 1.1 + i * 0.22, dur = i ? 2.1 : 1.5, lado = i % 2 ? 1 : -1;
        tl.set(el, { opacity: 1 }, em)
          .fromTo(coisa, { y: -innerHeight * (0.45 + i * 0.05), rotate: lado * 150, scale: i ? 1.5 : 1.35 }, { y: 0, rotate: 0, scale: 1, duration: dur, ease: i ? 'sine.inOut' : 'power2.in' }, em)
          .fromTo(coisa, { x: lado * 90 }, { x: 0, duration: dur, ease: i ? 'back.inOut(2.4)' : 'sine.out' }, em)
          .fromTo(chao, { x: 70, y: 130, opacity: 0, scale: 1.4 }, { x: i ? 3 : 6, y: i ? 5 : 9, opacity: 0.42, scale: 1, duration: dur, ease: i ? 'sine.in' : 'power2.in' }, em);
        if (!i) tl.to(coisa, { scaleX: 1.035, scaleY: 0.97, duration: 0.09, yoyo: true, repeat: 1 }, em + dur); // o impacto da prensa
      });
    }
  }
  // profundidade ao descer
  gsap.to('.abertura .foto', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.abertura', start: 'top top', end: 'bottom top', scrub: true } });
  $$('[data-fundo]').forEach((el) => { if (!largo && el.classList.contains('peca')) return; const f = +el.dataset.fundo!, ab = !!el.closest('.abertura'); gsap.fromTo(el, { y: ab ? 0 : -f * 500 }, { y: ab ? f * 900 : f * 500, ease: 'none', scrollTrigger: { trigger: ab ? '.abertura' : el, start: ab ? 'top top' : 'top bottom', end: 'bottom top', scrub: true } }); });
  if (rato && largo) { // o ramo desenhado cede ao rato
    const gira = gsap.quickTo('.ramo-desenhado', 'rotation', { duration: 1.4, ease: 'power3' }); gsap.set('.ramo-desenhado', { transformOrigin: '34% 100%' });
    const f = (e: PointerEvent) => { gira((e.clientX / innerWidth - 0.5) * 5); };
    $('.abertura').addEventListener('pointermove', f); limpar.push(() => $('.abertura').removeEventListener('pointermove', f));
  }

  /* 2. O papel rasga-se e mostra a clareira. */
  const rasgao = prepararRasgao($('.rasgar'));
  const p = { v: 0 };
  gsap.to(p, { v: 1, ease: 'none', onUpdate: () => rasgao.desenha(p.v), scrollTrigger: { trigger: '.rasgar', start: 'top 18%', end: 'bottom bottom', scrub: 0.4, onRefresh: () => rasgao.mede() } });
  limpar.push(rasgao.desliga);
  gsap.timeline({ scrollTrigger: { trigger: '.rasgar', start: 'top top', end: 'bottom top', scrub: true } })
    .fromTo('.c-longe', { yPercent: 12, scale: 1.02 }, { yPercent: 0, scale: 1, ease: 'none' }, 0).fromTo('.c-meio', { yPercent: 22, scale: 1.07 }, { yPercent: 0, scale: 1, ease: 'none' }, 0)
    .fromTo('.c-perto', { yPercent: 40, scale: 1.18 }, { yPercent: 0, scale: 1, ease: 'none' }, 0).fromTo('.palco-titulo', { y: 60 }, { y: -40, ease: 'none' }, 0);

  /* 3. As lâminas pousam e as plantas crescem quando se chega a elas. */
  const embute = async (lam: Element) => {
    const img = lam.querySelector<HTMLImageElement>('img.desenho'); if (!img) return;
    try {
      const r = await fetch(img.src); if (!r.ok) return;
      const svg = new DOMParser().parseFromString(await r.text(), 'image/svg+xml').documentElement; if (svg.nodeName !== 'svg') return;
      img.replaceWith(document.importNode(svg, true)); lam.getBoundingClientRect();
    } catch { /* fica a imagem */ }
  };
  const carga = new Map<Element, Promise<void>>();
  const busca = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { busca.unobserve(e.target); carga.set(e.target, embute(e.target)); } }), { rootMargin: '120% 0px' });
  $$('[data-lamina]').forEach((e) => busca.observe(e)); limpar.push(() => busca.disconnect());
  const cresce = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; cresce.unobserve(e.target); const alvo = e.target, vai = () => { alvo.classList.add('cresceu'); setTimeout(() => alvo.classList.add('pronto'), 4400); }, c = carga.get(alvo); if (c) c.then(vai); else vai(); }), { threshold: 0.12, rootMargin: '0px 0px -12% 0px' });
  $$('[data-lamina],[data-cresce]:not(.ramo-desenhado)').forEach((e) => { if (!e.classList.contains('cresceu')) cresce.observe(e); }); limpar.push(() => cresce.disconnect());
  // a kokedama balança com a velocidade do scroll
  const balanco = (g: number) => gsap.to('.l-kokedamas .desenho', { rotation: g, duration: 1.8, ease: 'elastic.out(1.1,.32)', overwrite: 'auto' });
  let perto = false, ultimo = 0; ScrollTrigger.create({ trigger: '.l-kokedamas', start: 'top bottom', end: 'bottom top', onToggle: (s) => { perto = s.isActive; }, onUpdate: (s) => { const alvo = gsap.utils.clamp(-5, 5, s.getVelocity() / 260); if (perto && Math.abs(alvo - ultimo) > 0.4) { balanco(alvo); ultimo = alvo; } } });
  const pousa = () => { ultimo = 0; balanco(0); }; ScrollTrigger.addEventListener('scrollEnd', pousa); limpar.push(() => ScrollTrigger.removeEventListener('scrollEnd', pousa));

  /* 4. A flor abre pétala a pétala e, já aberta, vira pendente. */
  const flor = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.flor-pista', start: 'top 55%', end: 'bottom bottom', scrub: 0.5 } });
  [0, 1, 2].forEach((k) => $$(`.petala.k${k}`).forEach((el, i) => {
    const r = parseFloat(el.style.getPropertyValue('--r')), e = parseFloat(el.style.getPropertyValue('--e'));
    const pose = (a: number, g: number, s: number) => `translateY(2.5%) rotate(${r + g}deg) perspective(900px) rotateX(${a}deg) scale(${e * s})`;
    const est = { a: -(80 - k * 3), g: -62 + k * 16, s: 0.62 }; const poe = () => { el.style.transform = pose(est.a, est.g, est.s); }; poe();
    flor.to(est, { a: 0, g: 0, s: 1, duration: 0.44, ease: 'power2.inOut', onUpdate: poe }, k * 0.12 + i * 0.022);
    limpar.push(() => { el.style.transform = ''; });
  }));
  flor.fromTo('.miolo', { scale: 0.2 }, { scale: 1, duration: 0.3 }, 0.4)
    .fromTo('.flor-sombra', { scale: 0.3, opacity: 0.3 }, { scale: 1, opacity: 1, duration: 0.6 }, 0.05)
    .fromTo('.corrente', { y: () => -innerHeight * 0.55 }, { y: 0, duration: 0.3, ease: 'power2.out' }, 0.62)
    .fromTo('.flor', { rotate: -14 }, { rotate: 0, duration: 0.3, ease: 'back.out(2)' }, 0.62)
    .fromTo('.flor-palco h2 span:first-child', { x: largo ? 60 : 0 }, { x: 0, duration: 0.6, ease: 'power1.out' }, 0).fromTo('.flor-palco h2 span:last-child', { x: largo ? -60 : 0 }, { x: 0, duration: 0.6, ease: 'power1.out' }, 0)
    .to({}, { duration: 0.08 });

  /* 5. A clareira levanta-se no fecho. */
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.planos', start: 'top bottom', end: 'bottom bottom', scrub: true } })
    .fromTo('.planos img:nth-child(1)', { yPercent: 16 }, { yPercent: 0 }, 0).fromTo('.planos img:nth-child(2)', { yPercent: 42 }, { yPercent: 0 }, 0).fromTo('.planos img:nth-child(3)', { yPercent: 75 }, { yPercent: 0 }, 0);
  return () => { limpar.forEach((f) => f()); raiz.classList.remove('a-correr'); };
});
document.fonts?.ready.then(() => ScrollTrigger.refresh());
