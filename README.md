# thilia.pt, Atelier Thilia

Landing page da Thilia, Arte e Projetos Botânicos (Matosinhos). Site estático feito com Astro e GSAP, em português de Portugal (`/`) e inglês (`/en/`). Servido em https://thilia.pt via **S3 + CloudFront**.

## Abrir localmente

Precisa de Node 22 ou mais recente.

```sh
npm install
npm run build
npm run preview        # http://localhost:4321/
```

Para editar com atualização automática: `npm run dev`.

Para ver o build como será servido em produção (S3 privado, função do CloudFront e página 404): `npm run producao`, em http://localhost:4400/.

## Publicar

**Automático (GitHub Actions):** todo push na `main` publica. `.github/workflows/deploy.yml` instala, faz o build, corre `npm run verificar` e só depois executa `ferramentas/publicar.mjs`. Autenticação via **OIDC** (role `thilia-pt-deploy`, aceite só a partir da `main`), sem chaves AWS guardadas no GitHub.

**Manual (fallback):**

```powershell
pwsh -NoProfile -File .\deploy.ps1 -Simular   # mostra o que faria, sem alterar nada
pwsh -NoProfile -File .\deploy.ps1
```

Os dois caminhos enviam só `dist/`, nunca a raiz do repositório, por esta ordem: recursos, HTML, remoção do que já não existe no build, invalidação do CloudFront.

| Ficheiros | `Cache-Control` |
|---|---|
| `_astro/` (nome com hash) | 1 ano, `immutable` |
| `favicon.svg`, `og.jpg`, `laminas/`, `robots.txt`, `sitemap.xml` | 1 hora |
| HTML | o navegador confirma sempre; 5 minutos no CloudFront |

O domínio está em `astro.config.mjs` e gera `canonical`, `hreflang`, `og:url`, `og:image`, `sitemap.xml` e `robots.txt`. Para um build de teste noutro endereço, defina `SITE_URL` e, se for numa subpasta, `BASE_PATH`.

Não há cookies, analytics nem formulários.

## Infraestrutura (AWS, conta `137566891486`, profile `scholion-admin`)

- **S3** (origin privado): `thilia-pt-site` (us-east-1), acesso só via CloudFront (OAC)
- **CloudFront**: distribuição com IPv6, alternate domains `thilia.pt` + `www.thilia.pt`
- **ACM** (us-east-1): cert para `thilia.pt` + `www.thilia.pt`, validação DNS
- **DNS**: Cloudflare (apex + `www` → CloudFront). MX/SPF/DKIM/DMARC do email ficam intactos.

### Recursos criados

| Recurso | Identificador |
|---|---|
| S3 bucket | `thilia-pt-site` (us-east-1) |
| CloudFront | `E3AMLJLZ9BXUQR` — `d10yz1d94teezw.cloudfront.net` |
| OAC | `E16DXGX13MZGTT` |
| ACM cert | `arn:aws:acm:us-east-1:137566891486:certificate/e7647bc3-24d1-4a73-a90d-ba1291d8919c` |
| CloudFront Function | `thilia-pt-rota` (viewer-request) |
| Role do deploy (OIDC) | `thilia-pt-deploy` |

### Rotas e página 404

O S3 privado não resolve pastas e responde 403 a ficheiros que não existem. Por isso:

- a função `infra/cloudfront/thilia-pt-rota.js` reescreve `/en/` e `/en` para `/en/index.html`;
- a distribuição responde aos erros 403 e 404 com `/404.html` e código 404.

O deploy do site não mexe nisto. Depois de editar a função, corra `npm run verificar` e aplique à mão:

```sh
node infra/cloudfront/aplicar.mjs --executar    # cria ou atualiza, testa, publica e associa a função
node infra/cloudfront/reverter.mjs --executar   # desassocia a função e repõe /index.html com código 200 nos erros
```

Ambos guardam uma cópia da configuração anterior na pasta temporária e recusam-se a correr se a distribuição tiver sido alterada por outra via.

## Onde mexer

