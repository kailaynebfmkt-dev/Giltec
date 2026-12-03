import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variante?: "primario" | "secundario";
  className?: string;
};

const externo = (href: string) => /^https?:\/\//.test(href);

export function classesBotao(variante: "primario" | "secundario") {
  const base =
    "group relative inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-bold uppercase tracking-[0.12em] transition-[transform,box-shadow,background-color,border-color] duration-500 [transition-timing-function:var(--e-out)] hover:-translate-y-0.5 focus-visible:-translate-y-0.5";
  const estilos =
    variante === "primario"
      ? "bg-gelo text-abismo shadow-[0_0_0_1px_rgba(127,212,255,.4),0_10px_40px_-8px_rgba(61,139,255,.75)] hover:shadow-[0_0_0_1px_rgba(127,212,255,.8),0_14px_60px_-6px_rgba(61,139,255,.95)]"
      : "border border-white/40 text-white hover:border-ciano hover:bg-white/5";
  return `${base} ${estilos}`;
}

/** Botão-link. Links externos abrem em nova aba com rel seguro. */
export default function Button({ href, children, variante = "primario", className = "" }: Props) {
  return (
    <a
      href={href}
      className={`${classesBotao(variante)} ${className}`}
      {...(externo(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
