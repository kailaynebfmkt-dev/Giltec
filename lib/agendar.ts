import type { Servico } from "./leads";

export const EVENTO_AGENDAR = "giltec:agendar";

/** O que um botão do site manda já preenchido para o formulário de visita. */
export type PedidoAgendamento = { servico?: Servico; produto?: string };

export function preencherFormulario(pedido: PedidoAgendamento) {
  window.dispatchEvent(new CustomEvent<PedidoAgendamento>(EVENTO_AGENDAR, { detail: pedido }));
}