| O quê | Onde |
|---|---|
| Página 404 | `src/pages/404.astro` |
| Textos | `src/textos/pt.ts` e `src/textos/en.ts` |
| Contactos e mapa | `src/textos/contactos.ts` |
| Imagens provisórias | `src/assets/provisorio/` |
| Estrutura da página | `src/components/Pagina.astro` |
| Estilos | `src/styles/` (`base`, `seccoes`, `movimento`) |
| Movimento | `src/scripts/movimento.ts` e `src/scripts/rasgao.ts` |
| Ilustrações | `src/botanica/laminas.ts` (desenhadas por código no build) |

## Imagens provisórias

Todas são recortes do material da marca (`referencias/`, guardado fora deste repositório por ele ser público), sem ampliação nem retoque. Para trocar, substitua o ficheiro com o mesmo nome (ou altere `src/assets/provisorio/index.ts`) e refaça o build. Os textos alternativos estão nos ficheiros de textos.

| Ficheiro | Tamanho | Deve ser substituído por |
|---|---|---|
| `abertura-retrato.png` | 770 × 913 | Foto original da pessoa com colar e brinco, na vertical, com 1600 px ou mais de largura. A proporção 770:913 mantém o rasgão alinhado |
| `biojoia-hortensia.png` | 354 × 408 | Foto original do pendente de hortênsia, 1100 px ou mais |
| `biojoia-amor-perfeito.png` | 360 × 445 | Foto original de pormenor do colar e do brinco, 1100 px ou mais |
| `flor-seca.png` | 222 × 216 | Flor seca fotografada sobre fundo liso e recortada, com transparência |
| `ramo-folhas.png` | 240 × 513 | Ramo e folhas recortados, com transparência |
| `musgo.png` | 350 × 377 | Musgo recortado, com transparência |
| `src/botanica/logo.json` | vetor | Logótipo original em SVG. O atual foi vetorizado a partir do cartão de visita |
| `public/og.jpg` | 1200 × 630 | Imagem de partilha, refeita com as fotos finais |

Ao trocar as fotos, aumente também `widths` na respetiva `<Image>` de `Pagina.astro`, para o build gerar versões maiores.

Terrários, kokedamas, jardins verticais e plantas preservadas usam ilustração própria porque ainda não há fotos desses trabalhos.

`npm run imagens` volta a gerar os recortes, o logótipo, as texturas e a imagem de partilha a partir de `referencias/`, **por cima** dos ficheiros existentes. Precisa dessa pasta na raiz do projeto e de Python com `pillow`, `numpy` e `opencv-python`. Não o corra depois de colocar as fotos finais.

## Movimento

O fio condutor é a natureza colhida, prensada e guardada.

1. **Abertura:** o papel solta-se do retrato, o logótipo é carimbado, a flor seca cai e é prensada, o ramo desenha-se.
2. **Rasgão:** a folha com a frase rasga-se da esquerda para a direita com o scroll e mostra os fetos.
3. **Lâminas:** cada folha pousa e a planta cresce, traço a traço. A kokedama balança com a velocidade do scroll.
4. **Hortênsia:** abre pétala a pétala e, já aberta, fica presa a uma corrente.
5. **Guia e fecho:** uma haste liga os cinco cuidados, cada ícone tem o seu gesto, e os fetos levantam-se no fim.

Com `prefers-reduced-motion`, sem JavaScript, ou se o script falhar, a página aparece completa e parada.

## Verificar

`npm run verificar` confirma rotas, endereços absolutos e recursos de `dist/`. Os comandos abaixo são para o aspeto e o movimento.

```sh
npx playwright install chromium
npm run capturas                      # percorre dist/ e grava em capturas/
node ferramentas/extras.mjs           # larguras, teclado, falha do script, contraste, fluidez
node ferramentas/gravacao.mjs desktop # vídeo (precisa de ffmpeg); também: telemovel
```

A pasta `capturas/` não vai para o git (cerca de 45 MB); volta a ser criada com os comandos acima.

## Licenças

Prata, Gloock, Sorts Mill Goudy e Nothing You Could Do: SIL Open Font License, servidas pelo próprio site através do Fontsource. GSAP: licença padrão gratuita da GreenSock.
