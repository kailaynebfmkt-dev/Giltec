/**
 * Regras dos pedidos de visita (leads), usadas no formulário, no servidor e no painel.
 * Sem dependências: roda igual no navegador e no servidor.
 */

export const TIPOS_CLIENTE = [
  { id: "residencia", rotulo: "Residência" },
  { id: "empresa", rotulo: "Empresa" },
  { id: "condominio", rotulo: "Condomínio" },
] as const;

export const SERVICOS = [
  { id: "vrf", rotulo: "VRF" },
  { id: "climatizacao", rotulo: "Climatização" },
  { id: "linha-branca", rotulo: "Linha branca" },
  { id: "instalacao", rotulo: "Instalação de ar-condicionado" },
  { id: "manutencao", rotulo: "Manutenção de ar-condicionado" },
  { id: "outro", rotulo: "Outro" },
] as const;

export const TURNOS = [
  { id: "manha", rotulo: "Manhã" },
  { id: "tarde", rotulo: "Tarde" },
] as const;

export const STATUS = [
  { id: "novo", rotulo: "Novo" },
  { id: "em-contato", rotulo: "Em contato" },
  { id: "visita-agendada", rotulo: "Visita agendada" },
  { id: "concluido", rotulo: "Concluído" },
  { id: "sem-interesse", rotulo: "Sem interesse" },
] as const;

export type TipoCliente = (typeof TIPOS_CLIENTE)[number]["id"];
export type Servico = (typeof SERVICOS)[number]["id"];
export type Turno = (typeof TURNOS)[number]["id"];
export type Status = (typeof STATUS)[number]["id"];

export type DadosLead = {
  nome: string;
  telefone: string; // só dígitos, com DDD
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  tipoCliente: TipoCliente;
  servico: Servico;
  produto: string; // produto de interesse (quando veio de um card), senão ""
  data: string; // AAAA-MM-DD
  turno: Turno;
  observacoes: string;
};

export type Lead = DadosLead & {
  id: string;
  criadoEm: string; // ISO
  status: Status;
  statusPor: { nome: string; em: string } | null;
  historico: { de: Status; para: Status; por: string; em: string }[];
};

export type Campo = keyof DadosLead;
export type Erros = Partial<Record<Campo, string>>;

export const rotuloDe = (lista: readonly { id: string; rotulo: string }[], id: string) =>
  lista.find((i) => i.id === id)?.rotulo ?? id;

export const ehStatus = (v: unknown): v is Status => STATUS.some((s) => s.id === v);

/* ───────── telefone ───────── */

/** Só os dígitos nacionais (DDD + número); remove o 55 quando colam o número com DDI. */
export function digitosTelefone(v: string) {
  let d = v.replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  return d.slice(0, 11);
}

/** Máscara (00) 00000-0000; números com 10 dígitos (fixo) ficam (00) 0000-0000. */
export function mascararTelefone(v: string) {
  const d = digitosTelefone(v);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  if (resto.length <= 4) return `(${ddd}) ${resto}`;
  const corte = d.length === 11 ? 5 : 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

/* ───────── datas (sempre no fuso da loja) ───────── */

export const FUSO = "America/Sao_Paulo";

/** Data de hoje no Rio Grande do Sul, em AAAA-MM-DD. */
export function hojeISO(agora: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);
}

export function somarUmAno(iso: string) {
  return `${Number(iso.slice(0, 4)) + 1}${iso.slice(4)}`;
}

function dataExiste(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

/** AAAA-MM-DD → DD/MM/AAAA */
export const dataBR = (iso: string) => iso.split("-").reverse().join("/");

/* ───────── validação ───────── */

// remove caracteres de controle e espaços sobrando (a quebra de linha das observações é preservada)
const limpar = (v: unknown, max: number, multilinha = false) => {
  if (typeof v !== "string") return "";
  const semControle = v.replace(multilinha ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, " ");
  return (multilinha ? semControle : semControle.replace(/\s+/g, " ")).trim().slice(0, max);
};

export function validarLead(entrada: Record<string, unknown>, hoje: string): { dados: DadosLead; erros: Erros } {
  const dados = {
    nome: limpar(entrada.nome, 120),
    telefone: digitosTelefone(limpar(entrada.telefone, 30)),
    rua: limpar(entrada.rua, 160),
    numero: limpar(entrada.numero, 20),
    bairro: limpar(entrada.bairro, 80),
    cidade: limpar(entrada.cidade, 80),
    tipoCliente: limpar(entrada.tipoCliente, 30) as TipoCliente,
    servico: limpar(entrada.servico, 30) as Servico,
    produto: limpar(entrada.produto, 80),
    data: limpar(entrada.data, 10),
    turno: limpar(entrada.turno, 10) as Turno,
    observacoes: limpar(entrada.observacoes, 1000, true),
  };

  const erros: Erros = {};
  if (dados.nome.split(" ").filter(Boolean).length < 2) erros.nome = "Informe o nome completo (nome e sobrenome).";
  if (!/^[1-9]{2}(9\d{8}|[2-8]\d{7})$/.test(dados.telefone)) erros.telefone = "Informe um telefone com DDD, ex.: (51) 99999-9999.";
  if (dados.rua.length < 3) erros.rua = "Informe a rua ou avenida.";
  if (!dados.numero) erros.numero = "Informe o número (ou S/N).";
  if (dados.bairro.length < 2) erros.bairro = "Informe o bairro.";
  if (dados.cidade.length < 2) erros.cidade = "Informe a cidade.";
  if (!TIPOS_CLIENTE.some((t) => t.id === dados.tipoCliente)) erros.tipoCliente = "Selecione o tipo de cliente.";
  if (!SERVICOS.some((s) => s.id === dados.servico)) erros.servico = "Selecione o serviço desejado.";
  if (!dataExiste(dados.data)) erros.data = "Escolha a data preferida para a visita.";
  else if (dados.data < hoje) erros.data = "A data não pode estar no passado.";
  else if (dados.data > somarUmAno(hoje)) erros.data = "Escolha uma data dentro dos próximos 12 meses.";
  if (!TURNOS.some((t) => t.id === dados.turno)) erros.turno = "Escolha o turno preferido.";

  return { dados, erros };
}

/* ───────── painel ───────── */

/** Conversa no WhatsApp com o cliente, com a mensagem pronta. */
export function linkWhatsappCliente(lead: Pick<Lead, "nome" | "telefone" | "servico">) {
  const msg = `Olá, ${lead.nome}! Aqui é da Giltec Climatização, recebemos sua solicitação de ${rotuloDe(SERVICOS, lead.servico)} pelo site. Vamos agendar sua visita?`;
  return `https://wa.me/55${lead.telefone}?text=${encodeURIComponent(msg)}`;
}
