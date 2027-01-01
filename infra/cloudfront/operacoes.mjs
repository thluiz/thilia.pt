/* Lógica de aplicar.mjs e reverter.mjs. Recebe a função `aws(args) -> objeto JSON`, para poder ser testada sem AWS. */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIST = 'E3AMLJLZ9BXUQR';
export const NOME = 'thilia-pt-rota';
export const ARN = `arn:aws:cloudfront::137566891486:function/${NOME}`;
export const CODIGO = fileURLToPath(new URL('./thilia-pt-rota.js', import.meta.url));

const erro = (codigo, pagina, resposta) => ({ ErrorCode: codigo, ResponsePagePath: pagina, ResponseCode: resposta, ErrorCachingMinTTL: 10 });
// O S3 privado responde 403 (e não 404) a um ficheiro que não existe, porque o CloudFront não tem s3:ListBucket.
const ERROS = {
  antes: { Quantity: 2, Items: [erro(403, '/index.html', '200'), erro(404, '/index.html', '200')] },
  depois: { Quantity: 2, Items: [erro(403, '/404.html', '404'), erro(404, '/404.html', '404')] },
};
const FUNCOES = {
  antes: { Quantity: 0 },
  depois: { Quantity: 1, Items: [{ FunctionARN: ARN, EventType: 'viewer-request' }] },
};

const chave = (v) => JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x);
const ordena = (e) => ({ ...e, Items: [...(e.Items ?? [])].sort((a, b) => a.ErrorCode - b.ErrorCode) });

/** Devolve uma cópia da configuração no estado 'antes' ou 'depois'. Só muda a função e as páginas de erro. */
export function transforma(config, estado) {
  const c = structuredClone(config), b = c.DefaultCacheBehavior;
  const funcoes = b.FunctionAssociations ?? { Quantity: 0 }, erros = c.CustomErrorResponses ?? { Quantity: 0 };
  if (!Object.values(FUNCOES).some((f) => chave(f) === chave(funcoes))) throw new Error(`Associação de funções inesperada; reveja à mão: ${JSON.stringify(funcoes)}`);
  if (!Object.values(ERROS).some((e) => chave(e) === chave(ordena(erros)))) throw new Error(`Páginas de erro inesperadas; reveja à mão: ${JSON.stringify(erros)}`);
  b.FunctionAssociations = structuredClone(FUNCOES[estado]);
  c.CustomErrorResponses = structuredClone(ERROS[estado]);
  return c;
}

const ficheiro = (nome, dados) => {
  const f = join(mkdtempSync(join(tmpdir(), 'thilia-cf-')), nome);
  writeFileSync(f, JSON.stringify(dados, null, 2));
  return f;
};

function atualiza(aws, estado, diz) {
  const { ETag, DistributionConfig } = aws(['cloudfront', 'get-distribution-config', '--id', DIST]);
  const nova = transforma(DistributionConfig, estado);
  if (chave(nova) === chave(DistributionConfig)) return diz(`A distribuição já está no estado '${estado}'.`);
  diz(`Cópia da configuração atual: ${ficheiro('configuracao-anterior.json', DistributionConfig)}`);
  aws(['cloudfront', 'update-distribution', '--id', DIST, '--if-match', ETag, '--distribution-config', `file://${ficheiro('configuracao-nova.json', nova)}`]);
  diz('Distribuição atualizada. A propagar (costuma levar alguns minutos)…');
  aws(['cloudfront', 'wait', 'distribution-deployed', '--id', DIST]);
  diz('Propagada.');
}

const evento = (uri) => ({ version: '1.0', context: { eventType: 'viewer-request' }, viewer: { ip: '192.0.2.1' }, request: { method: 'GET', uri, querystring: {}, headers: { host: { value: 'thilia.pt' } }, cookies: {} } });

export function aplicar(aws, diz = console.log) {
  // Confirma o estado da distribuição antes de criar seja o que for.
  transforma(aws(['cloudfront', 'get-distribution-config', '--id', DIST]).DistributionConfig, 'depois');

  const config = ['--function-config', 'Comment=thilia.pt: index.html das pastas,Runtime=cloudfront-js-2.0', '--function-code', `fileb://${CODIGO}`];
  const existe = (aws(['cloudfront', 'list-functions']).FunctionList.Items ?? []).some((f) => f.Name === NOME);
  let etag;
  if (existe) {
    etag = aws(['cloudfront', 'describe-function', '--name', NOME, '--stage', 'DEVELOPMENT']).ETag;
    etag = aws(['cloudfront', 'update-function', '--name', NOME, '--if-match', etag, ...config]).ETag;
  } else {
    etag = aws(['cloudfront', 'create-function', '--name', NOME, ...config]).ETag;
  }
  diz(`Função ${NOME} ${existe ? 'atualizada' : 'criada'} em DEVELOPMENT.`);

  // Testa na própria AWS antes de publicar.
  for (const [uri, espera] of [
    ['/', '/index.html'], ['/en/', '/en/index.html'], ['/en', '/en/index.html'], ['/og.jpg', '/og.jpg'],
  ]) {
    const { TestResult: t } = aws(['cloudfront', 'test-function', '--name', NOME, '--if-match', etag, '--stage', 'DEVELOPMENT', '--event-object', `fileb://${ficheiro('evento.json', evento(uri))}`]);
    if (t.FunctionErrorMessage || JSON.parse(t.FunctionOutput).request?.uri !== espera) throw new Error(`A função falhou em ${uri}; nada foi publicado: ${t.FunctionErrorMessage || t.FunctionOutput}`);
  }
  aws(['cloudfront', 'publish-function', '--name', NOME, '--if-match', etag]);
  diz('Função testada e publicada em LIVE.');
  atualiza(aws, 'depois', diz);
}

export function reverter(aws, diz = console.log) {
  atualiza(aws, 'antes', diz);
  diz(`A função ${NOME} fica criada mas sem uso.`);
}
