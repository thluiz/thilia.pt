// Textos em português de Portugal. A estrutura tem de ser igual à de en.ts.
export const pt = {
  lang: 'pt-PT', og: 'pt_PT', caminho: '',
  meta: {
    titulo: 'Thilia, Arte e Projetos Botânicos | Matosinhos',
    descricao: 'Terrários, kokedamas, biojoias com flores reais, jardins verticais e plantas preservadas. Atelier em Matosinhos.',
    imagem: 'Logótipo da Thilia sobre papel, com ramos secos e uma pessoa que usa um colar e um brinco de flores.',
  },
  saltar: 'Saltar para o conteúdo',
  nav: { rotulo: 'Secções', servicos: 'O que fazemos', biojoias: 'Biojoias', cuidados: 'Cuidados', visita: 'Visite' },
  outra: { rotulo: 'Língua', sigla: 'EN', nome: 'English' }, sigla: 'PT',
  whatsapp: 'Olá! Vi o site da Thilia e gostava de saber mais.',
  assinatura: 'Arte e Projetos Botânicos',
  abertura: {
    titulo: ['A natureza', 'inspira-nos'],
    texto: 'Terrários, kokedamas, biojoias, jardins verticais e plantas preservadas, em Matosinhos.',
    botao: 'Falar no WhatsApp',
    foto: 'Pessoa de cabelo escuro com um colar e um brinco de amores-perfeitos roxos, entre ramos de flores secas.',
  },
  rasgo: ['Colhida,', 'prensada,', 'guardada.'],
  servicos: {
    titulo: 'O que fazemos',
    texto: 'Cinco maneiras de ter a natureza por perto.',
    lista: {
      terrarios: { nome: 'Terrários', texto: 'Pequenas paisagens de plantas e musgo dentro de vidro.' },
      kokedamas: { nome: 'Kokedamas', texto: 'Plantas que crescem numa esfera de musgo, sem vaso.' },
      biojoias: { nome: 'Biojoias', texto: 'Joias feitas à mão com flores reais.' },
      jardins: { nome: 'Jardins verticais', texto: 'O verde sobe do chão para a parede.' },
      preservadas: { nome: 'Plantas preservadas', texto: 'Folhas e flores que se guardam depois de colhidas.' },
    },
  },
  biojoias: {
    titulo: ['Flores reais,', 'histórias que duram'],
    manuscrito: 'Mais do que uma joia, um pedaço de natureza.',
    texto: 'Cada peça é feita à mão com flores reais, para preservar a beleza e a essência da natureza. Não há duas iguais.',
    botao: 'Perguntar por uma peça',
    hortensia: 'Pendente em forma de flor com pétalas azul-lilás translúcidas e argola dourada, pousado em tecido verde.',
    amor: 'Pormenor de um colar e de um brinco com amores-perfeitos roxos e uma gota amarela.',
    legendas: ['Pétalas azul-lilás, engaste dourado', 'Amores-perfeitos em colar e brinco'],
  },
  cuidados: {
    titulo: 'Guia de cuidados das biojoias',
    texto: 'A sua peça é feita à mão com flores reais. Com um pouco de cuidado, mantém-se bonita durante muito mais tempo.',
    manuscrito: 'Cuidados simples, para uma história mais longa.',
    lista: [
      { icone: 'gota', nome: 'Mantenha seca', texto: 'Evite o contacto com água, suor e humidade prolongada. Retire a peça antes do banho, de nadar ou de fazer exercício.' },
      { icone: 'frasco', nome: 'Evite químicos', texto: 'Afaste-a de perfumes, cremes, produtos para o cabelo e produtos de limpeza.' },
      { icone: 'sol', nome: 'Evite o sol direto', texto: 'A exposição prolongada pode alterar a cor natural das flores com o tempo.' },
      { icone: 'caixa', nome: 'Guarde com cuidado', texto: 'Quando não a usar, guarde-a num lugar seco, longe do sol direto, de preferência numa bolsa macia ou numa caixa.' },
      { icone: 'coracao', nome: 'Manuseie com delicadeza', texto: 'Cada peça é única e delicada. Trate-a com cuidado e intenção.' },
    ],
  },
  visita: {
    titulo: 'Visite o atelier', rua: 'Rua Primeiro de\u00a0Dezembro,\u00a0353', cidade: 'Matosinhos, Portugal',
    mapa: 'Ver no mapa', botao: 'Falar no WhatsApp', instagram: 'Instagram', whatsapp: 'WhatsApp', novo: '(abre noutro separador)',
  },
  rodape: 'Natureza, pessoas, arte.', topo: 'Voltar ao início',
};
export type Textos = typeof pt;
