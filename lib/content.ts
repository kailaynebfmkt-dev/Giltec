/**
 * TODO O TEXTO DO SITE — edite aqui, sem mexer em componentes.
 * Itens marcados [PREENCHER] / [PLACEHOLDER] / [FOTO DA OBRA] / [DEPOIMENTO REAL DO CLIENTE]
 * dependem de confirmação do cliente. Nada aqui é dado inventado.
 */

export const links = {
  contato: "https://beacons.ai/giltecclimatizacao",
  instagram: "https://www.instagram.com/giltecclimatizacao/",
  lojaOsorio: "https://share.google/9zoJAtRY4XqObDu4q", // confirmar ordem Osório/Imbé
  lojaImbe: "https://share.google/tgWvJRK3Ru7yj9FUa",
} as const;

/**
 * [PREENCHER] WhatsApp comercial só com dígitos e DDI/DDD, ex.: "5551999999999".
 * Vazio = os botões de segmento e o formulário usam o link oficial de contato (beacons.ai).
 */
export const whatsappNumero = "";

export const marca = {
  nome: "Giltec Climatização",
  desde: 1991,
  anos: 30, // "mais de 30 anos"
  credito: "Site desenvolvido por Agência BF",
};

export const seo = {
  title: "Giltec Climatização | Sistema VRF, Ar Condicionado e Manutenção no Litoral Norte RS",
  description:
    "Giltec Climatização: Sistema VRF, venda, instalação e manutenção de ar condicionado, linha branca e climatização completa para condomínios, empresas e residências em Osório, Imbé, Tramandaí e todo o Litoral Norte Gaúcho. Mais de 30 anos de mercado.",
  keywords: [
    "sistema VRF",
    "climatização condomínio",
    "venda de ar condicionado",
    "instalação de ar condicionado",
    "linha branca",
    "ar condicionado empresas",
    "Osório",
    "Imbé",
    "Tramandaí",
    "Litoral Norte RS",
    "PMOC",
    "manutenção ar condicionado",
  ],
};

export const menu = [
  { rotulo: "VRF", href: "#vrf" },
  { rotulo: "Soluções", href: "#solucoes" },
  { rotulo: "Para quem", href: "#segmentos" },
  { rotulo: "Obras", href: "#obras" },
  { rotulo: "Lojas", href: "#lojas" },
  { rotulo: "Contato", href: "#contato" },
];

export const hero = {
  selo: "Giltec Climatização · Desde 1991",
  titulo: "Sistema VRF e climatização completa, do projeto à manutenção.",
  sub: "Venda, instalação e manutenção de ar condicionado, linha branca e Sistema VRF para condomínios, empresas e residências. Mais de 30 anos no Litoral Norte Gaúcho.",
  ctaPrimario: { rotulo: "Solicitar projeto VRF", href: links.contato },
  ctaSecundario: { rotulo: "Falar com especialista", href: links.contato },
  /**
   * Foto da pessoa SEM FUNDO (PNG/WebP com transparência). Basta colocar o arquivo em
   * /public/pessoa.png (ou pessoa.webp) e rodar o site de novo — enquanto ele não existir,
   * aparece um espaço reservado.
   */
  fotoArquivos: ["pessoa.png", "pessoa.webp"],
  fotoAlt: "[PREENCHER: nome e cargo da pessoa da foto]",
  chips: [
    { rotulo: "Sistema VRF", href: "#vrf" },
    { rotulo: "Venda de ar condicionado", href: "#solucoes" },
    { rotulo: "Instalação", href: "#solucoes" },
    { rotulo: "Manutenção", href: "#solucoes" },
    { rotulo: "Linha branca", href: "#solucoes" },
  ],
};

/** Faixa de confiança logo após o hero (só dados confirmados). */
export const confianca = {
  titulo: "Mais de 30 anos cuidando do ar de quem mora, trabalha e investe no Litoral Norte.",
  numeros: [
    { valor: 30, prefixo: "+", rotulo: "anos de mercado" },
    { valor: 1991, prefixo: "", rotulo: "ano de fundação", semContagem: true },
    { valor: 2, prefixo: "", rotulo: "lojas: Osório e Imbé" },
  ],
  itens: ["Venda", "Instalação", "Manutenção", "Projeto VRF", "Linha branca"],
};

