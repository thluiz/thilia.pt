import { defineConfig } from 'astro/config';
// SITE_URL (ex.: https://…) só quando houver domínio: ativa canonical, hreflang e og:image absolutos.
// BASE_PATH só se o site ficar numa subpasta do alojamento.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
});
