# thilia.pt, Atelier Thilia

Site do Atelier Thilia, Arte e Projetos Botânicos, em Matosinhos: **https://thilia.pt**

Apresenta o trabalho do atelier a quem procura terrários, kokedamas, biojoias com flores reais, jardins verticais ou plantas preservadas, e a quem já tem uma biojoia e quer saber cuidar dela. A ação principal é **falar com o atelier pelo WhatsApp**. O site também leva ao Instagram e ao endereço no mapa.

É uma página única, em português de Portugal (`/`) e em inglês (`/en/`). O que já foi feito está no [CHANGELOG.md](CHANGELOG.md).

## Pendente

### Do atelier
- [ ] Logo em SVG ou PNG transparente
- [ ] Fotos originais, sem texto por cima (tamanhos em [Imagens provisórias](#imagens-provisórias))
- [ ] Fotos de terrários, kokedamas, jardins verticais e plantas preservadas
- [ ] Revisão dos textos dos serviços, dos títulos e da página 404

### A testar
- [ ] Site em um celular físico
- [ ] Safari e Firefox em produção
- [ ] Link do mapa até o fim
- [ ] Prévia do link compartilhado no WhatsApp

### Técnico, por decidir
- [ ] Redirecionar `www.thilia.pt` para `thilia.pt` (hoje os dois mostram o mesmo conteúdo)
- [ ] Atualizar as actions do GitHub que usam Node 20, já descontinuado
- [ ] Ensaiar a reversão, ainda não testada em produção

## Abrir localmente

Site estático feito com Astro e GSAP. Precisa de Node 22.23.4 ou mais recente.

```sh
npm install
npm run build
npm run preview        # http://localhost:4321/
```

Para editar com atualização automática: `npm run dev`.

Para ver o build como é servido em produção (S3 privado, função do CloudFront e página 404): `npm run producao`, em http://localhost:4400/.

## Publicar

**Automático (GitHub Actions):** todo push na `main` publica. `.github/workflows/deploy.yml` instala, faz o build, roda `npm run verificar` e só depois executa `ferramentas/publicar.mjs`. A autenticação é via **OIDC** (role `thilia-pt-deploy`, aceita só a partir da `main`), sem chaves AWS guardadas no GitHub.

**Manual (alternativa):**

```powershell
pwsh -NoProfile -File .\deploy.ps1 -Simular   # mostra o que faria, sem alterar nada na AWS
pwsh -NoProfile -File .\deploy.ps1
```

Os dois caminhos enviam só `dist/`, nunca a raiz do repositório, nesta ordem: recursos, HTML, remoção do que já não existe no build, invalidação do CloudFront.

| Arquivos | `Cache-Control` |
|---|---|
| `_astro/` (nome com hash) | 1 ano, `immutable` |
| `favicon.svg`, `og.jpg`, `laminas/`, `robots.txt`, `sitemap.xml` | 1 hora |
| HTML | o navegador confirma sempre; 5 minutos no CloudFront |

O domínio está em `astro.config.mjs` e gera `canonical`, `hreflang`, `og:url`, `og:image`, `sitemap.xml` e `robots.txt`. Para um build de teste em outro endereço, defina `SITE_URL` e, se for em uma subpasta, `BASE_PATH`.

Não há cookies, analytics nem formulários.

## Infraestrutura (AWS, conta `137566891486`, profile `scholion-admin`)

- **S3** (origem privada): `thilia-pt-site` (us-east-1), acesso só via CloudFront (OAC)
- **CloudFront**: distribuição com IPv6, domínios `thilia.pt` + `www.thilia.pt`
- **ACM** (us-east-1): certificado para `thilia.pt` + `www.thilia.pt`, validação por DNS
- **DNS**: Cloudflare (apex + `www` → CloudFront). Os registros de e-mail (MX, SPF, DKIM e DMARC) são independentes do site.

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

O S3 privado não resolve pastas e responde 403 a arquivos que não existem. Por isso:

- a função `infra/cloudfront/thilia-pt-rota.js` reescreve `/en/` e `/en` para `/en/index.html`;
- a distribuição responde aos erros 403 e 404 com `/404.html` e código 404.

As duas coisas já estão em produção, e o deploy do site não mexe nelas. Depois de editar a função, rode `npm run verificar` e aplique à mão:

```sh
node infra/cloudfront/aplicar.mjs --executar    # cria ou atualiza, testa, publica e associa a função
node infra/cloudfront/reverter.mjs --executar   # desassocia a função e volta a responder aos erros com /index.html e código 200
```

Com a função desassociada, `/en/` abre a página em português.

Quando alteram a distribuição, os scripts guardam antes uma cópia da configuração na pasta temporária. Eles se recusam a continuar se a função associada ou as páginas de erro não estiverem em um estado conhecido.

## Onde mexer

| O quê | Onde |
|---|---|
| Textos | `src/textos/pt.ts` e `src/textos/en.ts` |
| Página 404 | `src/pages/404.astro` |
| Contatos e mapa | `src/textos/contactos.ts` |
| Imagens provisórias | `src/assets/provisorio/` |
| Estrutura da página | `src/components/Pagina.astro` |
| Estilos | `src/styles/` (`base`, `seccoes`, `movimento`) |
| Movimento | `src/scripts/movimento.ts` e `src/scripts/rasgao.ts` |
| Ilustrações dos serviços | `src/botanica/laminas.ts` (desenhadas por código no build) |

## Imagens provisórias

Todas são recortes do material da marca (`referencias/`, guardado fora deste repositório porque ele é público), sem ampliação nem retoque. Para trocar, substitua o arquivo com o mesmo nome (ou altere `src/assets/provisorio/index.ts`) e refaça o build. Os textos alternativos estão nos arquivos de textos.

| Arquivo | Tamanho | Deve ser substituído por |
|---|---|---|
| `abertura-retrato.png` | 770 × 913 | Foto original da pessoa com colar e brinco, na vertical, com 1600 px ou mais de largura. A proporção 770:913 mantém o rasgo alinhado |
| `biojoia-hortensia.png` | 354 × 408 | Foto original do pingente de hortênsia, 1100 px ou mais |
| `biojoia-amor-perfeito.png` | 360 × 445 | Foto original de detalhe do colar e do brinco, 1100 px ou mais |
| `flor-seca.png` | 222 × 216 | Flor seca fotografada sobre fundo liso e recortada, com transparência |
| `ramo-folhas.png` | 240 × 513 | Ramo e folhas recortados, com transparência |
| `musgo.png` | 350 × 377 | Musgo recortado, com transparência |
| `src/botanica/logo.json` | vetor | Logo original em SVG. O atual foi vetorizado a partir do cartão de visita |
| `public/og.jpg` | 1200 × 630 | Imagem de compartilhamento, refeita com as fotos finais |

Ao trocar as fotos, aumente também `widths` na respectiva `<Image>` de `Pagina.astro`, para o build gerar versões maiores.

Terrários, kokedamas, jardins verticais e plantas preservadas usam ilustração própria porque ainda não há fotos desses trabalhos.

`npm run imagens` gera de novo os recortes, o logo, as texturas e a imagem de compartilhamento a partir de `referencias/`, **por cima** dos arquivos existentes. Precisa dessa pasta na raiz do projeto e de Python com `pillow`, `numpy` e `opencv-python`. Não rode depois de colocar as fotos finais.

## Movimento

O fio condutor é a natureza colhida, prensada e guardada.

1. **Abertura:** o papel se solta do retrato, o logo é carimbado, a flor seca cai e é prensada, o ramo se desenha.
2. **Rasgo:** a folha com a frase se rasga da esquerda para a direita com a rolagem e mostra as samambaias.
3. **Lâminas:** cada folha pousa e a planta cresce, traço a traço. A kokedama balança com a velocidade da rolagem.
4. **Hortênsia:** abre pétala a pétala e, já aberta, fica presa a uma corrente.
5. **Guia e encerramento:** uma haste liga os cinco cuidados, cada ícone tem o seu gesto, e as samambaias se erguem no fim.

Com `prefers-reduced-motion`, sem JavaScript, ou se o script falhar, a página aparece completa e parada.

## Verificar

`npm run verificar` confere rotas, endereços absolutos e recursos de `dist/`. Os comandos abaixo são para a aparência e o movimento.

```sh
npx playwright install chromium
npm run capturas                      # percorre dist/ e grava em capturas/
node ferramentas/extras.mjs           # larguras, teclado, falha do script, contraste, fluidez
node ferramentas/gravacao.mjs desktop # vídeo (precisa de ffmpeg); também: telemovel
```

A pasta `capturas/` não vai para o git (cerca de 45 MB); os comandos acima criam de novo.

## Licenças

Prata, Gloock, Sorts Mill Goudy e Nothing You Could Do: SIL Open Font License, servidas pelo próprio site através do Fontsource. GSAP: licença padrão gratuita da GreenSock.
