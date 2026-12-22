/**
 * ──────────────────────────────────────────────────────────────
 *  CARDÁPIO DA CLAUDIA — é AQUI que se edita o site.
 * ──────────────────────────────────────────────────────────────
 *  Depois de salvar:  `npm run dev`   → ver as mudanças
 *                     `npm run build` → gerar o site para publicar
 *
 *  Fotos: coloque a foto real em assets/fotos/<id-do-produto>.jpg
 *  (o nome do arquivo é o mesmo "id" do produto). O build cuida
 *  de recortar, comprimir e gerar as versões para celular.
 */

export const loja = {
  nome: 'Pão Caseiro da Claudia',
  nomeCurto: 'Pão da Claudia',

  // WhatsApp que recebe os pedidos: 55 + DDD + número (só dígitos).
  whatsapp: '5527988953205',
  telefoneExibicao: '(27) 98895-3205',

  // Usado no SEO local (aparece no Google para quem busca na região).
  cidade: 'Vila Velha',
  uf: 'ES',

  // Endereço do site depois de publicado, ex.: 'https://paodaclaudia.com.br'.
  // Netlify e Vercel são detectados sozinhos; em outros serviços, preencha.
  siteUrl: '',

  // ⚠️ true = os preços/fotos ainda são de EXEMPLO. O site mostra um aviso,
  // o pedido vai com "confirmar valores" e o Google não indexa a página.
  // Quando colocar os dados reais da Claudia, mude para false.
  demonstracao: true,

  // Opções do pedido
  periodos: ['Manhã', 'Tarde'],
  pagamentos: ['Pix', 'Dinheiro', 'Cartão'],
  aceitaRetirada: true,
  aceitaEntrega: true,
  taxaEntrega: 'a combinar',

  // Faixa no topo, mostrada só entre as datas (AAAA-MM-DD).
  aviso: {
    texto: 'Festas chegando! Peça o pão da ceia com antecedência.',
    de: '2026-12-01',
    ate: '2026-12-31',
  },

  // Recado da Claudia perto do rodapé.
  bilhete:
    'Oi, aqui é a Claudia! Escolha o que quiser na vitrine e me mande pelo WhatsApp: ' +
    'eu confirmo o horário e o valor com você antes de colocar a massa no forno.',
};

export const categorias = [
  { id: 'dia-a-dia', nome: 'Do dia a dia', chamada: 'Para o café e a mesa de todo dia' },
  { id: 'doces', nome: 'Doces', chamada: 'Para adoçar a tarde' },
  { id: 'recheados', nome: 'Recheados', chamada: 'Uma refeição inteira dentro do pão' },
];

/**
 * preco      → em reais (use ponto nos centavos: 12.5)
 * unidade    → como é vendido
 * etiqueta   → frase curta escrita "à mão" sobre a foto (opcional)
 * fatiavel   → true mostra a opção "fatiar" na comanda
 * foto       → descrição da foto (acessibilidade e SEO)
 */
export const produtos = [
  {
    id: 'pao-caseiro',
    categoria: 'dia-a-dia',
    nome: 'Pão Caseiro',
    preco: 14,
    unidade: 'unidade',
    descricao: 'Massa macia e casquinha dourada. Gosto de casa.',
    etiqueta: 'o clássico',
    fatiavel: true,
    foto: 'Pão caseiro dourado com uma fatia cortada mostrando o miolo macio',
  },
  {
    id: 'paezinhos',
    categoria: 'dia-a-dia',
    nome: 'Pãezinhos',
    preco: 12,
    unidade: '6 unid.',
    descricao: 'Fofinhos e levemente enfarinhados, perfeitos no café.',
    etiqueta: 'pro café',
    fatiavel: false,
    foto: 'Seis pãezinhos caseiros fofinhos em uma cesta de vime',
  },
  {
    id: 'pao-integral',
    categoria: 'dia-a-dia',
    nome: 'Integral com Grãos',
    preco: 18,
    unidade: 'unidade',
    descricao: 'Miolo úmido, coberto com aveia, linhaça e gergelim.',
    etiqueta: 'com grãos',
    fatiavel: true,
    foto: 'Pão integral com aveia e sementes, fatiado sobre a tábua',
  },
  {
    id: 'baguete',
    categoria: 'dia-a-dia',
    nome: 'Baguete',
    preco: 9,
    unidade: 'unidade',
    descricao: 'Crocante por fora, leve e aerada por dentro.',
    etiqueta: 'crocante',
    fatiavel: false,
    foto: 'Baguetes artesanais crocantes com miolo aerado',
  },
  {
    id: 'rosca',
    categoria: 'doces',
    nome: 'Rosca Caseira',
    preco: 18,
    unidade: 'unidade',
    descricao: 'Trançada, macia e coberta com açúcar cristal.',
    etiqueta: 'trançada',
    fatiavel: false,
    foto: 'Rosca doce caseira trançada com açúcar cristal',
  },
  {
    id: 'rosca-coco',
    categoria: 'doces',
    nome: 'Rosca de Coco',
    preco: 24,
    unidade: 'unidade',
    descricao: 'Coco ralado e um fio generoso de leite condensado.',
    etiqueta: 'com leite condensado',
    fatiavel: false,
    foto: 'Rosca de coco coberta com coco ralado e leite condensado',
  },
  {
    id: 'recheado-calabresa',
    categoria: 'recheados',
    nome: 'Calabresa com Queijo',
    preco: 28,
    unidade: 'unidade',
    descricao: 'Calabresa, muito queijo derretido e orégano.',
    etiqueta: 'bem recheado',
    fatiavel: false,
    foto: 'Pão recheado de calabresa com queijo derretido aberto ao meio',
  },
  {
    id: 'recheado-frango',
    categoria: 'recheados',
    nome: 'Frango com Requeijão',
    preco: 28,
    unidade: 'unidade',
    descricao: 'Trança recheada com frango desfiado e requeijão.',
    etiqueta: 'cremoso',
    fatiavel: false,
    foto: 'Pão trançado recheado de frango desfiado com requeijão',
  },
];

/**
 * "Monte sua mesa": sugestões automáticas.
 * cada → 1 unidade do produto para cada N pessoas (arredonda para cima).
 */
export const momentos = [
  {
    id: 'manha',
    nome: 'Café da manhã',
    icone: 'sol',
    itens: [
      { id: 'paezinhos', cada: 4 },
      { id: 'pao-caseiro', cada: 6 },
    ],
  },
  {
    id: 'tarde',
    nome: 'Café da tarde',
    icone: 'xicara',
    itens: [
      { id: 'rosca', cada: 8 },
      { id: 'pao-integral', cada: 8 },
      { id: 'paezinhos', cada: 6 },
    ],
  },
  {
    id: 'festa',
    nome: 'Visita ou festa',
    icone: 'festa',
    itens: [
      { id: 'recheado-calabresa', cada: 10 },
      { id: 'recheado-frango', cada: 10 },
      { id: 'rosca-coco', cada: 12 },
    ],
  },
];
