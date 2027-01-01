// Cada lâmina é publicada como SVG próprio: sem JS é uma imagem normal; com JS é embutida para os traços crescerem.
import { laminas } from '../../botanica/laminas';
export const getStaticPaths = () => Object.keys(laminas).map((chave) => ({ params: { chave } }));
export const GET = ({ params }: { params: { chave: keyof typeof laminas } }) => {
  const l = laminas[params.chave];
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" class="desenho" viewBox="${l.vb}" aria-hidden="true"><style>.t{stroke-linecap:round;stroke-linejoin:round}.t:not(.f){fill:none}</style>${l.svg}</svg>`, { headers: { 'Content-Type': 'image/svg+xml' } });
};
