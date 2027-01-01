# Histórico de versões

## 1.0.0 (2027-01-01)

Primeira versão do site do Atelier Thilia, no ar em https://thilia.pt. Substitui a página "Em Breve".

### A página
- Página única, que segue do início ao contato: abertura, o que o atelier faz, biojoias, guia de cuidados e visita.
- Cinco serviços apresentados: terrários, kokedamas, biojoias, jardins verticais e plantas preservadas.
- Guia com cinco cuidados para conservar as biojoias.
- Botões que abrem o WhatsApp com uma mensagem já escrita, e links para o Instagram e para o mapa.
- Duas línguas, com troca no topo da página: português de Portugal e inglês. A mensagem do WhatsApp acompanha a língua.
- Logo e fotos provisórios, tirados do material da marca.

### Ilustrações
- Uma ilustração botânica própria para cada serviço, além de ramos, folhas e de uma hortênsia que acompanham a página.

### Movimento
- **Abertura:** o papel se solta do retrato, o logo é carimbado e a flor seca cai e é prensada.
- **Papel rasgado:** a folha com a frase "Colhida, prensada, guardada." se rasga conforme a pessoa rola a página.
- **Serviços:** cada planta cresce, traço a traço. A kokedama balança com a velocidade da rolagem.
- **Biojoias:** a hortênsia se abre, pétala a pétala, e vira um pingente.
- **Guia e fim da página:** uma haste liga os cinco cuidados, e as samambaias se erguem no encerramento.
- Para quem pede menos movimento no aparelho, ou navega sem JavaScript, a página aparece completa e parada.

### Endereço e busca
- Endereço definitivo em https://thilia.pt, com a versão em inglês em https://thilia.pt/en/.
- Título, descrição e imagem para quando o link é compartilhado, nas duas línguas.
- Mapa do site e indicações para os buscadores relacionarem as duas línguas.
- Página própria para endereços que não existem, em português e inglês.

### Publicação
- Cada envio à `main` monta o site, confere as páginas e os arquivos e só então publica. Se algo falha antes disso, o site no ar não muda.
- Ajuste no CloudFront, o serviço que entrega o site: `/en/` e `/en` abrem a página em inglês, e endereços inexistentes respondem com erro 404. Antes, qualquer endereço mostrava a página inicial.
