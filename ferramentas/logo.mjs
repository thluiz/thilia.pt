// Vetoriza as máscaras do logo criadas por recortes.py -> src/botanica/logo.json (provisório)
import potrace from 'potrace'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { writeFileSync } from 'node:fs';
const traca = (n) => new Promise((ok, erro) => potrace.trace(join(tmpdir(), `thilia-${n}.png`), { turdSize: 20, optTolerance: 0.6, threshold: 128 },
  (e, svg) => e ? erro(e) : ok(svg.match(/ d="([^"]+)"/)[1].replace(/-?\d+\.\d+/g, (v) => String(Math.round(+v))))));
const [folha, letras] = await Promise.all([traca('folha'), traca('letras')]);
writeFileSync('src/botanica/logo.json', JSON.stringify({ viewBox: '0 0 3408 1182', folha, letras }));
console.log(folha.length, letras.length);
