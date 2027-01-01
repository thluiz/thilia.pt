// Gera src/assets/planos/*.png (fetos em silhueta), public/og.jpg e public/favicon.svg. Uso: npm run imagens
import { build } from 'esbuild'; import sharp from 'sharp'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/botanica/laminas.ts'], bundle: true, format: 'esm', write: false });
const m = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
mkdirSync('src/assets/planos', { recursive: true });
const planos = [['longe', 1, '#a5a06a', 330, 7], ['meio', 2, '#5d6130', 260, 8], ['perto', 3, '#23261a', 190, 9]];
await Promise.all(planos.map(([n, ...a]) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="780" viewBox="0 0 1600 520">${m.plano(...a)}</svg>`)).png({ palette: true, colours: 32 }).toFile(`src/assets/planos/${n}.png`)));
const logo = JSON.parse(readFileSync('src/botanica/logo.json', 'utf8'));
writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 1180 1300"><rect x="-60" y="-60" width="1180" height="1300" rx="220" fill="#F2D8BC"/><path fill="#2A2916" fill-rule="evenodd" d="${logo.folha}"/></svg>`);
const papel = await sharp({ create: { width: 1536, height: 768, channels: 3, background: '#F2D8BC' } }).composite([{ input: 'src/assets/textura/papel.webp', tile: true }]).png().toBuffer().then((b) => sharp(b).extract({ left: 0, top: 0, width: 1200, height: 630 }).png().toBuffer());
const arco = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="531" height="630"><path d="M224 0C60 80 20 240 20 350C20 460 60 560 124 630H531V0Z"/></svg>');
const foto = await sharp('src/assets/provisorio/abertura-retrato.png').resize(531, 630).ensureAlpha().composite([{ input: arco, blend: 'dest-in' }]).png().toBuffer();
const marca = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="520" height="180" viewBox="${logo.viewBox}"><path fill="#1f1e10" fill-rule="evenodd" d="${logo.folha}${logo.letras}"/></svg>`);
await sharp(papel).composite([{ input: foto, left: 669, top: 0 }, { input: 'src/assets/provisorio/ramo-folhas.png', left: 0, top: 0 }, { input: marca, left: 150, top: 225 }]).jpeg({ quality: 86 }).toFile('public/og.jpg');
