import { dataBR, FUSO, mascararTelefone, rotuloDe, SERVICOS, STATUS, TIPOS_CLIENTE, TURNOS, type Lead } from "@/lib/leads";

export const dataHora = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, dateStyle: "short", timeStyle: "short" }).format(new Date(iso));

/**
 * Célula de CSV. O texto vem de um formulário público: valores que começam com = + - @
 * ganham um apóstrofo para o Excel não executar como fórmula.
 */
function celula(valor: string) {
  const seguro = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
  return `"${seguro.replace(/"/g, '""')}"`;
}

/** Planilha no padrão do Excel em português (separador ; e acentos em UTF-8 com BOM). */
export function gerarCsv(leads: Lead[]) {
  const cabecalho = ["Data do cadastro", "Nome", "Telefone", "Rua", "Número", "Bairro", "Cidade", "Tipo de cliente", "Serviço", "Produto de interesse", "Data preferida", "Turno", "Observações", "Status", "Status alterado por", "Status alterado em"];
  const linhas = leads.map((l) => [
    dataHora(l.criadoEm), l.nome, mascararTelefone(l.telefone), l.rua, l.numero, l.bairro, l.cidade,
    rotuloDe(TIPOS_CLIENTE, l.tipoCliente), rotuloDe(SERVICOS, l.servico), l.produto, dataBR(l.data),
    rotuloDe(TURNOS, l.turno), l.observacoes, rotuloDe(STATUS, l.status),
    l.statusPor?.nome ?? "", l.statusPor ? dataHora(l.statusPor.em) : "",
  ]);
  return "﻿" + [cabecalho, ...linhas].map((l) => l.map(celula).join(";")).join("\r\n");
}

export function baixarCsv(leads: Lead[], nomeArquivo: string) {
  const url = URL.createObjectURL(new Blob([gerarCsv(leads)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
