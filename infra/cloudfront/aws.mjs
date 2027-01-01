/* Chama a AWS CLI e devolve o JSON da resposta. */
import { execFileSync } from 'node:child_process';
export const aws = (args) => {
  const s = execFileSync('aws', [...args, '--profile', process.env.AWS_PROFILE || 'scholion-admin', '--region', 'us-east-1', '--output', 'json', '--no-cli-pager'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  return s.trim() ? JSON.parse(s) : {};
};
