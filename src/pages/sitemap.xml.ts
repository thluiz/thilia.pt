// Duas páginas, uma por língua, cada uma com as alternativas de idioma.
import type { APIRoute } from 'astro';
import { pt } from '../textos/pt';
import { en } from '../textos/en';

export const GET: APIRoute = ({ site }) => {
  const abs = (c: string) => new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/') + c, site).href;
  const alternativas = [['pt-PT', pt.caminho], ['en', en.caminho], ['x-default', pt.caminho]]
    .map(([l, c]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(c)}"/>`).join('\n');
  const urls = [pt, en].map((t) => `  <url>\n    <loc>${abs(t.caminho)}</loc>\n${alternativas}\n  </url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
