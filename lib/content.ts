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
  { rotulo: "Produtos", href: "#produtos" },
  { rotulo: "Linha Branca", href: "#linha-branca" },
  { rotulo: "Agendar Visita", href: "#agendar" },
  { rotulo: "Contato", href: "#contato" },
];

export const hero = {
  selo: "Giltec Climatização · Desde 1991",
  titulo: "Sistema VRF e climatização completa, do projeto à manutenção.",
  sub: "Venda, instalação e manutenção de ar condicionado, linha branca e Sistema VRF para condomínios, empresas e residências. Mais de 30 anos no Litoral Norte Gaúcho.",
  ctaPrimario: { rotulo: "Solicitar avaliação técnica para VRF" },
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
    { rotulo: "Venda de ar condicionado", href: "#produtos" },
    { rotulo: "Instalação", href: "#solucoes" },
    { rotulo: "Manutenção", href: "#solucoes" },
    { rotulo: "Linha branca", href: "#linha-branca" },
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
  cta: { rotulo: "Solicitar avaliação técnica para VRF" },
  /** Explicação completa, voltada a quem decide: empresário, síndico e administrador. */
  detalhes: {
    etiqueta: "Para empresários, síndicos e administradores",
    titulo: "VRF explicado sem complicação",
    explicacao: [
      "Em vez de um aparelho completo, com a própria caixa do lado de fora, para cada sala, o VRF usa poucas unidades externas que atendem vários ambientes ao mesmo tempo.",
      "O sistema percebe quanto cada ambiente precisa e envia só essa quantidade de fluido refrigerante. Cada um fica na temperatura escolhida, e a potência acompanha o uso real.",
    ],
    beneficios: [
      { icone: "economia", titulo: "Economia de energia", texto: "A tecnologia inverter ajusta a potência à necessidade real, sem o liga e desliga dos picos de consumo." },
      { icone: "controle", titulo: "Controle individual por ambiente", texto: "Cada sala, apartamento ou consultório escolhe a própria temperatura." },
      { icone: "espaco", titulo: "Menos espaço com equipamentos", texto: "Poucas unidades externas no lugar de uma por ambiente: fachada, sacadas e áreas técnicas mais livres." },
      { icone: "vrf", titulo: "Feito para operações maiores", texto: "Ideal para prédios, empresas, hotéis, clínicas e condomínios." },
    ],
    indicadoTitulo: "Para quem é indicado",
    indicado: [
      { nome: "Condomínios e prédios", texto: "Para o síndico e a administradora: fachada preservada, áreas comuns confortáveis e manutenção concentrada num só sistema." },
      { nome: "Empresas", texto: "Para o empresário: conforto para clientes e equipe, com consumo ajustado ao movimento de cada ambiente." },
      { nome: "Hotéis", texto: "Cada quarto com a sua temperatura, sem uma fileira de aparelhos na fachada." },
      { nome: "Clínicas", texto: "Salas com necessidades diferentes, cada uma ajustada de forma independente." },
    ],
    chamada: "A avaliação técnica mostra se o VRF é a solução certa para o seu prédio ou empresa.",
  },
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

/** PRODUTOS E SOLUÇÕES. `servico` e `produto` chegam preenchidos no formulário. */
export const produtos = {
  etiqueta: "Produtos e soluções",
  titulo: "Climatização para cada tipo de ambiente",
  sub: "A Giltec ajuda a escolher o equipamento certo. O Sistema VRF é o nosso carro-chefe.",
  botao: "Quero um orçamento",
  itens: [
    {
      id: "vrf", icone: "vrf", nome: "Sistema VRF", destaque: true, servico: "vrf", produto: "Sistema VRF",
      texto: "Sistema central com controle individual: poucas unidades externas atendendo muitos ambientes, com economia de energia.",
      usos: ["Comercial", "Condomínio"],
    },
    {
      id: "split", icone: "instalacao", nome: "Ar-condicionado split", destaque: false, servico: "instalacao", produto: "Ar-condicionado split",
      texto: "Uma unidade interna e uma externa. A solução prática para climatizar um ambiente.",
      usos: ["Residencial", "Comercial"],
    },
    {
      id: "multi-split", icone: "multi-split", nome: "Multi-split", destaque: false, servico: "instalacao", produto: "Multi-split",
      texto: "Uma unidade externa para dois ou mais ambientes, ocupando menos espaço do lado de fora.",
      usos: ["Residencial", "Comercial"],
    },
    {
      id: "cassete", icone: "cassete", nome: "Cassete", destaque: false, servico: "instalacao", produto: "Ar-condicionado cassete",
      texto: "Embutido no forro, distribui o ar em várias direções e deixa as paredes livres.",
      usos: ["Comercial", "Condomínio"],
    },
    {
      id: "piso-teto", icone: "piso-teto", nome: "Piso-teto", destaque: false, servico: "instalacao", produto: "Ar-condicionado piso-teto",
      texto: "Fica junto ao piso ou sob o teto. Indicado para salões e ambientes amplos.",
      usos: ["Comercial", "Condomínio"],
    },
    {
      id: "comercial", icone: "comercial", nome: "Equipamentos comerciais", destaque: false, servico: "outro", produto: "Equipamentos para ambientes comerciais",
      texto: "Soluções dimensionadas para lojas, restaurantes, escritórios e outros espaços de grande circulação.",
      usos: ["Comercial"],
    },
  ],
} as const;

export const linhaBranca = {
  etiqueta: "Assistência técnica",
  titulo: "Conserto e Manutenção de Linha Branca",
  sub: "Assistência técnica com mais de 30 anos de experiência, técnicos próprios e atendimento no Litoral Norte.",
  destaques: [
    { valor: "+30", rotulo: "anos de experiência" },
    { valor: "Própria", rotulo: "equipe de técnicos" },
    { valor: "Litoral Norte", rotulo: "atendimento com lojas em Osório e Imbé" },
  ],
  itens: [
    { id: "geladeira", nome: "Geladeiras" },
    { id: "freezer", nome: "Freezers" },
    { id: "lavadora", nome: "Máquinas de lavar" },
    { id: "lava-seca", nome: "Lava e seca" },
    { id: "fogao", nome: "Fogões" },
    { id: "microondas", nome: "Micro-ondas" },
  ],
  similares: "E outros eletrodomésticos similares.",
  cta: "Solicitar conserto",
};

export const agendar = {
  etiqueta: "Atendimento em todo o Litoral Norte",
  titulo: "Agende sua visita técnica",
  sub: "Preencha os dados e a equipe Giltec entra em contato para confirmar. Duas lojas, em Osório e Imbé, atendendo todo o Litoral Norte Gaúcho.",
  sucesso: "Recebemos sua solicitação! A equipe Giltec vai entrar em contato para confirmar a visita.",
  privacidade: "Seus dados são usados pela Giltec para atender a sua solicitação.",
  botao: "Agendar visita",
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
    { id: "linha-branca", nome: "Linha branca", texto: "Conserto e manutenção de geladeiras, freezers, máquinas de lavar, fogões, micro-ondas e similares.", href: "#linha-branca" },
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
  sub: "Fale com quem climatiza o Litoral Norte há mais de 30 anos, com lojas em Osório e Imbé.",
  agendar: { rotulo: "Agende sua visita técnica" },
  contato: { rotulo: "Falar com a Giltec", href: links.contato },
  instagram: { rotulo: "Instagram @giltecclimatizacao", href: links.instagram },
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
