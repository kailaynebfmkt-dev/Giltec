import type { ReactNode } from "react";
import Revela from "./Revela";

/** Cabeçalho de seção: etiqueta opcional + título grande + subtítulo. */
export default function Titulo({ children, sub, etiqueta }: { children: ReactNode; sub?: string; etiqueta?: string }) {
  return (
    <Revela className="mb-[clamp(1.75rem,3.5vw,3rem)] max-w-4xl">
      {etiqueta ? <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-ciano md:text-xs">{etiqueta}</p> : null}
      <h2 className="text-[clamp(1.7rem,3.5vw,3rem)] font-black uppercase leading-[0.98]">{children}</h2>
      {sub ? <p className="mt-4 max-w-2xl text-[clamp(0.92rem,1.05vw,1.02rem)] text-nevoa">{sub}</p> : null}
    </Revela>
  );
}
