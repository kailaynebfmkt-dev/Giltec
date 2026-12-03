"use client";

import type { ReactNode } from "react";
import { preencherFormulario, type PedidoAgendamento } from "@/lib/agendar";
import { irPara } from "@/lib/lenis";
import { classesBotao } from "./Button";

type Props = PedidoAgendamento & {
  children: ReactNode;
  /** "livre" usa só as classes passadas em className */
  variante?: "primario" | "secundario" | "livre";
  className?: string;
};

/** Leva ao formulário "Agende sua visita técnica", já com o serviço/produto selecionado. */
export default function BotaoAgendar({ servico, produto, children, variante = "primario", className = "" }: Props) {
  const rolar = irPara("#agendar");
  return (
    <a
      href="#agendar"
      onClick={(e) => {
        preencherFormulario({ servico, produto });
        rolar(e);
      }}
      className={variante === "livre" ? className : `${classesBotao(variante)} text-center ${className}`}
    >
      {children}
    </a>
  );
}
