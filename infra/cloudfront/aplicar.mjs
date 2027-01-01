/* ALTERA A PRODUÇÃO. Cria e publica a CloudFront Function, associa-a à distribuição e passa os erros para /404.html com código 404.
   node infra/cloudfront/aplicar.mjs --executar */
import { aws } from './aws.mjs';
import { aplicar } from './operacoes.mjs';
if (process.argv[2] !== '--executar') {
  console.log('Cria e publica a CloudFront Function, associa-a à distribuição e passa os erros para /404.html com código 404.\nIsto altera a distribuição em produção. Para avançar: node infra/cloudfront/aplicar.mjs --executar');
  process.exit(1);
}
aplicar(aws);