export const vrf = {
  titulo: "O Sistema VRF",
  subtitulo: "Nosso carro-chefe: um sistema, o prédio inteiro climatizado, cada ambiente com a sua temperatura.",
  beats: [
    {
      titulo: "O que é VRF?",
      texto:
        "Um único sistema central que alimenta dezenas de ambientes, ajustando o fluxo de refrigerante conforme a necessidade real de cada um.",
    },
    {
      titulo: "Economia de energia",
      texto:
        "Compressor inverter que trabalha só o necessário: até 30–40% menos consumo em relação a sistemas convencionais.",
      nota: "Referência de mercado — o cliente deve validar o número antes da publicação.",
    },
    {
      titulo: "Controle individual",
      texto:
        "Cada sala, apartamento ou escritório com sua própria temperatura, e medição/gestão centralizada.",
    },
    {
      titulo: "Fachada limpa",
      texto: "Menos condensadoras espalhadas: a estética do condomínio preservada.",
    },
    {
      titulo: "Silencioso e escalável",
      texto: "Ideal para prédios, hotéis, clínicas e comércios que crescem.",
    },
  ],
  salas: [
    { nome: "Sala 1", temp: 21 },
    { nome: "Recepção", temp: 23 },
    { nome: "Academia", temp: 19 },
  ],
  comparativo: {
    colunas: ["Split convencional", "Sistema VRF"],
    linhas: [
      { criterio: "Fachada", split: "Uma condensadora por ambiente", vrf: "Poucas condensadoras centralizadas" },
      { criterio: "Consumo", split: "Liga/desliga, pico de energia", vrf: "Inverter: trabalha só o necessário" },
      { criterio: "Manutenção", split: "Dezenas de equipamentos isolados", vrf: "Sistema centralizado e monitorado" },
      { criterio: "Controle", split: "Controle remoto por aparelho", vrf: "Individual por ambiente + gestão central" },
    ],
  },
  cta: { rotulo: "Quero avaliar meu prédio para VRF", href: links.contato },
};

export const segmentos = {
  titulo: "Para quem",
  itens: [
    {
      id: "condominios",
      nome: "Condomínios",
      resumo: "Síndicos e administradoras.",
      detalhe:
        "Áreas comuns, salões, academias, portarias, VRF para o prédio inteiro e contrato de manutenção.",
      beneficios: ["VRF para o prédio inteiro", "Contrato de manutenção PMOC", "Fachada preservada"],
      whats: "Olá! Sou síndico/administrador de condomínio e gostaria de um projeto de climatização com Sistema VRF.",
    },
    {
      id: "empresas",
      nome: "Empresas",
      resumo: "Lojas, escritórios, clínicas, restaurantes, hotéis.",
      detalhe: "Conforto para cliente e equipe, menos conta de luz, zero dor de cabeça.",
      beneficios: ["Conforto para clientes e equipe", "Redução do consumo de energia", "Manutenção preventiva"],
      whats: "Olá! Tenho uma empresa e gostaria de um orçamento de climatização.",
    },
    {
      id: "construtoras",
      nome: "Construtoras",
      resumo: "Incorporadoras e obras novas.",
      detalhe: "Projeto de climatização desde a planta, compatibilização com arquitetura, entrega no prazo.",
      beneficios: ["Projeto desde a planta", "Compatibilização com a arquitetura", "Entrega no prazo"],
      whats: "Olá! Represento uma construtora/incorporadora e gostaria de falar sobre projeto de climatização.",
    },
  ],
};

