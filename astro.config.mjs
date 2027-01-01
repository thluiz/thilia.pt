import { defineConfig } from 'astro/config';
// O domínio de produção gera canonical, hreflang, og:url, og:image e sitemap absolutos.
// SITE_URL troca o domínio num build de teste. BASE_PATH só se o site ficar numa subpasta do alojamento.
export default defineConfig({
  site: process.env.SITE_URL || 'https://thilia.pt',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
});
