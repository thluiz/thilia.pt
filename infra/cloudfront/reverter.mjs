/* ALTERA A PRODUÇÃO. Desassocia a função e repõe as páginas de erro originais (/index.html com código 200).
   node infra/cloudfront/reverter.mjs --executar */
import { aws } from './aws.mjs';
import { reverter } from './operacoes.mjs';
if (process.argv[2] !== '--executar') {
  console.log('Desassocia a função e repõe as páginas de erro originais (/index.html com código 200).\nIsto altera a distribuição em produção. Para avançar: node infra/cloudfront/reverter.mjs --executar');
  process.exit(1);
}
reverter(aws);