export const servicos = {
  titulo: "Tudo em climatização, num só lugar",
  sub: "Do equipamento certo à manutenção que mantém tudo funcionando: venda, instalação, manutenção e linha branca com a mesma responsabilidade.",
  itens: [
    { id: "vrf", nome: "Sistema VRF", texto: "Projeto, venda e instalação do nosso carro-chefe, para prédios, hotéis, clínicas e comércios.", destaque: true, href: "#vrf" },
    { id: "venda", nome: "Venda de ar condicionado", texto: "Equipamentos para residências, comércios e empresas, com orientação para escolher o modelo certo." },
    { id: "instalacao", nome: "Instalação", texto: "Split, multi-split, cassete e piso-teto, com tubulações e infraestrutura executadas com precisão." },
    { id: "manutencao", nome: "Manutenção preventiva e corretiva", texto: "Plano de manutenção e PMOC, conforme a legislação." },
    { id: "projeto", nome: "Projeto de climatização", texto: "Dimensionamento técnico sob medida para cada ambiente." },
    { id: "linha-branca", nome: "Linha branca", texto: "Atendimento para produtos da linha branca. [PREENCHER: confirmar escopo — venda, assistência técnica ou ambos]" },
    { id: "higienizacao", nome: "Higienização", texto: "Ar limpo e equipamentos com desempenho de fábrica." },
    { id: "contratos", nome: "Contratos para condomínios", texto: "Acompanhamento recorrente com relatórios." },
  ],
};

export const metodo = {
  titulo: "O método Giltec",
  etapas: [
    { n: "01", nome: "Visita técnica" },
    { n: "02", nome: "Projeto e dimensionamento" },
    { n: "03", nome: "Proposta" },
    { n: "04", nome: "Instalação com equipe própria" },
    { n: "05", nome: "Manutenção e acompanhamento" },
  ],
};

export const obras = {
  titulo: "Obras",
  // [FOTO DA OBRA] — o cliente troca por imagens reais em /public/obras
  frames: Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    legenda: `[FOTO DA OBRA ${String(i + 1).padStart(2, "0")}]`,
    src: null as string | null,
  })),
};

export const depoimentos = {
  titulo: "Quem confia",
  // Não inventar depoimentos. Substituir pelos reais.
  itens: [
    { texto: "[DEPOIMENTO REAL DO CLIENTE]", nome: "[NOME]", cargo: "Síndico — [CONDOMÍNIO]", cidade: "[CIDADE]" },
    { texto: "[DEPOIMENTO REAL DO CLIENTE]", nome: "[NOME]", cargo: "[CARGO] — [EMPRESA]", cidade: "[CIDADE]" },
    { texto: "[DEPOIMENTO REAL DO CLIENTE]", nome: "[NOME]", cargo: "[CARGO] — [EMPRESA]", cidade: "[CIDADE]" },
  ],
};

export const lojas = {
  titulo: "Nossas lojas",
  sub: "Atendimento em todo o Litoral Norte Gaúcho.",
  itens: [
    {
      id: "osorio",
      cidade: "Osório",
      nome: "Loja Osório",
      endereco: "[PREENCHER]",
      telefone: "[PREENCHER]",
      horario: "[PREENCHER]",
      mapa: links.lojaOsorio,
    },
    {
      id: "imbe",
      cidade: "Imbé",
      nome: "Loja Imbé",
      endereco: "[PREENCHER]",
      telefone: "[PREENCHER]",
      horario: "[PREENCHER]",
      mapa: links.lojaImbe,
    },
  ],
};

export const ctaFinal = {
  titulo: "Seu condomínio ou empresa merece um ar à altura.",
  sub: "Fale com quem climatiza o Litoral Norte há mais de 30 anos.",
  orcamento: { rotulo: "Solicitar orçamento", href: links.contato },
  instagram: { rotulo: "Instagram @giltecclimatizacao", href: links.instagram },
  formulario: {
    tipos: ["Condomínio", "Empresa", "Construtora", "Residencial"],
  },
};

export const rodape = {
  frase: "Desde 1991",
};

export const schemaLojas = [
  {
    nome: "Giltec Climatização — Osório",
    cidade: "Osório",
    estado: "RS",
    mapa: links.lojaOsorio,
  },
  {
    nome: "Giltec Climatização — Imbé",
    cidade: "Imbé",
    estado: "RS",
    mapa: links.lojaImbe,
  },
];
